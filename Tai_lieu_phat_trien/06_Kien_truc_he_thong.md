# 06 — Kiến trúc hệ thống (SAD)

## 1. Kiến trúc đích

```mermaid
flowchart LR
  U[Browser] --> W[Next.js App Router]
  W --> S[Server services / Auth guards]
  S --> A[Supabase Auth]
  S --> DB[PostgreSQL + RLS]
  S --> Q[Durable job queue]
  Q --> J[Judge Worker]
  J --> X[Isolated sandbox]
  J --> P[Private tests / artifacts]
  J --> DB
  S --> O[Observability / audit]
```

Vercel chỉ phục vụ web, server actions/API và orchestration nhẹ; tuyệt đối không chạy code learner trong Next.js/Vercel Functions. Worker độc lập và portable. Queue có thể là PostgreSQL-backed ở pilot nếu thiết kế lease/locking phù hợp; không mặc định chọn dịch vụ trả phí. Hạ tầng chạy judge thật chưa được cấp, dùng local/docker/VPS chỉ sau khi xác minh an toàn và quyền chi phí.

## 2. Component và ranh giới

| Layer | Trách nhiệm | Không được |
|---|---|---|
| UI | Render, form, editor, states, accessibility | Tự quyết quyền, tự tạo verdict |
| Application services | Use cases, validation, transaction, auth, DTO | Trả secret/hidden tests |
| Data adapters | Supabase client server/user context, persistence, RLS | Bypass RLS bằng service role tùy tiện |
| Auth | Identity, verified session, trusted role | Tin client role |
| Judge coordinator | Admission, quota, queue, job state, result validation | Thực thi code trực tiếp |
| Worker | Claim, compile/run isolated, report | Nhận quyền database toàn cục, truy cập network từ sandbox |
| Content/storage | Public version và private artifacts | Public bucket chứa hidden tests |
| Observability | Structured logs, request IDs, metrics, audit | Log token/password/source không cần thiết |

## 3. Mã nguồn và hướng chuyển đổi

Stack hiện tại Next.js App Router, TS strict, Tailwind, npm; đọc package.json live. Giữ src/app, src/components, src/data, src/services, src/providers. Đề xuất tách server-only auth/data adapters, domain contracts, validation, worker riêng ngoài web build. Không đổi toàn bộ thư mục một lần. Mock adapters chỉ phục vụ Demo; real adapters nhận identity server. Shared DTO không chứa private columns. Mỗi lát cắt: schema + policies → test → server adapter → UI → acceptance.

## 4. Environments

- Local: synthetic fixtures, không cần secrets production.
- Development: project Supabase hiện tại được owner cho phép sử dụng; migrations theo Git, có ledger mapping; không reset toàn DB ngay.
- Preview: nhánh Draft, chỉ dùng data/scope Development được phép; không phát hành public tính năng chưa an toàn.
- Production: chưa được phép deploy/reset; khi release dùng cấu hình riêng đã kiểm chứng, dữ liệu sạch và migration theo thứ tự.
- Chỉ Free. Nếu giới hạn không đáp ứng, giảm tải/phạm vi hoặc trình owner phương án; không bật billing.

## 5. Quyết định kiến trúc

Ưu tiên monolith modular cho web thay vì microservices phức tạp; worker độc lập vì security boundary. API contracts versioned, DB migrations append-only sau khi release, không tự sửa migration đã tích hợp. Cache public chỉ theo version; dữ liệu riêng không public-cache. Transaction cho reorder/publish/queue idempotency; concurrency và retries có giới hạn. Quyết định mới phải ADR ở 15.
