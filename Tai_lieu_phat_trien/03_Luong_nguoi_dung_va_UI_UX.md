# 03 — User journeys, sitemap và UX specification

## 1. Sitemap mục tiêu

Tái sử dụng route hiện có thay vì đổi URL hàng loạt; tên route mới dưới đây là đề xuất, kiểm tra source trước khi tạo.

| Không gian | Routes tiêu biểu | Chức năng |
|---|---|---|
| Public | /, /khoa-hoc, /khoa-hoc/[slug], /lo-trinh, /lo-trinh/[slug], /bai-tap, /gioi-thieu | Khám phá và học thử |
| Auth | /dang-nhap, /dang-ky, /quen-mat-khau, /dat-lai-mat-khau | Auth thật |
| Learner | /hoc, /hoc/khoa-hoc, /hoc/khoa-hoc/[courseSlug]/bai/[lessonSlug], /hoc/bai-tap, /hoc/bai-tap/[slug], /hoc/bai-nop/[id], /hoc/tien-do, /hoc/ghi-chu, /hoc/lo-trinh, /hoc/cuoc-thi, /hoc/cuoc-thi/[slug], /hoc/tai-khoan | Học, luyện, thi |
| Teacher | /giang-vien, /giang-vien/khoa-hoc, /giang-vien/khoa-hoc/[id]/bien-soan, /giang-vien/bai-hoc/[id]/soan-thao, /giang-vien/ngan-hang-bai-tap, /giang-vien/bai-tap/[id]/bien-soan, /giang-vien/lop-hoc, /giang-vien/lop-hoc/[id], /giang-vien/bai-nop, /giang-vien/nghien-cuu | Quản lý nội dung/lớp |
| Admin | /quan-tri, /quan-tri/nguoi-dung, /quan-tri/noi-dung, /quan-tri/cau-hinh | Quản trị; thêm Judge/Audit khi được nghiệm thu |

Legacy checkout chỉ là Demo; ẩn hoặc chuyển hướng an toàn, không xóa dữ liệu và không phát triển thanh toán.

## 2. Luồng end-to-end

| Journey | Bước chính | Ngoại lệ phải thiết kế |
|---|---|---|
| J01 Khách → học viên | Home → chọn C++/Python → course → học thử → đăng ký → xác nhận → tham gia → học tiếp | Link hết hạn, tài khoản tồn tại, course archived |
| J02 Học bài | Dashboard → lesson → quiz/visualizer → note → hoàn thành → bài sau | Lỗi lưu, bài bị gỡ, quyền enrollment, mạng mất |
| J03 Luyện bài | Bank → lọc topic → đề → editor → run → submit → verdict → phân tích → sửa/nộp lại | Queue đầy, CE/TLE, lỗi worker, retry, tab reload |
| J04 Thi | Đăng ký → đợi giờ → phòng thi → nộp → bảng điểm → kết thúc → review | Mất mạng, hết giờ, freeze, contest hủy |
| J05 Giáo viên | Tạo draft → xây module/lesson → preview → gửi review → publish → giao lớp → theo dõi | Validation, version conflict, từ chối review |
| J06 Admin | Xác minh role → quản lý nội dung/user → thao tác có lý do → audit → xác minh | 403, xung đột, thay đổi quyền giữa phiên |

## 3. Màn hình trọng tâm

- Home: định vị rõ C++/Python, CTA học/luyện, mục tiêu HSG/OI/ICPC, ví dụ tương tác thật hoặc Demo có nhãn, khóa nổi bật.
- Catalog: filters cạnh danh sách, mobile dạng drawer, URL query, kết quả trống có reset, không đưa Draft vào payload.
- Lesson: sidebar module có trạng thái, vùng đọc vừa phải, thanh điều hướng trước/sau, note/quiz, chế độ tập trung; teacher notes không gửi learner.
- Coding Lab: desktop split statement/editor/output, mobile tabs; giữ code khi đổi layout; nút Run/Submit phân biệt; status queue và verdict có text, không chỉ màu.
- Contest: header thời gian server, đề theo mã, submit history, scoreboard theo luật; mất mạng hiện cảnh báo không tự ghi nhận bài đã gửi.
- Teaching: builder theo bước, draft autosave có timestamp, preview, validation trước publish, cảnh báo revision conflict.
- Admin: bảng filter/pagination, hành động nhạy cảm có confirm và lý do; không lộ secret.

## 4. UX/accessibility

Giữ design system hiện có (tokens, light/dark, tiếng Việt, font đọc/code), không tái thiết kế đồng loạt. Dùng component chung, trạng thái loading skeleton, empty với CTA hợp lệ, retry có giới hạn, lỗi validation gắn field, toast không thay thế thông tin quan trọng. Keyboard focus, label, landmark, skip link, modal trap/return focus, screen reader status, tương phản WCAG 2.2 AA làm mục tiêu. Kiểm thử 360/390/768/1280/1920 px; không tràn ngang ngoài khối code/bảng scroll. Không dùng icon thay text; icon chức năng có accessible name.

## 5. Demo và dữ liệu thật

Demo có banner rõ; role switcher chỉ cho Demo, không dùng để xác thực. Khi chuyển mỗi luồng sang backend thật, giữ đường trải nghiệm Demo tách biệt, không chuyển localStorage riêng tư thành dữ liệu server mà không có cơ chế người dùng duyệt. Khi backend mất kết nối, báo không khả dụng; không fallback dữ liệu giả để hiển thị kết quả thật.
