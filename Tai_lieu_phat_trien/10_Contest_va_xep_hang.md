# 10 — Contest, chấm điểm và bảng xếp hạng

## 1. Mô hình

Contest có slug, title, thể thức, trạng thái draft/scheduled/running/ended/cancelled, start/end UTC, eligibility public/private/class, rules_version, problems version cố định, max submissions/limits, policy scoreboard và editorial. Đăng ký cá nhân P1; đội ICPC P2 nếu duyệt. Thí sinh chỉ được xem đề khi đủ điều kiện và đúng thời gian; server clock chuẩn, client countdown chỉ hiển thị.

## 2. Scoring đề xuất

| Thể thức | Điểm chính | Tie-break / quy tắc |
|---|---|---|
| IOI/HSG | Tổng best score mỗi problem, theo subtask policy đã công bố | Quy tắc tie rõ trước contest (ví dụ thời điểm đạt điểm cuối nếu được duyệt); không tự cộng điểm nhiều lần nộp |
| ICPC | Số bài AC trước hết giờ, rồi penalty nhỏ hơn | Penalty từ thời gian AC + số lần sai có tính penalty theo luật; CE/infrastructure failure xử lý theo rules cụ thể |
| Practice/virtual | Verdict/điểm cá nhân | Không ảnh hưởng bảng xếp hạng contest thật |

Ví dụ ICPC đề xuất: 20 phút mỗi lần nộp sai có tính penalty trước AC; bài chưa AC không cộng penalty. Đây là rule cấu hình tham khảo, không mặc định cho mọi cuộc thi. IOI subtask all-or-nothing hay per-test phải khai báo; best score và tie-break stable. Version scoring độc lập, kết quả có thể tái lập từ submission accepted_at.

## 3. Luồng contest

Tác giả tạo draft, chọn versions, lịch, luật, validate test; review → scheduled → open theo server → submissions accepted trong window → queue có thể hoàn tất sau end nhưng chỉ tính bài nhận trước end → compute scoreboard → freeze/unfreeze nếu cấu hình → finalize → editorial. Contest bị hủy có lý do, không xóa kết quả thô. Virtual replay tách registration và board.

## 4. Bảo mật và fairness

Không lộ đề trước start, hidden tests/editorials, code đối thủ, frozen results kể cả API direct/cache. Idempotency và server time chống submit trùng/muộn; worker lỗi không bị penalty sai. Rejudge theo problem_version/rule_version, giữ result revision, reason/actor, cập nhật scoreboard atomic hoặc rebuild deterministic; không chỉnh điểm trực tiếp không audit. Chống gian lận: policy minh bạch, review thủ công; không tự kết tội từ heuristics. Không thu dữ liệu giám sát nhạy cảm khi chưa duyệt.

## 5. AC

Hai tài khoản/lớp, trước/đúng/sau thời gian, registration denied, late submit, queue after end, freeze leak, tie, duplicate submit, rejudge, virtual isolation, mất mạng, UTC và múi giờ hiển thị. Scoreboard khớp fixtures IOI/ICPC độc lập. Chỉ khi Judge thật và các test này đạt mới mở contest thật.

## 6. Rating và thống kê v0.2

Rating là hệ thống độc lập với điểm contest và mastery học tập. Áp dụng [18](18_He_thong_cong_dong_Rating_va_Thanh_tich.md): eligibility rated/finalized, versioned rules, immutable event ledger, deterministic recompute/rejudge, opt-in profile và privacy-aware global/topic/class board. Không tính practice/virtual/unrated hoặc contest hủy. Đề xuất hệ số/thang rating phải benchmark và duyệt trước triển khai. TC-14 là cổng riêng sau Judge/scoring.
