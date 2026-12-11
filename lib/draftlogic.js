// Server-driven draft and season verification. Everything that decides a result happens here, against a `store`
// (Postgres in production, in-memory in tests). The client never sees the draft secret, so it cannot predict or
// choose its rolls; and it never reports a result: it sends the decisions it made and the server replays the season.
import { createHmac, randomBytes } from 'node:crypto';
import { loadSim, loadProgress } from './sim.js';
import { syncAchievements } from './achlogic.js';

export class ApiError extends Error {
  constructor(status, code, detail) { super(code); this.status = status; this.code = code; this.detail = detail; }
}
const MAX_DRAFTS_PER_HOUR = 20, MAX_ATTEMPTS = 3, MAX_LOG_BYTES = 200000;

export const newSecret = () => randomBytes(32).toString('hex');
// Deterministic, unpredictable stream for roll number k: HMAC-SHA256 keyed with the per-draft secret.
export function rndFor(secret, k) {
  let j = 0;
  return n => Math.floor(createHmac('sha256', secret).update(`roll:${k}:${j++}`).digest().readUInt32BE(0) / 4294967296 * n);
}
export const seasonSeedOf = secret => createHmac('sha256', secret).update('season').digest().readUInt32BE(0);
export const eraLabel = (from, to, sim) => (from <= sim.minY && to >= sim.maxY ? 'All-Time' : from + '-' + to);
const COMPS = ['nba', 'el'];
const compOf = c => (c == null ? 'nba' : COMPS.includes(c) ? c : null);

const poolCache = new Map();
function poolFor(sim, from, to) {
  const k = sim.comp + ':' + from + '-' + to;
  if (!poolCache.has(k)) { if (poolCache.size > 40) poolCache.clear(); poolCache.set(k, sim.Core.poolOf(sim.teams, from, to)); }
  return poolCache.get(k);
}
function rebuildPicks(sim, records) {
  const picks = [];
  for (const r of records) {
    const t = sim.byId.get(r.t);
    const np = t && sim.Core.makePick(picks, t, r.i, r.p);
    if (!np) throw new ApiError(500, 'corrupt');
    picks.push(np);
  }
  return picks;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function load(store, userId, id) {
  if (typeof id !== 'string' || !UUID.test(id)) throw new ApiError(400, 'id');
  const row = await store.getDraft(id, userId);
  if (!row) throw new ApiError(404, 'draft');
  if (row.simVersion !== loadSim('nba').version) throw new ApiError(409, 'version');
  return row;
}
const rollOf = (row, sim) => {
  const picks = rebuildPicks(sim, row.picks);
  return sim.Core.rollTeam(poolFor(sim, row.eraFrom, row.eraTo), picks, rndFor(row.secret, row.spins));
};
const view = row => ({ round: row.picks.length, skips: row.skips, team: row.curTeam, bonus: row.bonus || 0 });
const cas = async (store, row, patch) => {
  const next = { spins: row.spins, skips: row.skips, bonus: row.bonus || 0, curTeam: row.curTeam, picks: row.picks, seasonSeed: row.seasonSeed, status: row.status, ...patch };
  if (!(await store.updateDraft(row.id, { spins: row.spins, picksLen: row.picks.length, status: row.status }, next))) throw new ApiError(409, 'conflict');
  return { ...row, ...next };
};

export async function opStart(store, userId, b) {
  const comp = compOf(b && b.comp);
  if (!comp) throw new ApiError(400, 'params');
  const sim = loadSim(comp), C = sim.Core;
  if (!b || typeof b.hard !== 'boolean' || !C.validEra(b.from, b.to)) throw new ApiError(400, 'params');
  if (b.ver !== sim.version) throw new ApiError(409, 'version');
  if (poolFor(sim, b.from, b.to).length < C.MIN_POOL) throw new ApiError(400, 'pool');
  if ((await store.countDraftsSince(userId, 3600)) >= MAX_DRAFTS_PER_HOUR) throw new ApiError(429, 'rate');
  await store.voidOpen(userId);
  const id = await store.insertDraft({ userId, comp, simVersion: sim.version, secret: newSecret(), hard: b.hard, eraFrom: b.from, eraTo: b.to });
  return { id, ver: sim.version };
}
export async function opSpin(store, userId, b, respin) {
  const row = await load(store, userId, b && b.id), sim = loadSim(row.comp);
  if (row.status !== 'open') throw new ApiError(409, 'closed');
  if (row.picks.length >= sim.Core.DRAFT_ROUNDS) throw new ApiError(409, 'done');
  if (!respin && row.curTeam) return view(row);                              // asking again never re-rolls
  if (respin) {
    if (!row.curTeam) throw new ApiError(409, 'nothing to re-spin');
    if (row.skips >= sim.Core.MAX_SKIPS + (row.bonus || 0)) throw new ApiError(409, 'no re-spins left');
  }
  const t = rollOf(row, sim);
  const next = await cas(store, row, { spins: row.spins + 1, skips: row.skips + (respin ? 1 : 0), curTeam: t.id });
  return view(next);
}
// A rewarded ad earns one extra re-spin (up to MAX_BONUS_SPINS per draft), and only once everything before it is used up. The server cannot see the ad, so this is a
// convenience granted on request, not something a result depends on beyond that one counted re-spin.
export async function opBonus(store, userId, b) {
  const row = await load(store, userId, b && b.id), sim = loadSim(row.comp);
  if (row.status !== 'open') throw new ApiError(409, 'closed');
  const have = row.bonus || 0;
  if (have >= sim.Core.MAX_BONUS_SPINS) throw new ApiError(409, 'bonus used');
  if (row.skips < sim.Core.MAX_SKIPS + have) throw new ApiError(409, 're-spins left');
  return view(await cas(store, row, { bonus: have + 1 }));
}
export async function opPick(store, userId, b) {
  let row = await load(store, userId, b && b.id), sim = loadSim(row.comp), C = sim.Core;
  if (row.status !== 'open' || !row.curTeam) throw new ApiError(409, 'no roll');
  if (!Number.isInteger(b.i) || (b.pos != null && !sim.Engine.POS.includes(b.pos))) throw new ApiError(400, 'params');
  // Optional `arr`: the position of every player drafted so far, after the user moved some of them (see Core.rearrange).
  if (b.arr != null) {
    if (!Array.isArray(b.arr) || b.arr.length !== row.picks.length || !b.arr.every(x => sim.Engine.POS.includes(x))) throw new ApiError(400, 'arrange');
    row = { ...row, picks: row.picks.map((r, k) => ({ ...r, p: b.arr[k] })) };
    try { rebuildPicks(sim, row.picks); } catch (e) { throw new ApiError(400, 'arrange'); }
  }
  const picks = rebuildPicks(sim, row.picks), t = sim.byId.get(row.curTeam);
  if (!C.makePick(picks, t, b.i, b.pos == null ? null : b.pos)) throw new ApiError(400, 'pick');
  const records = row.picks.concat([{ t: t.id, i: b.i, p: b.pos == null ? null : b.pos }]);
  const done = records.length >= C.DRAFT_ROUNDS;
  const next = await cas(store, row, { picks: records, curTeam: null, ...(done ? { status: 'drafted', seasonSeed: seasonSeedOf(row.secret) } : {}) });
  return done ? { done: true, seed: next.seasonSeed, round: records.length } : { done: false, round: records.length, skips: next.skips, bonus: next.bonus || 0 };
}
export async function opState(store, userId, b) {
  const row = await load(store, userId, b && b.id), sim = loadSim(row.comp);
  return { status: row.status, comp: row.comp, ...view(row), hard: row.hard, from: row.eraFrom, to: row.eraTo, picks: row.picks.map(r => ({ t: r.t, i: r.i, p: r.p })), seed: row.status === 'drafted' ? row.seasonSeed : null };
}

// The client sends only the decisions it made. The result is whatever the server's own replay produces.
export async function opSubmit(store, userId, b, rate) {
  const row = await load(store, userId, b && b.id), sim = loadSim(row.comp), C = sim.Core;
  if (row.status !== 'drafted') throw new ApiError(409, 'not ready');
  if (!b || !Array.isArray(b.log) || JSON.stringify(b.log).length > MAX_LOG_BYTES) throw new ApiError(400, 'log');
  if (rate && (await store.countRunsSince(userId, 86400)) >= 150) throw new ApiError(429, 'rate');
  const picks = rebuildPicks(sim, row.picks);
  let SE;
  try {
    SE = C.replay({ picks, pool: poolFor(sim, row.eraFrom, row.eraTo), seed: row.seasonSeed, hard: row.hard, name: 'My Team', comp: row.comp }, b.log);
  } catch (e) {
    if (!(e instanceof C.Invalid)) throw e;
    await store.bumpAttempts(row.id, MAX_ATTEMPTS);
    throw new ApiError(400, 'invalid', e.message);
  }
  const s = C.summarize(SE);
  const clean = x => String(x).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 60);
  const rec = {
    wins: s.w, losses: s.l, poWins: s.poW, champion: s.champ, result: s.res, hard: row.hard, eraFrom: row.eraFrom, eraTo: row.eraTo,
    eraLabel: eraLabel(row.eraFrom, row.eraTo, sim), score: s.score, comp: row.comp,
    roster: s.names.map(clean), achievements: s.ach.map(clean), simVersion: sim.version, log: b.log
  };
  // The only place anything is awarded: from the season the server just replayed. XP and coins are written together with the run.
  const P = loadProgress(), games = SE.R.games, rw = P.reward(await store.getXp(userId), s, games);
  rec.xp = rw.xp; rec.coins = rw.coins;
  const out = await store.insertRun(userId, row.id, rec);
  // Achievements from all verified seasons, this one included. A failure here never costs the season: the next sync catches up.
  let ach = [], coinsTotal = out.coinsTotal;
  try { const a = await syncAchievements(store, userId, s); ach = a.ach; if (a.coins != null) coinsTotal = a.coins; } catch (e) { }
  return { run: out, summary: { w: s.w, l: s.l, poW: s.poW, champ: s.champ, res: s.res, score: rec.score }, reward: { ...rw, ach, coinsTotal, state: P.stateOf(out.xpTotal) } };
}
