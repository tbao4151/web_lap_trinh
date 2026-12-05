import {NextResponse} from 'next/server';
import {readPreviewConfig} from '@/server/learning/preview-config';
import {readPreviewLesson} from '@/server/learning/read-preview-lesson';
export const runtime='nodejs';
export const dynamic='force-dynamic';

function json(body:unknown,status=200){
  return NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'}});
}
export async function GET(_request:Request,{params}:{params:Promise<{lessonId:string}>}){
  const settings=readPreviewConfig(process.env);
  if(settings.kind==='disabled')return json({error:{code:'not_found',message:'Không tìm thấy bài học.'}},404);
  if(settings.kind==='invalid')return json({error:{code:'unavailable',message:'Dịch vụ học liệu chưa khả dụng.'}},503);
  const {lessonId}=await params;
  const result=await readPreviewLesson(settings.config,lessonId);
  if(result.kind==='found')return json({lesson:result.lesson});
  if(result.kind==='not_found')return json({error:{code:'not_found',message:'Không tìm thấy bài học.'}},404);
  return json({error:{code:'unavailable',message:'Dịch vụ học liệu chưa khả dụng.'}},503);
}
