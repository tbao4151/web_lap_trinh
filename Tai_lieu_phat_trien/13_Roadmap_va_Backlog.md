# 13 — Master Roadmap và backlog có dependency

Không ấn định ngày hoàn thành khi chưa biết nhân lực/hạ tầng. Mỗi lượt agent chọn 1–2 lát cắt nhỏ, tránh PR trùng. Mục tiêu milestones là kết quả người dùng dùng được, không đếm số trang hay bảng.

| Milestone | Phạm vi | Dependency | Exit gate |
|---|---|---|---|
| M0 Baseline | Live main/PR/CI, tài liệu, quyết định phạm vi, ledger | Owner | Source verified, no concurrent conflict |
| M1 Identity/security | PR #43/#50, JWT HTTP, Auth SSR, roles, demo separation | M0 | TC-02, security gate, real auth |
| M2 Catalog/nested | #49/#53, #52 contract, modules/lessons/block read, published visibility | M1 RLS; #49/#53 DB evidence | TC-01, seeded pilot, one real catalog flow |
| M3 Learning pilot | Enrollment/progress, lesson player, notes/bookmarks/quiz | M2, Auth | TC-03, end-to-end J01/J02 |
| M4 Problem & Judge | Problems/version/testcase, worker security, queue, run/submit/result | M1, safe worker | TC-04/05, AC-WA-TLE etc. thật |
| M5 Teaching | Builder, review/publish, class/assignment, analytics | M1–M4 | TC-07/08, J05 |
| M6 Contest | Registration/time gate, scoring, board, editorial | M4, classes if private | TC-06, J04 |
| M7 Admin & V1 | Audit/monitoring, privacy, QA, content, recovery, release | M1–M6 | UAT, NFR, approved clean production init |
| M8 Advanced | P2 virtual/team/research/advanced curricula | V1 evidence | Owner prioritization, tests |

## 2. Backlog ưu tiên thực hiện

| Ticket | FR | Thay đổi nhỏ / nghiệm thu | Phụ thuộc |
|---|---|---|---|
| B001 | AUTH-02 | Hoàn tất JWT/PostgREST A/B cho #43, cleanup, log status | #43 Dev migration |
| B002 | AUTH-03 | Role model server-only, tests fake role | B001 |
| B003 | AUTH-01 | SSR client/session/guards/login/logout tối thiểu | B002 |
| B004 | PUB-02 | Xác minh #49/#53 SQL và HTTP; reconcile migration ledger | #49/#53 |
| B005 | PUB-03 | Module/lesson migration nhỏ, FK cp_courses, nested Published | B004 |
| B006 | LEARN-03 | Public lesson block DTO, private teacher note | B005 |
| B007 | PUB-01/02/04 | Review #45/#46/#47/#51 và file overlap; C++/Python discovery | M0 |
| B008 | LEARN-02/04 | Enrollment + progress owner-only, tests | B003/B005 |
| B009 | LEARN-05/06 | Notes/bookmarks/quiz từng PR | B008 |
| B010 | PROB-01/02 | Problem version/public DTO, private test schema | B002 |
| B011 | LAB-02/03 | Worker isolation contract #48, local fixtures, queue/lease | B010 |
| B012 | LAB-04 | Real submission result + redaction/ownership | B011 |
| B013 | TEA-02/03 | Author role scope, draft builder, revision/publish | B002/B005 |
| B014 | TEA-04 | Problem authoring validation/checker/reference tests | B010/B011 |
| B015 | TEA-05/06 | Class membership/invite/assignment | B002/B008 |
| B016 | AN-01/TEA-07 | Skill evidence and class analytics | B012/B015 |
| B017 | CON-01/02 | Contest gate + immutable scoring rules + scoreboard | B012 |
| B018 | ADM-01/02/04 | Admin audit, review queue, judge operations | B002/B013/B011 |
| B019 | SUP/NFR | Accessibility, metrics, privacy, backup drill, UAT | M1–M6 |
| B020 | Release | Owner-approved clean DB initialization, release checks | B019 + approved v0.2 release scope |

## 3. Baseline tham chiếu 05/12/2026

Main SHA lần xác minh: a244a8510ae235732f4ce93e311477b7e728d89c. UI Demo thực chất tồn tại; Auth/Judge thật chưa nối. PR #43/#49/#50/#53 có bằng chứng SQL thực trên Development từ các lượt trước; HTTP JWT còn thiếu. #45–#48, #51/#52 là Draft; #52 và #48 tài liệu thiết kế. Không gọi migration Development là đã tích hợp main. Xác minh lại live trước khi làm. Hai lịch tự động giữ nguyên. Agent không mở PR thay thế khi PR cũ phù hợp.

## 4. Trạng thái và báo cáo

Backlog → Ready (AC + dependency) → In progress → Draft PR → CI verified → Dev validated → Awaiting release approval → Integrated → Released; Blocked ghi lý do và hành động cần thiết. Thay đổi ưu tiên chỉ khi có rationale và owner duyệt nếu đổi phạm vi. Báo cáo mỗi lượt main/head, files, tests thực/CI, DB version, blockers, bước kế tiếp.

## 5. Backlog mở rộng v0.2

Các ticket sau **không thay đổi thứ tự B001–B005**. Phát triển sau dependency; P1 là mục tiêu cốt lõi bản trưởng thành/V1 scope được duyệt, không ép phát hành tất cả khi Free/quota hoặc moderation chưa đáp ứng. M7 phải có content quality gate và owner sign-off phạm vi V1. P2 thuộc M8 hoặc release sau.

| Ticket | FR | Priority/milestone | Kết quả nghiệm thu | Dependency |
|---|---|---|---|---|
| B021 | CMS-01 | P1/M3–M5 | Asset ACL/version/license + review; TC-18 | B003/B005/B006 |
| B022 | ASM-01 | P1/M3–M5 | Diagnostic, module checkpoint, rubric & attempts; TC-16 | B008/B009; B012 nếu chấm code |
| B023 | CLS-01 | P1/M5 | Lịch buổi, private link/recording, attendance; TC-17 | B015 |
| B024 | SUP-04 | P1/M5 | Support ticket riêng, assignment và phản hồi; TC-13 | B003/B015 |
| B025 | COM-02 | P1/M5 | Moderation/report/audit/rate limit trước mở community; TC-13 | B002/B018 |
| B026 | COM-01 | P1/M5 | Hỏi đáp bài/lesson, spoiler gate; TC-13 | B025/B010 |
| B027 | STAT-01 | P1/M4–M6 | Thống kê bài từ verdict thật, distinct/denominator; TC-14 | B012 |
| B028 | RAT-01 | P1/M6 | Versioned rating rules/event ledger, rejudge; TC-14 | B017 |
| B029 | RAT-02 | P1/M6 | Global/topic/time/class board, opt-in và cache; TC-14 | B027/B028/B015 |
| B030 | LIB-01 | P2/M8 | Library published-only, search, source/review; TC-18 | B021 |
| B031 | ACH-01 | P2/M8 | Achievements + portfolio; TC-15 | B016/B029 |
| B032 | REV-01 | P2/M8 | Review eligibility/moderation; TC-15 | B008/B025 |
| C001 | CMS/LEARN/PROB | P0/M2–M4 | Pilot curriculum, unique inventory, provenance, reference tests; TC-19 | B005/B010/B011 theo loại nội dung |
| C002 | ASM/CON/LEARN | P1/M5–M7 | Mở rộng học liệu V1 theo [19](19_Chien_luoc_phat_trien_kho_hoc_lieu.md); TC-19 | C001/B022/B017 |

Benchmark [17](17_Phan_tich_doi_thu_va_Benchmark.md) không thay thế evidence. Agent vẫn làm từng lát cắt, không tạo hàng loạt PR hoặc schema chưa cần. Không hứa deadline hay số lượng đã hoàn thành.
