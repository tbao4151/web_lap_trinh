# 02 — Đặc tả yêu cầu chức năng (SRS)

Mỗi FR dưới đây là một nhóm chức năng có thể phân rã thành ticket nhỏ. P0–P2 là ưu tiên đề xuất, không phải trạng thái đã triển khai. AC tối thiểu áp dụng cùng test plan và phân quyền. Khi có yêu cầu bảo mật, chặn truy cập phải thực hiện ở server/RLS, không chỉ ẩn nút.

## A. Public Academy và tài khoản

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-PUB-01 | P0 | Trang chủ: giới thiệu, chọn mục tiêu, lộ trình nổi bật, danh mục, học thử DP trực quan, CTA, FAQ | Chỉ thông điệp C++/Python; CTA đến trang hợp lệ; minh bạch Demo |
| FR-PUB-02 | P0 | Danh mục: tìm kiếm từ khóa, lọc ngôn ngữ/topic/cấp độ/mục tiêu, sắp xếp, phân trang, trạng thái trống | Chỉ thấy Published; URL lưu bộ lọc, reset được; không rò bản nháp |
| FR-PUB-03 | P0 | Chi tiết khóa: mục tiêu, yêu cầu tiên quyết, đề cương, tác giả, bài mở, thời lượng ước tính, tham gia học | Liên kết hợp lệ; không tạo enrollment giả; không checkout |
| FR-PUB-04 | P0 | Lộ trình: nhập môn C++/Python, HSG, OI/ICPC; mốc, topic, bài tiên quyết và đề luyện | Mỗi chặng chỉ đến học liệu thực có; hiện rõ thiếu nội dung |
| FR-PUB-05 | P1 | Ngân hàng đề mở: tìm kiếm, lọc độ khó/topic/ngôn ngữ, xem đề và sample | Hidden test không bao giờ ra API; đăng nhập để nộp |
| FR-PUB-06 | P1 | Giới thiệu, trợ giúp, phản hồi lỗi nội dung, điều khoản, quyền riêng tư | Có trạng thái gửi thật; không nói đã gửi nếu chưa có backend |
| FR-AUTH-01 | P0 | Đăng ký, xác nhận email theo cấu hình, đăng nhập, đăng xuất, quên/đặt lại mật khẩu | Phiên hợp lệ qua server; thông báo chung không lộ email tồn tại |
| FR-AUTH-02 | P0 | Hồ sơ: tên hiển thị, ngôn ngữ, mục tiêu, cài đặt cá nhân; đổi mật khẩu, quản lý phiên | Chỉ owner; không tự sửa role; không hiển thị email công khai |
| FR-AUTH-03 | P0 | Role server-side, điều hướng theo quyền, 401/403, truy cập URL trực tiếp | Giả role trên localStorage/JWT user metadata không tăng quyền |
| FR-AUTH-04 | P1 | Yêu cầu xuất/xóa dữ liệu cá nhân, thu hồi phiên, quản lý quyền riêng tư | Xác minh danh tính và phụ thuộc trước khi xóa; không xóa nhầm dữ liệu lớp |

## B. Learning Studio

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-LEARN-01 | P0 | Dashboard: học tiếp, mục tiêu, lộ trình đang theo, tiến độ, bài nên ôn, bài gần đây | Dữ liệu cá nhân thật; người mới có onboarding |
| FR-LEARN-02 | P0 | Tham gia khóa, danh sách khóa, trạng thái chưa học/đang học/hoàn thành, chuyển ngôn ngữ khi có bản tương ứng | Không tạo bản ghi trùng; resume đúng bài |
| FR-LEARN-03 | P0 | Lesson Player: mục lục, trước/sau, focus mode, rich text, code C++/Python, callout, diagram, quiz, bài tập liên kết, slide, video hợp pháp, visualizer | Responsive, nội dung không tin cậy được sanitize; teacher note không xuất hiện trong payload learner |
| FR-LEARN-04 | P0 | Tiến độ: đánh dấu hoàn thành, resume, tiến độ theo module/course, đồng bộ nhiều thiết bị | Idempotent; trạng thái được lưu thật; xử lý lỗi mạng |
| FR-LEARN-05 | P1 | Ghi chú riêng, bookmark, tìm kiếm, sửa/xóa, lọc theo khóa/bài, truy cập lại đoạn nội dung | Chỉ owner; lưu nháp trước khi rời; không lộ ghi chú giữa tài khoản |
| FR-LEARN-06 | P1 | Quiz: câu hỏi, lựa chọn, kiểm tra, giải thích, làm lại; bài checkpoint theo module | Không gửi đáp án trước thời điểm cho phép; phân biệt kết quả quiz với Judge |
| FR-LEARN-07 | P1 | Visualizer: từng bước, play/pause, reset, nhập dữ liệu có giới hạn, bảng trạng thái, giải thích | Tái hiện thuật toán chính xác; keyboard; không thực thi mã tùy ý |
| FR-LEARN-08 | P2 | Ôn tập: gợi ý topic từ bằng chứng học/giải bài, nhắc ôn trong ứng dụng, thử thách cá nhân | Quy tắc minh bạch, không cần AI; không tự tạo lịch ngoại vi |

## C. Problem Bank và Coding Lab

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-PROB-01 | P0 | Danh sách bài: mã, tên, topic, cấp độ, tags, ngôn ngữ, solved/attempted/unsolved, tìm kiếm, lọc, phân trang | Trạng thái giải cá nhân; guest không thấy dữ liệu của người khác |
| FR-PROB-02 | P0 | Chi tiết: đề, constraints, input/output, sample, giải thích, subtask, giới hạn theo ngôn ngữ, nguồn, hint/editorial theo quyền | Không rò hidden test, editorial bị khóa hoặc lời giải chuẩn |
| FR-LAB-01 | P0 | Editor C++/Python: syntax, số dòng, tab, copy, reset có xác nhận, fullscreen, lưu nháp theo problem/language, phím tắt | Không mất code khi đổi ngôn ngữ; không chạy trong Next/Vercel |
| FR-LAB-02 | P0 | Run: sample hoặc stdin tùy chọn; stdout/stderr giới hạn, thời gian, bộ nhớ, trạng thái chạy | Kết quả thực từ worker; Run không ghi AC chính thức |
| FR-LAB-03 | P0 | Submit: xác minh quyền/ngôn ngữ/kích thước, queue, theo dõi trạng thái, verdict/điểm/subtask | Một request retry không tạo bài trùng; chỉ máy chấm đáng tin cập nhật verdict |
| FR-LAB-04 | P0 | Chi tiết bài nộp: code của mình, compiler log đã lọc, điểm, runtime/memory, thời gian, phiên bản đề; lịch sử | Không lộ code người khác/hidden data; trạng thái lỗi hạ tầng riêng |
| FR-LAB-05 | P1 | Gợi ý tăng dần, mở lời giải theo chính sách, học từ sai lầm, gửi lại, đối chiếu complexity | Không dùng verdict giả; contest khóa hint/editorial theo quy định |
| FR-LAB-06 | P2 | Test generator chuẩn của tác giả, custom checker, stress test giới hạn (chỉ người có quyền) | Toolchain chạy sandbox; không cho upload thực thi tùy ý ngoài biên giới judge |

## D. Contest và phân tích học tập

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-CON-01 | P1 | Danh sách, thông tin, đăng ký, lịch thi, phòng thi, countdown, nội quy | Giờ server là chuẩn; UTC lưu trữ; không truy cập đề trước giờ |
| FR-CON-02 | P1 | Thi kiểu IOI/subtask, ICPC/AC+penalty, nộp trong khung thời gian, scoreboard | Scoring theo rule version; nộp muộn bị chặn server |
| FR-CON-03 | P1 | Lịch sử contest, kết quả, replay/virtual practice, editorial sau thi | Tách lượt luyện ảo khỏi BXH chính thức |
| FR-CON-04 | P2 | Freeze/unfreeze, đội ICPC, quản lý khiếu nại, rejudge có audit | Không lộ điểm frozen qua API; lịch sử kết quả bảo toàn |
| FR-AN-01 | P1 | Dashboard năng lực theo topic và ngôn ngữ, bài đã giải, xu hướng, điểm mạnh/yếu | Tính từ evidence; không gộp thành phần trăm tùy tiện |
| FR-AN-02 | P1 | Lịch sử hoạt động, mục tiêu tuần, lọc thời gian, bài cần ôn | Không tính submit lặp để thổi số liệu; không công khai riêng tư |
| FR-AN-03 | P2 | So sánh lần làm, tiến độ lớp theo kỹ năng, đề xuất bài theo rule | Chỉ phạm vi lớp được phép, không AI ngoài phạm vi |

## E. Teaching & Research Studio

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-TEA-01 | P1 | Teacher dashboard: lớp, khóa, đề, bài chờ duyệt, bài nộp cần xem | Chỉ dữ liệu được giao/own |
| FR-TEA-02 | P1 | Course Builder: tạo/sửa draft, module, lesson, sắp thứ tự, sao chép, xem trước, gửi duyệt, xuất bản/archived | Transaction reorder; version và quyền duyệt rõ; public không đọc draft |
| FR-TEA-03 | P1 | Lesson Editor: 10 loại block, kéo/thả hoặc nút reorder, preview learner/teacher, autosave, validation | Không rò teacher note, sanitize XSS, revision tránh ghi đè |
| FR-TEA-04 | P1 | Problem Builder: đề, constraints, samples, limits C++/Python, starter code, topic, subtasks, testcase/upload, solution, checker, validation, publish | Hidden data ở vùng private; chạy giải chuẩn và negative solutions trước publish |
| FR-TEA-05 | P1 | Lớp/đội tuyển: tạo, mã mời hết hạn, thành viên, phân nhóm, trạng thái, rời lớp | Chỉ coach của lớp quản lý; không tự vào lớp bằng sửa ID |
| FR-TEA-06 | P1 | Giao bài: bài/khóa/contest, đối tượng, deadline, trạng thái, nhắc trong app, chấm/nhận xét | Quy tắc hạn rõ; chỉ xem bài nộp thuộc lớp và bài được giao |
| FR-TEA-07 | P1 | Phân tích lớp: phân phối verdict, topic yếu, báo cáo từng học viên, xuất CSV khi có quyền | Không lộ dữ liệu lớp khác; CSV chống formula injection |
| FR-TEA-08 | P2 | Research Studio: ghi chép, nguồn, ý tưởng, thử nghiệm thuật toán, chuyển note thành draft lesson/problem | Tài liệu riêng mặc định, kiểm tra quyền tác giả; không AI tự sinh |

## F. Quản trị và tính năng hỗ trợ

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-ADM-01 | P0 | Quản lý user/role, khóa tài khoản, thu hồi quyền, audit | Chỉ admin server-side; không tự cấp admin; ghi audit |
| FR-ADM-02 | P1 | Kiểm duyệt nội dung: hàng chờ, preview, yêu cầu sửa, publish/archived, rollback revision | Tác giả không tự vượt review khi cần duyệt; lý do được ghi |
| FR-ADM-03 | P1 | Quản lý taxonomy, curriculum, thứ tự, quan hệ topic, kiểm tra orphan/cycle | Không cho vòng lặp cây; xóa có kiểm tra phụ thuộc |
| FR-ADM-04 | P1 | Vận hành Judge: queue, worker health, job lỗi, retry/rejudge có quyền, log đã lọc | Không có shell tùy ý qua web; không lộ secrets |
| FR-ADM-05 | P1 | Cấu hình brand, giới hạn, feature flag, chính sách contest, audit, báo cáo | Thay đổi có version/actor; không tự bật dịch vụ trả phí |
| FR-SUP-01 | P1 | Thông báo trong ứng dụng: bài giao, contest, review, trạng thái judge, unread/read | Owner-only, không trùng; không tự gửi email marketing |
| FR-SUP-02 | P0 | Responsive, light/dark, keyboard, tìm kiếm, lỗi/empty/loading, retry, 404/403 | Không nút chết; trạng thái thật; không biểu tượng trang trí dư |
| FR-SUP-03 | P2 | Help center và phản hồi, báo lỗi đề, xuất dữ liệu được phép | Chặn spam; nội dung phản hồi được xử lý an toàn |

## G. Quy tắc xuyên suốt

- Guest chỉ dữ liệu public; học viên không có quyền teacher/admin mặc định. Teacher chỉ phạm vi own/class; admin có quyền theo chức năng, không đồng nghĩa truy cập code bí mật hoặc shell.
- Draft/archived bị lọc ở server và RLS; không gửi xuống client rồi ẩn. Gợi ý/lời giải mở theo chính sách.
- Mỗi thao tác ghi phải có validation, thông báo kết quả, chống double submit, kiểm tra quyền, xử lý lỗi và audit nếu nhạy cảm.
- Không hiển thị chức năng thanh toán/AI/C/Java trong UI đích; giữ dữ liệu Demo cũ cho đến khi chuyển đổi an toàn.
- Mọi FR chỉ Done khi có luồng thật, test tương ứng, review và bằng chứng ở đúng SHA.

## H. Mở rộng v0.2 — Community, đánh giá, học liệu và thi đấu

| ID | Ưu tiên | Chức năng chính và chức năng con | AC tối thiểu |
|---|---|---|---|
| FR-COM-01 | P1 | Hỏi đáp/thảo luận theo bài học, bài tập, contest; reply, spoiler, filter, phân trang | Chỉ người có quyền; XSS/spam guard; không lộ lời giải đang khóa |
| FR-COM-02 | P1 | Báo cáo vi phạm, hàng chờ moderation, ẩn/khóa, khiếu nại và audit | Moderator server guard; không lộ reporter; có quy trình xử lý |
| FR-SUP-04 | P1 | Help ticket riêng: hỏi giáo viên/trợ giảng được phân công, trạng thái và phản hồi | Own/assigned scope, không public code/PII |
| FR-RAT-01 | P1 | Rating contest, rank, lịch sử, biểu đồ, provisional, rejudge | Chỉ rated/finalized; versioned event ledger, deterministic, idempotent |
| FR-RAT-02 | P1 | Leaderboard global/topic/time/class, số bài giải duy nhất, search và filter | Privacy opt-in, class scope; không lộ freeze; không đếm submit lặp |
| FR-STAT-01 | P1 | Thống kê bài tập: % AC, submission count, unique solver, breakdown | Nguồn thật, công thức công khai, tách infra; zero denominator không chia |
| FR-CLS-01 | P1 | Lịch lớp, agenda, link buổi học online, attendance, recording/tài liệu xem lại | Membership; link private, UTC; không mua dịch vụ hay tự tạo meeting |
| FR-ASM-01 | P1 | Diagnostic, checkpoint, kiểm tra định kỳ/cuối khóa, thi thử HSG, rubric và feedback | Versioned attempts, thời gian/quyền server, đáp án mở đúng rule |
| FR-CMS-01 | P1 | Quản lý PDF/slide/video/link, metadata, version, license, review, download | Safe type/size, ACL, provenance, không lộ teacher/hidden data |
| FR-LIB-01 | P2 | Thư viện kiến thức, bài chuyên đề, cẩm nang, search/tags | Published-only, có nguồn/review, chỉ C++/Python CP |
| FR-ACH-01 | P2 | Huy hiệu, mốc kỹ năng, thành tích, hồ sơ/portfolio chia sẻ opt-in | Evidence thật, award unique, không mặc định public dữ liệu trẻ em |
| FR-REV-01 | P2 | Nhận xét/đánh giá khóa học, edit, moderation và phản hồi tác giả | Eligibility dựa enrollment, unique user/course, không review giả |

Chi tiết FR-COM/RAT/STAT/ACH/REV/SUP ở [18](18_He_thong_cong_dong_Rating_va_Thanh_tich.md); FR-CLS/ASM/CMS/LIB ở [19](19_Chien_luoc_phat_trien_kho_hoc_lieu.md). Không bổ sung DM, thanh toán, video streaming riêng hoặc AI trả phí. Tính năng P1 phụ thuộc milestone nền tảng và cổng chất lượng; owner chốt phạm vi V1 trước release.
