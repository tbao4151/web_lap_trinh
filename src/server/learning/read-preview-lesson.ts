import 'server-only';
import {createClient} from '@supabase/supabase-js';
import type {PreviewConfig} from './preview-config';
import {parsePreviewLesson,validLessonId,type PreviewLesson,parsePreviewIndex,type PreviewIndex} from './learner-block';

export type PreviewResult={kind:'found';lesson:PreviewLesson}|{kind:'not_found'}|{kind:'unavailable'};

/**
 * Always an anonymous read: no service key, caller-supplied session, or Demo state.
 * Parent and child visibility are evaluated in one PostgREST statement by RLS.
 */
export async function readPreviewLesson(config:PreviewConfig,lessonId:string):Promise<PreviewResult>{
  if(!validLessonId(lessonId))return {kind:'not_found'};
  try{
    const client=anonymousReader(config);
    const {data,error}=await client.from('lessons')
      .select('id,title,revision,is_preview,status,lesson_blocks(id,lesson_id,position,kind,schema_version,audience,payload)')
      .eq('id',lessonId.toLowerCase()).eq('is_preview',true).eq('status','published')
      .limit(201,{referencedTable:'lesson_blocks'}).maybeSingle();
    if(error)return {kind:'unavailable'};
    if(data===null)return {kind:'not_found'};
    const lesson=parsePreviewLesson(data,lessonId);
    return lesson?{kind:'found',lesson}:{kind:'unavailable'};
  }catch{return {kind:'unavailable'};}
}

function anonymousReader(config:PreviewConfig){
  return createClient(config.url,config.publishableKey,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)})},
  });
}
export type PreviewIndexResult={kind:'found';index:PreviewIndex}|{kind:'unavailable'};
export async function readPreviewIndex(config:PreviewConfig):Promise<PreviewIndexResult>{
  try{
    const {data,error}=await anonymousReader(config).from('lessons')
      .select('id,title,revision,is_preview,status')
      .eq('is_preview',true).eq('status','published')
      .order('title',{ascending:true}).order('id',{ascending:true}).limit(51);
    if(error)return {kind:'unavailable'};
    const index=parsePreviewIndex(data);
    return index?{kind:'found',index}:{kind:'unavailable'};
  }catch{return {kind:'unavailable'};}
}
