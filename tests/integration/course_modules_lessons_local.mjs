// Disposable local stack only; real Auth users and JWTs, not simulated claims.
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

assert.equal(process.env.ALGOACADEMY_LOCAL_CI,'I_CONFIRM_EPHEMERAL_LOOPBACK');
assert(process.argv[2],'Missing local status file');
const raw=JSON.parse(readFileSync(process.argv[2],'utf8')),cfg=raw.env??raw;
const origin='http://127.0.0.1:54321',reported=new URL(cfg.API_URL);
assert(['http://127.0.0.1:54321','http://localhost:54321'].includes(reported.origin) && reported.pathname==='/' && !reported.username && !reported.password && !reported.search && !reported.hash);
const anon=cfg.ANON_KEY,service=cfg.SERVICE_ROLE_KEY;
const jwtClaims=t=>JSON.parse(Buffer.from(t.split('.')[1],'base64url').toString('utf8'));
assert(jwtClaims(anon).role==='anon'&&jwtClaims(service).role==='service_role');
function sql(input){
  const r=spawnSync('psql',['-X','-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres','-Atq','-v','ON_ERROR_STOP=1'],{input,encoding:'utf8',timeout:15000,env:{PATH:process.env.PATH,PGPASSWORD:'postgres'}});
  assert(r.status===0,'Disposable SQL failed');return r.stdout.trim();
}
const countQuery="select (select count(*) from auth.users)||':'||(select count(*) from public.cp_courses)||':'||(select count(*) from public.course_modules)||':'||(select count(*) from public.lessons);";
async function request(path,method,key,jwt,body){
  const url=new URL(path,origin);assert.equal(url.origin,origin);
  const res=await fetch(url,{method,redirect:'error',headers:{apikey:key,Authorization:'Bearer '+jwt,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000)});
  const rawBody=await res.text();let data;try{data=rawBody?JSON.parse(rawBody):null}catch{data=null}
  return {status:res.status,ok:res.ok,data};
}
const admin=(path,method,body)=>request(path,method,service,service,body);
const users=[];
async function user(label,role){
  const email='algoacademy-b005-'+label+'-'+randomUUID()+'@example.com',password=randomBytes(24).toString('hex');
  const result=await admin('/auth/v1/admin/users','POST',{email,password,email_confirm:true,user_metadata:{role}});
  assert(result.ok,'Auth fixture creation failed');
  const id=result.data?.id??result.data?.user?.id;
  assert(typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id),'Invalid fixture ID');
  const f={id};users.push(f);
  const session=await request('/auth/v1/token?grant_type=password','POST',anon,anon,{email,password});
  assert(session.ok&&session.data?.user?.id===id,'Auth sign-in failed');
  f.jwt=session.data.access_token;assert(jwtClaims(f.jwt).sub===id&&jwtClaims(f.jwt).role==='authenticated'&&jwtClaims(f.jwt).user_metadata?.role===role,'Expected signed user metadata');
  return f;
}
async function rows(path,jwt=anon,key=anon){
  const result=await request(path,'GET',key,jwt);
  assert(result.ok&&Array.isArray(result.data),'GET '+path+' failed: '+result.status);
  return result.data;
}
const m1='20000000-0000-4000-8000-000000000001',m2='20000000-0000-4000-8000-000000000004',c1='10000000-0000-4000-8000-000000000001',c2='10000000-0000-4000-8000-000000000002',l1='30000000-0000-4000-8000-000000000001';
let stage='preflight',failed=false,seeded=false;
try{
  assert.equal(sql(countQuery),'0:0:0:0','Expected clean disposable stack');
  stage='fixtures';
  const a=await user('a','admin'),b=await user('b','teacher');
  const fixture=readFileSync(new URL('../sql/course_modules_lessons_fixture.sql',import.meta.url),'utf8').replaceAll('00000000-0000-4000-8000-0000000000a1',a.id).replaceAll('00000000-0000-4000-8000-0000000000b1',b.id);
  sql('begin;\n'+fixture+'\ncommit;');seeded=true;
  stage='direct and embedded published-only visibility';
  for(const jwt of [anon,a.jwt,b.jwt]){
    const mods=await rows('/rest/v1/course_modules?select=id&order=id',jwt);
    assert.deepEqual(mods,[{id:m1},{id:m2}]);
    const lessons=await rows('/rest/v1/lessons?select=slug&order=slug',jwt);
    assert.deepEqual(lessons,[{slug:'b005-visible-cpp'},{slug:'b005-visible-python'}]);
    assert.deepEqual(await rows('/rest/v1/lessons?select=id&slug=eq.b005-hidden-course-draft',jwt),[]);
    assert.deepEqual(await rows('/rest/v1/lessons?select=id&slug=eq.b005-hidden-module-draft',jwt),[]);
    const embedded=await rows('/rest/v1/cp_courses?select=slug,course_modules(id,lessons(slug))&order=slug',jwt);
    assert.deepEqual(embedded,[{slug:'b005-cpp',course_modules:[{id:m1,lessons:[{slug:'b005-visible-cpp'}]}]},{slug:'b005-python',course_modules:[{id:m2,lessons:[{slug:'b005-visible-python'}]}]}]);
    stage='full client write matrix';
    for(const [path,method,body] of [
      ['/rest/v1/course_modules','POST',{course_id:c1,title:'Forbidden module',position:9}],
      ['/rest/v1/course_modules?id=eq.'+m1,'PATCH',{course_id:c2}],
      ['/rest/v1/course_modules?id=eq.'+m1,'DELETE'],
      ['/rest/v1/lessons','POST',{module_id:m1,slug:'forbidden-test',title:'Forbidden lesson',position:9}],
      ['/rest/v1/lessons?id=eq.'+l1,'PATCH',{module_id:m2}],
      ['/rest/v1/lessons?id=eq.'+l1,'DELETE'],
    ]){
      const r=await request(path,method,anon,jwt,body);
      assert([401,403].includes(r.status),method+' denied expected: HTTP '+r.status);
    }
  }
  assert.equal((await rows('/rest/v1/course_modules?select=id',service,service)).length,6);
  assert.equal((await rows('/rest/v1/lessons?select=id',service,service)).length,8);
  stage='ancestor changes';
  sql("update public.cp_courses set status='archived' where id='"+c1+"';");
  assert.deepEqual(await rows('/rest/v1/lessons?select=slug',b.jwt),[{slug:'b005-visible-python'}]);
  sql("update public.course_modules set status='draft' where id='"+m2+"';");
  assert.deepEqual(await rows('/rest/v1/lessons?select=slug',a.jwt),[]);
  console.log('PASS: real JWT direct/nested RLS, client write matrix, metadata spoof, fresh ancestor visibility');
}catch(error){failed=true;console.error('Integration failure stage: '+stage);throw error}
finally{
  try{
    if(seeded)sql("begin; delete from public.lessons where slug like 'b005-%'; delete from public.course_modules where course_id in (select id from public.cp_courses where slug like 'b005-%'); delete from public.cp_courses where slug like 'b005-%'; commit;");
    for(const f of users){
      if(f.jwt){const logout=await request('/auth/v1/logout?scope=global','POST',anon,f.jwt);assert(logout.ok,'Fixture logout failed')}
      const removed=await admin('/auth/v1/admin/users/'+f.id,'DELETE');assert(removed.ok,'Fixture delete failed');
    }
    assert.equal(sql(countQuery),'0:0:0:0','Fixtures remained');
    console.log('PASS: B005 fixture cleanup');
  }catch(error){console.error('Fixture cleanup failed; discard stack');if(!failed)throw error}
}
