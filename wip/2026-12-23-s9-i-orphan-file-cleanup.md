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
- [x] Rà: chỉ xoá file của chính user (RLS), không xoá nhầm file còn dùng, không lặp vô hạn khi lỗi
- [x] Sửa hoặc ghi lỗi; đổi dòng `wip/index.md` sang ✅ xong
### Kết quả
- Đạt, không cần sửa code. Đã rà `20261223090000_s9_attachment_deletes_cleanup.sql`, `lib/attachments/cleanup.ts`, `features/attachments/api.ts`, `AuthProvider`.
- Chỉ xoá file của user: cả 2 hàm RPC lọc `storage.foldername(path)[1] = auth.uid()`, cần `session_active()`, `security definer` + `search_path=''`, đã `revoke` từ public/anon. Bảng vẫn chỉ service role đọc.
- Không xoá nhầm file còn dùng: hàng chờ chỉ do trigger khi dòng `attachments` đã bị xoá; trigger đã xếp cả ảnh gốc lẫn `_t.jpg` nên không sót ảnh nhỏ. Rủi ro còn lại (rất thấp): đăng lại ảnh cùng id sau khi dòng bị xoá.
- Không lặp vô hạn: cờ 1 lần mỗi phiên, lỗi bị nuốt, hàng chờ giữ nguyên, lần mở sau thử lại. Giới hạn 200 path mỗi lần; phần còn lại dọn ở lần sau.
- Chưa thử: file thật trong bucket trên máy thật. Cần PO: chạy `supabase/db migrate` lên server thật.
- Kinh nghiệm: không có gì mới. Đã dọn: không chạy tiến trình nào.

### MR
Title: fix(app): clean queued orphan files on app open

#### Summary
- Khoản chi/ghi chú/nhóm bị xoá mà app tắt trước khi xoá file → file nằm lại trong bucket. Nay mỗi lần mở app (có mạng, 1 lần mỗi phiên) app đọc hàng chờ `attachment_deletes`, xoá file trong bucket rồi xoá dòng hàng chờ.
- Migration `20261223090000_s9_attachment_deletes_cleanup.sql`: hàm `my_attachment_deletes()` (tối đa 200 path trong thư mục user) và `clear_attachment_deletes(paths)`.
- App: `lib/attachments/cleanup.ts`, `cleanOrphanFiles()` trong `features/attachments/api.ts`, gọi từ `AuthProvider` sau khi kiểm tra phiên.

#### Impact
- Chỉ đụng file của chính user (lọc theo `<user_id>/`). Lỗi thì giữ hàng chờ, thử lại lần mở sau, không báo người dùng. Bản app cũ không gọi hàm mới nên an toàn.
- Cần chạy `supabase/db migrate` lên server thật (chưa chạy).

#### Note
- Test: `supabase/db test` PASS (thêm 5 ca trong `rls_s9.sql`), Jest 344 ca xanh (thêm `attachmentCleanup.test.ts`), typecheck + lint xanh. Chưa thử file thật trên máy thật.
