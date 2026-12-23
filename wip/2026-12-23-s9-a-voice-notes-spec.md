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
- [x] Spec §: thêm việc "mic ở note" (luồng, lỗi, tiêu chí Given/When/Then); ghi Q1–Q4 đã chốt A ở §7 — `docs/specs/sprint-9/index.md`: thêm N1–N4 (§1, §3, §4.2), AC-N1…N4 (§6), Q1–Q4 đã chốt (§7), trạng thái "owner đã duyệt".
- [x] Mockup: thêm màn note có nút mic + đang nghe + chữ đã chèn, VI + EN; kiểm bằng trình duyệt không tràn — nhóm E (E1–E5) trong `mockups.html`; 23 màn, VI + EN, 0 phần tử tràn khỏi khung điện thoại (đo bằng script), xem ảnh E3.
- [x] Plan code `2026-12-23-s9-code-plan.md`: thêm mic ở note vào bước 8, đổi trạng thái thành "đã duyệt, đang làm"; đổi dòng index tương ứng — xong; `wip/index.md` chưa có dòng riêng cho plan code S9 nên không đổi (luật: không sửa dòng khác).

### Kết quả
- Spec: thêm N1–N4 (nút mic ở editor, hộp đang nghe dùng chung, chèn chữ tại con trỏ, ngôn ngữ theo Cài đặt), 4 tiêu chí AC-N1…N4, Q1–Q4 ghi là đã chốt.
- Mockup: nhóm E (5 màn: nút mic, đang nghe, chữ đã chèn, lỗi im lặng, từ chối quyền micro); thanh dưới editor ở nhóm C cũng có nút mic.
- Plan code: bước 8 thành "Mic ở form khoản chi + ở note (1,5 ngày)", tổng ~8,5 ngày, 16 tiêu chí ở bước 9; trạng thái "đã duyệt, đang làm".
- **Quyết định tự chọn:** (1) nói lại ở note → chèn thêm, không ghi đè (note là văn bản dài, khác ô số tiền); (2) giọng chỉ cho nội dung note, không cho tiêu đề/checklist; (3) dùng lại hộp "Đang nghe" và dòng báo "Đã điền từ giọng nói" của Chi tiêu để giao diện nhất quán.
- Khách hài lòng: grep sổ khách → dòng "pop up ở giữa màn" áp dụng; hộp "Đang nghe" và hộp quyền micro ở giữa màn. Không có nút hiện khoá bí mật liên quan.
- Kinh nghiệm: không có gì mới.
- Đã dọn: tắt máy chủ http tạm, đóng trình duyệt, xoá `.playwright-mcp` và file tạm /tmp.

### MR

Title: docs(s9): add voice input for notes to spec, mockup and code plan

#### Summary
- Spec Sprint 9: add N1–N4 (mic button in note editor, listening dialog, insert text at cursor, language follows Settings) and acceptance criteria AC-N1…AC-N4; record Q1–Q4 as decided by the owner.
- Mockup: new group E (E1–E5) for the note mic, VI + EN; mic button added to the editor toolbar.
- Code plan: step 8 now covers the note mic (+0.5 day), status "approved, in progress".

#### Impact
Docs and static mockup only. No app, DB or release change.

#### Note
Tested by opening `mockups.html` over local http in a browser: 23 phones render in VI and EN, no element overflows the phone frame (script check), E3 screenshot checked.
