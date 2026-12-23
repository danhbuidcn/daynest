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
- [x] Cập nhật dòng ở `wip/index.md` sang ✅ xong — đổi trong commit cuối cùng với `## MR`

## Kết quả
- Mockup: [sprint-9/design/mockups.html](../docs/specs/sprint-9/design/mockups.html) — 18 màn, VI + EN. Plan code: [s9-code-plan](2026-12-23-s9-code-plan.md) — 10 bước, ~8 ngày.
- **Quyết định tự chọn** (Designer):
  - Hộp chọn nguồn ảnh, hỏi quyền, "Đang nghe" đặt ở **giữa màn** (theo design-system "Hộp chọn" và lời khách). Lệch: spec §4.1 ghi "tấm chọn" (sheet từ dưới lên) — owner xem lúc demo.
  - Nút mic tròn đặt cạnh ô số tiền.
  - Ô được điền từ giọng nói: viền trái màu primary + nền nhạt, để người dùng biết ô nào cần xem lại.
  - Dòng Ảnh có đếm `n/3`.
- Lời khách (vai Designer, `customer-feedback.md`):
  - "Pop up ở giữa màn" → mọi hộp thoại ở giữa màn.
  - "Không đè chữ/nút" → đo bằng Playwright: 0 phần tử tràn khung máy ở VI + EN.
- Chưa có `taste.md` cho daynest. Đã tạo profile `AI_coordinator/projects/daynest/profile.md` (ngoài git).
- Cần PO: Q1–Q4 ở [sprint-9 §7](../docs/specs/sprint-9/index.md#7-câu-hỏi-cho-owner) (xem mục BA).
- Còn lại: chưa code; bước 1 của plan code = spike nhận giọng trên máy thật.
- Đã dọn: server 8791 tắt, trình duyệt đóng, `.playwright-mcp/` xoá.
- Kinh nghiệm: trong `onclick` inline, gọi biến tên `lang` sẽ trỏ vào `element.lang` của nút, không phải biến toàn cục — đặt hàm riêng (`setLang()`).

## MR
Title: docs: add sprint 9 photo and voice mockups, feasibility and code plan

### Summary
- `docs/specs/sprint-9/index.md`: spec chụp/chọn ảnh cho Chi tiêu + Ghi chú, nhập Chi tiêu bằng giọng nói; 10 việc, 14 tình huống lỗi (VI + EN), 12 tiêu chí nghiệm thu, 4 câu hỏi cho owner.
- `docs/specs/sprint-9/feasibility.md`: khả thi, 0 đ/tháng, không cần server mới. Ảnh lưu Supabase Storage (bucket riêng tư `attachments`, bảng `attachments`), nén 1280 px/q0,7; giọng nói dùng nhận giọng của máy (`expo-speech-recognition`); tách số tiền bằng hàm luật TS.
- `docs/specs/sprint-9/design/mockups.html`: 18 màn mockup, nút đổi VI/EN.
- `wip/2026-12-23-s9-code-plan.md`: plan code 10 bước, ~8 ngày.

### Impact
- Chỉ tài liệu (`docs/`, `wip/`). Không đổi code app, không migration, không release.
- Rủi ro đã ghi: Storage 1 GB gói Free ≈ 6.500 ảnh cả app → cần giới hạn mỗi user (Q4).

### Note
- Kiểm thử: mở mockup bằng Playwright 1400 px, VI + EN: 18 màn, 0 phần tử tràn, 0 chữ Việt ở EN. Nén thử 4 ảnh 3840×2160 → 30–233 KB. Bộ tách số tiền mẫu đúng 21/21 câu.
- Chờ owner trả lời Q1–Q4 (spec §7) trước khi code.
