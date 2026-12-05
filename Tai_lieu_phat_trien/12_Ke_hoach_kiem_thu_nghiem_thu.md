# 12 — Test strategy, traceability và UAT

## 1. Các lớp test

| Lớp | Phạm vi | Evidence |
|---|---|---|
| Unit | Validation, scoring, progression, taxonomy, adapters | Test command + count |
| Component | Form, editor draft, focus, quiz, states | Test/preview screenshots |
| Integration SQL | Exact migration, constraints, grants, RLS, rollback | SQL output + DB/migration version |
| Integration HTTP | Auth-issued JWT A/B, anon, PostgREST, server guards, private payload | Redacted status/assertions, cleanup |
| E2E | J01–J06 theo role, URL trực tiếp, reload/mobile | Playwright hoặc manual UAT có bước/kết quả |
| Judge | Sandbox, verdict, retry, hidden tests, resource limits | Worker version + fixture results |
| Performance | Public metrics, queries, queue/load | Environment + p50/p95, sample |
| Security | IDOR, privilege, draft leak, XSS, CSRF, dependency/advisor, isolation | Findings + remediation |
| Recovery | Backup/restore, rollback migration, incident runbook | Drill evidence |

## 2. Ma trận kiểm thử trọng yếu

| Test ID | FR / NFR | Điều kiện Pass |
|---|---|---|
| TC-01 | PUB-02/03, LEARN-03 | Published course/module/lesson visible; draft ancestor/teacher note denied qua API |
| TC-02 | AUTH-01/02/03, NFR-01 | Real session/login/logout, expired JWT, fake role denied, A/B owner-only CRUD |
| TC-03 | LEARN-02/04/05 | Enrollment/progress/note idempotent, A không đọc B, refresh resume |
| TC-04 | LAB-01 | Draft riêng problem/language, reset confirm, không mất code |
| TC-05 | LAB-02/03/04 | AC/WA/TLE/MLE/RE/CE thật, retry duplicate, infrastructure state, private tests/source không rò |
| TC-06 | CON-01/02/04 | Eligibility/time gate, scoring IOI/ICPC, freeze, rejudge, late denied |
| TC-07 | TEA-02/03/04 | Draft/publish/validation/reorder/revision; teacher B không sửa A |
| TC-08 | TEA-05/06/07 | Teacher class scope, learner member scope, deadline, CSV safe |
| TC-09 | ADM-01/02/04 | Admin-only mutation, audit, role revoked giữa phiên, không shell |
| TC-10 | SUP-02, NFR-06/07 | Keyboard, focus, mobile, empty/loading/error, theme |
| TC-11 | NFR-02/03/04/05 | Benchmark, backpressure, retry, no duplicate jobs |
| TC-12 | NFR-01/10/14 | Security review, retention decision, backup restore, no secrets |

Các ID FR trong bảng bỏ tiền tố FR cho gọn. Thêm case cụ thể ở mỗi ticket: Given/When/Then, fixture, preconditions, expected actual result, cleanup. Không dùng user thật trong test. Hai Auth users phải qua Auth thật, SQL GUC simulation ghi riêng. Test guest/learner A/learner B/teacher A/teacher B/admin/worker; positive và negative.

## 3. Lệnh và chứng cứ

Đọc package.json live; hiện tham chiếu npm ci, npm run lint, npm run typecheck, npm run build, npm test. Chạy ở checkout đúng SHA; không nhận CI xanh là local pass. SQL scripts versioned và transaction rollback, test Auth HTTP không log tokens; test Judge trong sandbox. Kiểm tra CI/Preview đúng commit, visual smoke khi có môi trường. Không bật lại/rerun workflow hoặc lịch tự động ngoài phạm vi.

## 4. Definition of Done và release gate

Ticket có FR/AC, code/test/docs, review, no conflicts, checks hợp lệ, preview, security và rollback. Chỉ mark Done (Integrated) khi main đã chứa thay đổi sau release được phê duyệt; Development-validated và CI-passed là trạng thái riêng. UAT người dùng thực test J01–J06, ghi issue severity, owner sign-off. Không release khi thiếu JWT thật cho Auth/RLS, thiếu Judge isolation, lỗi critical/high, hoặc thiếu approval. Không merge main/deploy production cho đến khi chủ dự án cho phép cụ thể.

## 5. Traceability mở rộng v0.2

| Test ID | FR | Điều kiện Pass |
|---|---|---|
| TC-13 | COM-01/02, SUP-04 | Own/class/assigned scope; report private; XSS/spam, moderation và spoiler/contest gate qua HTTP |
| TC-14 | RAT-01/02, STAT-01 | Deterministic rating và ties, idempotent finalize/rejudge, unrated/virtual không đổi rating, AC distinct, zero denominator, freeze/opt-out |
| TC-15 | ACH-01, REV-01 | Award unique, evidence thật; enrollment eligibility, review moderation, privacy cache invalidation |
| TC-16 | ASM-01 | Attempt version, deadline, idempotency, answer access, rubric reproducible, class scope |
| TC-17 | CLS-01 | Private meeting/recording link, membership, UTC, attendance correction audit |
| TC-18 | CMS-01, LIB-01 | Safe file type/size, storage ACL, source/license, published revision, teacher note/hidden data denied |
| TC-19 | Content quality | Published items reviewed, provenance, reference/negative solutions, sample and hidden cases verified; unique published inventory |

UAT bổ sung J07–J11 từ 03. Các feature này có test gate riêng, không coi benchmark đối thủ là bằng chứng nghiệm thu. Mỗi release xác định scope đã duyệt và feature flags; không công bố chức năng chưa có backend.
