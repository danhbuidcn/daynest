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
- [x] Hàm dọn hàng chờ `attachment_deletes` khi mở app (chạy 1 lần mỗi phiên, bỏ qua khi mất mạng)
- [x] Jest cho phần logic; test local: pgTAP kiểm hàm RPC (file thật trong bucket chưa thử trên máy thật)
- [x] typecheck + lint + test xanh
### Kết quả
- Bảng `attachment_deletes` chỉ service role đọc được → app không đọc trực tiếp. Phải thêm migration `supabase/migrations/20261223090000_s9_attachment_deletes_cleanup.sql`: 2 hàm `my_attachment_deletes()` (tối đa 200 path trong thư mục của user, cần `session_active()`) và `clear_attachment_deletes(paths)` (chỉ xoá dòng của user).
- App: `app/src/lib/attachments/cleanup.ts` (logic thuần, 1 lần/phiên, bỏ qua khi offline, lỗi thì giữ hàng chờ), `cleanOrphanFiles()` trong `features/attachments/api.ts`, gọi từ `AuthProvider` sau khi kiểm tra phiên.
- Test: `app/src/__tests__/attachmentCleanup.test.ts` (5 ca); `supabase/tests/rls_s9.sql` thêm 5 ca (B chỉ thấy/xoá dòng của mình). `supabase/db test` PASS, typecheck + lint + 344 Jest xanh.
- Quyết định tự chọn: đường dẫn trong hàng chờ có tiền tố `<user_id>/` nên lọc theo đó, không thêm cột; xoá file xong mới xoá dòng hàng chờ.
- Cần PO: chạy `supabase/db migrate` lên server thật (chưa chạy). Bản app cũ không gọi hàm mới nên an toàn.
- Kinh nghiệm: không có gì mới. Đã dọn: dừng Supabase local; `app/node_modules` trong worktree (không commit).

## Mục: Review dọn file
Vai: tech-lead
Phụ thuộc: Dọn hàng chờ khi mở app
- [ ] Rà: chỉ xoá file của chính user (RLS), không xoá nhầm file còn dùng, không lặp vô hạn khi lỗi
- [ ] Sửa hoặc ghi lỗi; đổi dòng `wip/index.md` sang ✅ xong
### MR
