// Disposable local-stack integration: authenticates through the running Next.js HTTP route.
// No hosted keys, remote URLs, logs of session cookies, or persistent fixtures.
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';

assert(process.env.ALGOACADEMY_LOCAL_CI === 'I_CONFIRM_EPHEMERAL_LOOPBACK');
const raw = JSON.parse(readFileSync(process.argv[2],'utf8'));
const cfg = raw.env ?? raw;
const api='http://127.0.0.1:54321', app='http://127.0.0.1:3000';
assert(['http://127.0.0.1:54321','http://localhost:54321'].includes(new URL(cfg.API_URL).origin));
const anon=cfg.ANON_KEY,service=cfg.SERVICE_ROLE_KEY;
const claim=key=>JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString('utf8')).role;
assert(claim(anon)==='anon' && claim(service)==='service_role');
function sql(query){
  const r=spawnSync('psql',['-X','-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres','-Atq','-v','ON_ERROR_STOP=1'],{input:query,encoding:'utf8',env:{PATH:process.env.PATH,PGPASSWORD:'postgres'},timeout:15000});
  assert(r.status===0,'Fixture SQL failed');return r.stdout.trim();
}
async function supa(path,method,key,jwt,body){
  const url=new URL(path,api);assert.equal(url.origin,api);
  const res=await fetch(url,{method,redirect:'error',headers:{apikey:key,Authorization:'Bearer '+jwt,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000)});
  let data;try{data=await res.json()}catch{data=null}return {status:res.status,ok:res.ok,data};
}
const admin=(path,method,body)=>supa(path,method,service,service,body);
const users=[];
async function fixture(label){
  const email='algoacademy-ssr-'+label+'-'+randomUUID()+'@example.com',password=randomBytes(24).toString('hex');
  const created=await admin('/auth/v1/admin/users','POST',{email,password,email_confirm:true,user_metadata:{role:'admin'}});
  assert(created.ok,'Fixture creation failed');
  const id=created.data?.id??created.data?.user?.id;assert(typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));
  const f={email,password,id};users.push(f);
  const auth=await supa('/auth/v1/token?grant_type=password','POST',anon,anon,{email,password});
  assert(auth.ok&&auth.data?.user?.id===id);f.jwt=auth.data.access_token;return f;
}
function jar(){return new Map()}
async function request(cookies,method,body,origin=app){
  const res=await fetch(app+'/api/v1/auth/session',{method,redirect:'error',headers:{Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(method==='POST'?{'Content-Type':'application/json',Origin:origin}:{})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)});
  assert((res.headers.get('cache-control')||'').includes('no-store'),'Auth response is cacheable');
  const set=res.headers.getSetCookie();
  for(const header of set){
    assert(/;\s*HttpOnly/i.test(header)&&/;\s*SameSite=Lax/i.test(header)&&/;\s*Path=\//i.test(header),'Unsafe session cookie attributes');
    const pair=header.split(';')[0],i=pair.indexOf('='),key=pair.slice(0,i),value=pair.slice(i+1);
    assert(key.startsWith('aa-real-auth-local'),'Unexpected cookie name');
    if(/;\s*Max-Age=0(?:;|$)/i.test(header)||!value)cookies.delete(key);else cookies.set(key,value);
  }
  return {status:res.status,body:await res.json(),setCount:set.length};
}
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3000'],{stdio:'ignore',env:{PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',ALGOACADEMY_REAL_AUTH:'true',ALGOACADEMY_AUTH_TEST_LOOPBACK:'true',ALGOACADEMY_AUTH_PROJECT_REF:'local',ALGOACADEMY_AUTH_ORIGIN:app,NEXT_PUBLIC_SUPABASE_URL:api,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:anon,SUPABASE_SECRET_KEY:service}});
let stage='startup',failed=false;
try{
  let ready=false;
  for(let i=0;i<60;i++){try{const r=await request(jar(),'GET');if(r.status===401){ready=true;break}if(r.status===404||r.status===503)throw Error('Pilot not ready')}catch{}if(server.exitCode!==null)break;await new Promise(r=>setTimeout(r,1000))}
  assert(ready,'Next.js pilot did not become ready');
  stage='guest and origin gate';
  assert.equal((await request(jar(),'POST',{action:'sign-in',email:'x@example.com',password:'x'},'https://invalid.example')).status,403);
  assert.equal((await request(jar(),'POST',{action:'sign-in',email:'invalid',password:''})).status,400);
  assert.equal((await request(jar(),'GET')).status,401);
  stage='real Auth and isolated cookies';
  assert.equal(sql("select (select count(*) from auth.users)||':'||(select count(*) from public.user_roles)||':'||(select count(*) from public.cp_courses)||':'||(select count(*) from public.competitive_topics);"),'0:0:0:0');
  const a=await fixture('a'),b=await fixture('b');
  sql("insert into public.user_roles(user_id,role) values ('"+b.id+"','teacher');");
  const ca=jar(),cb=jar();
  const loginA=await request(ca,'POST',{action:'sign-in',email:a.email,password:a.password});
  assert.equal(loginA.status,200);assert.deepEqual(loginA.body.principal,{userId:a.id,roles:['learner']});assert(loginA.setCount>0 && ca.size>0);
  const loginB=await request(cb,'POST',{action:'sign-in',email:b.email,password:b.password});
  assert.equal(loginB.status,200);assert.deepEqual(loginB.body.principal,{userId:b.id,roles:['learner','teacher']});
  const [ra,rb]=await Promise.all([request(ca,'GET'),request(cb,'GET')]);assert.equal(ra.body.principal.userId,a.id);assert.equal(rb.body.principal.userId,b.id);
  const forged=new Map([...ca].map(([k])=>[k,'invalid-session-cookie']));
  const denied=await request(forged,'GET');assert([401,503].includes(denied.status)&&!denied.body.principal);
  stage='fresh revocation';
  sql("delete from public.user_roles where user_id='"+b.id+"' and role='teacher';");
  const revoked=await request(cb,'GET');assert.equal(revoked.status,200);assert.deepEqual(revoked.body.principal.roles,['learner']);
  stage='catalog HTTP / JWT and complete write matrix';
  sql("insert into public.competitive_topics(slug,title_vi) values ('auth-ci-root','Root fixture'); insert into public.cp_courses(slug,title,language,level,status,author_id) values ('auth-ci-cpp','Published C++','cpp','basic','published','"+a.id+"'),('auth-ci-python','Published Python','python','basic','published','"+b.id+"'),('auth-ci-draft','Draft','cpp','basic','draft','"+a.id+"'),('auth-ci-archived','Archived','python','basic','archived','"+b.id+"');");
  for(const jwt of [anon,a.jwt,b.jwt]){
    const topics=await supa('/rest/v1/competitive_topics?select=slug','GET',anon,jwt);assert(topics.ok&&topics.data.length===1&&topics.data[0].slug==='auth-ci-root');
    const courses=await supa('/rest/v1/cp_courses?select=slug,status&order=slug','GET',anon,jwt);assert(courses.ok);assert.deepEqual(courses.data,[{slug:'auth-ci-cpp',status:'published'},{slug:'auth-ci-python',status:'published'}]);
    for(const [path,method,body] of [
      ['/rest/v1/competitive_topics','POST',{slug:'forbidden-test',title_vi:'Forbidden'}],
      ['/rest/v1/competitive_topics?slug=eq.auth-ci-root','PATCH',{title_vi:'Tampered'}],
      ['/rest/v1/competitive_topics?slug=eq.auth-ci-root','DELETE'],
      ['/rest/v1/cp_courses','POST',{slug:'forbidden-test',title:'Forbidden',language:'cpp',level:'basic',author_id:a.id}],
      ['/rest/v1/cp_courses?slug=eq.auth-ci-cpp','PATCH',{title:'Tampered'}],
      ['/rest/v1/cp_courses?slug=eq.auth-ci-cpp','DELETE'],
    ]){const result=await supa(path,method,anon,jwt,body);assert([401,403].includes(result.status),'Catalog write allowed or wrong failure: '+method+' '+result.status)}
  }
  stage='sign out and cookie cleanup';
  assert.equal((await request(ca,'POST',{action:'sign-out'})).status,200);
  assert.equal((await request(ca,'GET')).status,401);
  assert.equal((await request(cb,'GET')).body.principal.userId,b.id);
  assert.equal((await request(cb,'POST',{action:'sign-out'})).status,200);
  assert.equal((await request(cb,'GET')).status,401);
  console.log('PASS: Next.js real Auth cookies, verified identities, spoof denial, fresh grants, origin gate, logout, taxonomy/course JWT HTTP matrix');
}catch(error){failed=true;console.error('Integration failure stage: '+stage);throw error}
finally{
  try{
    sql("delete from public.cp_courses where slug like 'auth-ci-%'; delete from public.competitive_topics where slug='auth-ci-root';");
    for(const f of users){const r=await admin('/auth/v1/admin/users/'+f.id,'DELETE');assert(r.ok,'Fixture deletion failed')}
    assert.equal(sql("select (select count(*) from auth.users)||':'||(select count(*) from public.user_roles)||':'||(select count(*) from public.cp_courses)||':'||(select count(*) from public.competitive_topics);"),'0:0:0:0');
    console.log('PASS: integrated fixture cleanup');
  }catch(error){console.error('Integrated fixture cleanup failed');if(!failed)throw error}
  finally{server.kill('SIGTERM')}
}
