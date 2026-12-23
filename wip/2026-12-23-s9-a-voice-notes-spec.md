# S9-A: Thêm nhập ghi chú bằng giọng nói vào spec + mockup + plan code

Nhánh: docs/s9-voice-notes-spec

## Input
Owner (2026-12-23): "ghi chú cũng cho phép lời nói tiếng việt/ anh theo set up ở cài đặt" + "ok" (duyệt mặc định Q1–Q4, bắt đầu làm).

## Context
- Spec: `docs/specs/sprint-9/index.md` · khả thi: `docs/specs/sprint-9/feasibility.md` · mockup: `docs/specs/sprint-9/design/mockups.html` · plan code gốc: `wip/2026-12-23-s9-code-plan.md` (bước số trong ngoặc).
- Owner đã chốt (2026-12-23): Q1–Q4 theo mặc định A: tối đa 3 ảnh / khoản chi, 5 ảnh / note; chưa đọc hoá đơn; nhận giọng của máy (`expo-speech-recognition`, 0 đ); giới hạn mỗi user, 800 MB báo owner.
- Owner thêm (2026-12-23): **Ghi chú cũng nhập được bằng giọng nói**, ngôn ngữ nhận = ngôn ngữ chọn trong Cài đặt (VI / EN). Giống Chi tiêu.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm run typecheck && npm run lint && npm test`, i18n `en.json` + `vi.json` cùng khoá, theme token, migration chỉ qua `supabase/db new`). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- KHÔNG chạy `supabase/db migrate` lên server thật, KHÔNG release, KHÔNG tag (chờ owner). Chỉ chạy Supabase local.
- Ghi chú: nói xong → chữ chèn vào nội dung note tại chỗ con trỏ (không tách số tiền). Người dùng sửa rồi Lưu như thường.

## Mục: Cập nhật spec, mockup, plan code
Vai: designer
- [ ] Spec §: thêm việc "mic ở note" (luồng, lỗi, tiêu chí Given/When/Then); ghi Q1–Q4 đã chốt A ở §7
- [ ] Mockup: thêm màn note có nút mic + đang nghe + chữ đã chèn, VI + EN; kiểm bằng trình duyệt không tràn
- [ ] Plan code `2026-12-23-s9-code-plan.md`: thêm mic ở note vào bước 8, đổi trạng thái thành "đã duyệt, đang làm"; đổi dòng index tương ứng
### MR
