// Owner accounts that always get Google's test ads in the Android app, so the developer's own play is never counted as ad traffic.
// TEST_AD_USERS (optional, Cloudflare dashboard): comma-separated user ids from the users table. Not a secret.
export function testAdUser(id) {
  const list = String(process.env.TEST_AD_USERS || '').split(',').map(s => s.trim()).filter(Boolean);
  return id != null && list.includes(String(id));
}
