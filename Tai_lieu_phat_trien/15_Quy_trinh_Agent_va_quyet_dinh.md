# 15 — Agent governance, ADR, risk register và change control

> **Cập nhật quyền phát hành 05/12/2026:** Chủ dự án cho phép agent tích hợp và deploy theo mốc đã nghiệm thu, không deploy mỗi sửa nhỏ. Xem [quy định phát hành mới](../docs/RELEASE_POLICY.md). Quy định này thay thế các lệnh cấm merge/deploy tuyệt đối trong nội dung lịch sử bên dưới; giữ Free-only, không reset database, không thay lịch tự động và không mở Auth Development trên production.

## 1. Bắt đầu mỗi lượt

Đọc README bộ hồ sơ, AGENTS.md, COMPETITIVE_PROGRAMMING_SCOPE.md, ANTIGRAVITY_UI_BRIEF.md, UI_IMPLEMENTATION_STATUS.md, UI_DECISIONS.md và source/tài liệu liên quan. GitHub live là nguồn trạng thái: main SHA, branches, open PR, reviews/conflicts, CI, Preview. Nếu source UI không còn thực chất, báo chờ source UI từ Gemini và không tạo PR. Xác định actor khác đang sửa, tránh overlap. Chọn ticket Ready trong 13, tối đa 1–2 thay đổi nhỏ. Không mở PR trùng nếu có PR phù hợp.

Trước ghi xác minh upstream HEAD. Branch riêng, Draft, fast-forward, không force. Test đúng SHA, phân biệt local/CI/Dev; ghi blocker và không claim Done nếu thiếu test. Không chỉnh main, production, lịch tự động, billing hoặc reset DB ngoài quyền được cấp.

## 2. Quyết định và trạng thái

| ADR | Quyết định | Tình trạng / lý do |
|---|---|---|
| ADR-001 | C++/Python competitive programming duy nhất | Đã chốt owner 18/11/2026; không mở ngành khác |
| ADR-002 | Next.js web + Supabase PostgreSQL/Auth + worker riêng | Đã chốt kiến trúc nền, isolation bắt buộc |
| ADR-003 | Main là bản tích hợp, Draft PR và cổng production | Đã chốt; main auto deploy |
| ADR-004 | Supabase hiện tại là Development/Testing | Owner cho phép 05/12/2026; clean reset khi release phải duyệt riêng |
| ADR-005 | Free-only; không paid/billing/AI/payment | Đã chốt |
| ADR-006 | Preserve Demo, tách real adapters | Đã chốt |
| ADR-007 | Modules/lessons tham chiếu cp_courses, nested Published | Đề xuất theo #52/#53; cần schema review |
| ADR-008 | Queue durable lease, toolchain pinned | Đề xuất; cần benchmark/isolation review |
| ADR-009 | Phân quyền teacher/coach theo class/resource | Đề xuất chi tiết, cần owner duyệt |
| ADR-010 | Bộ tài liệu và roadmap này | Đề xuất v0.1, chờ duyệt; không tự coi đặc tả là đã triển khai |

Mẫu ADR mới: ID, ngày, trạng thái, bối cảnh, lựa chọn, trade-off, quyết định, ảnh hưởng/rollback, owner/review, FR/NFR links. Không xóa ADR cũ; đánh dấu superseded.

## 3. Risk register

| Risk | Mức | Giảm thiểu / owner |
|---|---|---|
| R-01 Main auto deploy | Critical | Draft/verify target, release approval; DevOps |
| R-02 JWT/PostgREST chưa chạy | High | B001 test Auth thật A/B; backend |
| R-03 Judge sandbox chưa có | Critical | B011 threat review, isolation tests; infra |
| R-04 Migration version drift | High | Ledger và reconcile, clean replay; DB |
| R-05 PR tồn đọng/overlap | High | Review cũ, compare file paths, integrate chỉ khi approved; lead |
| R-06 Free quota/paused DB | Medium | Check plan/status, reduce load, không paid; ops |
| R-07 Demo lẫn Real | High | Adapter + labels + server auth; frontend |
| R-08 Hidden test/PII leak | Critical | Private store/projection, RLS/JWT tests; security |
| R-09 Nội dung thiếu hoặc sai | Medium | Curriculum pilot, source/license + review; content |
| R-10 Lịch cũ không chuyển account | Medium | Kiểm tra riêng, không thay đổi tự động; owner |

## 4. Mẫu ticket và PR

Ticket: ID/FR/NFR; user story (As... I want... so that...), scope in/out, dependencies, AC Given/When/Then, files expected, migration/rollback, security impact, test plan. PR: main SHA, branch/head, change list, tests thực chạy, CI/Preview đúng SHA, DB ledger, risks, screenshots nếu UI, production lock, review request. Không đính kèm token/secret/user thật.

## 5. Mẫu handoff/nhật ký lượt

Ngày; main SHA; PR HEAD; UI Demo/Real; ticket FR; file/commit/PR URL; CI/local/SQL/HTTP results; DB applied versions và cleanup; blocker; status; next step. Trước handoff xác minh trạng thái live. Không dựa vào lời báo cáo cũ thay cho GitHub.

## 6. Change control

Đổi chức năng/mô hình/quyền/chi phí: tạo proposal có lý do, tác động FR/NFR/schema/security/UX/roadmap, lựa chọn và rollback, owner duyệt nếu thay scope. Sau duyệt cập nhật bộ tài liệu liên quan cùng PR. Các chi tiết chưa được quyết định (retention, toolchain, hardware, scoring defaults, target capacity) là đề xuất, không ngầm cấp quyền triển khai. Không sửa lịch tự động khi xử lý thủ công.

## 7. Bổ sung quyết định v0.2

- ADR-011 (đã đồng ý đưa vào đặc tả 05/12/2026): benchmark 28Tech/Codeforces/VNOI/USACO, bổ sung community, rating, leaderboard, support, assessments, class sessions, CMS, library, achievement, portfolio và review; không thay đổi C++/Python-only, Free-only, no production/no schedule. Không coi là đã phát hành hay phê duyệt thuật toán/hạ tầng cụ thể.
- ADR-012 (đề xuất): rating ledger versioned, public profile opt-in, moderation trước community; hệ số, initial rank, retention và release scope cần review.
- R-11: nội dung vi phạm quyền sử dụng hoặc không được kiểm chứng (High); provenance và TC-19, content lead.
- R-12: community/leaderboard lộ PII trẻ em, spoil contest hoặc spam (High); private default, moderation, TC-13–15, security.
- R-13: rating sai sau rejudge/duplicate hoặc thống kê thổi phồng (High); deterministic event ledger, distinct counts, TC-14.
- R-14: vượt Free vì video/file/queue (Medium); giới hạn dung lượng, link hợp pháp, benchmark, không paid.

Agent đọc 17–19 khi làm FR mới, cập nhật SRS/data/API/TC/backlog theo ID. Không triển khai community/rating trước dependency. Không tự suy diễn việc owner đồng ý đặc tả thành cho phép merge main.
