import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePrincipal, hasRole } from '../src/server/auth/principal.ts';

const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';
const verified = (extra = {}) => ({ kind: 'verified', userId: A, isAnonymous: false, ...extra });
const deps = (identity = verified(), grants = []) => ({
  verifyIdentity: async () => identity,
  readElevatedGrants: async () => grants,
});
const unavailable = { kind: 'unavailable' };
const guest = { kind: 'unauthenticated' };

test('guest and anonymous sign-in never read the role registry', async () => {
  for (const identity of [guest, verified({ isAnonymous: true })]) {
    let calls = 0;
    const result = await resolvePrincipal({
      verifyIdentity: async () => identity,
      readElevatedGrants: async () => { calls++; return []; },
    });
    assert.deepEqual(result, guest);
    assert.equal(calls, 0);
    assert.equal(hasRole(result, 'learner'), false);
  }
});

test('failed verification, malformed identity, or missing anonymous flag fail closed', async () => {
  for (const identity of [unavailable, verified({ userId: 'bad' }), verified({ isAnonymous: undefined })]) {
    const result = await resolvePrincipal(deps(identity, [{ user_id: A, role: 'admin' }]));
    assert.deepEqual(result, unavailable);
    assert.equal(hasRole(result, 'admin'), false);
  }
  assert.deepEqual(await resolvePrincipal({ ...deps(), verifyIdentity: async () => { throw new Error('secret'); } }), unavailable);
});

test('verified learner ignores metadata and demo role spoofing', async () => {
  const result = await resolvePrincipal(deps(verified({ user_metadata: { role: 'admin' }, role: 'teacher' })));
  assert.deepEqual(result, { kind: 'authenticated', principal: { userId: A, roles: ['learner'] } });
  assert.equal(hasRole(result, 'learner'), true);
  assert.equal(hasRole(result, 'teacher'), false);
  assert.equal(hasRole(result, 'admin'), false);
});

test('lookup uses only the verified identity and returns an immutable minimal principal', async () => {
  let requested;
  const result = await resolvePrincipal({
    verifyIdentity: async () => verified({ userId: A.toUpperCase() }),
    readElevatedGrants: async (id) => { requested = id; return [{ user_id: id, role: 'admin' }, { user_id: id, role: 'teacher' }]; },
  });
  assert.equal(requested, A);
  assert.deepEqual(result, { kind: 'authenticated', principal: { userId: A, roles: ['learner','teacher','admin'] } });
  assert(Object.isFrozen(result.principal));
  assert(Object.isFrozen(result.principal.roles));
});

test('teacher and admin require independent grants', async () => {
  const t = await resolvePrincipal(deps(verified(), [{ user_id: A, role: 'teacher' }]));
  const a = await resolvePrincipal(deps(verified(), [{ user_id: A, role: 'admin' }]));
  assert.equal(hasRole(t, 'teacher'), true);
  assert.equal(hasRole(t, 'admin'), false);
  assert.equal(hasRole(a, 'admin'), true);
  assert.equal(hasRole(a, 'teacher'), false);
});

test('malformed, cross-account, unknown or duplicate grants are errors, not successful authorization', async () => {
  for (const rows of [
    null, {}, [null], [{ user_id: B, role: 'admin' }],
    [{ user_id: A, role: 'owner' }], [{ role: 'admin' }],
    [{ user_id: A, role: 'admin' }, { user_id: A, role: 'admin' }],
  ]) {
    const result = await resolvePrincipal(deps(verified(), rows));
    assert.deepEqual(result, unavailable);
    assert.equal(hasRole(result, 'learner'), false);
    assert.equal(hasRole(result, 'admin'), false);
  }
});

test('registry outage never becomes a verified learner', async () => {
  const result = await resolvePrincipal({ ...deps(), readElevatedGrants: async () => { throw new Error('private'); } });
  assert.deepEqual(result, unavailable);
});

test('fresh lookups observe role revocation even for the same verified identity', async () => {
  let rows = [{ user_id: A, role: 'teacher' }];
  let reads = 0;
  const adapter = { verifyIdentity: async () => verified(), readElevatedGrants: async () => { reads++; return rows; } };
  assert.equal(hasRole(await resolvePrincipal(adapter), 'teacher'), true);
  rows = [];
  assert.equal(hasRole(await resolvePrincipal(adapter), 'teacher'), false);
  assert.equal(reads, 2);
});

test('concurrent requests do not share grants or identities', async () => {
  const [first, second] = await Promise.all([
    resolvePrincipal(deps(verified(), [{ user_id: A, role: 'admin' }])),
    resolvePrincipal(deps(verified({ userId: B }), [{ user_id: B, role: 'teacher' }])),
  ]);
  assert.equal(first.principal.userId, A);
  assert.equal(second.principal.userId, B);
  assert.equal(hasRole(first, 'teacher'), false);
  assert.equal(hasRole(second, 'admin'), false);
});
