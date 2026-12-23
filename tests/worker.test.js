import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// The Cloudflare Worker build: it must bundle without errors, contain no runtime code generation (Workers forbid
// eval / new Function), and give static files the same security headers as vercel.json.
test('worker builds without eval and with the security headers', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-worker.mjs', import.meta.url))], { stdio: 'pipe' });
  const js = readFileSync(new URL('../dist/worker.js', import.meta.url), 'utf8');
  assert.ok(!/new Function\(|\beval\(/.test(js), 'no eval / new Function in the Worker');
  for (const r of ['/api/draft', '/api/runs', '/api/me', '/api/shop', '/api/leaderboard', '/api/auth/native', '/api/auth/login', '/api/auth/callback', '/api/auth/logout']) assert.ok(js.includes(`"${r}"`), r);
  const h = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(h, /^\/\*\n  Content-Security-Policy: default-src 'self'/m);
  assert.match(h, /^\/data\.json\n  Cache-Control:/m);
});
