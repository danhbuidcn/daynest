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
- [x] `supabase/db status`: chỉ có 1 migration chưa chạy (`20261223043428_s9_attachments`)
- [x] `supabase/db migrate` xong; deploy lại `delete-account` (phiên bản 2, ACTIVE)
- [x] Kiểm: 2 bảng (`attachments`, `attachment_deletes`) + bucket `attachments` có trên server thật; `db status` local = remote
- [x] Đổi dòng `wip/index.md` sang ✅ xong

## Kết quả
- Đã chạy migration S9 lên project `daynest` (production). Không có migration lạ.
- Đã deploy lại Edge Function `delete-account` (version 2, ACTIVE).
- Kiểm bằng truy vấn: 2 bảng + 1 bucket có mặt; `supabase/db status` hết dòng chờ.
- Quyết định tự chọn: `supabase/db function` không chạy được ở chế độ agent (CLI đòi xác nhận), nên chạy trực tiếp `supabase functions deploy delete-account --use-api --yes` (cùng lệnh, thêm `--yes`; plan cho phép deploy). Không sửa script.
- Kiểm bbằng `db query --yes` chỉ gồm câu SELECT.
- Kinh nghiệm: CLI Supabase ở chế độ agent đòi `--yes` cho mọi lệnh đụng server thật, kể cả SELECT.
- Đã dọn: không có tiến trình/thư mục tạm; `supabase/.env` bị gitignore.

## MR
Title: chore(supabase): apply S9 attachments migration to production

### Summary
- Chạy migration `20261223043428_s9_attachments` lên Supabase production: bảng `attachments`, `attachment_deletes`, bucket `attachments`, RLS.
- Deploy lại Edge Function `delete-account` (có sửa ở PR #3).

### Impact
- Server thật có bảng và bucket ảnh; app có thể tải ảnh lên.
- Không có migration nào khác bị chạy.

### Note
- Test: `supabase/db status` trước (1 chờ) và sau (hết chờ); truy vấn xác nhận 2 bảng + 1 bucket; `functions list` cho `delete-account` version 2 ACTIVE.
- Thay đổi trong git chỉ là file wip; việc deploy đã làm trực tiếp trên server.
