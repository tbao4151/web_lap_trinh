// Manual integration gate for a DISPOSABLE Supabase project only.
// No npm packages; run with Node.js 22+. Never run against production.
// Actual Auth JWTs are sent to PostgREST, not simulated PostgreSQL GUCs.
import assert from 'node:assert/strict';

const required = (name) => {
  const value = process.env[name];
  assert(value, `Missing ${name}`);
  return value;
};
const confirmation = required('ALGOACADEMY_DISPOSABLE_CONFIRM');
const local = confirmation === 'I_CONFIRM_EPHEMERAL_LOOPBACK';
assert(local || confirmation === 'I_CONFIRM_DISPOSABLE_PROJECT', 'Explicit disposable-target confirmation required');
const url = new URL(required('SUPABASE_TEST_URL'));
assert(url.pathname === '/' && !url.username && !url.password && !url.search && !url.hash, 'Supply only a project root URL');
const expectedHost = required('SUPABASE_TEST_EXPECTED_HOST');
assert.equal(url.hostname, expectedHost, 'Target host does not match the reviewed disposable project');
if (local) {
  assert(url.origin === 'http://127.0.0.1:54321', 'Local mode is restricted to the ephemeral IPv4 loopback API');
} else {
  assert(url.protocol === 'https:' && !url.port, 'Hosted mode requires HTTPS on the default port');
  assert.match(url.hostname, /^[a-z0-9-]+\.supabase\.co$/, 'Expected a Supabase project hostname');
}
// Use the legacy anon JWT key for an explicit anonymous Authorization header.
const apiKey = required('SUPABASE_TEST_ANON_KEY');
assert.equal(apiKey.split('.').length, 3, 'Expected legacy JWT anon key (not a publishable key)');
const anonClaims = JSON.parse(Buffer.from(apiKey.split('.')[1], 'base64url').toString('utf8'));
assert.equal(anonClaims.role, 'anon', 'Refusing a service_role or non-anon API key');
assert((local ? ['supabase', 'supabase-demo'] : ['supabase']).includes(anonClaims.iss), 'Unexpected legacy anon key issuer');
if (!local) assert.equal(anonClaims.ref, url.hostname.split('.')[0], 'Anon key project ref mismatch');
const tokenA = required('SUPABASE_TEST_JWT_A');
const tokenB = required('SUPABASE_TEST_JWT_B');
const decode = (token) => {
  const parts = token.split('.');
  assert.equal(parts.length, 3, 'Expected a three-part JWT');
  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  assert.match(payload.sub ?? '', /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i);
  assert.equal(payload.role, 'authenticated', 'Both tokens must belong to authenticated users');
  assert(payload.exp > Date.now() / 1000 + 60, 'JWT must not be expired or about to expire');
  return payload;
};
const a = decode(tokenA);
const b = decode(tokenB);
assert.notEqual(a.sub, b.sub, 'Two distinct Auth users are required');
assert.equal(a.iss, b.iss, 'JWT issuers must match');
// A substring check could accept a different project whose ref contains this ref.
// Supabase Auth access tokens use the exact GoTrue issuer for their project.
const expectedIssuer = new URL('auth/v1', url).toString().replace(/\/$/, '');
assert((local ? [expectedIssuer, 'http://localhost:54321/auth/v1'] : [expectedIssuer]).includes(a.iss), 'JWT issuer must match the disposable project');
const table = new URL('rest/v1/learner_profiles', url);
const request = async (jwt, method, query = '', body) => {
  const endpoint = new URL(table);
  endpoint.search = query;
  const response = await fetch(endpoint, {
    method,
    redirect: 'error',
    headers: {
      apikey: apiKey,
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : { Authorization: `Bearer ${apiKey}` }),
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  return { status: response.status, data };
};
const ok = (r, context) => assert(r.status >= 200 && r.status < 300, `${context}: HTTP ${r.status}`);
const denied = (r, context) => assert(r.status === 401 || r.status === 403, `${context}: expected 401/403, got ${r.status}`);
const rows = (r, context) => {
  ok(r, context);
  assert(Array.isArray(r.data), `${context}: expected rows array`);
  return r.data;
};
const select = (id) => `select=user_id,display_name&user_id=eq.${encodeURIComponent(id)}`;
const labelA = 'RLS integration A';
const labelB = 'RLS integration B';
const owned = new Set();
try {
  // Never mutate profiles that existed before this run.
  assert.equal(rows(await request(tokenA, 'GET', select(a.sub)), 'preflight A').length, 0);
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'preflight B').length, 0);
  const tokenParts = tokenA.split('.');
  tokenParts[2] = (tokenParts[2][0] === 'A' ? 'B' : 'A') + tokenParts[2].slice(1);
  denied(await request(tokenParts.join('.'), 'GET', select(a.sub)), 'tampered JWT signature');
  const anonRead = await request(null, 'GET', 'select=user_id');
  denied(anonRead, 'anon SELECT (table grants are intentionally revoked)');
  // A broken anon INSERT policy could persist a row before the assertion fails.
  // Register cleanup first so even a failed security assertion leaves no test data.
  owned.add(a.sub);
  denied(await request(null, 'POST', '', { user_id: a.sub, display_name: 'anon' }), 'anon INSERT');
  denied(await request(null, 'PATCH', `user_id=eq.${a.sub}`, { display_name: 'anon' }), 'anon UPDATE');
  denied(await request(null, 'DELETE', `user_id=eq.${a.sub}`), 'anon DELETE');

  // Mark ownership before the network request: an insert may commit even if its
  // HTTP response is lost. Cleanup must still attempt to remove that test row.
  owned.add(a.sub);
  ok(await request(tokenA, 'POST', '', { user_id: a.sub, display_name: labelA }), 'A insert');
  assert.equal(rows(await request(tokenA, 'GET', select(a.sub)), 'A read').length, 1);
  assert.equal(rows(await request(tokenB, 'GET', select(a.sub)), 'B read A').length, 0);
  assert.equal(rows(await request(tokenB, 'PATCH', `user_id=eq.${a.sub}`, { display_name: 'spoof' }), 'B update A').length, 0);
  assert.equal(rows(await request(tokenB, 'DELETE', `user_id=eq.${a.sub}`), 'B delete A').length, 0);
  // A zero-row response alone is insufficient: verify B's denied mutations
  // did not alter or remove A's profile before A performs its own update.
  const afterCrossUserWrites = rows(await request(tokenA, 'GET', select(a.sub)), 'A unchanged after B writes');
  assert.equal(afterCrossUserWrites.length, 1);
  assert.equal(afterCrossUserWrites[0].display_name, labelA);
  denied(await request(tokenB, 'POST', '', { user_id: a.sub, display_name: 'spoof' }), 'B insert A');
  assert.equal(rows(await request(tokenA, 'PATCH', `user_id=eq.${a.sub}`, { display_name: 'updated A' }), 'A update').length, 1);
  const updatedA = rows(await request(tokenA, 'GET', select(a.sub)), 'A persisted own update');
  assert.equal(updatedA.length, 1);
  assert.equal(updatedA[0].display_name, 'updated A');

  // B has no row yet: a rejected reassignment cannot be explained by duplicate PK.
  owned.add(b.sub);
  denied(await request(tokenA, 'PATCH', `user_id=eq.${a.sub}`, { user_id: b.sub }), 'A ownership reassignment');
  // Verify both sides after rejection; a failed response alone does not prove
  // that the primary key and row ownership remained unchanged.
  assert.equal(rows(await request(tokenA, 'GET', select(a.sub)), 'A retained after rejected reassignment').length, 1);
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'B still absent after rejected reassignment').length, 0);

  // Test unauthorized INSERT before B's row exists: a duplicate-key error
  // against an existing row would otherwise mask a broken WITH CHECK policy.
  // Register B for cleanup before the request in case a broken policy inserts it.
  owned.add(b.sub);
  denied(await request(tokenA, 'POST', '', { user_id: b.sub, display_name: 'spoof B' }), 'A insert B before B exists');
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'B absent after A insert attempt').length, 0);
  ok(await request(tokenB, 'POST', '', { user_id: b.sub, display_name: labelB }), 'B insert');
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'B read').length, 1);
  assert.equal(rows(await request(tokenA, 'GET', select(b.sub)), 'A read B').length, 0);
  // Exercise the symmetric direction after B owns a real row, not just A's row.
  assert.equal(rows(await request(tokenA, 'PATCH', `user_id=eq.${b.sub}`, { display_name: 'spoof B' }), 'A update B').length, 0);
  assert.equal(rows(await request(tokenA, 'DELETE', `user_id=eq.${b.sub}`), 'A delete B').length, 0);
  const bAfterCrossUserWrites = rows(await request(tokenB, 'GET', select(b.sub)), 'B unchanged after A writes');
  assert.equal(bAfterCrossUserWrites.length, 1);
  assert.equal(bAfterCrossUserWrites[0].display_name, labelB);
  assert.equal(rows(await request(tokenB, 'PATCH', `user_id=eq.${b.sub}`, { display_name: 'updated B' }), 'B update').length, 1);
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'B persisted own update')[0].display_name, 'updated B');
  // Once B's primary key exists, PostgreSQL may reject reassignment with
  // either an RLS denial (403) or a unique-key conflict (409). Neither is success.
  const occupiedReassignment = await request(tokenA, 'PATCH', `user_id=eq.${a.sub}`, { user_id: b.sub });
  assert(
    [401, 403, 409].includes(occupiedReassignment.status),
    `A ownership reassignment to occupied B: expected 401/403/409, got HTTP ${occupiedReassignment.status}`,
  );
  assert.equal(rows(await request(tokenA, 'GET', select(a.sub)), 'A retains own profile').length, 1);
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'B retains own profile').length, 1);

  assert.equal(rows(await request(tokenB, 'DELETE', `user_id=eq.${b.sub}`), 'B delete').length, 1);
  assert.equal(rows(await request(tokenB, 'GET', select(b.sub)), 'B absent after delete').length, 0);
  owned.delete(b.sub);
  assert.equal(rows(await request(tokenA, 'DELETE', `user_id=eq.${a.sub}`), 'A delete').length, 1);
  assert.equal(rows(await request(tokenA, 'GET', select(a.sub)), 'A absent after delete').length, 0);
  owned.delete(a.sub);
  console.log('PASS: disposable Supabase PostgREST JWT owner-isolation checks');
} finally {
  // Best-effort cleanup with the *same* user's JWT; never use service_role.
  for (const [id, jwt] of [[a.sub, tokenA], [b.sub, tokenB]]) {
    if (!owned.has(id)) continue;
    try {
      const r = await request(jwt, 'DELETE', `user_id=eq.${id}`);
      if (r.status >= 300) console.error(`Cleanup requires manual review for test user ${id}: HTTP ${r.status}`);
    } catch { console.error(`Cleanup requires manual review for test user ${id}`); }
  }
}
