# 11 — Yêu cầu phi chức năng (NFR)

Các con số dưới đây là mục tiêu pilot đề xuất, cần đo trên môi trường Free trước khi cam kết release. Không bịa kết quả benchmark.

| ID | Yêu cầu | Mục tiêu / cách nghiệm thu |
|---|---|---|
| NFR-01 | Bảo mật | Zero lỗi critical/high chưa xử lý; RLS + JWT + server guards + hidden data test |
| NFR-02 | Hiệu năng public | LCP p75 <= 2.5 s, INP <= 200 ms, CLS <= 0.1 mục tiêu khi đo thực; Lighthouse + real metrics |
| NFR-03 | API | Public/learner read p95 <= 500 ms mục tiêu pilot không tính cold start; đo có phân loại; query index/pagination |
| NFR-04 | Judge | Queue p95 <= 30 s ở tải pilot đề xuất 5 concurrent submissions; benchmark tùy hardware; overload trả 429/503, không mất job |
| NFR-05 | Reliability | Mutation idempotent, transaction đúng, retry bounded; không hứa SLA paid trên Free |
| NFR-06 | Accessibility | WCAG 2.2 AA mục tiêu: keyboard, contrast, labels, focus, screen reader, không color-only |
| NFR-07 | Responsive | 360–1920 px, không overflow ngoài vùng code/table scroll; touch targets phù hợp |
| NFR-08 | Maintainability | TS strict, domain adapters, migrations versioned, lint/typecheck/build/tests đạt, không copy logic role |
| NFR-09 | Observability | Structured logs request ID, queue depth, error rate; redact secrets/PII/source |
| NFR-10 | Privacy | Data minimization, own/class scope, export/delete có kiểm soát, retention duyệt trước release |
| NFR-11 | Portability | Web/DB/worker tách, documented env.example, có thể thay hosting không sửa domain model |
| NFR-12 | Cost | Free-only; kiểm tra quotas; không tạo resource trả phí, dừng khi không đáp ứng |
| NFR-13 | Localization | Tiếng Việt chuẩn, UTF-8, date local display, UTC persistence, code identifiers ổn định |
| NFR-14 | Recovery | Đề xuất RPO 24h/RTO 4h cho V1 nếu hạ tầng đáp ứng; backup/restore drill đo thật, không cam kết trước |
| NFR-15 | Compatibility | Chrome/Edge/Firefox/Safari phiên bản hỗ trợ hiện hành, mobile Safari/Chrome smoke; xác minh bằng test |

Mọi metric ghi baseline, môi trường, SHA, sample size, date và cách đo. Chưa có hạ tầng phù hợp thì đánh dấu Not measured, không tự mở paid. Dữ liệu private không cache public; static assets tối ưu; không tải toàn bộ đề/lesson khi list.
