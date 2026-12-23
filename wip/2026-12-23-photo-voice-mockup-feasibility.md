# Chụp ảnh (Chi tiêu, Ghi chú) + nhập Chi tiêu bằng giọng nói — mockup, plan, khả thi

Lịch: ba → architect → designer
Nhánh: docs/photo-voice-mockup
Model: opus — việc thiết kế + điều tra kiến trúc

## Input
Owner (2026-12-23): "design mock up thêm tính năng: cho chụp ảnh ở phần chi tiêu, ghi chú; chi tiêu xử lý để cho phép nhận giọng nói; lên plan và điều tra độ khả thi".

## Context
- Chỉ thiết kế + plan + điều tra. KHÔNG sửa code app, KHÔNG build/release.
- Giả định của đội (ghi lại để owner xem lúc demo):
  - Ảnh: chụp bằng camera hoặc chọn từ thư viện; gắn vào 1 khoản chi / 1 note; xem lớn, xoá được.
  - Giọng nói: bấm mic ở form Chi tiêu, nói "cà phê 35 nghìn" → điền sẵn số tiền + ghi chú (+ đoán nhóm nếu được), người dùng xem lại rồi bấm Lưu. Hỗ trợ VI + EN.
- Spec: `docs/specs/index.md` (Supabase Free: Storage 1 GB; online-only; "Sau GĐ1: Go API đọc bill bằng Claude API"). Sprint mới = `docs/specs/sprint-9/` (theo mẫu `docs/specs/sprint-8/index.md`, `sprint-8/design/mockups.html`).
- App đã có `expo-image-picker`, `expo-image-manipulator`, `expo-file-system` (`app/package.json`). Expo SDK 57.
- Mockup: HTML trong `docs/specs/sprint-9/design/mockups.html`, theo `docs/specs/design-system.md` (màu, chữ, câu chữ VI + EN). Skill `ui-ux-pro-max`.
- `docs/` và `wip/` viết tiếng Việt; tên file kebab-case tiếng Anh. Commit Conventional Commits 1 dòng, ví dụ `docs: add sprint 9 photo and voice design`.
- Câu hỏi nghiệp vụ cần owner (số ảnh tối đa, có cần đọc hoá đơn từ ảnh không, có chịu tốn tiền dịch vụ nhận giọng không) → ghi dòng `Cần PO:` trong `### Kết quả`, KHÔNG tự chốt; đưa phương án đề xuất + mặc định.

## Mục: Phạm vi và luồng người dùng
Vai: ba
- [x] Đọc `docs/specs/index.md`, `sprint-8/index.md`, màn Chi tiêu + Ghi chú hiện có (`app/src/features/`) để biết form đang có gì — form Chi tiêu: Chi/Thu · Số tiền · Nhóm · Ngày · Lặp lại · Ghi chú; đã có mẫu nén + tải ảnh ở `bugReport/api.ts`; build bằng prebuild nên thêm module native được
- [x] Viết `docs/specs/sprint-9/index.md`: mục tiêu, luồng (chụp/chọn ảnh, xem, xoá; mic → điền form → xem lại → Lưu), trường hợp lỗi (từ chối quyền camera/mic, mất mạng, nhận sai) — 10 việc (P1–P5, V1–V4), 14 tình huống lỗi có câu chữ VI + EN, 12 tiêu chí Given/When/Then
- [x] Liệt kê câu hỏi cho owner (A/B/C + đề xuất + mặc định) — Q1–Q4 ở [sprint-9 §7](../docs/specs/sprint-9/index.md#7-câu-hỏi-cho-owner)
### Kết quả
- Spec: [docs/specs/sprint-9/index.md](../docs/specs/sprint-9/index.md).
- Giả định (đổi được): ảnh chỉ tải lên khi bấm Lưu; mic chỉ ở form khoản chi (không ở khoản lặp lại); ngôn ngữ nhận giọng = ngôn ngữ app; không tự lưu sau khi nghe; note vào thùng rác vẫn giữ ảnh.
- Cần PO: Q1 số ảnh tối đa (mặc định 3 / khoản chi, 5 / note) · Q2 đọc hoá đơn từ ảnh (mặc định không làm ở S9) · Q3 tốn tiền nhận giọng (mặc định không, dùng nhận giọng của máy) · Q4 khi gần 1 GB Storage (mặc định giới hạn mỗi user, đạt 800 MB thì chọn lên Pro hoặc ảnh chỉ cho Pro).

## Mục: Điều tra khả thi
Vai: architect
Phụ thuộc: Phạm vi và luồng người dùng
- [ ] Ảnh: lưu Supabase Storage (bucket riêng tư + RLS theo user), nén ảnh (kích thước/chất lượng), ước dung lượng với 10.000 user so với 1 GB gói Free; bảng DB cần thêm (chỉ thiết kế, chưa migration)
- [ ] Giọng nói: so sánh ≥ 3 cách (nhận giọng trên máy, ví dụ `expo-speech-recognition`; dịch vụ đám mây; Claude/LLM tách số tiền) theo: tiếng Việt tốt không, giá, cần mạng, Expo dev build, quyền riêng tư
- [ ] Cách tách "35 nghìn", "35k", "1 triệu 2" thành số; đề xuất hướng + rủi ro
- [ ] Ghi `docs/specs/sprint-9/feasibility.md`: bảng so sánh, kết luận khả thi / không, ước công (S/M/L) từng phần
### Kết quả

## Mục: Mockup và plan làm
Vai: designer
Phụ thuộc: Điều tra khả thi
- [ ] Mockup HTML `docs/specs/sprint-9/design/mockups.html`: form Chi tiêu có nút ảnh + mic, đang nghe, kết quả điền sẵn, lỗi quyền; Ghi chú có ảnh; xem ảnh lớn; VI + EN
- [ ] Mở mockup bằng trình duyệt, chụp màn kiểm không vỡ bố cục
- [ ] Viết plan code `wip/2026-12-23-s9-code-plan.md` (các bước, mỗi bước ≤ 1 ngày) — chỉ plan, chưa làm
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
