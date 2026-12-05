# AlgoAcademy — Bộ hồ sơ phát triển sản phẩm

> **Cập nhật quyền phát hành 05/12/2026:** Chủ dự án cho phép agent tích hợp và deploy theo mốc đã nghiệm thu, không deploy mỗi sửa nhỏ. Xem [quy định phát hành mới](../docs/RELEASE_POLICY.md). Quy định này thay thế các lệnh cấm merge/deploy tuyệt đối trong nội dung lịch sử bên dưới; giữ Free-only, không reset database, không thay lịch tự động và không mở Auth Development trên production.

**Phiên bản:** 0.2.0 | **Ngày:** 05/12/2026 | **Trạng thái:** Bản đặc tả mục tiêu đã được đồng ý bổ sung benchmark và các nhóm chức năng v0.2; chờ tích hợp vào main. Không phải phê duyệt production.  
**Repository:** [web_lap_trinh](https://github.com/tbao4151/web_lap_trinh)  
**Phạm vi đã chốt:** Competitive Programming, C++ và Python.

## Cách sử dụng

Đây là bộ tài liệu quản trị sản phẩm và kỹ thuật, không phải tuyên bố mọi chức năng đã hoàn thành. Tài liệu ghi mục tiêu, yêu cầu, thiết kế đề xuất, tiêu chí nghiệm thu, kế hoạch và quy trình vận hành. Agent phải đọc phần tương ứng trước khi viết code; không được dùng tài liệu để giả định trạng thái hiện tại.

| Tệp | Nội dung | Đối tượng |
|---|---|---|
| [01_Tam_nhin_va_pham_vi.md](01_Tam_nhin_va_pham_vi.md) | Vision, BRD, đối tượng và giới hạn | Product owner, mọi agent |
| [02_Dac_ta_chuc_nang_SRS.md](02_Dac_ta_chuc_nang_SRS.md) | Danh mục chức năng chính/phụ, yêu cầu có ID | BA, dev, QA |
| [03_Luong_nguoi_dung_va_UI_UX.md](03_Luong_nguoi_dung_va_UI_UX.md) | User journeys, sitemap, trạng thái giao diện | UI/UX, frontend |
| [04_Chuong_trinh_hoc_va_hoc_lieu.md](04_Chuong_trinh_hoc_va_hoc_lieu.md) | Curriculum, chuẩn nội dung, kiểm duyệt | Giáo viên, content agent |
| [05_Phan_quyen_va_bao_mat.md](05_Phan_quyen_va_bao_mat.md) | RBAC, RLS, Auth, threat model | Backend, security |
| [06_Kien_truc_he_thong.md](06_Kien_truc_he_thong.md) | SAD, thành phần, tích hợp, môi trường | Architect, dev |
| [07_Mo_hinh_du_lieu.md](07_Mo_hinh_du_lieu.md) | ERD, data dictionary, lifecycle | Database, backend |
| [08_Hop_dong_API.md](08_Hop_dong_API.md) | API contract và lỗi, idempotency | Frontend, backend |
| [09_Judge_Worker.md](09_Judge_Worker.md) | Máy chấm, sandbox, verdict, queue | Backend, infra |
| [10_Contest_va_xep_hang.md](10_Contest_va_xep_hang.md) | IOI/ICPC, thi thử, scoreboard | Judge, frontend, QA |
| [11_Yeu_cau_phi_chuc_nang.md](11_Yeu_cau_phi_chuc_nang.md) | Hiệu năng, accessibility, bảo trì, độ tin cậy | Mọi agent |
| [12_Ke_hoach_kiem_thu_nghiem_thu.md](12_Ke_hoach_kiem_thu_nghiem_thu.md) | Test strategy, UAT, release gates | QA, security |
| [13_Roadmap_va_Backlog.md](13_Roadmap_va_Backlog.md) | Milestone, dependency, thứ tự triển khai | PM, mọi agent |
| [14_Van_hanh_va_phat_hanh.md](14_Van_hanh_va_phat_hanh.md) | CI/CD, vận hành, backup, reset khi release | DevOps, admin |
| [15_Quy_trinh_Agent_va_quyet_dinh.md](15_Quy_trinh_Agent_va_quyet_dinh.md) | Handoff, ADR, risk register, change control | Mọi agent |
| [16_Huong_dan_su_dung_muc_tieu.md](16_Huong_dan_su_dung_muc_tieu.md) | Hướng dẫn người dùng theo vai trò khi hoàn thiện | UAT, support |
| [17_Phan_tich_doi_thu_va_Benchmark.md](17_Phan_tich_doi_thu_va_Benchmark.md) | Benchmark 28Tech và nền tảng tham khảo; khoảng cách sản phẩm | Product, mọi agent |
| [18_He_thong_cong_dong_Rating_va_Thanh_tich.md](18_He_thong_cong_dong_Rating_va_Thanh_tich.md) | Cộng đồng, rating, leaderboard, support, review, portfolio | Dev, QA, moderation |
| [19_Chien_luoc_phat_trien_kho_hoc_lieu.md](19_Chien_luoc_phat_trien_kho_hoc_lieu.md) | Quy mô học liệu, CMS, assessment, lớp học trực tiếp, chất lượng | Content, teacher, PM |

## Lịch sử phiên bản

- 0.1.0: 17 file nền tảng, SRS, kiến trúc, bảo mật, roadmap.
- 0.2.0: 20 file; bổ sung benchmark, cộng đồng/rating/thành tích, chiến lược học liệu, đồng bộ FR/ERD/API/TC/backlog. Giữ nguyên cổng Auth/Judge và Free-only; không thêm thanh toán hay ngành học khác.

## Thứ tự ưu tiên nguồn

1. Quyết định trực tiếp mới nhất của chủ dự án, gồm phạm vi C++/Python, chỉ Free, không production khi chưa duyệt.
2. [Phạm vi đã chốt](../docs/COMPETITIVE_PROGRAMMING_SCOPE.md), [AGENTS.md](../AGENTS.md) và hồ sơ này sau khi được duyệt. Phần đề xuất chưa duyệt không tự động mở rộng quyền hạn.
3. GitHub main là bản mới nhất đã tích hợp; HEAD, PR, CI, preview và trạng thái database phải xác minh live mỗi lượt. PR Draft không phải bản tích hợp.
4. [UI brief](../ANTIGRAVITY_UI_BRIEF.md), [UI status](../docs/UI_IMPLEMENTATION_STATUS.md), [UI decisions](../docs/UI_DECISIONS.md) là lịch sử Demo; bảo toàn chức năng đang có trong chuyển đổi.

Quy ước: P0 = nền tảng/phát hành tối thiểu; P1 = mở rộng cốt lõi; P2 = nâng cao; P3 = tùy chọn sau khi duyệt. FR là yêu cầu chức năng; NFR là phi chức năng; AC là tiêu chí chấp nhận; M là milestone. Không tự gắn nhãn Done nếu thiếu bằng chứng triển khai và kiểm thử. Khi đổi phạm vi, cập nhật ID liên quan, backlog, kiểm thử và ADR cùng PR.
