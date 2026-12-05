# 16 — Hướng dẫn sử dụng và kịch bản nghiệm thu người dùng

**Lưu ý:** Đây là hướng dẫn của bản đích, dùng để thiết kế và UAT. Không phải hướng dẫn khẳng định website hiện đã có các chức năng thật. Khi release, cập nhật screenshot và chỉ giữ chức năng đã nghiệm thu.

## 1. Khách truy cập

Vào trang chủ, chọn mục tiêu học và C++/Python; xem lộ trình, danh mục khóa, bài học thử và đề công khai. Lọc theo topic/level, đọc yêu cầu tiên quyết. Đăng ký để lưu tiến độ và nộp bài. Nếu nội dung đang Demo, giao diện phải ghi rõ; không yêu cầu thanh toán.

## 2. Học viên

1. Đăng ký/xác nhận theo cấu hình Auth, đăng nhập, đặt mục tiêu và ngôn ngữ.
2. Chọn khóa phù hợp, tham gia, học lần lượt hoặc theo tiên quyết; mở bài học, xem lý thuyết, code mẫu, mô phỏng, trả lời quiz.
3. Lưu ghi chú riêng, bookmark, hoàn thành bài; dashboard hiển thị học tiếp và tiến độ thật.
4. Vào ngân hàng đề, lọc topic/độ khó, đọc đề và constraints, viết C++/Python, chạy sample/stdin, nộp bài. Xem queue/verdict, sửa và nộp lại. Nếu chưa có Judge thật, hệ thống phải nói chưa khả dụng.
5. Đăng ký contest được phép, theo giờ server, giải bài, xem scoreboard theo luật, đọc editorial sau khi mở.
6. Xem năng lực theo topic, lịch sử bài nộp và gợi ý ôn tập; quản lý cài đặt, phiên, dữ liệu riêng.

Khi mạng lỗi, không khẳng định đã lưu/nộp; giữ draft và cho retry an toàn. CE/WA/TLE là phản hồi bài làm, lỗi worker là lỗi hệ thống. Không được đọc code/bài nộp người khác.

## 3. Giáo viên/coach

Admin cấp role đúng. Vào Teaching Studio; tạo khóa draft, module, lesson blocks, preview learner/teacher, gửi duyệt; tạo đề với limits, sample, hidden cases/subtasks, reference solution; chạy validation trước publish. Tạo lớp/đội tuyển, mời học viên, giao bài/khóa/contest với deadline; xem bài nộp thuộc lớp, nhận xét và phân tích topic yếu. Chỉ quản lý lớp/nội dung được giao. Research note riêng có thể chuyển draft; không tự public hoặc sử dụng AI ngoài scope.

## 4. Quản trị viên

Đăng nhập có quyền admin xác minh server; quản lý tài khoản/role, kiểm duyệt khóa/đề, taxonomy, flags, audit. Kiểm tra queue/worker, retry/rejudge theo quyền và lý do; không có chức năng shell tùy ý. Mọi thao tác nhạy cảm có xác nhận, audit và phân quyền tối thiểu.

## 5. UAT theo persona

| Người dùng | Kịch bản | Mong đợi |
|---|---|---|
| Khách | Mở khóa published/draft qua URL | Published được; draft không lộ |
| Người mới | Đăng ký → học bài → hoàn thành → reload | Progress/resume đúng |
| HSG | Lọc bài DP → submit → xem subtask | Verdict/điểm thật và giới hạn đúng |
| Thí sinh | Đăng ký contest → submit hết giờ | Server chặn late; board đúng rule |
| Teacher | Tạo draft → review → giao bài → xem lớp | Quyền owner/class đúng; lớp khác bị chặn |
| Admin | Cấp/thu hồi role và review | Audit và quyền thay đổi thật |
| A/B | Đổi UUID trên API | Không đọc/sửa dữ liệu người khác |

Ghi version/SHA, tài khoản thử, thời gian, steps, expected/actual, status, defect ID, cleanup. Chỉ công bố hướng dẫn chính thức sau nghiệm thu và owner release approval.

## 6. Luồng sử dụng mở rộng v0.2

Learner hỏi đáp theo bài hoặc mở ticket riêng cho giáo viên; xem lịch học/lớp, link buổi học và recording được phép; thực hiện diagnostic/checkpoint, xem feedback theo rubric. Sau contest rated/finalized, xem rating và lịch sử biến động, leaderboard theo scope, thống kê đề; chỉ chia sẻ portfolio khi opt-in. Có thể review khóa đã tham gia đủ điều kiện; báo cáo nội dung sai/vi phạm. Teacher quản lý tài liệu có nguồn, lịch/attendance, assessment và trả lời ticket lớp; moderator xử lý báo cáo có audit. Knowledge Library là kho chuyên đề C++/Python đã duyệt. Các chức năng này chỉ xuất hiện như dữ liệu thật sau test TC-13–TC-19 và approval tương ứng.
