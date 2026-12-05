import test from 'node:test';
import assert from 'node:assert/strict';
import {readPreviewConfig} from '../src/server/learning/preview-config.ts';
import {parsePreviewLesson} from '../src/server/learning/learner-block.ts';

const ref='abcdefghijklmnopqrst';
const hosted={ALGOACADEMY_REAL_LEARNING:'true',ALGOACADEMY_LEARNING_PROJECT_REF:ref,NEXT_PUBLIC_SUPABASE_URL:'https://'+ref+'.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture'};
const lessonId='30000000-0000-4000-8000-000000000001';
const block=(extra={})=>({id:'40000000-0000-4000-8000-000000000001',lesson_id:lessonId,position:0,kind:'text',schema_version:1,audience:'learner',payload:{text:'Bài học thử'},...extra});
const lesson=(extra={})=>({id:lessonId,title:'Tìm kiếm nhị phân',revision:1,is_preview:true,status:'published',lesson_blocks:[block()],...extra});
test('preview config is disabled by default and on production',()=>{
  assert.equal(readPreviewConfig({}).kind,'disabled');
  assert.equal(readPreviewConfig({...hosted,VERCEL_ENV:'production'}).kind,'disabled');
});
test('hosted preview accepts only exact project URL and publishable key type',()=>{
  assert.equal(readPreviewConfig(hosted).kind,'ready');
  for(const change of [{NEXT_PUBLIC_SUPABASE_URL:'https://different.supabase.co'},{NEXT_PUBLIC_SUPABASE_URL:hosted.NEXT_PUBLIC_SUPABASE_URL+'/path'},{NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''},{ALGOACADEMY_LEARNING_PROJECT_REF:''}])assert.equal(readPreviewConfig({...hosted,...change}).kind,'invalid');
});
test('preview lesson returns minimal DTO with no raw metadata',()=>{
  const actual=parsePreviewLesson(lesson(),lessonId);
  assert.equal(actual.id,lessonId);assert.equal(actual.blocks.length,1);assert.equal(actual.blocks[0].kind,'text');
  assert.deepEqual(Object.keys(actual),['id','title','revision','blocks']);assert(Object.isFrozen(actual));
});
test('reject closed, unpublished, mismatched or malformed lesson responses',()=>{
  for(const row of [null,lesson({is_preview:false}),lesson({status:'draft'}),lesson({revision:0}),lesson({title:''}),lesson({teacher_note:'private'}),lesson({id:'30000000-0000-4000-8000-000000000002'}),lesson({lesson_blocks:[block({audience:'teacher'})]})])assert.equal(parsePreviewLesson(row,lessonId),null);
});
test('reject oversized aggregate payload and do not silently truncate block list',()=>{
  const many=Array.from({length:70},(_,i)=>block({id:'40000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),position:i,payload:{text:'a'.repeat(16000)}}));
  assert.equal(parsePreviewLesson(lesson({lesson_blocks:many}),lessonId),null);
  assert.equal(parsePreviewLesson(lesson({lesson_blocks:Array(201).fill(block())}),lessonId),null);
});
