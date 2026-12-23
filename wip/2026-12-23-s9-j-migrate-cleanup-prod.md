# S9-J: Đưa migration dọn file sót lên Supabase thật

Nhánh: chore/s9-migrate-cleanup-prod
Deploy: có

## Input
Owner (2026-12-23): "chạy migrate dọn file sót luôn".

## Context
- Migration `supabase/migrations/20261223090000_s9_attachment_deletes_cleanup.sql` đã ở `main` (PR #10, tech-lead duyệt đạt): 2 hàm cho user liệt kê + xoá hàng chờ `attachment_deletes` trong thư mục của chính họ.
- Lần trước (S9-H, `wip/2026-12-23-s9-h-migrate-prod.md`) đã chạy migration ảnh S9 lên server thật bằng `supabase/db migrate`: làm theo đúng cách đó.
- Env: chép `/home/thuongbv/Documents/Projects/laboratory/daynest/supabase/.env` vào worktree; không in bí mật ra log, không `bash -x`.
- Chỉ chạy migration này. Có migration khác chưa chạy → dừng, ghi `Cần PO:`.

## Mục: Chạy migration dọn file sót
Vai: devops
- [ ] `supabase/db status`: chỉ còn `20261223090000_s9_attachment_deletes_cleanup`
- [ ] `supabase/db migrate`; kiểm 2 hàm có trên server thật, `supabase/db status` sạch
- [ ] Đổi dòng `wip/index.md` sang ✅ xong
### MR
