# 19 — Chiến lược phát triển kho học liệu và đào tạo

**Phiên bản:** 0.2.0. Mục tiêu nội dung đã được đồng ý đưa vào tài liệu; số lượng là kế hoạch định hướng, không phải quota bắt buộc hay thành tích đã đạt. Tất cả nội dung chỉ C++/Python competitive programming. Xem [04](04_Chuong_trinh_hoc_va_hoc_lieu.md) về chuẩn chương trình.

## 1. Mục tiêu quy mô

| Loại | Pilot đề xuất | V1 định hướng | Trưởng thành định hướng |
|---|---:|---:|---:|
| Khóa học | 1 C++ + 1 Python | 6–10 | 20–30 |
| Chuyên đề | 3–5 | 20–30 | 80–120 |
| Bài giảng | 8–12 | 60–100 | 400–600 |
| Bài tập lập trình duy nhất | 20–30 | 200–300 | 2.000–3.000 |
| Câu hỏi quiz | 20–30 | 150–300 | 1.000+ |
| Bộ đề thi thử | 1–2 | 10–20 | 100+ |
| Visualizer | 1–2 | 5–10 | 30–50 |

Số lượng là target đề xuất theo năng lực review và Judge, không cam kết thời hạn. Đếm ID published duy nhất, không cộng bản dịch, revision, seed, đề trùng hay mock. Pilot có thể thu hẹp khi hạ tầng chưa đủ; trước release chốt phạm vi nội dung cụ thể với owner. Chất lượng và quyền sử dụng là gate bắt buộc.

## 2. Ma trận chương trình và phân bổ V1

| Track | Năng lực | Đề xuất bài giảng / bài tập |
|---|---|---:|
| C++ nhập môn + Python nhập môn | I/O, kiểu, điều kiện, vòng lặp, hàm, mảng/list, chuỗi | 20 / 60 |
| Thuật toán cơ bản | Complexity, sort/search, prefix sum, two pointers, greedy, recursion | 15 / 55 |
| HSG nền tảng | Stack, queue, hash, heap, DSU, toán, DP | 20 / 65 |
| HSG nâng cao | Graph/tree, shortest path, MST, Fenwick/segment tree, LCA | 15 / 50 |
| OI/ICPC nhập môn nâng cao | Bitmask, string, SCC, tree DP, tổng hợp | 10 / 30 |

Tổng ví dụ 80 bài giảng / 260 bài tập. Một topic có bài dùng chung C++/Python nếu limits cho phép, lời giải/reference theo từng language; không gán Python phù hợp khi benchmark không đạt. Mỗi track có prerequisites, mục tiêu đo được, lessons, practice set dễ → khó, checkpoint, assessment và editorial. Đề thi thực phải có nguồn/quyền hợp lệ; đề tự biên soạn không gắn nhãn đề chính thức.

## 3. Quy trình biên soạn

1. Curriculum lead xác định skill, mục tiêu, prerequisites, difficulty rubric (độ phức tạp ý tưởng, implementation, constraints).
2. Author viết bài gốc hoặc chọn nguồn có license; ghi source URL, attribution, license/permission, version, reviewer, ngày. Không sao chép nội dung 28Tech/Codeforces/LeetCode/VNOI/USACO chỉ vì xem được công khai.
3. Tạo lesson draft (giải thích, invariant/chứng minh, complexity, ví dụ, code cả hai khi phù hợp, quiz và practice links).
4. Tạo problem draft: statement, I/O, bounds, sample, language limits, editorial, reference solutions, generator seed/checksum, boundary/extreme/random/negative tests, subtask.
5. Review độc lập sư phạm + kỹ thuật; chạy reference đúng, mutant/negative giải sai bị bắt, verify expected outputs; không publish nếu Judge chưa kiểm chứng.
6. Publish version bất biến, mapping curriculum, note changelog; nếu lỗi, quarantine/archived/rejudge theo policy. Đề bị báo lỗi chuyển ticket, không âm thầm sửa kết quả cũ.

## 4. Content Management (FR-CMS)

CMS quản lý metadata, version, quyền sử dụng, định dạng PDF/slide/video/link, tài liệu đính kèm và download theo scope. File có size/type allowlist, checksum, storage ACL, private teacher/test data tách biệt, preview an toàn, signed URL ngắn hạn nếu private. Không upload executable hoặc script để phục vụ web. Video ưu tiên link/embed hợp pháp, không tự xây streaming hay dùng paid storage; nếu không có quyền tải lại thì chỉ liên kết nguồn. Review state draft/in_review/changes_requested/published/archived; dùng revision và audit; editor khác không ghi đè.

## 5. Assessment Center (FR-ASM)

- Kiểm tra đầu vào (diagnostic theo topic/ngôn ngữ), checkpoint cuối module, kiểm tra định kỳ theo lớp, đề thi thử HSG, cuối khóa. Kết quả diagnostic chỉ định hướng học, không gán năng lực cố định.
- Assessment definition có mục tiêu, phiên bản đề/quiz, rubric, thời lượng, eligibility, attempt policy, open/close time, feedback policy. Score từ quiz/real Judge đã xác minh; tách practice/official attempt.
- Học viên xem phân tích kỹ năng, câu sai và lộ trình ôn; đáp án chỉ mở theo policy. Giáo viên thấy kết quả trong lớp được giao; không public điểm cá nhân.
- TC-16: quyền, deadline, resume, attempt idempotency, không lộ đáp án trước thời điểm mở, rubric version, kết quả tái lập.

## 6. Live Classroom & Support (FR-CLS/FR-SUP)

Teacher đặt lịch buổi học (UTC, hiển thị local), mục tiêu, agenda, link hội nghị được phép, tài liệu, recording link có quyền, attendance và bài giao sau buổi. Learner chỉ xem lớp của mình, calendar nội bộ, join link đúng scope, xem lại tài liệu. Không tự tạo phòng Zoom/Meet, thuê dịch vụ, bật email hoặc lịch automation; chỉ link do teacher cấu hình, phù hợp Free. Attendance ghi theo quy trình xác thực/teacher, không giả có mặt từ việc mở link; correction có audit. Support ticket theo [18](18_He_thong_cong_dong_Rating_va_Thanh_tich.md). TC-17: membership scope, link private, sửa attendance, recording rights, expired session và calendar timezone.

## 7. Knowledge Library

Thư viện kiến thức/ bài viết chuyên đề gồm bài hướng dẫn, cẩm nang STL/Python collections, complexity, lỗi phổ biến, bài phân tích contest đã mở, nguồn đọc thêm. Search/tag/topic, revision, review, published-only visibility; không phát triển blog CNTT tổng quát. Tác giả/nguồn/license bắt buộc.

## 8. Theo dõi chất lượng và tiến độ

Content inventory theo track/topic/level/language, author/reviewer/status/version, problem/test coverage, license, date, defect. Metrics: published unique items, % có review+reference+tests, % topic có bài luyện/checkpoint, time-to-fix content errors, tỷ lệ hoàn thành và phân bố difficulty. 100% published items phải qua review và có provenance; 100% published judge problems có reference/test evidence. Không tự sinh hàng nghìn bài chưa duyệt; nếu AI hỗ trợ soạn nháp theo quyền, reviewer phải kiểm chứng từng nội dung và không phát sinh paid service. Không dùng dữ liệu học viên làm nguồn biên soạn nếu chưa có phép.
