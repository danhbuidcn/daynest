# S10: Gom dòng + tìm tổng tiền (bước S10-B)

Nhánh: feat/s10-b-receipt-total

## Input
Owner (2026-12-24): "làm ngay" — code S10 đọc bill theo [plan code](2026-12-24-s10-code-plan.md).

## Context
- Spec: `docs/specs/sprint-10/index.md` · khả thi: `docs/specs/sprint-10/feasibility.md` · mockup: `docs/specs/sprint-10/design/mockups.html` · spike luật: `docs/specs/sprint-10/spike/` · plan code gốc: `wip/2026-12-24-s10-code-plan.md` (bước S10-B, làm đúng nội dung dòng đó).
- Owner chốt (2026-12-24): cách A — đọc chữ trên máy (ML Kit), 0 đ, không server, không Claude API, không bảng/cột mới, không migration. Đơn giản nhất. Không tự lưu.
- Đã có: ô số tiền đuôi ".000" (`app/src/lib/thousandInput.ts`, `app/src/components/AmountInput.tsx`, PR #16) — giá trị điền từ bill (vd 127.500) hiện đủ số, chia hết 1000 thì hiện `127` + đuôi; dùng `amountFieldOf`.
- Máy build KHÔNG có adb/emulator: không thử được trên máy ảo/máy thật. Thay bằng test Jest + typecheck + lint; ghi rõ phần chưa thử bằng mắt vào `### Kết quả` để owner thử ở bước G.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm ci` nếu thiếu `node_modules`, rồi `npm run typecheck && npm run lint && npm test`; i18n `en.json` + `vi.json` cùng khoá; theme token; hàm thuần ở `app/src/lib/` có test). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- Các bước S10 khác chạy song song trên nhánh riêng: chỉ sửa file của bước mình, không đổi tên/không sửa file của bước khác.
- Không bump version, không release, không deploy.

## Mục: Hàm tìm tổng tiền
Vai: dev
- [x] `app/src/lib/receipt/types.ts` (kiểu `OcrWord` — khung chữ như `expo-mlkit-ocr` trả về) + `lib/receipt/rows.ts` `toRows`
- [x] `lib/receipt/total.ts` `findTotal` → `ok` / `ask` (≤ 3 số, lớn trước) / `none`; không nhãn tổng mạnh → luôn `ask`; chuyển luật từ `docs/specs/sprint-10/spike/parse.js`
- [x] Jest ≥ 20 bản chữ bill (bộ spike), đạt ≥ 85 %, 0 lần lấy nhầm "Tiền mặt" / "Tiền thối"
- [x] Typecheck + lint + test đạt, ghi số test và % đúng
### Kết quả
- Thêm `app/src/lib/receipt/types.ts` (`OcrWord` = text + left/top/width/height; `TotalResult`), `rows.ts` (`toRows`: gom chữ thành dòng, tự nắn ảnh nghiêng), `total.ts` (`findTotal` → `ok` / `ask` ≤ 3 số lớn trước / `none`). Luật chuyển từ `spike/parse.js`.
- Không có nhãn tổng mạnh (TỔNG CỘNG, Total, Thanh toán…) → luôn `ask`. Dòng "Tiền mặt / Tiền thối / Cash / Change / Khách đưa / card" bị bỏ qua.
- Test `app/src/__tests__/receiptTotal.test.ts`: 22 bản chữ bill (12 bản bộ spike + ảnh nghiêng + dấu phẩy, "k", "VND", không dấu…), 8 test. Đạt 22/22 = 100 % (đúng = `ok` đúng số, hoặc `ask` có số đúng; bill không có tổng thì không `ok`). 0 lần lấy nhầm tiền mặt / tiền thối.
- Kiểm: typecheck 0 lỗi, lint 0 lỗi (3 cảnh báo cũ ở `i18n/index.ts`), `npm test` 39 suite / 362 test đạt.
- Chưa thử: chữ thật từ ML Kit (máy build không có adb/emulator); bộ test dùng khung chữ dựng tay, nên % trên máy thật có thể thấp hơn → thử ở bước G.
- Quyết định tự chọn: `petrolimex` ("Thành tiền" là nhãn yếu) cho `ask [100000]`, không tự điền, theo luật "không nhãn mạnh → luôn ask".
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình/tệp tạm.

### MR
Title: feat(app): find the total on a receipt from OCR word boxes

Summary
- Add `lib/receipt`: `toRows` groups OCR word boxes into text rows (straightens tilted photos); `findTotal` returns `ok` (strong label such as "TỔNG CỘNG"), `ask` (up to 3 amounts, largest first) or `none`.
- Rules ported from the sprint-10 spike (`parse.js`); "Tiền mặt", "Tiền thối", "Khách đưa", card lines are skipped.

Impact
- Pure logic only, not wired to any screen yet. No DB change, no new dependency, no version bump.

Note
- Tested with Jest on 22 hand-laid bill layouts (100 % correct, 0 wrong fills): `npm run typecheck && npm run lint && npm test` pass (362 tests).
- Not tried on real ML Kit output (no device in build env); to check at step G.
