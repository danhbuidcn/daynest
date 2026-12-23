# S9-I: Dọn file ảnh sót khi app tắt giữa lúc xoá

Nhánh: fix/s9-orphan-file-cleanup

## Input
Owner (2026-12-23): "sửa lỗi file sót".

## Context
- Lỗi (QA, `wip/2026-12-23-s9-f-qa.md` dòng AC-P4): xoá khoản chi/note/nhóm → đường dẫn file vào bảng `attachment_deletes`, app gọi `removeFiles` ngay. App bị tắt trước khi gọi → file nằm lại trong bucket, không ai dọn.
- Hướng đã chốt (feasibility §1.5, plan code bước 6): mỗi lần mở app (đăng nhập, có mạng) → đọc `attachment_deletes` của user, xoá file trong bucket, xoá dòng hàng chờ. Lỗi thì để lần sau, không báo người dùng.
- Ưu tiên không thêm migration. Nếu bắt buộc thêm → qua `supabase/db new`, test local, ghi `Cần PO:` (KHÔNG chạy lên server thật).
- Luật repo: `CLAUDE.md`; logic thuần ở `app/src/lib/` + Jest. Mẫu: `app/src/features/attachments/`.

## Mục: Dọn hàng chờ khi mở app
Vai: mobile-dev
- [ ] Hàm dọn hàng chờ `attachment_deletes` khi mở app (chạy 1 lần mỗi phiên, bỏ qua khi mất mạng)
- [ ] Jest cho phần logic; test local: tạo dòng hàng chờ + file, gọi hàm → file và dòng về 0
- [ ] typecheck + lint + test xanh
### Kết quả

## Mục: Review dọn file
Vai: tech-lead
Phụ thuộc: Dọn hàng chờ khi mở app
- [ ] Rà: chỉ xoá file của chính user (RLS), không xoá nhầm file còn dùng, không lặp vô hạn khi lỗi
- [ ] Sửa hoặc ghi lỗi; đổi dòng `wip/index.md` sang ✅ xong
### MR
