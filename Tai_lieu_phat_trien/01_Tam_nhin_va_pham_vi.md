# 01 — Tầm nhìn và phạm vi sản phẩm (Vision & BRD)

**Trạng thái:** Đặc tả mục tiêu đề xuất; các giới hạn đã chốt ở README là bắt buộc.

## 1. Bài toán và giá trị

Người học lập trình thi đấu cần một hành trình liên tục từ kiến thức cơ bản đến giải thuật khó, không phải tự ghép nhiều website để học lý thuyết, luyện đề, lưu code, theo dõi tiến độ. Giáo viên cần công cụ soạn bài, kiểm soát đề, giao bài và đánh giá đội tuyển theo năng lực thực tế. AlgoAcademy cung cấp hệ thống học — thực hành — thi — phản hồi — ôn tập, lấy kết quả học thật làm trọng tâm.

## 2. Phạm vi cố định

- C++ là ngôn ngữ trọng tâm; Python có lộ trình và máy chấm đầy đủ với giới hạn phù hợp.
- Đối tượng: người mới; HSG trường/huyện/tỉnh/quốc gia, OI và ICPC; giáo viên/coach và admin.
- Ngôn ngữ giao diện tiếng Việt; thiết kế có khả năng mở rộng i18n nhưng không cần dịch đa ngôn ngữ lúc đầu.
- Không phát triển track C, Java, web, Git/GitHub, SQL, mạng, an toàn thông tin, AI hoặc CNTT tổng quát. Không cửa hàng khóa học, thanh toán, thuê bao hay AI sinh nội dung nếu chưa đổi phạm vi được duyệt.
- Không hứa chứng chỉ chính thức, thành tích thi thật, số người dùng hoặc khả năng chấm khi hệ thống chưa có bằng chứng.

## 3. Personas và nhu cầu

| Persona | Nhu cầu | Kết quả mong đợi |
|---|---|---|
| Khách | Khám phá, xem bài mở, hiểu lộ trình | Chọn được hướng học |
| Người nhập môn | Ví dụ đơn giản, hướng dẫn I/O, lỗi dễ hiểu | Tự giải được bài cơ bản |
| Học viên nâng cao | Luyện theo topic, độ khó, gợi ý, phân tích lỗi | Cải thiện kỹ thuật và tốc độ |
| HSG/OI | Subtask, đề theo cấp, thi thử, phân tích điểm | Có kế hoạch ôn và nhận diện kỹ năng yếu |
| ICPC | Contest thời gian giới hạn, penalty, chiến thuật | Nâng số bài giải và phối hợp theo luật |
| Giáo viên/coach | Soạn, xuất bản, giao bài, kiểm tra tiến độ | Quản lý học liệu/lớp theo phạm vi |
| Admin | Kiểm duyệt, vai trò, giám sát hệ thống | Hệ thống ổn định, dữ liệu an toàn |

## 4. Trụ cột sản phẩm

Public Academy (khám phá); Learning Studio (học tương tác); Coding Lab và Problem Bank (luyện tập thật); Contest Arena (thi); Learning Analytics (phân tích); Teaching/Research Studio (soạn, giao, quản lý); Admin Console (quản trị). Mỗi trụ cột phải có luồng hoàn chỉnh, không chỉ các trang placeholder.

## 5. Thước đo thành công đề xuất

- Activation: tỷ lệ người đăng ký hoàn thành bài học hoặc nộp bài đầu tiên trong 7 ngày; không tính Demo.
- Learning: tỷ lệ hoàn thành học phần, số bài AC duy nhất, kỹ năng đã có minh chứng và cải thiện theo thời gian.
- Judge: tỷ lệ job hoàn tất, thời gian chờ p50/p95, lỗi hạ tầng, tỷ lệ retry; không tính CE/WA là lỗi hạ tầng.
- Teaching: thời gian soạn/xuất bản, tỷ lệ bài giao được nộp, độ phủ kỹ năng.
- Reliability: không lộ dữ liệu riêng/hidden tests, không xuất bản sai quyền; đo availability và thời gian khôi phục khi có hạ tầng phù hợp.
- Số liệu mục tiêu cụ thể là đề xuất ở NFR, cần benchmark và duyệt, không bịa số hiện có.

## 6. Phát hành theo giá trị

Alpha nội bộ: Auth + nội dung học + luyện một lát cắt an toàn. Beta: Judge thật, bank có học liệu kiểm duyệt, lớp học và tiến độ. V1 chính thức: toàn bộ P0/P1 đã được nghiệm thu, security/release gate đạt; P2/P3 theo nhu cầu và năng lực hạ tầng. Các mốc này không phải deadline cam kết.

## 7. Mở rộng v0.2

Tham chiếu [benchmark](17_Phan_tich_doi_thu_va_Benchmark.md), mục tiêu bổ sung community/support, rating/leaderboard, thống kê đề, đánh giá đầu vào và định kỳ, lịch buổi học/link trực tuyến, CMS, thư viện kiến thức, review và portfolio. Đây là các năng lực trong phạm vi đào tạo lập trình thi đấu, không phải mở rộng kinh doanh. Ưu tiên giá trị học tập và chất lượng học liệu; chỉ tiêu số lượng xem 19. Không triển khai các tính năng phụ trước security/Judge và moderation tương ứng.
