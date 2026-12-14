import { send } from '../lib/http.js';
import { sql } from '../lib/db.js';
import { currentUserId } from '../lib/session.js';

// GET /api/leaderboard?comp=nba&offset=0       one page (25) of the board: each coach once, with their best verified season.
// GET /api/leaderboard?comp=nba&me=1           the signed-in coach's place on that board (private, never cached).
// Order: score, then user id, so every coach has one exact place and pages never overlap.
const PAGE = 25;
const entry = (b, rank) => ({ rank, name: b.name, w: b.wins, l: b.losses, res: b.result, hard: b.hard, era: b.era_label, score: b.score,
  title: (b.equipped || {}).title || null, fx: (b.equipped || {}).namefx || null });

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method' });
  try {
    const q = new URL(req.url, 'http://x').searchParams;
    const comp = q.get('comp') === 'el' ? 'el' : 'nba';
    if (q.get('me')) {
      const id = await currentUserId(req);
      if (!id) return send(res, 200, { me: null });
      const r = await sql()`with best as (
          select distinct on (r.user_id) r.user_id, r.wins, r.losses, r.result, r.hard, r.era_label, r.score
          from runs r where r.verified and r.comp = ${comp} order by r.user_id, r.score desc, r.created_at)
        select m.*, u.name, u.equipped,
          (select count(*) from best b where b.score > m.score or (b.score = m.score and b.user_id < m.user_id))::int as ahead,
          (select count(*) from best)::int as total
        from best m join users u on u.id = m.user_id where m.user_id = ${id}`;
      return send(res, 200, { me: r[0] ? entry(r[0], r[0].ahead + 1) : null, total: r[0] ? r[0].total : null });
    }
    const off = Math.max(0, Math.min(1e6, parseInt(q.get('offset'), 10) || 0));
    const rows = await sql()`with best as (
        select distinct on (r.user_id) r.user_id, r.wins, r.losses, r.result, r.hard, r.era_label, r.score
        from runs r where r.verified and r.comp = ${comp} order by r.user_id, r.score desc, r.created_at)
      select b.*, u.name, u.equipped, count(*) over ()::int as total
      from best b join users u on u.id = b.user_id order by b.score desc, b.user_id offset ${off} limit ${PAGE}`;
    let total = rows.length ? rows[0].total : null;
    if (total == null) total = (await sql()`select count(distinct user_id)::int as n from runs where verified and comp = ${comp}`)[0].n;
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    res.statusCode = 200; res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ board: rows.map((b, i) => entry(b, off + i + 1)), total, offset: off, page: PAGE }));
  } catch { send(res, 500, { error: 'server' }); }
}
