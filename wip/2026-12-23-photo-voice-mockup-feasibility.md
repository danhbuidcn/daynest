# Chụp ảnh (Chi tiêu, Ghi chú) + nhập Chi tiêu bằng giọng nói — mockup, plan, khả thi

## Handoff
2026-12-23 — dừng vì phiên quá dài (luật tiết kiệm context). Cập nhật lần 2 (2026-12-23 11:25).
- Lần 2: 1 worker resume đọc nhầm Handoff cũ (bên dưới), viết lại feasibility.md đè bản `5a3aae1` → đã khôi phục bản `5a3aae1` + thêm bảng 5 nhóm câu khó (spike lần 2: 40/40) ở §3.3, commit `66cd248`. Spec [index.md](../docs/specs/sprint-9/index.md): AC-P1 đổi sang `attachments/<user_id>/<id>.jpg`, §4.1 bỏ "tự dọn sau 30 ngày" (commit `fb9a34a`). Mục Mockup vẫn chưa bắt đầu. Handoff cũ thứ 2 bên dưới đã hết hiệu lực — worker sau xoá nó.
- Xong: Mục "Phạm vi" (BA) và "Điều tra khả thi" (Architect) → [feasibility.md](../docs/specs/sprint-9/feasibility.md), commit `5a3aae1`.
- Tiếp theo: Mục "Mockup và plan làm" (Designer), bắt đầu từ ô đầu tiên. Chưa có file `docs/specs/sprint-9/design/mockups.html`.
- Gợi ý dựng mockup: chép kiểu từ [S8 mockups](../docs/specs/sprint-8/design/mockups.html) — CSS dòng 9–364 (token, `.phone` 360×780, `.frow` dòng 188, `.scrim`/`.dialog`), icon `I` + `sv()` dòng ~375, `phoneT` dòng 1115, form khoản chi `expForm8` dòng 1159. File S9 nên tự chứa (không cần bộ màu/font).
- Quyết định đã chọn cho mockup: hộp chọn nguồn ảnh (Chụp ảnh / Chọn từ thư viện) ở **giữa màn** theo "Hộp chọn" của design-system (spec §4.1 ghi "tấm chọn" — ghi lại khi làm mockup); tấm "Đang nghe" giữa màn; câu chữ VI + EN lấy đúng từ [spec §3, §5](../docs/specs/sprint-9/index.md#5-trường-hợp-lỗi-và-trạng-thái).
- Sau mockup: chụp màn bằng playwright, viết `wip/2026-12-23-s9-code-plan.md` (bước ≤ 1 ngày; bước 1 = spike nhận giọng trên máy thật 0,5 ngày — feasibility §2.2), rồi `## MR` + đổi dòng `wip/index.md` sang `✅ xong`.
- Chưa tạo profile `AI_coordinator/projects/daynest/profile.md` (thiếu) — worker sau tạo từ `profiles/_template.md`.

Lịch: ba → architect → designer
Nhánh: docs/photo-voice-mockup
Model: opus — việc thiết kế + điều tra kiến trúc

## Handoff
2026-12-23 — phiên đầu dừng vì đầy context.
- Xong: mục BA (spec [docs/specs/sprint-9/index.md](../docs/specs/sprint-9/index.md), commit `69660d9`).
- Tiếp theo: mục Điều tra khả thi → viết `docs/specs/sprint-9/feasibility.md` (spec đã link sẵn tới `feasibility.md#1-ảnh`, `#2-giọng-nói`, `#3-tách-số-tiền-từ-câu-nói` → giữ đúng 3 tiêu đề `## 1. Ảnh`, `## 2. Giọng nói`, `## 3. Tách số tiền từ câu nói`). Sau đó mục Mockup và plan code (`wip/2026-12-23-s9-code-plan.md`, spec đã link tới).
- Sửa nhỏ trong spec: AC-P1 ghi `expense-photos/<user_id>/…` → đổi theo bucket chốt ở feasibility (đề xuất 1 bucket `attachments`, đường dẫn `<user_id>/<attachment_id>.jpg` + ảnh nhỏ `_t.jpg`).
- Dữ liệu đã tra (2026-12-23), dùng lại, khỏi tra lại:
  - Supabase Free: Storage 1 GB, egress 5 GB + 5 GB cached/tháng, không bị tính tiền vượt — https://supabase.com/pricing , https://supabase.com/kb/faqs/platform/egress-cost . Pro 25 USD/tháng (đã có ở `docs/specs/architecture/supabase-plans.md`).
  - Google Cloud STT v2: 0,016 USD/phút (500k phút đầu) — https://cloud.google.com/speech-to-text/pricing . OpenAI gpt-4o-mini-transcribe ước ~0,003 USD/phút (bên thứ ba) — https://developers.openai.com/api/docs/models/gpt-4o-mini-transcribe.md , https://www.economize.cloud/resources/open-ai/pricing/gpt-4o-mini-transcribe/ .
  - `expo-speech-recognition` (jamsch, context7 `/jamsch/expo-speech-recognition`): dùng Android SpeechRecognizer / iOS SFSpeechRecognizer; có config plugin (thêm quyền micro); không chạy trong Expo Go → cần dev build (app đã prebuild, OK); `start({ lang: 'vi-VN', interimResults: true, contextualStrings })`; `requiresOnDeviceRecognition` (offline, cần gói ngôn ngữ); `getSupportedLocales()` trả rỗng trên Android ≤ 12; `continuous` không chạy Android ≤ 12. Chưa xác nhận hỗ trợ Expo SDK 57 → bước spike đầu plan code.
  - App: `app.config.ts` khai `permissions` tường minh → phải thêm CAMERA / RECORD_AUDIO (qua plugin). Mẫu nén ảnh ở `app/src/features/bugReport/api.ts` (1600 px, JPEG 0,8). `parseAmount` ở `app/src/lib/expenses/index.ts:71` chỉ đọc chữ số; `MAX_AMOUNT = 100_000_000_000`. Xoá khoản chi có Hoàn tác (S6) → chỉ xoá file ảnh sau khi hết thời gian Hoàn tác.
- Ước đã tính (kiểm lại khi viết): ảnh 1280 px JPEG 0,7 ≈ 150 KB + ảnh nhỏ 320 px ≈ 15 KB → 1 GB ≈ 6.000 ảnh; 2.000 user × 10 ảnh/tháng ≈ 3,3 GB/tháng → gói Free chỉ đủ giai đoạn đầu. STT đám mây: 2.000 user × 2 câu/ngày × 5 giây ≈ 10.000 phút/tháng ≈ 160 USD (Google) / ~30 USD (OpenAI). Đề xuất: nhận giọng của máy (0 đ) + bộ tách số tiền viết tay trong `app/src/lib/`; LLM để sau. Bảng DB đề xuất `attachments` (id, user_id, expense_id | note_id — đúng 1 cái, path, thumb_path, width, height, bytes, position, created_at, updated_at; RLS user_id; trigger giới hạn số ảnh).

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
- [ ] Mockup HTML `docs/specs/sprint-9/design/mockups.html`: form Chi tiêu có nút ảnh + mic, đang nghe, kết quả điền sẵn, lỗi quyền; Ghi chú có ảnh; xem ảnh lớn; VI + EN
- [ ] Mở mockup bằng trình duyệt, chụp màn kiểm không vỡ bố cục
- [ ] Viết plan code `wip/2026-12-23-s9-code-plan.md` (các bước, mỗi bước ≤ 1 ngày) — chỉ plan, chưa làm
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
