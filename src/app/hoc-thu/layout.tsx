import Link from 'next/link';
import {notFound} from 'next/navigation';
import {readPreviewConfig} from '@/server/learning/preview-config';

export const dynamic='force-dynamic';
export const metadata={title:'Học thử | AlgoAcademy',robots:{index:false,follow:false}};

export default function PreviewLayout({children}:{children:React.ReactNode}){
  if(readPreviewConfig(process.env).kind==='disabled')notFound();
  return <main id="main-content" className="mx-auto min-w-0 w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    <nav aria-label="Điều hướng học thử" className="mb-6 flex flex-wrap gap-4 text-sm font-medium">
      <Link href="/" prefetch={false} className="underline underline-offset-4">Trang chủ</Link>
      <Link href="/hoc-thu" prefetch={false} className="underline underline-offset-4">Danh sách học thử</Link>
    </nav>
    <p className="mb-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-secondary)]">Khu vực học thử dùng dữ liệu thật trong môi trường kiểm thử. Chuyển vai trò Demo không cấp thêm quyền truy cập tại đây. Chưa lưu tiến độ học tập hoặc thực thi code.</p>
    {children}
  </main>;
}
