import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLearnerBlock,parseLearnerBlocks} from '../src/server/learning/learner-block.ts';
const id='40000000-0000-4000-8000-000000000001',lesson='30000000-0000-4000-8000-000000000001';
const row=(extra={})=>({id,lesson_id:lesson,position:0,kind:'text',schema_version:1,audience:'learner',payload:{text:'Lý thuyết'},...extra});
test('valid text, C++/Python snippets and callouts return minimal immutable DTOs',()=>{
  const text=parseLearnerBlock(row());
  assert.deepEqual(text,{id,lessonId:lesson,position:0,schemaVersion:1,kind:'text',payload:{text:'Lý thuyết'}});
  assert(Object.isFrozen(text)&&Object.isFrozen(text.payload));
  for(const language of ['cpp','python'])assert.equal(parseLearnerBlock(row({kind:'code',payload:{language,source:'sample'}})).payload.language,language);
  for(const variant of ['info','warning','mistake','tip'])assert.equal(parseLearnerBlock(row({kind:'callout',payload:{variant,title:'Title',content:'Content'}})).payload.variant,variant);
});
test('reject private audience, teacher note kind, unknown version and unexpected fields',()=>{
  for(const extra of [{audience:'teacher'},{kind:'teacher_note'},{schema_version:2},{teacher_note:'private'},{payload:{text:'x',answer:'private'}},{payload:{text:'x',teacher_note:'private'}}])assert.equal(parseLearnerBlock(row(extra)),null);
});
test('reject malformed rows, UUIDs, positions and missing or invalid payloads',()=>{
  for(const value of [null,[],{},row({id:'bad'}),row({position:-1}),row({position:1.2}),row({position:2147483648}),row({payload:null}),row({payload:[]}),row({payload:{}}),row({payload:{text:42}}),row({payload:{text:'  '}})])assert.equal(parseLearnerBlock(value),null);
});
test('only C++/Python, supported callouts and exact payload keys are accepted',()=>{
  for(const extra of [{kind:'code',payload:{language:'java',source:'x'}},{kind:'code',payload:{language:'cpp'}},{kind:'callout',payload:{variant:'bad',title:'x',content:'x'}},{kind:'quiz',payload:{text:'x'}}])assert.equal(parseLearnerBlock(row(extra)),null);
});
test('length and JSON byte limits reject oversized or empty strings',()=>{
  for(const payload of [{text:'x'.repeat(16001)},{text:'\u0000'},{text:'\u0001'.repeat(16000)}])assert.equal(parseLearnerBlock(row({payload})),null);
  assert.equal(parseLearnerBlock(row({kind:'callout',payload:{variant:'info',title:'x'.repeat(201),content:'x'}})),null);
});
test('raw HTML and code remain inert text, not interpreted by the parser',()=>{
  const raw='<script>fixture</script>';
  assert.equal(parseLearnerBlock(row({payload:{text:raw}})).payload.text,raw);
});
test('list response sorts by position and rejects duplicate or cross-lesson rows',()=>{
  const second=row({id:'40000000-0000-4000-8000-000000000002',position:1});
  const result=parseLearnerBlocks([second,row()],lesson);
  assert.deepEqual(result.map(b=>b.position),[0,1]);assert(Object.isFrozen(result));
  assert.equal(parseLearnerBlocks([row(),row()],lesson),null);
  assert.equal(parseLearnerBlocks([row(),{...second,position:0}],lesson),null);
  assert.equal(parseLearnerBlocks([row({lesson_id:'30000000-0000-4000-8000-000000000002'})],lesson),null);
  assert.equal(parseLearnerBlocks([row(),row({kind:'teacher_note'})],lesson),null);
  assert.equal(parseLearnerBlocks(Array(201).fill(row()),lesson),null);
  assert.deepEqual(parseLearnerBlocks([],lesson),[]);
});
