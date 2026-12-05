# 09 — Đặc tả Judge Worker và Coding Lab thật

## 1. Ranh giới bắt buộc

Không thực thi mã học viên trên Next.js, Vercel Functions, database hoặc cùng process web. Worker chạy riêng, code untrusted trong sandbox/container cô lập mỗi execution, non-root, không network, không mount host/secrets/docker socket, filesystem read-only trừ scratch, giới hạn process/file/output/CPU/RAM/wall time, cleanup chắc chắn. Compiler, checker, generator và reference solution cũng phải chạy trong phạm vi cô lập. Thiết kế cụ thể phải qua security review; container đơn thuần không tự đảm bảo tuyệt đối.

## 2. Lifecycle

Client validate → server auth/eligibility/quota → create submission immutable với problem_version + toolchain + limits → enqueue → atomic claim lease → compile (C++) hoặc chuẩn bị Python → execute testcases → compare/check → aggregate subtask → store redacted result → notify/poll. Run custom stdin/sample tách Submit; không tạo AC/score chính thức.

State đề xuất: queued → claimed → compiling → running → completed; terminal infrastructure_failed/cancelled. Verdict khi completed: AC, WA, TLE, MLE, RE, CE; lỗi hạ tầng riêng, không đánh learner WA. CE log đã lọc, output capped; hidden case chỉ trả metadata theo quyền. Retry giới hạn cho lỗi infrastructure; không retry CE/WA tùy tiện. Job lease/heartbeat expiry và attempt ID chống worker chết/ghi kết quả cũ.

## 3. Toolchain và giới hạn

C++ và Python là duy nhất; pin image digest/version, flags và runtime version được owner duyệt khi triển khai; không tự chọn compile flags không kiểm thử. Mỗi problem version có time/memory/compile/output limits theo language, ceiling hệ thống. CPU time khác wall time; tính memory nhất quán. Output comparator chuẩn: exact/whitespace/token hoặc special checker được version hóa. Float tolerance chỉ khi đề quy định; không tự nới.

Đề xuất pilot tối đa nguồn 64 KiB, stdin 64 KiB, stdout/stderr 64 KiB, thời gian queue/retry và limits thực thi cấu hình theo benchmark; không cam kết số giây mặc định trước kiểm thử. Chặn zip bomb/path traversal, không truyền shell từ input, dùng args cố định, sandbox no egress. Không tự mở network/host mounts cho code.

## 4. Test data và subtask

Sample public, hidden private. Worker chỉ đọc artifact được gán; URLs ký ngắn hạn nếu cần, không đưa vào frontend. Mỗi case có input/output checksum, size, group, points; generator deterministic seed, reference solution và invalid solution test. IOI scoring cấu hình rõ all-or-nothing subtask hay per-case; tổng điểm theo rule, không trộn giữa versions.

## 5. Queue và vận hành

Lease atomically, bounded concurrency, quotas per user, backpressure 429/503, dead-letter/infrastructure status, idempotent completion. Logs request/job id, status, duration và redacted errors; không log source/hidden input/token. Worker health/version/queue depth, p95 wait, retry rate. Admin retry/rejudge theo policy có audit; không shell qua web.

## 6. Nghiệm thu

Test AC/WA/CE/RE/TLE/MLE với fixture có kiểm soát, timeout/worker crash, retry duplicate, output flood/limit, network denied, filesystem/process isolation, hidden test leak, cancellation, version mismatch. Test C++/Python và subtask. Chỉ khi worker isolation và test thật đạt mới đổi UI từ Demo sang Real. Không bật dịch vụ trả phí; nếu chưa có hạ tầng an toàn, giữ rõ Judge chưa khả dụng, không giả kết quả.
