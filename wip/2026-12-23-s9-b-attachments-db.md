# S9-B: DB + Storage cho ảnh (bước 2)

Nhánh: feat/s9-attachments-db

## Input
Owner (2026-12-23): "ok" — làm sprint 9 (ảnh Chi tiêu + Ghi chú, giọng nói).

## Context
- Spec: `docs/specs/sprint-9/index.md` · khả thi: `docs/specs/sprint-9/feasibility.md` · mockup: `docs/specs/sprint-9/design/mockups.html` · plan code gốc: `wip/2026-12-23-s9-code-plan.md` (bước số trong ngoặc).
- Owner đã chốt (2026-12-23): Q1–Q4 theo mặc định A: tối đa 3 ảnh / khoản chi, 5 ảnh / note; chưa đọc hoá đơn; nhận giọng của máy (`expo-speech-recognition`, 0 đ); giới hạn mỗi user, 800 MB báo owner.
- Owner thêm (2026-12-23): **Ghi chú cũng nhập được bằng giọng nói**, ngôn ngữ nhận = ngôn ngữ chọn trong Cài đặt (VI / EN). Giống Chi tiêu.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm run typecheck && npm run lint && npm test`, i18n `en.json` + `vi.json` cùng khoá, theme token, migration chỉ qua `supabase/db new`). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- KHÔNG chạy `supabase/db migrate` lên server thật, KHÔNG release, KHÔNG tag (chờ owner). Chỉ chạy Supabase local.
- Thiết kế bảng/bucket: feasibility §1.5 (bảng `attachments`, `attachment_deletes`, bucket riêng tư `attachments`, RLS theo user, giới hạn đọc từ `app_config`).

## Mục: Migration ảnh
Vai: dev
- [x] `supabase/db new`: bảng `attachments` + `attachment_deletes`, bucket riêng tư, RLS, trigger giới hạn (3 / khoản chi, 5 / note)
- [x] Test DB (`supabase/db test`): user A không đọc ảnh của B; ảnh thứ 4 của khoản chi bị chặn
- [x] `delete-account` dọn thêm bucket `attachments`
- [x] Chạy trên Supabase local, ghi kết quả
### Kết quả
- Migration `supabase/migrations/20261223043428_s9_attachments.sql`: cột giới hạn trong `app_config` (3 / 5 / 100); bảng `attachments` (RLS đọc/thêm/xoá của chính mình, thêm chỉ vào khoản chi/note của mình, không update); trigger `attachment_limit`; bảng `attachment_deletes` (chỉ service role) do trigger sau xoá ghi file + ảnh nhỏ `_t.jpg`; bucket riêng tư `attachments` + 3 policy theo thư mục `<user_id>`.
- Test `supabase/tests/rls_s9.sql` (12 test): ảnh thứ 4 / thứ 6 bị chặn, B không đọc/không gắn vào của A, cascade ghi hàng đợi. `supabase/db test`: 162 test PASS (cả S1–S8).
- `delete-account`: dọn cả `bug-reports` và `attachments` (chưa deploy, chưa chạy thật).
- Quyết định tự chọn: migration ở `migrations/` (chỉ thêm, bản cũ không bị ảnh hưởng, không tăng min_version_code); giới hạn 100 ảnh/user kiểm trong cùng trigger; path bắt buộc bắt đầu `<user_id>/`.
- Chưa làm: job dọn `attachment_deletes` (feasibility cho phép để sau); không migrate lên server thật.
- Kinh nghiệm: không có gì mới. Đã dọn: dừng Supabase local.

## Mục: Review quyền truy cập dữ liệu
Vai: tech-lead
Phụ thuộc: Migration ảnh
- [x] Rà RLS, policy Storage, trigger, `delete-account`: không lộ ảnh người khác, không sót file khi xoá tài khoản
- [x] Sửa hoặc ghi lỗi cần sửa
### Kết quả
Rà migration `20261223043428_s9_attachments.sql`, `rls_s9.sql`, `delete-account/index.ts`. Không có lỗi chặn; không sửa code.
- Không lộ ảnh người khác: bảng `attachments` có RLS đọc/thêm/xoá theo `user_id`; thêm chỉ vào khoản chi/note của mình; check `path like user_id/%`; Storage policy giới hạn theo thư mục đầu = `auth.uid()`; bucket riêng tư, chỉ nhận `image/jpeg`, tối đa 2 MB. `attachment_deletes` đã thu hết quyền của anon/authenticated. Hàm `security definer` có `search_path = ''` và đã thu quyền chạy.
- Xoá tài khoản: `delete-account` duyệt đệ quy cả 2 bucket (`bug-reports`, `attachments`), gom đường dẫn rồi mới xoá nên phân trang không bị lệch; xoá lại an toàn.
- Rủi ro thấp, ghi lại (không sửa, ngoài phạm vi):
  1. Hai lần thêm ảnh cùng lúc có thể vượt giới hạn 3/5 (trigger đếm không khoá). App tự chặn trước; hậu quả chỉ là dư 1 ảnh.
  2. Chưa có job dọn `attachment_deletes`: ảnh của khoản chi/note đã xoá vẫn nằm trong bucket tới khi có job (đã ghi ở mục Migration). Cần làm trong bước sau của sprint 9 (đề xuất: Edge Function chạy định kỳ).
  3. Hàng `attachment_deletes` của user đã xoá tài khoản còn lại (chỉ là đường dẫn, không có dữ liệu); file thì đã bị `delete-account` xoá.
  4. Có thể tải file lên Storage mà không có hàng `attachments` (file mồ côi); bị giới hạn 2 MB/file và chỉ trong thư mục của mình.
- Quyết định tự chọn: không thêm khoá/advisory lock vì hậu quả nhỏ, giữ migration đơn giản.
- Kinh nghiệm: không có gì mới. Đã dọn: không chạy tiến trình nào.
### MR
Title: feat(supabase): add attachments tables, private bucket and limits for sprint 9

Summary
- Migration `20261223043428_s9_attachments.sql`: bảng `attachments` (RLS theo user), `attachment_deletes` (hàng đợi xoá file), bucket riêng tư `attachments` + policy theo thư mục `<user_id>`, trigger giới hạn 3 ảnh/khoản chi, 5 ảnh/note, 100 ảnh/user (đọc từ `app_config`).
- `delete-account` dọn thêm bucket `attachments`.
- Review quyền truy cập (tech-lead): không có lỗi chặn.

Impact
- Chỉ thêm bảng/cột; bản app cũ không bị ảnh hưởng, không tăng min_version_code. Chưa migrate lên server thật, chưa deploy function.

Note
- Test: `supabase/db test` trên Supabase local, 162 test PASS (12 test mới trong `rls_s9.sql`).
- Còn thiếu: job dọn `attachment_deletes`; đua giới hạn khi thêm đồng thời (xem Kết quả của mục Review).
