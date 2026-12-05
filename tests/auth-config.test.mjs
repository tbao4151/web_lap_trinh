import test from 'node:test';
import assert from 'node:assert/strict';
import { readAuthConfig } from '../src/server/auth/config.ts';

const ref = 'unjiqrhdwoujvyobukjh';
const hosted = {ALGOACADEMY_REAL_AUTH:'true',ALGOACADEMY_AUTH_PROJECT_REF:ref,NEXT_PUBLIC_SUPABASE_URL:'https://'+ref+'.supabase.co',ALGOACADEMY_AUTH_ORIGIN:'https://preview.example.com',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture',SUPABASE_SECRET_KEY:'sb_secret_fixture'};
const token = role => 'x.'+Buffer.from(JSON.stringify({role})).toString('base64url')+'.x';
const local = {...hosted,ALGOACADEMY_AUTH_TEST_LOOPBACK:'true',ALGOACADEMY_AUTH_PROJECT_REF:'local',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',ALGOACADEMY_AUTH_ORIGIN:'http://127.0.0.1:3000',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:token('anon'),SUPABASE_SECRET_KEY:token('service_role')};
test('default and Vercel production keep the Development pilot off',()=>{
  assert.equal(readAuthConfig({}).kind,'disabled');
  assert.equal(readAuthConfig({...hosted,VERCEL_ENV:'production'}).kind,'disabled');
});
test('hosted config requires reviewed exact project and HTTPS origin',()=>{
  assert.equal(readAuthConfig(hosted).kind,'ready');
  for(const change of [{NEXT_PUBLIC_SUPABASE_URL:'https://other.supabase.co'},{ALGOACADEMY_AUTH_ORIGIN:'https://preview.example.com/path'},{ALGOACADEMY_AUTH_ORIGIN:'http://preview.example.com'},{SUPABASE_SECRET_KEY:'sb_publishable_fixture'},{NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_secret_fixture'}])assert.equal(readAuthConfig({...hosted,...change}).kind,'invalid');
});
test('legacy keys and HTTP are allowed only for explicit exact loopback outside Vercel',()=>{
  assert.equal(readAuthConfig(local).kind,'ready');
  for(const change of [{VERCEL:'1'},{VERCEL_ENV:'preview'},{ALGOACADEMY_AUTH_TEST_LOOPBACK:'false'},{NEXT_PUBLIC_SUPABASE_URL:'http://localhost:54321'},{SUPABASE_SECRET_KEY:token('anon')}])assert.equal(readAuthConfig({...local,...change}).kind,'invalid');
});
