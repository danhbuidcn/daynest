# Chụp ảnh (Chi tiêu, Ghi chú) + nhập Chi tiêu bằng giọng nói — mockup, plan, khả thi

## Handoff
2026-12-23 — dừng vì phiên quá dài (luật tiết kiệm context). Cập nhật lần 4.
- Xong: BA (spec), Architect (feasibility), Designer ô 1 mockup + ô 2 kiểm bằng trình duyệt (sửa 4 lỗi, commit `b5c9e61`) + ô 3 [s9-code-plan](2026-12-23-s9-code-plan.md).
- Tiếp theo: ô 4 — đổi dòng việc này ở `wip/index.md` sang `✅ xong`; viết `### Kết quả` mục Designer (quyết định tự chọn: các hộp ở giữa màn dù spec §4.1 ghi "tấm chọn"; nút mic tròn cạnh số tiền; ô điền từ giọng viền trái primary; đếm `n/3`; lời khách: pop up giữa màn, không đè chữ/nút — đã đo 0 phần tử tràn ở VI + EN; chưa có `taste.md`; `Kinh nghiệm:` inline `onclick` gán biến tên `lang` sẽ gán vào `element.lang`); xoá `## Handoff`; viết `## MR` (Title `docs: add sprint 9 photo and voice mockups, feasibility and code plan`); commit chung với index.
- Đã dọn: server 8791 đã tắt, trình duyệt đã đóng, `.playwright-mcp/` đã xoá. Profile `AI_coordinator/projects/daynest/profile.md` vẫn thiếu (tạo từ `profiles/_template.md` nếu còn context).
- Quyết định đã chọn ở mockup: hộp chọn nguồn ảnh, hỏi quyền, "Đang nghe" đều ở **giữa màn** (design-system "Hộp chọn"; spec §4.1 ghi "tấm chọn" — ghi vào Kết quả); nút mic tròn cạnh số tiền; ô điền từ giọng có viền trái màu primary + nền nhạt; dòng Ảnh có đếm `n/3`.
- Lời khách áp dụng (customer-feedback, vai Designer): pop up luôn ở giữa màn; không đè chữ/nút; daynest chưa có `taste.md`. Chưa tạo profile `AI_coordinator/projects/daynest/profile.md` (thiếu) — tạo từ `profiles/_template.md`.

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
- [x] Ảnh: lưu Supabase Storage (bucket riêng tư + RLS theo user), nén ảnh (kích thước/chất lượng), ước dung lượng với 10.000 user so với 1 GB gói Free; bảng DB cần thêm (chỉ thiết kế, chưa migration) — 1280 px/q0,7 đo 30–233 KB/ảnh; 1 GB ≈ 6.500 ảnh cả app → cần giới hạn mỗi user; bảng `attachments` + bucket `attachments`
- [x] Giọng nói: so sánh ≥ 3 cách (nhận giọng trên máy, ví dụ `expo-speech-recognition`; dịch vụ đám mây; Claude/LLM tách số tiền) theo: tiếng Việt tốt không, giá, cần mạng, Expo dev build, quyền riêng tư — chọn nhận giọng của máy (`expo-speech-recognition`), 0 đ, không cần server
- [x] Cách tách "35 nghìn", "35k", "1 triệu 2" thành số; đề xuất hướng + rủi ro — hàm luật thuần TS, spike 21/21 câu đúng
- [x] Ghi `docs/specs/sprint-9/feasibility.md`: bảng so sánh, kết luận khả thi / không, ước công (S/M/L) từng phần — khả thi; ảnh M, giọng S, tách số S, tổng ~8 ngày
### Kết quả
- [feasibility.md](../docs/specs/sprint-9/feasibility.md): **khả thi, 0 đ/tháng, không cần server mới**. Rủi ro chính: Storage 1 GB gói Free (≈ 6.500 ảnh cả app).
- Đo thử: nén 4 ảnh 3840×2160 → 1280 px/q0,7 = 30–233 KB; bộ tách số tiền mẫu (JS) 21/21 câu VI + EN đúng.
- **Quyết định tự chọn** (Architect): bảng `attachments` riêng (không cột mảng) · bucket riêng tư `attachments` + signed URL · nén 1280 px/q0,7 + ảnh nhỏ 256 px · giới hạn đọc từ `app_config` · nhận giọng của máy · tách số bằng hàm luật `lib/spokenAmount.ts`.
- Phát hiện lệch: spec §4.1 nói note "tự dọn sau 30 ngày" — code chưa có tự dọn, chỉ xoá vĩnh viễn bằng tay. Xoá nhóm chi tiêu cascade xoá khoản chi → file ảnh sót, cần lưới an toàn (feasibility §1.5). `delete-account` phải thêm bucket mới.
- Chưa làm: spike nhận giọng trên máy thật (việc này không build) → bước đầu của plan code.
- Lời khách (Architect): so ngày nguồn + trước/sau theo schema hiện tại → feasibility §1.1 ghi "trước" theo migration hiện có (chưa có bảng/bucket ảnh), §1.5 ghi "sau".
- Nguồn web: feasibility §5 (supabase.com/pricing, cloud.google.com/speech-to-text/pricing, developers.openai.com — xem 2026-12-23).

## Mục: Mockup và plan làm
Vai: designer
Phụ thuộc: Điều tra khả thi
- [x] Mockup HTML `docs/specs/sprint-9/design/mockups.html`: form Chi tiêu có nút ảnh + mic, đang nghe, kết quả điền sẵn, lỗi quyền; Ghi chú có ảnh; xem ảnh lớn; VI + EN — 18 màn, nút VI/EN, commit `e38864b`
- [x] Mở mockup bằng trình duyệt, chụp màn kiểm không vỡ bố cục — Playwright 1400 px, chụp cả trang VI + EN; sửa 4 lỗi: nút VI/EN không chạy (trong `onclick`, `lang` trỏ vào `button.lang` → thêm `setLang()`), 4 khối hộp thoại/danh sách dựng 1 lần nên EN còn 13 chữ Việt (đổi thành hàm), "Thử lại" ở toast A6 xuống 2 dòng (`nowrap`), thẻ ghi chú C3 tràn mép phải (`minmax(0, 1fr)`). Đo lại: 18 màn, 0 phần tử tràn khung máy, 0 chữ Việt ở EN, 0 `undefined`
- [x] Viết plan code `wip/2026-12-23-s9-code-plan.md` (các bước, mỗi bước ≤ 1 ngày) — chỉ plan, chưa làm — [s9-code-plan](2026-12-23-s9-code-plan.md): 10 bước, ~8 ngày; bước 1 = spike nhận giọng 0,5 ngày (sai > 4/20 câu → dừng, báo owner)
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
