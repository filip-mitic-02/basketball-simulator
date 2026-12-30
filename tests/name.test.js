import test from 'node:test';
import assert from 'node:assert/strict';
import { checkName } from '../lib/namelogic.js';

const ok = n => { const r = checkName(n); assert.equal(r.ok, true, n + ' should be allowed: ' + r.error); return r.name; };
const no = (n, e) => { const r = checkName(n); assert.equal(r.ok, false, n + ' should be refused'); if (e) assert.equal(r.error, e, n); };

test('coach names: ordinary names pass and are tidied', () => {
  for (const n of ['Filip', 'Big Fil', 'Ana-Marija', "O'Neal", 'MAJSTOR_22', 'Đorđe', 'Јокер', 'Nik0la', 'Dickson', 'Cassidy', 'J.R. Smith']) ok(n);
  assert.equal(ok('  Lu   ka  '), 'Lu ka');
});
test('coach names: length and characters', () => {
  no('', 'length'); no('Fi', 'length'); no('x'.repeat(17), 'length'); no(42, 'chars');
  no('..ab', 'chars'); no('a--b', 'chars'); no('12345', 'chars'); no('<b>hey</b>', 'chars'); no('a\u0000bc', 'chars'); no('héllo🙂', 'chars');
});
test('coach names: insults, slurs and official-looking names are refused', () => {
  for (const n of ['dick', 'f.u.c.k er', 'sh1t happens', 'Peder', 'Jebeni', 'пичка', 'Admin', 'Coach', 'Perfect Season', 'KKK fan', 'N1gga'])
    no(n, 'blocked');
});
