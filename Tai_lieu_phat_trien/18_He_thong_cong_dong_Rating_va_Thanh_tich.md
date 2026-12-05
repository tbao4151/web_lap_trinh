# 18 — Community, Rating, Leaderboard và thành tích

**Phiên bản:** 0.2.0. Thiết kế mục tiêu, chưa triển khai. Tham chiếu FR-COM, FR-RAT, FR-STAT, FR-ACH, FR-SUP và FR-REV trong SRS. Không triển khai trước Auth, RLS, moderation và Judge tương ứng.

## 1. Community và hỗ trợ học viên

- Thảo luận theo problem/lesson/contest: tạo câu hỏi, trả lời, code block đã sanitize, đánh dấu spoiler, filter mới/hữu ích, phân trang, subscribe thông báo trong app.
- Learner sửa/xóa bài của mình theo revision; teacher có thể trả lời và đánh dấu giải đáp trong scope; moderator khóa thread, ẩn nội dung, xử lý report có lý do, audit và khiếu nại. Guest chỉ đọc thread đã public và không bị khóa theo contest.
- Help request riêng: learner gửi câu hỏi liên quan bài/khóa/lớp, trạng thái open/assigned/answered/closed, teacher được phân công mới đọc/trả lời; không công khai ticket hay code cá nhân. Không có nhắn tin riêng giữa người dùng mặc định, không công khai thông tin liên lạc hoặc dữ liệu trẻ vị thành niên.
- Chặn spam bằng rate limit, max length, cooldown và report dedup; XSS/markdown sanitize, safe links, không upload file tùy ý. Không xuất hiện editorial, lời giải, hint trong contest active khi policy cấm; lọc cả direct URL/API, search/cache và thông báo.

## 2. Rating thi đấu

Rating phản ánh kết quả thi tương đối, không phải điểm học tập, chứng chỉ hay giá trị người học. Chỉ contest có nhãn rated, đủ điều kiện và finalized mới thay đổi rating. Practice, virtual, contest canceled/unrated và lỗi infrastructure không làm biến động rating.

Thiết kế đề xuất: versioned algorithm dựa trên expected performance và rank thực tế; có quy tắc tie, người mới/unrated, min participants, initial rating và rank thresholds. Các con số, hệ số và thuật toán cuối phải được review/benchmark bằng fixtures độc lập trước khi phát hành; không tự lấy thuật toán hoặc thang điểm đối thủ. Trạng thái provisional phải rõ. Rating event lưu contest, user, old/new rating, rank, rules_version, result_revision, calculated_at. Unique theo contest/user/revision, immutable ledger; cache rating hiện tại là dẫn xuất. Rejudge tái tính theo thứ tự contest và policy, ghi revision/actor/reason; rerun không cộng hai lần; rollback bằng recompute, không sửa trực tiếp giá trị.

## 3. Bảng xếp hạng và thống kê

| Loại bảng | Cách tính / phạm vi |
|---|---|
| Rating | Chỉ rated/finalized; tie rule ổn định; filter mùa/ngôn ngữ nếu đủ dữ liệu |
| Số bài đã giải | COUNT DISTINCT problem_id có AC hợp lệ; nhiều ngôn ngữ hoặc submit lặp chỉ tính một bài |
| Theo topic | Bài AC duy nhất thuộc topic; bài đa tag được tính một lần trong từng topic, không cộng trùng thành tổng |
| Theo thời gian | Khoảng UTC rõ, hiển thị giờ địa phương; công bố cách lọc |
| Theo lớp/đội tuyển | Chỉ membership/teacher được phép; không public mặc định |
| Contest | Theo tài liệu 10; freeze, eligibility, rule version và thời gian server |

Problem statistics: tổng submission hợp lệ, tổng AC, unique solver, tỷ lệ AC = AC submissions / submissions được tính (công bố CE/infra exclusion rule), null khi denominator = 0. Tách practice/contest, giữ revision; sau rejudge cập nhật từ nguồn tin cậy; không lộ submission source, hidden cases hoặc frozen results. Nếu có bảng bài nộp tối ưu, chỉ hiện metadata và public opt-in, không hiện code mặc định. Pagination, cache có invalidation và privacy partition.

## 4. Hồ sơ công khai và thành tích

Public profile opt-in, mặc định riêng tư nhất phù hợp với learner nhỏ tuổi; chỉ alias, rating/rank đã công bố, số bài, topic/contest đã được phép. Email, lớp, tên thật, tiến độ/ghi chú, code, kết quả riêng không public. User có thể tắt hiển thị; server/cache/search phải đồng bộ chính sách. Achievement versioned: hoàn thành checkpoint, AC duy nhất, mốc rating/contest, mastery evidence; unique award theo user/rule/version. Không thưởng spam submit; không coi huy hiệu là chứng chỉ. Portfolio cá nhân có thể chia sẻ theo opt-in và rút quyền.

## 5. Review khóa học

Learner có enrollment hợp lệ và điều kiện hoàn thành được định nghĩa mới được review; unique course/user, edit/revision, rating 1–5 đề xuất, nhận xét text đã lọc. Chỉ aggregate review visible, moderation có audit; không tạo review giả, không yêu cầu mua khóa học. Báo cáo nội dung và phản hồi của tác giả theo quyền.

## 6. Nghiệm thu

- TC-13: guest/learner A/B/teacher khác lớp/moderator, direct API, edit/own, spam, XSS, report, hidden/contest spoiler, support ticket private.
- TC-14: deterministic rating/leaderboard, tie, unrated/virtual/cancelled không đổi điểm, duplicate finalization, rejudge, privacy/freeze và zero denominator.
- TC-15: achievement không tính lặp, review eligibility và moderation, opt-out profile invalidate cache.
- Chỉ dữ liệu thật mới được xếp hạng; fixture/Demo tách riêng. Không phát hành tính năng cộng đồng nếu chưa có moderation và quy trình xử lý dữ liệu riêng tư.
