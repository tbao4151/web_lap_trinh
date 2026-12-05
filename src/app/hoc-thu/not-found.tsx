import Link from 'next/link';
export default function PreviewNotFound(){
  return <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
    <h1 className="text-xl font-semibold">Không tìm thấy bài học thử</h1>
    <p className="mt-2">Bài học không tồn tại hoặc hiện không mở quyền học thử.</p>
    <Link href="/hoc-thu" prefetch={false} className="mt-4 inline-block underline underline-offset-4">Danh sách học thử</Link>
  </section>;
}
