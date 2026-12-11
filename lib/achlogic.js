// Achievements: worked out on the server from the player's verified seasons only (see ACH in public/progress.js).
// Safe to call any number of times: the store adds each achievement (and its coins) at most once.
import { loadProgress } from './sim.js';

// cur: the season that was just verified (its summary), if any; it carries what the stored runs cannot show (a title without a playoff loss).
export async function syncAchievements(store, userId, cur) {
  const P = loadProgress();
  const [st, pr] = await Promise.all([store.achStats(userId), store.getProfile(userId)]);
  if (!pr) return { stats: st, ach: [], coins: null };
  const owned = pr.owned || [];
  st.sweep = owned.includes(P.achItem('sweep')) || st.perfectYear > 0 || (cur && cur.champ && cur.poL === 0) ? 1 : 0;
  const fresh = P.achNew(st, owned);
  if (!fresh.length) return { stats: st, ach: [], coins: null };
  const list = [];
  fresh.forEach(f => f.items.forEach((item, k) => list.push({ item, coins: k === 0 ? f.ach.coins : 0 })));
  const g = await store.grantAch(userId, list);
  const got = new Set(g.got);
  const ach = fresh.filter(f => got.has(P.achItem(f.ach.id))).map(f => ({ id: f.ach.id, name: f.ach.name, coins: f.ach.coins, title: f.ach.title ? P.byId[f.ach.title].text : null }));
  return { stats: st, ach, coins: g.coins };
}
