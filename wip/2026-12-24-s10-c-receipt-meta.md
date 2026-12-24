# S10: Ngày + tên cửa hàng trên bill (bước S10-C)

Nhánh: feat/s10-c-receipt-meta
Phụ thuộc cứng: 2026-12-24-s10-b-receipt-total.md

## Input
Owner (2026-12-24): "làm ngay" — code S10 đọc bill theo [plan code](2026-12-24-s10-code-plan.md).

## Context
- Spec: `docs/specs/sprint-10/index.md` · khả thi: `docs/specs/sprint-10/feasibility.md` · mockup: `docs/specs/sprint-10/design/mockups.html` · spike luật: `docs/specs/sprint-10/spike/` · plan code gốc: `wip/2026-12-24-s10-code-plan.md` (bước S10-C, làm đúng nội dung dòng đó).
- Owner chốt (2026-12-24): cách A — đọc chữ trên máy (ML Kit), 0 đ, không server, không Claude API, không bảng/cột mới, không migration. Đơn giản nhất. Không tự lưu.
- Đã có: ô số tiền đuôi ".000" (`app/src/lib/thousandInput.ts`, `app/src/components/AmountInput.tsx`, PR #16) — giá trị điền từ bill (vd 127.500) hiện đủ số, chia hết 1000 thì hiện `127` + đuôi; dùng `amountFieldOf`.
- Máy build KHÔNG có adb/emulator: không thử được trên máy ảo/máy thật. Thay bằng test Jest + typecheck + lint; ghi rõ phần chưa thử bằng mắt vào `### Kết quả` để owner thử ở bước G.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm ci` nếu thiếu `node_modules`, rồi `npm run typecheck && npm run lint && npm test`; i18n `en.json` + `vi.json` cùng khoá; theme token; hàm thuần ở `app/src/lib/` có test). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- Các bước S10 khác chạy song song trên nhánh riêng: chỉ sửa file của bước mình, không đổi tên/không sửa file của bước khác.
- Không bump version, không release, không deploy.

## Mục: Hàm đọc ngày và tên cửa hàng
Vai: dev
- [x] `lib/receipt/meta.ts` `findStore` (dòng đầu ≥ 3 chữ cái, không MST/ĐT/ngày) dùng `toRows` của S10-B
- [x] `findDate(rows, today)`: trong 30 ngày, không tương lai
- [x] Jest: `dd/mm/yyyy`, `dd-mm-yy`, ngày tương lai, ngày cũ > 30 ngày, tên cửa hàng
- [x] Typecheck + lint + test đạt
### Kết quả
- Thêm `app/src/lib/receipt/meta.ts`: `findStore(rows)` và `findDate(rows, today)` (trả `YYYY-MM-DD` hoặc `null`).
- `findStore`: trong 6 dòng đầu, lấy dòng đầu có ≥ 3 chữ cái, bỏ dòng MST/ĐT/địa chỉ/ngày/dãy ≥ 8 số.
- `findDate`: nhận `dd/mm/yyyy`, `dd-mm-yy`, `dd.mm.yy`; bỏ ngày không có thật (31/02), ngày tương lai, ngày cũ hơn 30 ngày.
- Test: `app/src/__tests__/receiptMeta.test.ts` (11 ca). Typecheck sạch, lint 0 lỗi (3 cảnh báo cũ ở i18n), 377 test đạt.
- Quyết định tự chọn: `findStore` nhận `string[]` (kết quả `toRows`) thay vì gọi `toRows` bên trong; để S10-F ghép. Chưa thử trên máy thật (không có adb) — owner thử ở bước G.
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình/thư mục tạm.

### MR
Title: feat(app): find receipt date and store name from OCR rows

Summary
- Add `findStore` and `findDate` in `app/src/lib/receipt/meta.ts` (pure functions, no UI yet).
- `findDate` accepts `dd/mm/yyyy` and `dd-mm-yy`, rejects invalid, future and older-than-30-days dates.
- `findStore` returns the first top row with ≥ 3 letters that is not tax code, phone, address or date.

Impact
- No screen, DB or i18n change. Not wired in yet (S10-F does it).

Note
- Tests: `receiptMeta.test.ts` (11 cases); `npm run typecheck && npm run lint && npm test` pass (377 tests).
- Not tried on a real device (no adb on build machine).
