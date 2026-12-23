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
- [x] `supabase/db status`: chỉ còn `20261223090000_s9_attachment_deletes_cleanup`
- [x] `supabase/db migrate`; kiểm 2 hàm có trên server thật, `supabase/db status` sạch
- [x] Đổi dòng `wip/index.md` sang ✅ xong
## Kết quả
- `db status` trước: chỉ còn `20261223090000_s9_attachment_deletes_cleanup` chưa chạy.
- `supabase/db migrate` áp dụng đúng 1 migration lên production. `db status` sau: local = remote.
- Truy vấn chỉ-đọc: có `my_attachment_deletes` và `clear_attachment_deletes` (đều `security definer`).
- Quyết định tự chọn: kiểm bằng `db query --read-only`.
- Đã dọn: không có tiến trình hay thư mục tạm; `supabase/.env` chép vào worktree không bị commit (đã ignore).
- Kinh nghiệm: không có gì mới.

## MR
Title: chore(supabase): apply attachment-deletes cleanup migration to production

### Summary
- Chạy migration `20261223090000_s9_attachment_deletes_cleanup` lên Supabase production bằng `supabase/db migrate`.
- Thêm 2 hàm `my_attachment_deletes()` và `clear_attachment_deletes(paths)` để user liệt kê và xoá hàng chờ file sót của chính họ.

### Impact
- Chỉ thêm 2 hàm; không đổi bảng hay dữ liệu cũ. `anon` và `public` bị thu quyền.

### Note
- Test: `db status` trước (1 chờ) và sau (local = remote); truy vấn chỉ-đọc thấy cả 2 hàm trên server thật.
