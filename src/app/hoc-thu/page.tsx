import Link from 'next/link';
import {notFound} from 'next/navigation';
import {readPreviewConfig} from '@/server/learning/preview-config';
import {readPreviewIndex} from '@/server/learning/read-preview-lesson';

export const dynamic='force-dynamic';
export default async function PreviewIndexPage(){
  const settings=readPreviewConfig(process.env);
  if(settings.kind==='disabled')notFound();
  const result=settings.kind==='ready'?await readPreviewIndex(settings.config):{kind:'unavailable' as const};
  return <section aria-labelledby="preview-title">
    <h1 id="preview-title" className="text-3xl font-semibold tracking-tight">Học thử bài giảng</h1>
    <p className="mt-2 text-[var(--color-text-secondary)]">Chọn bài học đã được xuất bản và mở quyền học thử.</p>
    {result.kind==='unavailable'?<div role="alert" className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <h2 className="font-semibold">Chưa tải được danh sách bài học</h2>
      <p className="mt-2 text-sm">Dịch vụ học liệu hiện chưa khả dụng. Hãy thử tải lại trang.</p>
    </div>:result.index.items.length===0?<div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
      <h2 className="font-semibold">Chưa có bài học thử</h2>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Các bài học sẽ xuất hiện sau khi được xuất bản và bật học thử.</p>
    </div>:<>
      <p className="mt-5 text-sm text-[var(--color-text-secondary)]">{result.index.hasMore?'Hiển thị 50 bài đầu tiên.':result.index.items.length+' bài học có thể học thử.'}</p>
      <ul data-preview-index className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {result.index.items.map(item=><li key={item.id} className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="break-words text-lg font-semibold"><Link prefetch={false} href={'/hoc-thu/'+item.id} className="underline decoration-[var(--color-border)] underline-offset-4 hover:decoration-current">{item.title}</Link></h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Học thử · Phiên bản {item.revision}</p>
          <Link aria-label={'Đọc bài học '+item.title} prefetch={false} href={'/hoc-thu/'+item.id} className="mt-4 inline-flex rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">Đọc bài học</Link>
        </li>)}
      </ul>
    </>}
  </section>;
}
