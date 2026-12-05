# 17 — Phân tích đối thủ và benchmark sản phẩm

**Phiên bản:** 0.2.0 | **Ngày đối chiếu:** 05/12/2026. Phạm vi: thông tin công khai, không đăng nhập tài khoản học viên/giáo viên. Các chỉ số do nhà cung cấp công bố không phải kết quả kiểm toán độc lập.

## 1. Mục đích

Đối chiếu AlgoAcademy với nền tảng hoạt động thực tế để nhận diện yêu cầu còn thiếu, ưu tiên giá trị học tập và xác định thước đo. Phân biệt hiện trạng AlgoAcademy (UI Demo và các migration Development chưa tích hợp main) với đặc tả bản đích. Không nhận định tính năng đối thủ không tồn tại chỉ vì chưa xác minh được.

## 2. Benchmark 28Tech

| Khía cạnh | Bằng chứng công khai | Hướng áp dụng AlgoAcademy |
|---|---|---|
| Đào tạo có cấu trúc | [Khóa lập trình thi đấu](https://www.28tech.com.vn/lap-trinh-thi-dau) công bố 65 buổi, 130 giờ, 4 tháng, học Zoom; phần tổng quan ghi 18 contest, 600–650 bài tập | Chương trình theo topic, bài luyện tăng độ khó, checkpoint, thi thử và editorial; FR-CLS/ASM/CMS |
| C++ nâng cao | [Khóa C++ nâng cao](https://28tech.com.vn/lap-trinh-c-nang-cao) công bố 42 buổi, 12 contest và 600–650 bài tập, kiểm tra định kỳ có rank/rating | Chuẩn hóa đánh giá và rating tách biệt kết quả học; FR-ASM/RAT |
| Ngân hàng đề | [OJ problems](https://oj.28tech.com.vn/problems/) công khai mã, nhóm, điểm, % AC, số người AC | Bài tập lọc chuyên đề, thống kê có định nghĩa và nguồn dữ liệu; FR-STAT |
| Thi đấu | [OJ contests](https://oj.28tech.com.vn/contests/) có danh sách cuộc thi đã diễn ra, thời lượng và nhãn rated | Contest theo server time, rule version, rating đủ điều kiện; FR-CON/RAT |
| Xếp hạng | [OJ users](https://oj.28tech.com.vn/users/) có bảng xếp hạng, điểm và số bài | Leaderboard theo số bài, rating, thời gian và lớp với privacy guard; FR-RAT |
| Hệ sinh thái học | Website tuyển sinh, học liệu video và OJ là các điểm tham khảo; tài khoản nội bộ và luồng đồng bộ chưa kiểm chứng | Tích hợp một tài khoản, học liệu và tiến độ theo quyền; không sao chép UX hoặc nội dung |

Chú thích: số bài công bố theo khóa, có thể trùng nhau giữa khóa; không cộng thành tổng số bài duy nhất của OJ. Trang khóa lập trình thi đấu còn nêu dùng HackerRank/Codeforces, vì vậy không khẳng định mọi contest khóa đó chạy trên OJ 28Tech. Chưa xác minh quy trình hỗ trợ nội bộ, editor giáo viên, moderation, bảo mật, rating algorithm, học liệu trả phí hay số lượng người học thực. Không lấy thông tin cá nhân trong leaderboard đối thủ làm seed.

## 3. Benchmark bổ sung

| Nền tảng | Quan sát / tham chiếu | Yêu cầu áp dụng |
|---|---|---|
| [Codeforces](https://codeforces.com/blog/entry/99660) | Hướng dẫn cộng đồng mô tả contest, rating graph, editorial, virtual contest, lọc submissions | FR-CON, FR-RAT, FR-LAB, FR-COM |
| [VNOI Wiki](https://wiki.vnoi.info/vi/algo/dp) | Danh mục DP từ cơ bản đến bitmask, trên cây và tối ưu hóa | Taxonomy có chiều sâu, bài lý thuyết có chứng minh và bài luyện |
| [USACO Guide](https://usaco.guide/general/modules) | Module có lý thuyết, bài luyện xếp thứ tự, difficulty theo module, editorial | Path/prerequisite, checkpoint, chất lượng curriculum |
| [LeetCode](https://leetcode.com/problemset/) | Nguồn tham chiếu để nghiên cứu thêm UX giải bài; không kiểm toán chức năng trong lượt này | Prototype editor, lọc đề, personal history, không sao chép đề |
| [VisuAlgo](https://visualgo.net/en) | Nguồn tham chiếu để nghiên cứu thêm mô phỏng thuật toán; không kiểm toán trong lượt này | Visualizer deterministic, có giải thích và kiểm thử |

## 4. Khoảng cách cần giải quyết

1. Nền tảng: Auth thật, RLS/JWT, module/lesson, Judge Worker an toàn. Chưa đạt thì không mở rating/contest thật.
2. Học liệu: độ phủ topic, bài tập kiểm chứng, editorial và assessment; không đánh đồng số trang với giá trị.
3. Hỗ trợ: hỏi đáp theo bài, phản hồi giáo viên, lớp học trực tiếp qua link và học lại; không xây hệ thống video streaming riêng khi chưa có hạ tầng.
4. Luyện thi: rated contest, leaderboard, hồ sơ thành tích, thống kê bài và rejudge có thể tái lập.
5. Vận hành: moderation, accessibility, dữ liệu riêng tư, quota Free, content QA và release gate.

## 5. Định vị

AlgoAcademy chuyên sâu C++/Python và HSG/OI/ICPC, tích hợp học lý thuyết — thực hành — thi — phân tích năng lực — giáo viên. Đây là lợi thế mục tiêu, chưa phải lợi thế thực tế đã chứng minh. Không phát triển C, Java, web/SQL tổng quát hoặc bán khóa học/thanh toán chỉ để bắt chước đối thủ. Không tải/sao chép đề, video, lời giải, tài khoản hoặc thiết kế có bản quyền; dùng nguồn được cấp phép, tự biên soạn và liên kết hợp pháp.

## 6. Scorecard theo phiên bản

Mỗi quý hoặc khi owner yêu cầu (không tự đặt lịch), cập nhật ngày, URL, mức chứng cứ (public observed / provider claim / unverified), FR liên quan, trạng thái AlgoAcademy (planned / Dev validated / integrated / released), benchmark và quyết định. Đo theo funnel học, bài AC duy nhất, completion, chất lượng đề, support resolution và judge reliability; không chấm điểm đối thủ bằng dữ liệu không kiểm chứng. Xem chỉ tiêu học liệu ở [19](19_Chien_luoc_phat_trien_kho_hoc_lieu.md).
