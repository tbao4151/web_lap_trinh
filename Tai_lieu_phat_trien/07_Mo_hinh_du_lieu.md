# 07 — Mô hình dữ liệu và ERD (Data design)

**Trạng thái:** Logical model mục tiêu. Không phải SQL chạy được, không cấp quyền tự tạo schema. Kiểm tra migration thực tế và PR trước khi triển khai.

## 1. ERD logic

```mermaid
erDiagram
 AUTH_USERS ||--o| LEARNER_PROFILES : owns
 AUTH_USERS ||--o{ USER_ROLES : assigned
 AUTH_USERS ||--o{ CP_COURSES : authors
 CP_COURSES ||--o{ COURSE_MODULES : contains
 COURSE_MODULES ||--o{ LESSONS : contains
 LESSONS ||--o{ LESSON_BLOCKS : contains
 COMPETITIVE_TOPICS o|--o{ COMPETITIVE_TOPICS : parent
 CP_COURSES ||--o{ ENROLLMENTS : has
 AUTH_USERS ||--o{ ENROLLMENTS : joins
 AUTH_USERS ||--o{ LESSON_PROGRESS : tracks
 LESSONS ||--o{ LESSON_PROGRESS : tracked
 AUTH_USERS ||--o{ LEARNER_NOTES : owns
 LESSONS ||--o{ LEARNER_NOTES : annotated
 PROBLEMS ||--o{ PROBLEM_VERSIONS : versions
 PROBLEM_VERSIONS ||--o{ SUBTASKS : groups
 SUBTASKS ||--o{ TESTCASES : contains
 PROBLEM_VERSIONS ||--o{ SUBMISSIONS : judged_against
 AUTH_USERS ||--o{ SUBMISSIONS : submits
 SUBMISSIONS ||--o{ JUDGE_JOBS : processed
 CLASSROOMS ||--o{ CLASSROOM_MEMBERS : has
 CLASSROOMS ||--o{ ASSIGNMENTS : assigns
 CONTESTS ||--o{ CONTEST_PROBLEMS : contains
 CONTESTS ||--o{ CONTEST_REGISTRATIONS : enrolls
 CONTEST_PROBLEMS }o--|| PROBLEM_VERSIONS : references
```

## 2. Dictionary và quyền mặc định

| Entity | Trường/khóa chủ yếu | Ràng buộc / access |
|---|---|---|
| auth.users | Supabase quản lý identity | Không tự sửa schema Auth |
| learner_profiles | user_id PK/FK auth, display_name, created_at, updated_at | Owner CRUD; cascade; role không ở đây |
| user_roles | user_id, role, assigned_by, timestamps | Trusted server/admin; unique cặp; không client tự cấp |
| competitive_topics | bigint identity, slug, title_vi, description_vi, parent_id, sort_order | Public read, FORCE RLS, parent restrict, chống cycle bổ sung khi có editor |
| cp_courses | UUID, slug, title, language, level, status, author_id, timestamps | Published-only read, FORCE RLS, C++/Python; author restrict |
| course_modules | UUID, course_id FK cp_courses, title, position, status đề xuất | Unique course/position, published parent, không lộ draft |
| lessons | UUID, module_id, slug, title, position, status, revision | Unique module/slug và position; published ancestor |
| lesson_blocks | UUID, lesson_id, kind, position, payload schema_version, audience | Typed validation; private teacher note tách vùng đọc |
| course_topics/problem_topics | FK course/problem, topic | Unique pairs; visibility theo parent |
| learning_paths/path_steps | slug, title, goal, position, target FK | Published only, target không orphan |
| enrollments | user_id, course_id, state, enrolled_at | Unique pair, own read/write theo rule |
| lesson_progress | user_id, lesson_id, state, completed_at, resume_position | Unique pair, own; idempotent |
| learner_notes/bookmarks | id, user_id, lesson_id, text/anchor, timestamps | Owner-only, size limit, unique bookmark |
| quiz_questions/attempts | lesson/question, options, answer private, user, result | Không public answer trước cho phép; own attempt |
| problems | id, slug, topic, difficulty, status, author | Published-only; author/role server |
| problem_versions | problem_id, revision, statement, constraints, languages, limits | Immutable published version; reference submission/contest |
| subtasks | version_id, position, points, rules | Tổng điểm và groups validate |
| testcases/artifacts | private version/subtask FK, input/output refs, checksum, visibility | Không browser read; sample DTO riêng |
| submissions | UUID, user_id, problem_version_id, language, source_ref, status, verdict, score, time/memory, submitted_at, contest_id optional | Own/class scope; server controls state/result |
| judge_jobs/results | submission_id, attempt, lease, state, worker_id, retry, per-test redacted result | Worker/service scope; unique job idempotency |
| classrooms/members | owner, title, class_id/user_id, role/state, invite expiry | Teacher scope; member own; unique membership |
| assignments | class_id, target type/ID, deadline, rules | Teacher write; member read; validated target |
| contests | id, starts_at, ends_at, rules/version, state | Public metadata, gated problems |
| contest_problems/registrations | contest/version, label, user/team, state | Unique pairs; immutable scoring refs |
| contest_scores | contest/user/problem, versioned score/penalty | Derived server, not client writable |
| notifications/audit_logs | owner/actor, type, target, time, read state/result | Own notification; audit admin only, append-only |

## 3. Nguyên tắc

PK UUID mặc định trừ schema hiện có; FK explicit delete rule, index FK/query phổ biến; timestamp UTC timestamptz; slug unique và validated. Status check constraints hoặc enum có migration. Không lấy dữ liệu UI mock làm schema mặc định. Xóa mềm/archived và revision cho nội dung đã được tham chiếu; tránh cascade phá bài nộp. Reorder transaction/deferrable constraint hoặc two-phase update. Không dùng polymorphic FK không kiểm chứng; ưu tiên association tables hoặc CHECK + trigger đã review.

RLS cho mỗi bảng, FK không đồng nghĩa authorization. Với modules/lessons, SELECT phải kiểm tra toàn bộ ancestor Published và audience; không query trực tiếp để bypass. Với content editor, role và ownership server trước write. Với job, atomic claim/lease và state transition, result idempotent.

## 4. Migrations hiện có

PR #43 learner_profiles, #49 competitive_topics, #50 revoke EXECUTE, #53 cp_courses; #52 là contract, dùng tên conceptual courses nhưng schema thật là cp_courses. Theo kết quả phiên trước, 4 migration được áp dụng ở Development; main chưa tích hợp các PR. Management API tạo version timestamp riêng; không chạy db push mù quáng. Đối chiếu filename/Git SHA/migration ledger, tạo migration mới qua quy trình CLI phù hợp, test trên DB Development được phép; trước release tái tạo DB sạch theo sequence đã duyệt. Kiểm tra live mỗi lượt.

## 5. Dữ liệu và retention

Dữ liệu sample/fixture ghi rõ nguồn và môi trường, không upload user thật vào repo. Không commit passwords, JWT, service role, hidden tests private. Dữ liệu personal export/delete theo policy được owner duyệt; backup/restore và quy trình data-preserving migration khi đã có người dùng.

## 6. Mô hình bổ sung v0.2 (logical, chưa có migration)

| Entity | Quan hệ / trường chính | Quyền và ràng buộc |
|---|---|---|
| discussion_threads/posts | problem/lesson/contest FK, author, parent, body, spoiler, visibility/status, revision | Target FK thực/association, depth bounded, public theo gate; own write, moderator |
| moderation_reports/actions | post/thread FK, reporter, reason, status, reviewer, decision, audit | Reporter own; moderator assigned; dedup; không public |
| support_tickets/messages | learner, class/course/problem FK hợp lệ, assignee, state, message | Owner/assigned teacher, private; audit |
| rating_rules/events | rules_version, contest_id, user_id, revision, old/new, rank, calculated_at | Server-only, unique event, immutable ledger, deterministic recompute |
| public_profiles | user_id unique, alias unique, opt_in, visible_fields | Private default; allowlist projection; không email/class |
| problem_statistics | problem/version, period, counters, computed_at | Derived trusted submission events, no client write; freeze/privacy |
| achievements/awards | rule_version, user_id, evidence, awarded_at | Unique rule/user/version; private unless opt-in |
| course_reviews | course_id,user_id,score,text,moderation_status,revision | Unique course/user; enrollment eligibility; visible aggregate only |
| class_sessions/attendance | class_id, start/end, agenda, private join/recording refs; session/member/state | Teacher/member scope; unique attendance per session/member; audit |
| assessment_definitions/attempts/results | course/module/class, rubric_version, item associations, user, start/end, status, score | Versioned; answer private; unique attempt/idempotency; own/class scope |
| content_assets/revisions | owner, kind, mime, size, checksum, storage_ref/link, license, visibility, review state | Private/public separation, approved revision; no executable |
| library_articles/article_topics | slug, author, revision, status, topic FK | Published-only; author/reviewer write |

Các quan hệ này phải được phân rã thành migrations độc lập theo B021–B032; không chạy SQL từ bảng thiết kế. Leaderboard là projection từ events/submissions; không tạo dữ liệu rating giả. Đối chiếu [18](18_He_thong_cong_dong_Rating_va_Thanh_tich.md), [19](19_Chien_luoc_phat_trien_kho_hoc_lieu.md) và security/QA trước khi thiết kế index, constraints, RLS, retention.
