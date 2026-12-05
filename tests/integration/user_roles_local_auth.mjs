// Real Auth/PostgREST role gate. Only a disposable, unlinked loopback stack.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

assert(process.env.ALGOACADEMY_LOCAL_CI === 'I_CONFIRM_EPHEMERAL_LOOPBACK', 'Local confirmation required');
assert(process.argv[2], 'Local CLI status file required');
const raw = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const status = raw.env ?? raw;
const origin = 'http://127.0.0.1:54321';
const reported = new URL(status.API_URL);
assert(['http://127.0.0.1:54321', 'http://localhost:54321'].includes(reported.origin)
  && reported.pathname === '/' && !reported.username && !reported.password && !reported.search && !reported.hash,
  'Refusing a non-local API target');
const claims = (token) => {
  assert(typeof token === 'string' && token.split('.').length === 3, 'Expected local JWT');
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
};
const anon = status.ANON_KEY;
const adminKey = status.SERVICE_ROLE_KEY;
assert(claims(anon).role === 'anon' && claims(adminKey).role === 'service_role', 'Wrong local fixture keys');

async function request(path, method, key, jwt, body) {
  const endpoint = new URL(path, origin);
  assert(endpoint.origin === origin, 'Refusing remote request');
  const res = await fetch(endpoint, {
    method, redirect: 'error',
    headers: { apikey: key, Authorization: 'Bearer ' + jwt,
      'Content-Type': 'application/json', Prefer: 'return=representation' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  const rawBody = await res.text();
  let data;
  try { data = rawBody ? JSON.parse(rawBody) : null; } catch { data = null; }
  return { status: res.status, ok: res.ok, data };
}
async function ok(path, method, key, jwt, body) {
  const r = await request(path, method, key, jwt, body);
  assert(r.ok, method + ' ' + new URL(path, origin).pathname + ': HTTP ' + r.status);
  return r.data;
}
async function denied(path, method, key, jwt, body) {
  const r = await request(path, method, key, jwt, body);
  assert([401,403].includes(r.status), method + ' ' + new URL(path, origin).pathname + ': expected 401/403, got ' + r.status);
}
function localSQL(sql) {
  // No hosted URL, inherited PG connection variables, passwords in arguments, or raw output.
  const r = spawnSync('psql', ['-X','-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-Atq'], {
    input: sql, encoding: 'utf8', timeout: 15000,
    env: { PATH: process.env.PATH, PGPASSWORD: 'postgres' },
  });
  assert(r.status === 0, 'Local privileged fixture SQL failed');
  return r.stdout.trim();
}
const fixtures = [];
const admin = (path, method, body) => ok(path, method, adminKey, adminKey, body);
const rolePath = '/rest/v1/user_roles';
const filter = (f) => '?user_id=eq.' + f.id;
async function signIn(f) {
  const s = await ok('/auth/v1/token?grant_type=password','POST',anon,anon,{email:f.email,password:f.password});
  assert(s?.user?.id === f.id && claims(s.access_token).sub === f.id && claims(s.access_token).role === 'authenticated',
    'Auth session mismatch');
  f.token = s.access_token;
}
async function createFixture(label) {
  const email = 'algoacademy-role-' + label + '-' + randomUUID() + '@example.com';
  const password = randomBytes(24).toString('hex');
  const u = await admin('/auth/v1/admin/users','POST',{email,password,email_confirm:true});
  const id = u?.id ?? u?.user?.id;
  assert(typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id), 'Invalid Auth fixture ID');
  const f = {id,email,password,token:null,deleted:false};
  fixtures.push(f);
  await signIn(f);
  return f;
}
async function removeFixture(f) {
  if (f.token) {
    await ok('/auth/v1/logout?scope=global','POST',anon,f.token);
    f.token = null;
  }
  await admin('/auth/v1/admin/users/'+f.id,'DELETE');
  f.deleted = true;
}
async function lookup(f) {
  const rows = await admin(rolePath + filter(f) + '&select=role,assigned_by','GET');
  assert(Array.isArray(rows), 'Role lookup expected rows');
  return rows;
}
function grantTeacher(f, by) {
  localSQL("insert into public.user_roles(user_id,role,assigned_by) values ('"+f.id+"','teacher','"+by.id+"');");
}
let cleanupFailed = false;
let primaryFailure = false;
let stage = 'fixture initialization';
try {
  assert(localSQL("select (select count(*) from auth.users) || ':' || (select count(*) from public.user_roles) || ':' || (select count(*) from algoacademy_private.role_assignment_audit);") === '0:0:0', 'Expected empty disposable database');
  const a = await createFixture('a');
  const b = await createFixture('b');
  assert(a.id !== b.id, 'Expected distinct Auth users');

  stage = 'signed JWT metadata spoof';
  // Spoof a role through the actual user-editable Auth metadata endpoint.
  await ok('/auth/v1/user','PUT',anon,a.token,{data:{role:'admin'}});
  await signIn(a);
  assert(claims(a.token).user_metadata?.role === 'admin', 'Expected user-editable metadata in signed JWT');
  assert((await lookup(a)).length === 0, 'User metadata must not create trusted grants');

  stage = 'client privilege denial';
  for (const [key,jwt] of [[anon,anon],[anon,a.token],[anon,b.token]]) {
    await denied(rolePath+'?select=role','GET',key,jwt);
    await denied(rolePath,'POST',key,jwt,{user_id:a.id,role:'admin'});
    await denied(rolePath+filter(b),'PATCH',key,jwt,{role:'admin'});
    await denied(rolePath+filter(b),'DELETE',key,jwt);
  }
  stage = 'trusted grant and service privilege denial';
  grantTeacher(b,a);
  assert((await lookup(a)).length === 0, 'A must remain learner');
  let rows = await lookup(b);
  assert(rows.length === 1 && rows[0].role === 'teacher' && rows[0].assigned_by === a.id, 'Trusted grant not visible');
  // A real teacher session cannot read or alter the registry directly either.
  await denied(rolePath+filter(b),'GET',anon,b.token);
  await denied(rolePath,'POST',adminKey,adminKey,{user_id:a.id,role:'admin'});
  await denied(rolePath+filter(b),'PATCH',adminKey,adminKey,{role:'admin'});
  await denied(rolePath+filter(b),'DELETE',adminKey,adminKey);
  assert((await lookup(b)).length === 1, 'Denied service write changed grant');

  stage = 'fresh revocation lookup';
  const previousToken = b.token;
  localSQL("delete from public.user_roles where user_id='"+b.id+"' and role='teacher';");
  assert((await lookup(b)).length === 0, 'Revocation not visible to fresh server lookup');
  const stillValid = await ok('/auth/v1/user','GET',anon,previousToken);
  assert(stillValid?.id === b.id, 'Expected previously issued Auth JWT to remain valid');
  // This proves the registry changes immediately, not that an application guard is already wired.
  stage = 'real Auth grantor deletion';
  grantTeacher(b,a);
  await removeFixture(a);
  rows = await lookup(b);
  assert(rows.length === 1 && rows[0].role === 'teacher' && rows[0].assigned_by === null,
    'Real Auth deletion failed to clear grant provenance or changed B grant');
  stage = 'real Auth grantee deletion';
  await removeFixture(b);
  stage = 'audit and cleanup verification';
  assert(localSQL("select (select count(*) from auth.users) || ':' || (select count(*) from public.user_roles) || ':' || (select count(*) from algoacademy_private.role_assignment_audit);") === '0:0:5', 'Auth deletion/cascade or audit count failed');
  assert(localSQL("select string_agg(operation || ':' || n, ',' order by operation) from (select operation,count(*) n from algoacademy_private.role_assignment_audit group by operation) s;") === 'DELETE:2,INSERT:2,UPDATE:1', 'Unexpected audit event types');
  console.log('PASS: real signed JWT metadata spoof, client/service denial, fresh revocation lookup, Auth FK cascade, audit and cleanup');
} catch (error) {
  primaryFailure = true;
  console.error('Primary failure stage: ' + stage);
  throw error;
} finally {
  for (const f of fixtures) {
    if (f.deleted) continue;
    try { await removeFixture(f); }
    catch {
      cleanupFailed = true;
      try { await admin('/auth/v1/admin/users/'+f.id,'DELETE'); f.deleted = true; } catch {}
    }
  }
  if (cleanupFailed) {
    console.error('Fixture cleanup failed; discard disposable stack');
    if (!primaryFailure) throw new Error('Fixture cleanup failed');
  }
}
