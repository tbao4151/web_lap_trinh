export default function LoadingPreview(){
  return <section role="status" aria-live="polite" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
    <p className="font-medium">Đang tải học liệu...</p>
    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Đang lấy dữ liệu từ hệ thống.</p>
  </section>;
}
