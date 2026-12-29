// Play the game locally before a push: serves public/ plus the real draft, season and shop logic on an
// in-memory store. No database, no secrets, nothing leaves your computer. Progress resets when you stop it.
//   node scripts/local-play.mjs        then open  http://localhost:8090/?app=1   (app layout)
//                                       or         http://localhost:8090/         (website layout)
// Stop it with Ctrl+C.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const PORT = +(process.env.PORT || 8090);
const imp = p => import(pathToFileURL(path.join(ROOT, p)).href);
const { memStore } = await imp('tests/helpers/memstore.js');
const DL = await imp('lib/draftlogic.js');
const SH = await imp('lib/shoplogic.js');
const ACH = await imp('lib/achlogic.js');
const P = (await imp('lib/sim.js')).loadProgress();

const store = memStore(), U = 'u-local';
store.users.set(U, { xp: 4200, coins: 1850, equipped: {}, owned: [] });
const types = { '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain', '.woff2': 'font/woff2' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (c, o) => { res.writeHead(c, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  let body = ''; for await (const ch of req) body += ch;
  let b = {}; try { b = body ? JSON.parse(body) : {}; } catch { }
  try {
    const pth = url.pathname;
    if (pth === '/api/me') {
      let a = null; try { a = await ACH.syncAchievements(store, U, null); } catch { }
      const pr = await store.getProfile(U);
      return send(200, { user: { id: U, name: 'Local test' }, prog: { ...P.stateOf(pr.xp), coins: pr.coins, owned: pr.owned, equipped: pr.equipped, ach: a && a.stats, achNew: [] } });
    }
    if (pth === '/api/shop') return send(200, await SH.opShop(store, U, b));
    if (pth === '/api/draft') {
      const op = b.op;
      const out = op === 'start' ? await DL.opStart(store, U, b) : op === 'spin' ? await DL.opSpin(store, U, b, false) : op === 'respin' ? await DL.opSpin(store, U, b, true)
        : op === 'bonus' ? await DL.opBonus(store, U, b) : op === 'pick' ? await DL.opPick(store, U, b) : await DL.opState(store, U, b);
      return send(200, out);
    }
    if (pth === '/api/runs' && req.method === 'POST') return send(201, await DL.opSubmit(store, U, b, false));
    if (pth === '/api/runs') return send(200, { runs: [], stats: null, page: 15 });
    if (pth === '/api/leaderboard') return send(200, url.searchParams.get('me') ? { me: null } : { board: [], total: 0, offset: 0, page: 25 });
    if (pth.startsWith('/api/')) return send(200, {});
    let f = path.join(PUB, pth === '/' ? 'index.html' : decodeURIComponent(pth));
    if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUB, 'index.html');
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(fs.readFileSync(f));
  } catch (e) { console.log('error', url.pathname, e.message); send(e.status || 500, { error: e.code || 'server' }); }
}).listen(PORT, () => {
  console.log('Perfect Season is running locally.');
  console.log('  App layout:      http://localhost:' + PORT + '/?app=1');
  console.log('  Website layout:  http://localhost:' + PORT + '/');
  console.log('Stop with Ctrl+C.');
});
