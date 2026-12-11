import { randomUUID } from 'node:crypto';
// In-memory stand-in for lib/store.js with the same semantics (including compare-and-swap and the one-run-per-draft rule).
export function memStore() {
  const drafts = new Map(), runs = [], users = new Map();
  const usr = u => { if (!users.has(u)) users.set(u, { xp: 0, coins: 0, equipped: {}, owned: [] }); return users.get(u); };
  return {
    drafts, runs, users,
    async countDraftsSince(u) { return [...drafts.values()].filter(d => d.userId === u).length; },
    async countRunsSince(u) { return runs.filter(r => r.userId === u).length; },
    async voidOpen(u) { for (const d of drafts.values()) if (d.userId === u && (d.status === 'open' || d.status === 'drafted')) d.status = 'void'; },
    async insertDraft(d) { const id = randomUUID(); drafts.set(id, { id, ...d, spins: 0, skips: 0, bonus: 0, curTeam: null, picks: [], seasonSeed: null, status: 'open', attempts: 0 }); return id; },
    async getDraft(id, u) { const d = drafts.get(id); return d && d.userId === u ? structuredClone(d) : null; },
    async updateDraft(id, exp, n) {
      const d = drafts.get(id);
      if (!d || d.spins !== exp.spins || d.picks.length !== exp.picksLen || d.status !== exp.status) return false;
      Object.assign(d, structuredClone({ spins: n.spins, skips: n.skips, bonus: n.bonus, curTeam: n.curTeam, picks: n.picks, seasonSeed: n.seasonSeed, status: n.status })); return true;
    },
    async bumpAttempts(id, max) { const d = drafts.get(id); d.attempts++; if (d.attempts >= max) d.status = 'void'; },
    async insertRun(userId, draftId, r) {
      if (runs.some(x => x.draftId === draftId)) { const e = new Error('duplicate'); e.status = 409; throw e; }
      runs.push({ userId, draftId, ...structuredClone(r) });
      const d = drafts.get(draftId); if (d && d.status === 'drafted') d.status = 'submitted';
      const us = usr(userId); us.xp += r.xp; us.coins += r.coins;
      return { xpTotal: us.xp, coinsTotal: us.coins, created_at: new Date(), wins: r.wins, losses: r.losses, result: r.result, hard: r.hard, era_label: r.eraLabel, score: r.score, champion: r.champion, verified: true };
    },
    async getXp(u) { return usr(u).xp; },
    async getProfile(u) { const x = usr(u); return structuredClone(x); },
    async buyItem(u, item, price) { const x = usr(u); if (x.coins < price || x.owned.includes(item)) return false; x.coins -= price; x.owned.push(item); return true; },
    async setEquipped(u, slot, item) { usr(u).equipped[slot] = item; },
    async achStats(u) {
      const R = runs.filter(r => r.userId === u), n = f => R.filter(f).length, mx = c => Math.max(0, ...R.filter(r => r.comp === c).map(r => r.wins));
      return { seasons: R.length, titles: n(r => r.champion), hardTitles: n(r => r.champion && r.hard), hardSeasons: n(r => r.hard), nba: n(r => r.comp === 'nba'), el: n(r => r.comp === 'el'),
        playoffs: n(r => r.result !== 'Missed playoffs'), nbaBest: mx('nba'), elBest: mx('el'), perfectYear: n(r => (r.achievements || []).includes('Perfect year')),
        decades: new Set(R.map(r => r.eraLabel).filter(l => /^[0-9]{4}s$/.test(l))).size };
    },
    async grantAch(u, list) {
      const x = usr(u), got = [];
      list.forEach(({ item, coins }) => { if (!x.owned.includes(item)) { x.owned.push(item); x.coins += coins | 0; got.push(item); } });
      return { got, coins: x.coins };
    }
  };
}
