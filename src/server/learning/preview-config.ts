export type PreviewConfig = Readonly<{url:string;publishableKey:string}>;
export type PreviewSettings = {kind:'disabled'}|{kind:'invalid'}|{kind:'ready';config:PreviewConfig};

/** Read-only learning pilot; never connect the public deployment to Development. */
export function readPreviewConfig(env:Readonly<Record<string,string|undefined>>):PreviewSettings {
  if(env.ALGOACADEMY_REAL_LEARNING!=='true'||env.VERCEL_ENV==='production')return {kind:'disabled'};
  const url=env.NEXT_PUBLIC_SUPABASE_URL;
  const key=env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const ref=env.ALGOACADEMY_LEARNING_PROJECT_REF;
  if(!url||!key||!ref)return {kind:'invalid'};
  const local=env.ALGOACADEMY_LEARNING_TEST_LOOPBACK==='true'&&!env.VERCEL&&!env.VERCEL_ENV;
  if(local){
    if(url!=='http://127.0.0.1:54321'||ref!=='local')return {kind:'invalid'};
    try{
      const parts=key.split('.');
      if(parts.length!==3||JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8')).role!=='anon')return {kind:'invalid'};
    }catch{return {kind:'invalid'};}
  }else if(!/^[a-z0-9]{20}$/.test(ref)||url!=='https://'+ref+'.supabase.co'||!key.startsWith('sb_publishable_')){
    return {kind:'invalid'};
  }
  return {kind:'ready',config:Object.freeze({url,publishableKey:key})};
}
