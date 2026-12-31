import { send, assertSameOrigin, readJson } from '../lib/http.js';
import { checkName, NAME_COOLDOWN_SEC } from '../lib/namelogic.js';
import { currentUserId, endSession, refreshSession } from '../lib/session.js';
import { sql } from '../lib/db.js';
import { pgStore } from '../lib/store.js';
import { loadProgress } from '../lib/sim.js';
import { syncAchievements } from '../lib/achlogic.js';
import { testAdUser } from '../lib/testads.js';

export default async function handler(req, res) {
  try {
    const id = await currentUserId(req);
    if (req.method === 'GET') {
      if (!id) return send(res, 200, { user: null });
      // nameSet: the player has chosen a coach name. Unknown (null) until schema.sql adds the column; the game then never asks.
      let r;
      try { r = await sql()`select id, name, name_custom from users where id = ${id}`; }
      catch (e) { r = await sql()`select id, name, null::boolean as name_custom from users where id = ${id}`; }
      if (!r[0]) return send(res, 200, { user: null });
      await refreshSession(req, res, id);
      // Achievements: catch up on anything already earned (e.g. seasons played before they existed), then report progress.
      let a = null; try { a = await syncAchievements(pgStore, id, null); } catch (e) { }
      const pr = await pgStore.getProfile(id), P = loadProgress();
      return send(res, 200, { user: { id: r[0].id, name: r[0].name, nameSet: r[0].name_custom == null ? null : !!r[0].name_custom, ...(testAdUser(r[0].id) ? { testAds: true } : {}) }, prog: pr && { ...P.stateOf(pr.xp), coins: pr.coins, owned: pr.owned, equipped: pr.equipped, ach: a ? a.stats : null, achNew: a ? a.ach : [] } });
    }
    // POST { op: 'name', name }: choose the coach name shown on the leaderboard. Unique (ignoring case); can be changed again after a day.
    if (req.method === 'POST') {
      if (!assertSameOrigin(req)) return send(res, 403, { error: 'forbidden' });
      if (!id) return send(res, 401, { error: 'auth' });
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'type' });
      const b = await readJson(req, 500);
      if (!b || b.op !== 'name') return send(res, 400, { error: 'op' });
      const c = checkName(b.name);
      if (!c.ok) return send(res, 400, { error: c.error });
      const u = await sql()`select name, name_custom, extract(epoch from now() - coalesce(name_at, now() - interval '30 days'))::int as ago from users where id = ${id}`;
      if (!u[0]) return send(res, 401, { error: 'auth' });
      if (u[0].name_custom && u[0].name === c.name) return send(res, 200, { ok: true, name: c.name });
      if (u[0].name_custom && u[0].ago < NAME_COOLDOWN_SEC) return send(res, 429, { error: 'wait', wait: NAME_COOLDOWN_SEC - u[0].ago });
      try { await sql()`update users set name = ${c.name}, name_custom = true, name_at = now() where id = ${id}`; }
      catch (e) { if (e && e.code === '23505') return send(res, 409, { error: 'taken' }); throw e; }
      return send(res, 200, { ok: true, name: c.name });
    }
    if (req.method === 'DELETE') {   // delete my account and every stored run
      if (!assertSameOrigin(req)) return send(res, 403, { error: 'forbidden' });
      if (!id) return send(res, 401, { error: 'auth' });
      await sql()`delete from users where id = ${id}`;
      endSession(res);
      return send(res, 200, { ok: true });
    }
    send(res, 405, { error: 'method' });
  } catch (e) { send(res, e && e.status ? e.status : 500, { error: e && e.status === 413 ? 'too large' : e && e.status ? 'bad request' : 'server' }); }
}
