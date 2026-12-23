# S9-H: Đưa migration ảnh S9 lên Supabase thật

Nhánh: chore/s9-migrate-prod
Deploy: có

## Input
Owner (2026-12-23): "thêm bảng ảnh lên Supabase" (duyệt chạy migration S9 lên server thật).

## Context
- Migration S9 đã ở `main` (PR #3, bảng `attachments`, `attachment_deletes`, bucket `attachments`, RLS). Đã test local: `supabase/db test` 162 test qua (`wip/2026-12-23-s9-f-qa.md`).
- Lệnh: `supabase/db status` → `supabase/db migrate` (xem `supabase/README.md`). Env: chép `/home/thuongbv/Documents/Projects/laboratory/daynest/supabase/.env` vào worktree; không in bí mật ra log, không `bash -x`.
- Chỉ chạy migration của S9. Có migration lạ chưa chạy khác ngoài S9 → dừng, ghi `Cần PO:`.
- Hàm `delete-account` có sửa ở PR #3 → deploy lại Edge Function `delete-account` lên server thật (theo cách repo làm, `supabase/README.md`).

## Mục: Chạy migration thật
Vai: devops
- [ ] `supabase/db status`: liệt kê migration chưa chạy, chỉ có S9
- [ ] `supabase/db migrate`; deploy lại Edge Function `delete-account`
- [ ] Kiểm sau khi chạy: bảng + bucket có trên server thật, `supabase/db status` sạch
- [ ] Đổi dòng `wip/index.md` sang ✅ xong
### MR
