import {notFound} from 'next/navigation';
import Link from 'next/link';
import {readPreviewConfig} from '@/server/learning/preview-config';
import {readPreviewLesson} from '@/server/learning/read-preview-lesson';
import type {LearnerBlock} from '@/server/learning/learner-block';

export const dynamic='force-dynamic';
const calloutLabels={info:'Thông tin',warning:'Cảnh báo',mistake:'Lỗi thường gặp',tip:'Ghi nhớ'} as const;
function LessonBlockView({block}:{block:LearnerBlock}){
  if(block.kind==='text')return <p className="whitespace-pre-wrap break-words leading-8">{block.payload.text}</p>;
  if(block.kind==='code')return <figure className="min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)]">
    <figcaption className="border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-sm font-semibold">{block.payload.language==='cpp'?'C++':'Python'} · Ví dụ code</figcaption>
    <pre tabIndex={0} aria-label="Đoạn code mẫu, có thể cuộn ngang" className="overflow-x-auto bg-slate-950 p-4 text-sm leading-6 text-slate-100"><code>{block.payload.source}</code></pre>
  </figure>;
  return <aside className="rounded-lg border border-[var(--color-border)] border-l-4 border-l-indigo-600 bg-[var(--color-bg)] p-4">
    <p className="text-sm font-semibold">{calloutLabels[block.payload.variant]}</p>
    <h2 className="mt-1 break-words font-semibold">{block.payload.title}</h2>
    <p className="mt-2 whitespace-pre-wrap break-words leading-7">{block.payload.content}</p>
  </aside>;
}
export default async function PreviewLessonPage({params}:{params:Promise<{lessonId:string}>}){
  const settings=readPreviewConfig(process.env);
  if(settings.kind==='disabled')notFound();
  const {lessonId}=await params;
  const result=settings.kind==='ready'?await readPreviewLesson(settings.config,lessonId):{kind:'unavailable' as const};
  if(result.kind==='not_found')notFound();
  if(result.kind==='unavailable')return <section role="alert" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
    <h1 className="text-xl font-semibold">Chưa tải được bài học</h1>
    <p className="mt-2 text-sm">Hãy thử tải lại trang hoặc quay về danh sách học thử.</p>
    <Link prefetch={false} href="/hoc-thu" className="mt-4 inline-block underline underline-offset-4">Quay về danh sách</Link>
  </section>;
  const {lesson}=result;
  return <article data-lesson-preview className="mx-auto max-w-3xl min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-9">
    <header className="border-b border-[var(--color-border)] pb-6">
      <p className="text-sm font-medium text-[var(--color-text-secondary)]">Bài học thử · Phiên bản {lesson.revision}</p>
      <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight">{lesson.title}</h1>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{lesson.blocks.length} khối nội dung</p>
    </header>
    {lesson.blocks.length===0?<p className="mt-6">Bài học chưa có nội dung học thử.</p>:<div className="mt-7 space-y-7">{lesson.blocks.map(block=><LessonBlockView key={block.id} block={block}/>)}</div>}
    <footer className="mt-8 border-t border-[var(--color-border)] pt-5 text-sm"><Link prefetch={false} href="/hoc-thu" className="underline underline-offset-4">Chọn bài học khác</Link></footer>
  </article>;
}
