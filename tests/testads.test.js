import test from 'node:test';
import assert from 'node:assert/strict';
import { testAdUser } from '../lib/testads.js';

test('test ads: only the listed owner accounts get them', () => {
  const was = process.env.TEST_AD_USERS;
  try {
    delete process.env.TEST_AD_USERS;
    assert.equal(testAdUser(7), false);
    process.env.TEST_AD_USERS = ' 7, abc-123 ,';
    assert.equal(testAdUser(7), true);
    assert.equal(testAdUser('abc-123'), true);
    assert.equal(testAdUser(8), false);
    assert.equal(testAdUser(null), false);
    assert.equal(testAdUser(''), false);
  } finally { if (was == null) delete process.env.TEST_AD_USERS; else process.env.TEST_AD_USERS = was; }
});
