# 08 — Hợp đồng API và tích hợp frontend/backend

Đây là API đề xuất logic, không bắt buộc REST cho mọi thao tác: Next.js Server Actions/Route Handlers có thể dùng chung use cases. Client không được bypass security bằng cách gọi Supabase trực tiếp ngoài policy. Chọn endpoint thật theo source; version breaking changes.

## 1. Danh mục API mục tiêu

| Nhóm | Method/path đề xuất | Auth / hành vi |
|---|---|---|
| Public | GET /api/v1/courses, /courses/:slug, /paths, /topics, /problems | Published DTO, search/filter/pagination |
| Public lesson | GET /api/v1/courses/:slug/lessons/:slug | Chỉ bài mở hoặc quyền enrollment; không teacher note |
| Profile | GET/PATCH /api/v1/me | Verified owner; whitelist fields |
| Enrollment | POST /api/v1/enrollments; GET /api/v1/me/enrollments | Idempotent join, current user |
| Progress | PUT /api/v1/me/progress/:lessonId | Upsert owner, validate visibility |
| Notes | GET/POST /api/v1/me/notes; PATCH/DELETE /notes/:id | Owner-only, revision |
| Quiz | POST /api/v1/quiz-attempts | Validate attempt; trả feedback theo policy |
| Run | POST /api/v1/runs | Auth/quota, stdin limited, queue; không AC chính thức |
| Submit | POST /api/v1/submissions | Auth, problem version, language, idempotency |
| Result | GET /api/v1/submissions/:id; GET /api/v1/me/submissions | Own/class scope, redacted result |
| Contest | GET /api/v1/contests; POST /contests/:id/register; GET /contests/:id/problems; GET /contests/:id/scoreboard | Server time, eligibility, freeze |
| Teacher | /api/v1/teacher/courses, modules, lessons, problems, classrooms, assignments | Server teacher guard + ownership/class |
| Review | POST /api/v1/admin/reviews/:id/decision | Admin permission, reason, revision |
| Admin | /api/v1/admin/users/:id/roles, /audit, /judge/jobs/:id/retry | Specific permission + audit |
| Worker internal | claim, heartbeat, complete/fail (private channel) | Worker identity, lease and idempotency; no public access |

## 2. Quy ước

JSON UTF-8, DTO allowlist, date ISO UTC, UUID opaque; pagination cursor hoặc page+limit thống nhất (limit đề xuất tối đa 100), sort whitelist. GET không mutate. Request body có schema, max length, content type; server lấy user_id từ phiên, không tin body. Mutation có CSRF khi dùng cookie, rate limit, request ID, audit nhạy cảm. 200/201/202/204 tùy hành vi; 401 chưa xác thực, 403 không quyền, 404 tài nguyên không nhìn thấy khi phù hợp, 409 revision/idempotency conflict, 422 validation, 429 quota, 503 dependency unavailable. Không trả raw SQL/internal errors.

Ví dụ submit (đề xuất):

```json
{"problemVersionId":"uuid","language":"cpp","source":"...","contestId":null}
```

Idempotency-Key là UUID do client tạo cho một lần thao tác; server unique theo user + action + key, cùng key khác body trả 409. Response 202: submissionId, status queued, requestId. Polling/backoff hoặc realtime có authorization; state terminal chỉ worker/coordinator cập nhật.

Error shape: error.code (stable), error.message (safe), error.fields (optional), requestId. Không nhúng hidden input/expected output/service key. Public cache chỉ Published version; private no-store. Contract tests bao gồm response schema, auth, invalid input, retry, direct IDOR và payload leakage.
