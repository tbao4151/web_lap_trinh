# 04 — Curriculum và chuẩn học liệu

## 1. Cấu trúc chương trình

Topic là trung lập ngôn ngữ; course là một lát cắt có ngôn ngữ/cấp độ cụ thể. Skill là đơn vị năng lực có minh chứng. Path là thứ tự course/topic/problem, có tiên quyết và checkpoint. Không gán một level duy nhất cho toàn bộ learner.

| Giai đoạn | Nội dung | Bài tập và đánh giá |
|---|---|---|
| L0 Nhập môn | I/O, kiểu số, biến, toán tử, điều kiện, vòng lặp, hàm, mảng/list, chuỗi, lỗi | Bài nhỏ, test biên, quiz và checkpoint |
| L1 Cơ bản | Complexity, sort/search, prefix/difference, two pointers, sliding window, greedy, recursion, backtracking, bit | Tự phân tích O(), giải bài đơn giản có constraints |
| L2 HSG nền tảng | Stack/queue, hash, set/map, heap, DSU, number theory, combinatorics, DP 1D/2D | Chuyên đề, bài nhiều subtask, đề trường/huyện |
| L3 HSG nâng cao | Tree, BFS/DFS, shortest path, MST, DP tối ưu, Fenwick/segment tree, LCA | Đề tỉnh/quốc gia, kiểm thử giới hạn |
| L4 OI/ICPC | Tree DP, bitmask, SCC, string KMP/Z/trie, flow, advanced graph, geometry, optimization | Contest IOI/ICPC, editorial, phân tích sau thi |

Các level database hiện có đề xuất ánh xạ: beginner, basic, intermediate, advanced, oi_icpc. C++ tập trung STL, overflow, fast I/O, iterator, memory; Python tập trung collections, integer, recursion, input/output và giới hạn hiệu năng. Phiên bản toolchain pin khi triển khai Judge; không khẳng định đã hỗ trợ phiên bản cụ thể trước đó.

## 2. Chuẩn khóa, học phần, bài học

Course: slug, title, mục tiêu đo được, language, level, author, mô tả, tiên quyết, ước lượng thời lượng, module, checkpoint, trạng thái và revision. Module: mục tiêu, thứ tự, prerequisite, bài học và bài thực hành. Lesson: lý thuyết ngắn, ví dụ từ đơn giản đến khó, giải thích thuật toán/invariant, code, complexity, lỗi thường gặp, quiz và bài tập.

Lesson blocks: rich text, code, callout, quiz, visualizer, problem reference, slide, video, diagram, teacher note. Mọi block có schema/version, validation độ dài/kích thước; nội dung teacher note tách khỏi payload công khai.

## 3. Chuẩn đề bài

- ID/slug, title, statement tiếng Việt, constraints (kiểu số, N, giới hạn tổng), input/output, sample ít nhất một có giải thích.
- Topic/skill, độ khó có căn cứ, ngôn ngữ và limits theo C++/Python, starter code phù hợp.
- Lời giải: ý tưởng, chứng minh hoặc invariant, complexity, reference solution, các lỗi phổ biến; hint theo cấp độ.
- Test: sample/hidden, boundary, extreme, random deterministic seed, adversarial cases; subtask có điểm, ràng buộc và nhóm testcase. Reference solution phải AC; lời giải sai có chủ đích phải bị loại phù hợp.
- Nguồn, tác giả, giấy phép/quyền sử dụng; không sao chép đề có bản quyền khi chưa được phép, không tải dữ liệu học viên thật.

## 4. Biên soạn và kiểm duyệt

Draft → validation schema → review sư phạm + kỹ thuật → kiểm thử reference/test data → publish version bất biến đối với submissions/contest → archive khi cần. Sửa đề đã có bài nộp tạo version mới; rejudge theo quy trình có audit. Không mở hidden tests cho học viên.

## 5. Kế hoạch nội dung đề xuất

Mỗi lát cắt ưu tiên 1 module, bài lý thuyết đầy đủ, bộ bài luyện có test và một checkpoint; sau khi nghiệm thu mới nhân rộng. Đề xuất pilot C++ I/O, mảng, prefix sum; Python tương ứng. Chỉ ghi số lượng đã biên soạn từ dữ liệu thật, không cam kết quy mô nội dung trước khi có tác giả và nguồn hợp lệ.

## 6. Kế hoạch kho học liệu v0.2

Áp dụng [19_Chien_luoc_phat_trien_kho_hoc_lieu.md](19_Chien_luoc_phat_trien_kho_hoc_lieu.md) để lập inventory, pilot/V1/trưởng thành, phân bổ track, quy trình biên soạn/review, CMS và assessment. Chỉ tiêu quy mô là định hướng, không được tự tính nội dung mock hoặc tạo hàng loạt bài chưa kiểm duyệt. Tham chiếu đối thủ ở 17 chỉ để benchmark; không sao chép nội dung. Mỗi problem published cần evidence Judge/reference/test và nguồn hợp lệ.
