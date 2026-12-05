// Ephemeral loopback-only Auth/PostgREST fixture. No hosted project, no real keys.
// Input is a private status JSON file emitted by the local Supabase CLI.
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

assert.equal(process.env.ALGOACADEMY_LOCAL_CI, 'I_CONFIRM_EPHEMERAL_LOOPBACK',
  'Run only inside a disposable local stack');
assert(process.argv[2], 'Missing local CLI status file');
const raw = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const status = raw.env ?? raw;
const origin = 'http://127.0.0.1:54321';
const reported = new URL(status.API_URL);
assert(['http://127.0.0.1:54321', 'http://localhost:54321'].includes(reported.origin)
  && reported.pathname === '/' && !reported.username && !reported.password
  && !reported.search && !reported.hash, 'Refusing a non-local API target');

const anonKey = status.ANON_KEY;
const fixtureAdminKey = status.SERVICE_ROLE_KEY;
function role(key) {
  assert(typeof key === 'string' && key.split('.').length === 3, 'Missing local legacy key');
  return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8')).role;
}
assert(role(anonKey) === 'anon', 'Expected local anon key');
assert(role(fixtureAdminKey) === 'service_role', 'Expected local fixture admin key');

async function request(path, method, key, jwt, body) {
  const endpoint = new URL(path, origin);
  assert.equal(endpoint.origin, origin, 'Refusing a non-local request');
  const res = await fetch(endpoint, {
    method, redirect: 'error',
    headers: {
      apikey: key, Authorization: 'Bearer ' + jwt,
      'Content-Type': 'application/json', Prefer: 'return=representation',
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  // Never include response bodies, keys, passwords or tokens in assertion messages.
  assert(res.ok, method + ' ' + endpoint.pathname + ': HTTP ' + res.status);
  const bodyText = await res.text();
  return bodyText ? JSON.parse(bodyText) : null;
}

const fixtures = [];
const admin = (path, method, body) => request(path, method, fixtureAdminKey, fixtureAdminKey, body);
async function createFixture(label) {
  const email = 'algoacademy-' + label + '-' + randomUUID() + '@example.com';
  const password = randomBytes(24).toString('hex');
  const created = await admin('/auth/v1/admin/users', 'POST', { email, password, email_confirm: true });
  const id = created?.id ?? created?.user?.id;
  assert(typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id), 'Missing fixture Auth user ID');
  const fixture = { id, token: null, deleted: false };
  fixtures.push(fixture);
  const session = await request('/auth/v1/token?grant_type=password', 'POST', anonKey, anonKey, { email, password });
  assert(session?.user?.id === id && typeof session.access_token === 'string', 'Auth session did not match fixture user');
  fixture.token = session.access_token;
  return fixture;
}
async function removeFixture(f) {
  // Revoke Auth refresh sessions before deleting the disposable user.
  if (f.token) {
    await request('/auth/v1/logout?scope=global', 'POST', anonKey, f.token);
    f.token = null;
  }
  await admin('/auth/v1/admin/users/' + f.id, 'DELETE');
  f.deleted = true;
}
const own = (f, method, suffix = '', body) => request('/rest/v1/learner_profiles' + suffix, method, anonKey, f.token, body);
let cleanupFailed = false;
try {
  const a = await createFixture('a');
  const b = await createFixture('b');
  assert(a.id !== b.id, 'Two independent Auth users required');
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./learner_profiles_postgrest.mjs', import.meta.url))], {
    env: {
      ALGOACADEMY_DISPOSABLE_CONFIRM: 'I_CONFIRM_EPHEMERAL_LOOPBACK',
      SUPABASE_TEST_URL: origin,
      SUPABASE_TEST_EXPECTED_HOST: '127.0.0.1',
      SUPABASE_TEST_ANON_KEY: anonKey,
      SUPABASE_TEST_JWT_A: a.token,
      SUPABASE_TEST_JWT_B: b.token,
    },
    stdio: 'inherit', timeout: 180000,
  });
  assert(result.status === 0, 'Real JWT/PostgREST integration gate failed');
  await own(a, 'POST', '', { user_id: a.id, display_name: 'Cascade A' });
  await own(b, 'POST', '', { user_id: b.id, display_name: 'Cascade B' });
  await removeFixture(a);
  const bRows = await own(b, 'GET', '?select=user_id,display_name');
  assert(Array.isArray(bRows) && bRows.length === 1 && bRows[0].user_id === b.id
    && bRows[0].display_name === 'Cascade B', 'Deleting A affected B or exposed another profile');
  // Both profiles are deliberately left for FK cascade, not manually deleted.
  await removeFixture(b);
  console.log('PASS: real Auth user creation, password sign-in, signed JWT isolation, and Auth deletion');
} finally {
  for (const f of fixtures) {
    if (f.deleted) continue;
    try { await removeFixture(f); }
    catch {
      // Even if logout failed, still attempt to remove the local Auth fixture.
      try { await admin('/auth/v1/admin/users/' + f.id, 'DELETE'); f.deleted = true; }
      catch { cleanupFailed = true; }
      cleanupFailed = true;
    }
  }
  assert(!cleanupFailed, 'Local fixture cleanup required; discard the disposable stack');
}
