/**
 * B006 wire contract for learner-facing preview blocks, schema version 1.
 * Shape validation only: callers MUST separately enforce preview, ancestor RLS
 * and future enrollment checks. Never feed privileged or Demo rows to real UI.
 * Render all strings as text, not HTML, and never execute snippet source.
 */
type Base = Readonly<{id:string;lessonId:string;position:number;schemaVersion:1}>;
export type LearnerBlock = Base & (
  | Readonly<{kind:'text';payload:Readonly<{text:string}>}>
  | Readonly<{kind:'code';payload:Readonly<{language:'cpp'|'python';source:string}>}>
  | Readonly<{kind:'callout';payload:Readonly<{variant:'info'|'warning'|'mistake'|'tip';title:string;content:string}>}>
);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fields=['id','lesson_id','position','kind','schema_version','audience','payload'];
function record(value:unknown):value is Record<string,unknown>{
  return typeof value==='object' && value!==null && !Array.isArray(value) && (Object.getPrototypeOf(value)===Object.prototype || Object.getPrototypeOf(value)===null);
}
function exact(value:Record<string,unknown>,keys:readonly string[]):boolean{
  const actual=Reflect.ownKeys(value);
  return actual.length===keys.length && keys.every(k=>Object.hasOwn(value,k));
}
function text(value:unknown,max:number):value is string{
  return typeof value==='string' && value.trim().length>0 && Array.from(value).length<=max && !value.includes('\u0000');
}
export function parseLearnerBlock(value:unknown):LearnerBlock|null{
  if(!record(value)||!exact(value,fields)||typeof value.id!=='string'||!uuid.test(value.id)
    ||typeof value.lesson_id!=='string'||!uuid.test(value.lesson_id)
    ||typeof value.position!=='number'||!Number.isInteger(value.position)||value.position<0||value.position>2147483647
    ||value.schema_version!==1||value.audience!=='learner'||!record(value.payload))return null;
  const payload=value.payload;
  const base:Base={id:value.id.toLowerCase(),lessonId:value.lesson_id.toLowerCase(),position:value.position,schemaVersion:1};
  let block:LearnerBlock;
  if(value.kind==='text'&&exact(payload,['text'])&&text(payload.text,16000)){
    block={...base,kind:'text',payload:Object.freeze({text:payload.text})};
  }else if(value.kind==='code'&&exact(payload,['language','source'])&&(payload.language==='cpp'||payload.language==='python')&&text(payload.source,16000)){
    block={...base,kind:'code',payload:Object.freeze({language:payload.language,source:payload.source})};
  }else if(value.kind==='callout'&&exact(payload,['variant','title','content'])&&(payload.variant==='info'||payload.variant==='warning'||payload.variant==='mistake'||payload.variant==='tip')&&text(payload.title,200)&&text(payload.content,8000)){
    block={...base,kind:'callout',payload:Object.freeze({variant:payload.variant,title:payload.title,content:payload.content})};
  }else return null;
  if(new TextEncoder().encode(JSON.stringify(block.payload)).byteLength>65536)return null;
  return Object.freeze(block);
}
/** Reject the entire response on bad or cross-lesson rows; never silently drop them. */
export function parseLearnerBlocks(value:unknown,lessonId:string):readonly LearnerBlock[]|null{
  if(!uuid.test(lessonId)||!Array.isArray(value)||value.length>200)return null;
  const ids=new Set<string>(),positions=new Set<number>();
  const blocks:LearnerBlock[]=[];
  for(const row of value){
    const block=parseLearnerBlock(row);
    if(!block||block.lessonId!==lessonId.toLowerCase()||ids.has(block.id)||positions.has(block.position))return null;
    ids.add(block.id);positions.add(block.position);blocks.push(block);
  }
  return Object.freeze(blocks.sort((a,b)=>a.position-b.position));
}

export type PreviewLesson = Readonly<{id:string;title:string;revision:number;blocks:readonly LearnerBlock[]}>;
export function validLessonId(id:string):boolean{return uuid.test(id);}

/** Strict projection; never forward raw PostgREST rows. */
export function parsePreviewLesson(value:unknown,requestedId:string):PreviewLesson|null{
  if(!validLessonId(requestedId)||!value||typeof value!=='object'||Array.isArray(value))return null;
  const row=value as Record<string,unknown>;
  const keys=['id','title','revision','is_preview','status','lesson_blocks'];
  if(Reflect.ownKeys(row).length!==keys.length||!keys.every(k=>Object.hasOwn(row,k)))return null;
  if(typeof row.id!=='string'||row.id!==requestedId.toLowerCase()||row.is_preview!==true||row.status!=='published'
    ||typeof row.title!=='string'||row.title.trim().length===0||Array.from(row.title).length>200
    ||typeof row.revision!=='number'||!Number.isInteger(row.revision)||row.revision<1||row.revision>2147483647)return null;
  const blocks=parseLearnerBlocks(row.lesson_blocks,row.id);
  if(!blocks)return null;
  const result=Object.freeze({id:row.id,title:row.title,revision:row.revision,blocks});
  if(new TextEncoder().encode(JSON.stringify(result)).byteLength>1048576)return null;
  return result;
}

/** Minimal published preview index. 51 rows detect the first-page boundary. */
export type PreviewIndexItem = Readonly<{id:string;title:string;revision:number}>;
export type PreviewIndex = Readonly<{items:readonly PreviewIndexItem[];hasMore:boolean}>;
export function parsePreviewIndex(value:unknown):PreviewIndex|null{
  if(!Array.isArray(value)||value.length>51)return null;
  const ids=new Set<string>(),items:PreviewIndexItem[]=[];
  for(const row of value){
    if(!record(row)||!exact(row,['id','title','revision','is_preview','status'])
      ||typeof row.id!=='string'||!validLessonId(row.id)||ids.has(row.id.toLowerCase())
      ||row.is_preview!==true||row.status!=='published'||typeof row.title!=='string'
      ||row.title.trim().length===0||Array.from(row.title).length>200
      ||typeof row.revision!=='number'||!Number.isInteger(row.revision)||row.revision<1||row.revision>2147483647)return null;
    const id=row.id.toLowerCase();ids.add(id);
    items.push(Object.freeze({id,title:row.title,revision:row.revision}));
  }
  return Object.freeze({items:Object.freeze(items.slice(0,50)),hasMore:items.length>50});
}
