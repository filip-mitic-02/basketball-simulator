// Cloudflare Workers entry. Static files (the game) are served straight from Workers static assets; only /api/* runs here.
// The API handlers in api/ are the same files Vercel runs: a small adapter gives them the Node-style (req, res) they expect.
import draft from '../api/draft.js';
import leaderboard from '../api/leaderboard.js';
import me from '../api/me.js';
import runs from '../api/runs.js';
import shop from '../api/shop.js';
import login from '../api/auth/login.js';
import callback from '../api/auth/callback.js';
import logout from '../api/auth/logout.js';
import native from '../api/auth/native.js';
import { SECURITY_HEADERS } from './headers.js';

const ROUTES = {
  '/api/draft': draft, '/api/leaderboard': leaderboard, '/api/me': me, '/api/runs': runs, '/api/shop': shop,
  '/api/auth/login': login, '/api/auth/callback': callback, '/api/auth/logout': logout, '/api/auth/native': native
};
const MAX_BODY = 300000;   // the largest body any handler accepts is 260 kB (a season log); readJson enforces each route's own limit

// Node-style request: method, url (path + query), lower-case headers, and the body as an async iterable of Buffers.
async function nodeReq(request, url) {
  const headers = {};
  request.headers.forEach((v, k) => { headers[k] = v; });
  let buf = Buffer.alloc(0);
  if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
    const ab = await request.arrayBuffer();
    if (ab.byteLength > MAX_BODY) throw Object.assign(new Error('too large'), { status: 413 });
    buf = Buffer.from(ab);
  }
  return { method: request.method, url: url.pathname + url.search, headers, async *[Symbol.asyncIterator]() { if (buf.length) yield buf; } };
}
// Node-style response: statusCode, setHeader / getHeader, end(body). Collected into a Fetch Response afterwards.
function nodeRes() {
  const h = new Map();
  const res = {
    statusCode: 200, body: null, ended: false,
    setHeader(k, v) { h.set(k.toLowerCase(), v); }, getHeader(k) { return h.get(k.toLowerCase()); }, removeHeader(k) { h.delete(k.toLowerCase()); },
    end(b) { if (b != null) res.body = b; res.ended = true; },
    toResponse() {
      const out = new Headers();
      for (const [k, v] of h) { if (Array.isArray(v)) v.forEach(x => out.append(k, String(x))); else out.set(k, String(v)); }
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.has(k)) out.set(k, v);
      const status = res.statusCode;
      return new Response(status === 204 || status === 304 ? null : res.body, { status, headers: out });
    }
  };
  return res;
}
// Environment variables and secrets become process.env, which lib/env.js reads (as on Vercel).
function loadEnv(env) {
  for (const [k, v] of Object.entries(env)) if (typeof v === 'string') process.env[k] = v;
}
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SECURITY_HEADERS } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = ROUTES[url.pathname.replace(/\/+$/, '')];
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (!route) return json(404, { error: 'not found' });
    loadEnv(env);
    let req;
    try { req = await nodeReq(request, url); } catch (e) { return json(e.status || 400, { error: e.status === 413 ? 'too large' : 'bad request' }); }
    const res = nodeRes();
    try { await route(req, res); } catch { return json(500, { error: 'server' }); }
    if (!res.ended) return json(500, { error: 'server' });
    return res.toResponse();
  }
};
