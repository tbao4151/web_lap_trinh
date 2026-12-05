# 05 — Phân quyền, bảo mật và riêng tư

## 1. Mô hình quyền

Guest là trạng thái không phiên. Learner là quyền mặc định sau đăng ký hợp lệ. Teacher/coach được cấp qua admin, giới hạn theo nội dung/lớp. Admin được cấp qua quy trình đặc quyền có audit. Worker là service identity riêng, không phải vai trò UI. Không lấy quyền từ Role Switcher hoặc user_metadata, không tự đăng ký làm teacher/admin.

| Tài nguyên | Guest | Learner | Teacher/coach | Admin |
|---|---|---|---|---|
| Published content | R | R | R | R/kiểm duyệt |
| Draft content | Không | Không | CRUD own theo trạng thái | Review/quản trị |
| Hồ sơ/ghi chú/tiến độ | Không | Own | Own; chỉ thống kê learner trong lớp được phép | Tối thiểu cần thiết có audit |
| Submissions/source | Không | Own | Bài giao/lớp được quyền | Hỗ trợ có audit |
| Testcases/solutions private | Không | Không trừ editorial mở | Tác giả/được giao | Kiểm duyệt có quyền |
| Lớp/assignment | Không | Membership được cấp | Quản lý lớp own/assigned | Quản trị có audit |
| Contest | Metadata public | Theo eligibility/time | Contest được giao | Vận hành có audit |
| Roles/audit/settings | Không | Không | Không | Quyền admin cụ thể |

R = đọc; CRUD = tạo/đọc/sửa/xóa theo policy. Mọi truy cập direct URL/API phải kiểm tra server; ẩn nút không phải security. Admin/service role không gửi ra browser; quyền đọc nhạy cảm phải có mục đích.

## 2. Auth SSR và RLS

Dùng Supabase Auth SSR khi wiring thực. Kiểm chứng danh tính server bằng API được tài liệu hiện hành hỗ trợ; không tin client session đơn thuần. Cookie bảo mật phù hợp môi trường, CSRF cho mutation dùng cookie, PKCE nếu cần, redirect allowlist; rate limit auth, không log token/email thừa. Refresh/logout xử lý phiên; thu hồi quyền nhạy cảm đọc nguồn role server đáng tin. RLS mọi bảng public; dùng TO anon/authenticated và auth.uid() ownership; UPDATE USING + WITH CHECK; revoke mặc định, grant tối thiểu. FORCE RLS cho bảng public catalog/nested theo hợp đồng. Private schema cho secrets/hidden data, security-invoker views khi cần; SECURITY DEFINER phải audit search_path, owner, EXECUTE và dependencies. Không nới RLS để chữa lỗi UI.

## 3. Threat model

| Nguy cơ | Biện pháp và test |
|---|---|
| IDOR/BOLA/cross-tenant | Hai JWT thật A/B, kiểm tra own/class, direct API với UUID khác |
| Privilege escalation | Không role từ body/user metadata; cập nhật role có admin guard và audit; thử giả teacher |
| Draft/hidden leak | RLS parent visibility, projection công khai, private storage, test API kể cả nested |
| XSS/injection | Schema validation, sanitize rich content, parameterized query, CSP phù hợp, không eval |
| CSRF/session theft | Cookie/CSRF, session expiry, không token log/localStorage nếu SSR, redirect an toàn |
| Spam/DoS | Rate limit theo user/IP khi phù hợp, body limits, quota queue, backpressure |
| Judge escape | Sandbox/container cô lập, no network, non-root, limits, no host secrets; xem 09 |
| Supply chain | Lockfile, review deps/scripts, CI permissions tối thiểu, không chạy PR code với secret |
| Lộ PII | Thu thập tối thiểu, không log code/token/đề riêng, export/delete có quyền, tránh public email |
| Race/TOCTOU | Transaction, unique constraints, optimistic revision, idempotency, server clock |

## 4. Quản trị dữ liệu cá nhân

Tên hiển thị/mục tiêu là cần thiết; email để Auth, không public. Không thu trường/tuổi/số điện thoại nếu không có nhu cầu và chính sách. Học sinh có thể là trẻ vị thành niên: cần chính sách phù hợp pháp luật áp dụng, quyền riêng tư, tránh thu dữ liệu nhạy cảm; owner duyệt trước release. Thời hạn lưu dữ liệu/log và export/delete là quyết định cần duyệt; default đề xuất tối thiểu, không xóa dữ liệu có phụ thuộc khi chưa xử lý. Audit actor/action/target/time/result không lưu password/JWT/source.

## 5. Cổng bảo mật

Trước release: test SQL structural/behavior, JWT/PostgREST thật, role guards, XSS/CSRF, hidden test isolation, dependency scan, review migrations, kiểm tra advisor; zero lỗi critical/high chưa xử lý. Security Advisor 0 không đồng nghĩa hệ thống an toàn toàn diện. Chỉ test trên môi trường được phép. Không thao tác production, paid tier hoặc lịch tự động ngoài phê duyệt.

## 6. Quyền bổ sung v0.2

- Community: public only khi thread được phép và đã qua policy; learner own mutation; moderator permission server-side, report private, audit. Không mở DM mặc định; tránh thông tin liên lạc của trẻ em.
- Rating/leaderboard: server-derived, worker không trực tiếp cấp role/rating; client chỉ đọc projection được phép; không public profile nếu chưa opt-in, không lộ lớp/PII/freeze.
- Support ticket: learner owner và teacher được phân công; moderation không đồng nghĩa quyền đọc toàn bộ dữ liệu riêng.
- Live session, attendance và recording: teacher của lớp/member được cấp; direct link/API private, no-store; không suy diễn attendance.
- CMS/assessment: kiểm tra quyền tài liệu, metadata/file allowlist, license, signed URL, đáp án private; review chỉ learner đủ điều kiện; sanitize và rate limit.
- Bổ sung negative tests TC-13–TC-19; không phát hành trước moderation và consent/retention policy được duyệt.
