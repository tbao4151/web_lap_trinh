import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePreviewIndex} from '../src/server/learning/learner-block.ts';
const row=(i=1,extra={})=>({id:'30000000-0000-4000-8000-'+String(i).padStart(12,'0'),title:'Bài '+i,revision:1,is_preview:true,status:'published',...extra});
test('preview index returns only public DTO fields and handles empty results',()=>{
  assert.deepEqual(parsePreviewIndex([]),{items:[],hasMore:false});
  const result=parsePreviewIndex([row()]);
  assert.deepEqual(result,{items:[{id:row().id,title:'Bài 1',revision:1}],hasMore:false});
  assert(Object.isFrozen(result)&&Object.isFrozen(result.items)&&Object.isFrozen(result.items[0]));
});
test('preview index rejects malformed, private, unpublished and duplicate rows',()=>{
  for(const rows of [null,[row(1,{is_preview:false})],[row(1,{status:'draft'})],[row(1,{teacher_note:'private'})],[row(1,{revision:0})],[row(1,{id:'bad'})],[row(),row()]])assert.equal(parsePreviewIndex(rows),null);
});
test('preview index signals bounded first page without silently hiding overflow',()=>{
  const result=parsePreviewIndex(Array.from({length:51},(_,i)=>row(i+1)));
  assert.equal(result.items.length,50);assert.equal(result.hasMore,true);
  assert.equal(parsePreviewIndex(Array.from({length:52},(_,i)=>row(i+1))),null);
});
