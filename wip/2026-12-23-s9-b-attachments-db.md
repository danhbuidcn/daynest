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
- [ ] `supabase/db new`: bảng `attachments` + `attachment_deletes`, bucket riêng tư, RLS, trigger giới hạn (3 / khoản chi, 5 / note)
- [ ] Test DB (`supabase/db test`): user A không đọc ảnh của B; ảnh thứ 4 của khoản chi bị chặn
- [ ] `delete-account` dọn thêm bucket `attachments`
- [ ] Chạy trên Supabase local, ghi kết quả
### Kết quả

## Mục: Review quyền truy cập dữ liệu
Vai: tech-lead
Phụ thuộc: Migration ảnh
- [ ] Rà RLS, policy Storage, trigger, `delete-account`: không lộ ảnh người khác, không sót file khi xoá tài khoản
- [ ] Sửa hoặc ghi lỗi cần sửa
### MR
