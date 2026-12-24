# S10: Đoán nhóm từ bill (bước S10-D)

Nhánh: feat/s10-d-receipt-category
Phụ thuộc cứng: 2026-12-24-s10-c-receipt-meta.md

## Input
Owner (2026-12-24): "làm ngay" — code S10 đọc bill theo [plan code](2026-12-24-s10-code-plan.md).

## Context
- Spec: `docs/specs/sprint-10/index.md` · khả thi: `docs/specs/sprint-10/feasibility.md` · mockup: `docs/specs/sprint-10/design/mockups.html` · spike luật: `docs/specs/sprint-10/spike/` · plan code gốc: `wip/2026-12-24-s10-code-plan.md` (bước S10-D, làm đúng nội dung dòng đó).
- Owner chốt (2026-12-24): cách A — đọc chữ trên máy (ML Kit), 0 đ, không server, không Claude API, không bảng/cột mới, không migration. Đơn giản nhất. Không tự lưu.
- Đã có: ô số tiền đuôi ".000" (`app/src/lib/thousandInput.ts`, `app/src/components/AmountInput.tsx`, PR #16) — giá trị điền từ bill (vd 127.500) hiện đủ số, chia hết 1000 thì hiện `127` + đuôi; dùng `amountFieldOf`.
- Máy build KHÔNG có adb/emulator: không thử được trên máy ảo/máy thật. Thay bằng test Jest + typecheck + lint; ghi rõ phần chưa thử bằng mắt vào `### Kết quả` để owner thử ở bước G.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm ci` nếu thiếu `node_modules`, rồi `npm run typecheck && npm run lint && npm test`; i18n `en.json` + `vi.json` cùng khoá; theme token; hàm thuần ở `app/src/lib/` có test). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- Các bước S10 khác chạy song song trên nhánh riêng: chỉ sửa file của bước mình, không đổi tên/không sửa file của bước khác.
- Không bump version, không release, không deploy.

## Mục: Hàm đoán nhóm
Vai: dev
- [x] `lib/receipt/storeKeywords.ts` (Co.opmart/WinMart → `groceries`, Highlands/Phúc Long → `coffee`, Petrolimex → `fuel`…) khớp tên `expenses.suggested.<key>` VI + EN
- [x] `lib/receipt/category.ts` `guessReceiptCategory(text, categories)`: khớp trọn từ tên nhóm, đúng 1 nhóm; chỉ nhóm Chi còn tồn tại; dùng lại `guessCategory` (`lib/spokenAmount.ts:193`) nếu hợp
- [x] `features/receipt/api.ts` `historyCategory` (truy vấn `expenses` 180 ngày theo feasibility §4, `escapeLike`, lỗi → `null`)
- [x] Jest AC-R2, AC-R3, AC-R4; typecheck + lint + test đạt
### Kết quả
- Thêm `lib/receipt/storeKeywords.ts` (15 key; `coffee` không có trong `expenses.suggested` nên `category.ts` thêm tên "Cà phê"/"Coffee" bằng tay).
- Thêm `lib/receipt/category.ts` `guessReceiptCategory`: bước 2 (tên nhóm trọn từ, đúng 1 nhóm) rồi bước 3 (từ khoá cửa hàng → tên VI+EN). Export `fold` từ `lib/spokenAmount.ts` để dùng lại; không dùng `guessCategory` vì nó khớp chuỗi con, không khớp trọn từ.
- Thêm `features/receipt/api.ts` `historyCategory` + `escapeLike`: 180 ngày, nhóm nhiều nhất, hoà → mới nhất, bỏ nhóm không còn; lỗi → `null`.
- Test `__tests__/receiptCategory.test.ts` (AC-R2, R3, R4 + biên). typecheck, lint, 389 test đạt.
- Quyết định tự chọn: bỏ từ khoá quá chung ("chợ"); `historyCategory` nhận danh sách nhóm Chi từ nơi gọi (bước ghép form làm ở bước khác).
- Chưa thử trên máy thật (không có adb); ghép vào form làm ở bước khác.
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình/thư mục tạm.

### MR
Title: feat(app): guess expense category from receipt text and history

#### Summary
- `lib/receipt/category.ts`: `guessReceiptCategory` matches a whole category name on the bill, then store keywords (`storeKeywords.ts`, VI + EN names of `expenses.suggested.<key>`).
- `features/receipt/api.ts`: `historyCategory` picks the user's most used category for the store in the last 180 days (`escapeLike`, error → `null`).
- `fold` is now exported from `lib/spokenAmount.ts`.

#### Impact
New pure functions only; not wired into the form yet. No migration, no new dependency.

#### Note
Tested with Jest (`receiptCategory.test.ts`: AC-R2, AC-R3, AC-R4, edge cases); `npm run typecheck && npm run lint && npm test` pass (389 tests). Not tried on a device.
