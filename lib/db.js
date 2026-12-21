import { neon, neonConfig } from '@neondatabase/serverless';
import { env } from './env.js';
let _sql;
// Tagged-template client: every value is sent as a bound parameter, never concatenated into SQL.
// NEON_FETCH_ENDPOINT is only for local testing against a stand-in database; it is never set in production.
export function sql() {
  if (!_sql) {
    if (process.env.NEON_FETCH_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT;
    _sql = neon(env('DATABASE_URL'));
  }
  return _sql;
}
