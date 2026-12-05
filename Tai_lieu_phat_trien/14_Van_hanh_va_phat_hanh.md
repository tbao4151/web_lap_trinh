# 14 — Vận hành, CI/CD, backup và release runbook

> **Cập nhật quyền phát hành 05/12/2026:** Chủ dự án cho phép agent tích hợp và deploy theo mốc đã nghiệm thu, không deploy mỗi sửa nhỏ. Xem [quy định phát hành mới](../docs/RELEASE_POLICY.md). Quy định này thay thế các lệnh cấm merge/deploy tuyệt đối trong nội dung lịch sử bên dưới; giữ Free-only, không reset database, không thay lịch tự động và không mở Auth Development trên production.

## 1. Quy định bắt buộc

Main là bản tích hợp mới nhất, không phải nhánh thử nghiệm. Vercel đã tự deploy production khi main thay đổi, kể cả commit tài liệu. Không merge/direct push main, deploy/redeploy/promote production, sửa production DB, thay billing hoặc hai lịch tự động nếu chưa được duyệt cụ thể. Nhánh riêng + Draft PR; Preview chỉ dùng môi trường Development được phép. Không force push.

## 2. CI/CD

Mỗi lượt xác minh main HEAD, PR files/reviews/conflicts, source; branch từ SHA xác minh. Small commits, expected SHA/fast-forward, CI permissions read, pinned actions khi khả thi. npm scripts theo package.json, migration regression, tests, security check, preview đúng SHA. Không chạy untrusted PR code với production secrets; không ghi secrets vào logs. Khi CI fail, đọc logs và sửa nguyên nhân, không bỏ test. Docs-only vẫn có nguy cơ production deploy; chỉ tích hợp khi owner duyệt hoặc xác minh cơ chế an toàn (không tự đổi cấu hình).

## 3. Environment và migration ledger

Development hiện dùng project AlgoAcademy Free theo quyết định owner; được áp dụng migration nhỏ đã review, test fixture/rollback; không xóa sạch hiện tại. Ghi Git path/SHA, management version, applied_at, test result. Supabase management API timestamps khác repo; không chạy db push không đối chiếu. Migrations release có kế hoạch data-preserving, rollback/forward fix. Không commit .env thật; .env.example chỉ tên biến. Service-role/worker credentials private server.

## 4. Observability và xử lý sự cố

Theo dõi HTTP error rate/latency, DB query/connection quota, auth failures, queue depth/age, worker health, retry and infrastructure failures. Log requestId, severity, time, route/job, redacted error. Runbook:
1. Xác định phạm vi, môi trường, commit, thời gian và tác động; lưu evidence đã lọc.
2. Ngăn tác động thêm bằng biện pháp được phép; không tự rollback production/disable schedule.
3. Phân loại app/DB/Auth/Judge; kiểm tra logs/metrics và reproduce Development.
4. Sửa nhỏ trên branch, test, review; owner duyệt mọi release/rollback.
5. Xác minh hồi phục, postmortem nguyên nhân, action items và ADR.

## 5. Backup/restore và clean release

Trước release chính thức: owner duyệt reset riêng, xác nhận target/database và dữ liệu cần giữ; xuất backup bảo mật nếu có, kiểm tra restore; kiểm tra dependencies (auth users, storage, migration history, triggers, keys). Tạo clean database hoặc reset theo plan đã duyệt, tái áp dụng sequence migration từ repo đã review, seed nội dung có nguồn, cấp admin bằng đường server an toàn, tách configs Development/Production. Không dùng lệnh drop/truncate mù quáng; không reset Auth production khi chưa xác nhận. Verify RLS, JWT, UAT, Judge isolation, CI and preview. Chỉ release sau phê duyệt explicit commit/env; smoke và monitoring. Khi đã có người dùng thật, rollback không được xóa dữ liệu.

## 6. Chi phí và hạn mức

Chỉ Free; kiểm tra plan/quota trước tạo resource. Nếu Judge/traffic vượt Free, đề xuất giảm concurrent/limits hoặc owner duyệt hạ tầng riêng; không tự mở paid. Không thay lịch tự động cách nhau 30 phút; ownership của lịch phải kiểm tra riêng, không mặc nhiên chuyển workspace.

## 7. Checklist release

- [ ] FR P0/P1 theo scope release đạt UAT, security, privacy.
- [ ] Main candidate SHA, PR reviews, CI, preview, dependency/rollback rõ.
- [ ] Migration ledger reconciled; backup/restore drill; secrets và config verified.
- [ ] Judge không chạy trên web, signed JWT tests đạt.
- [ ] Owner duyệt release/reset cụ thể.
- [ ] Smoke, health, metrics sau release; ghi release notes và incident contact.
