// Disposable local stack only; real Auth users and JWTs, not simulated claims.
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';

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
const countQuery="select (select count(*) from auth.users)||':'||(select count(*) from public.cp_courses)||':'||(select count(*) from public.course_modules)||':'||(select count(*) from public.lessons)||':'||(select count(*) from public.lesson_blocks)||':'||(select count(*) from algoacademy_private.lesson_teacher_notes);";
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
let stage='preflight',failed=false,seeded=false,server;
try{
  assert.equal(sql(countQuery),'0:0:0:0:0:0','Expected clean disposable stack');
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
  stage='B006 fixtures and access matrix';
  const blockFixture=readFileSync(new URL('../sql/lesson_blocks_fixture.sql',import.meta.url),'utf8');
  sql('begin;\n'+blockFixture+'\ncommit;');
  const l2='30000000-0000-4000-8000-000000000006';
  for(const jwt of [anon,a.jwt,b.jwt]){
    const blocks=await rows('/rest/v1/lesson_blocks?select=kind,payload&order=position',jwt);
    assert.deepEqual(blocks,[{kind:'text',payload:{text:'Fixture for b005-visible-cpp'}},{kind:'code',payload:{language:'cpp',source:'int main() {}'}},{kind:'callout',payload:{variant:'tip',title:'Complexity',content:'Remember logarithmic time'}}]);
    const closed=await rows('/rest/v1/lesson_blocks?select=id&lesson_id=eq.'+l2,jwt);
    assert.deepEqual(closed,[]);
    const embedded=await rows('/rest/v1/lessons?select=slug,lesson_blocks(kind)&order=slug',jwt);
    assert.equal(embedded.length,2);
    assert.deepEqual(embedded[0].lesson_blocks.map(x=>x.kind).sort(),['callout','code','text']);
    assert.deepEqual(embedded[1].lesson_blocks,[]);
    const privateNote=await request('/rest/v1/lesson_teacher_notes?select=id','GET',anon,jwt);
    assert([401,403,404,406].includes(privateNote.status),'Private note unexpectedly reachable');
    for(const [path,method,body] of [
      ['/rest/v1/lesson_blocks','POST',{lesson_id:l1,position:9,kind:'text',payload:{text:'Fixture'}}],
      ['/rest/v1/lesson_blocks?lesson_id=eq.'+l1,'PATCH',{position:9}],
      ['/rest/v1/lesson_blocks?lesson_id=eq.'+l1,'DELETE'],
      ['/rest/v1/lessons?id=eq.'+l2,'PATCH',{is_preview:true}],
    ]){
      const r=await request(path,method,anon,jwt,body);
      assert([401,403].includes(r.status),'Block write denial expected: '+r.status);
    }
  }
  const privileged=await request('/rest/v1/lesson_blocks?select=id','GET',service,service);
  assert([401,403].includes(privileged.status),'Unexpected privileged block read');
  stage='Next.js preview HTTP';
  server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3000'],{
    stdio:'ignore',
    env:{PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',ALGOACADEMY_REAL_LEARNING:'true',
      ALGOACADEMY_LEARNING_TEST_LOOPBACK:'true',ALGOACADEMY_LEARNING_PROJECT_REF:'local',
      NEXT_PUBLIC_SUPABASE_URL:origin,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:anon},
  });
  const api='http://127.0.0.1:3000/api/v1/learning/preview/';
  async function preview(id){
    const res=await fetch(api+id,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
    assert((res.headers.get('cache-control')||'').includes('no-store'),'Preview response cacheable');
    return {status:res.status,data:await res.json()};
  }
  let ready=false;
  for(let i=0;i<60;i++){
    try{const result=await preview(l1);if(result.status===200){ready=true;break;}}catch{}
    if(server.exitCode!==null)break;
    await new Promise(r=>setTimeout(r,1000));
  }
  assert(ready,'Preview HTTP API did not become ready');
  const result=await preview(l1);
  assert.equal(result.status,200);
  assert.equal(result.data.lesson.id,l1);
  assert.equal(result.data.lesson.blocks.length,3);
  assert.deepEqual(Object.keys(result.data.lesson).sort(),['blocks','id','revision','title']);
  assert.deepEqual(result.data.lesson.blocks.map(b=>b.kind),['text','code','callout']);
  for(const hidden of [l2,'30000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000004','30000000-0000-4000-8000-000000000007','bad-id']){
    assert.equal((await preview(hidden)).status,404,'Hidden lesson available via Next.js');
  }
  sql("update public.lessons set is_preview=false where id='"+l1+"';");
  assert.equal((await preview(l1)).status,404,'Closed preview still available');
  assert.deepEqual(await rows('/rest/v1/lesson_blocks?select=id',b.jwt),[]);
  sql("update public.lessons set is_preview=true where id='"+l1+"';");
  assert.equal((await preview(l1)).status,200);
  console.log('PASS: B006 real JWT and Next.js preview API, write denial, private note isolation, preview closure');
  stage='B007 real preview pages';
  async function page(path){
    const res=await fetch('http://127.0.0.1:3000'+path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
    return {status:res.status,html:await res.text(),cache:res.headers.get('cache-control')||''};
  }
  const indexPage=await page('/hoc-thu');
  assert.equal(indexPage.status,200);
  assert(indexPage.html.includes('data-preview-index')&&indexPage.html.includes('/hoc-thu/'+l1),'Preview list missing real lesson');
  assert(!indexPage.html.includes('/hoc-thu/'+l2),'Closed lesson in preview index');
  const detailPage=await page('/hoc-thu/'+l1);
  assert.equal(detailPage.status,200);
  assert(detailPage.html.includes('data-lesson-preview')&&detailPage.html.includes('Remember logarithmic time'),'Real lesson blocks missing');
  assert(!detailPage.html.includes('Private instructor fixture'),'Private note leaked into page');
  assert(!detailPage.cache.includes('s-maxage='),'Shared caching on preview detail');
  // Markup-looking payload must remain text, never an actual element.
  sql("update public.lesson_blocks set payload=jsonb_build_object('text','<span id=\"aa-fixture-markup\">literal</span>') where lesson_id='"+l1+"' and kind='text';");
  const escaped=await page('/hoc-thu/'+l1);
  assert(escaped.html.includes('&lt;span')&&escaped.html.includes('aa-fixture-markup'),'Escaped text not rendered');
  assert(!escaped.html.includes('<span id="aa-fixture-markup">'),'Raw markup rendered');
  sql("update public.lessons set is_preview=false where id='"+l1+"';");
  const hiddenPage=await page('/hoc-thu/'+l1);
  assert(!hiddenPage.html.includes('data-lesson-preview')&&!hiddenPage.html.includes('Remember logarithmic time'),'Closed lesson rendered');
  const emptyPage=await page('/hoc-thu');
  assert(emptyPage.html.includes('Chưa có bài học thử')&&!emptyPage.html.includes('data-preview-index'),'Empty preview state missing');
  sql("update public.lessons set is_preview=true where id='"+l1+"';");
  console.log('PASS: B007 real preview list, safe lesson rendering, closed/empty states');
  stage='ancestor changes';
  sql("update public.cp_courses set status='archived' where id='"+c1+"';");
  assert.deepEqual(await rows('/rest/v1/lessons?select=slug',b.jwt),[{slug:'b005-visible-python'}]);
  assert.equal((await preview(l1)).status,404,'Archived course content still available');
  assert(!(await page('/hoc-thu/'+l1)).html.includes('data-lesson-preview'),'Archived course rendered in UI');
  sql("update public.course_modules set status='draft' where id='"+m2+"';");
  assert.deepEqual(await rows('/rest/v1/lessons?select=slug',a.jwt),[]);
  console.log('PASS: real JWT direct/nested RLS, client write matrix, metadata spoof, fresh ancestor visibility');
}catch(error){failed=true;console.error('Integration failure stage: '+stage);throw error}
finally{
  if(server)server.kill('SIGTERM');
  try{
    if(seeded)sql("begin; delete from algoacademy_private.lesson_teacher_notes where lesson_id in (select id from public.lessons where slug like 'b005-%'); delete from public.lesson_blocks where lesson_id in (select id from public.lessons where slug like 'b005-%'); delete from public.lessons where slug like 'b005-%'; delete from public.course_modules where course_id in (select id from public.cp_courses where slug like 'b005-%'); delete from public.cp_courses where slug like 'b005-%'; commit;");
    for(const f of users){
      if(f.jwt){const logout=await request('/auth/v1/logout?scope=global','POST',anon,f.jwt);assert(logout.ok,'Fixture logout failed')}
      const removed=await admin('/auth/v1/admin/users/'+f.id,'DELETE');assert(removed.ok,'Fixture delete failed');
    }
    assert.equal(sql(countQuery),'0:0:0:0:0:0','Fixtures remained');
    console.log('PASS: B005 fixture cleanup');
  }catch(error){console.error('Fixture cleanup failed; discard stack');if(!failed)throw error}
}
