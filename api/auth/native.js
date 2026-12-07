import { send, assertSameOrigin, readJson } from '../../lib/http.js';
import { env } from '../../lib/env.js';
import { startSession, signToken, verifyToken, currentUserId } from '../../lib/session.js';
import { sql } from '../../lib/db.js';
import { verifyGoogleIdToken, upsertGoogleUser } from '../../lib/google.js';

// Android app sign-in. The app gets a Google ID token natively (a WebView may not use the redirect flow) and sends it here.
//   GET  -> { clientId }   the public web client id the native plugin needs
//   POST { idToken }       verified like any Google token, then the same session cookie as the web flow is set
//   POST { key: true }     signed in already: returns a device key for this session
//   POST { device }        restores the session from the device key returned at sign-in. The Android WebView writes cookies to disk
//                          late, so an app closed right after signing in can lose its cookie; the key (kept by the app) brings it back.
// Both answer { ok, device } with a fresh device key.
const DEVICE_DAYS = 60;
const deviceKey = uid => signToken({ sub: uid }, DEVICE_DAYS * 86400, 'device');
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') { res.setHeader('Cache-Control', 'public, max-age=3600'); res.statusCode = 200; res.setHeader('Content-Type', 'application/json; charset=utf-8'); return res.end(JSON.stringify({ clientId: env('GOOGLE_CLIENT_ID') })); }
    if (req.method !== 'POST') return send(res, 405, { error: 'method' });
    if (!assertSameOrigin(req)) return send(res, 403, { error: 'forbidden' });
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'type' });
    const b = await readJson(req, 6000);
    if (b && b.key === true) {                                      // already signed in (cookie): hand out a device key
      const uid = await currentUserId(req); if (!uid) return send(res, 401, { error: 'auth' });
      return send(res, 200, { ok: true, device: await deviceKey(uid) });
    }
    if (b && typeof b.device === 'string') {
      let uid; try { const p = await verifyToken(b.device, 'device'); uid = typeof p.sub === 'string' ? p.sub : null; } catch { uid = null; }
      if (!uid) return send(res, 401, { error: 'device' });
      const r = await sql()`select id from users where id = ${uid}`;
      if (!r[0]) return send(res, 401, { error: 'device' });          // the account was deleted
      await startSession(res, uid);
      return send(res, 200, { ok: true, device: await deviceKey(uid) });
    }
    let payload; try { payload = await verifyGoogleIdToken(b && b.idToken); } catch { return send(res, 401, { error: 'token' }); }
    const uid = await upsertGoogleUser(payload);
    await startSession(res, uid);
    send(res, 200, { ok: true, device: await deviceKey(uid) });
  } catch { send(res, 500, { error: 'server' }); }
}
