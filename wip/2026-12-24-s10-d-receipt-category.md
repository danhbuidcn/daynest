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
- [ ] `lib/receipt/storeKeywords.ts` (Co.opmart/WinMart → `groceries`, Highlands/Phúc Long → `coffee`, Petrolimex → `fuel`…) khớp tên `expenses.suggested.<key>` VI + EN
- [ ] `lib/receipt/category.ts` `guessReceiptCategory(text, categories)`: khớp trọn từ tên nhóm, đúng 1 nhóm; chỉ nhóm Chi còn tồn tại; dùng lại `guessCategory` (`lib/spokenAmount.ts:193`) nếu hợp
- [ ] `features/receipt/api.ts` `historyCategory` (truy vấn `expenses` 180 ngày theo feasibility §4, `escapeLike`, lỗi → `null`)
- [ ] Jest AC-R2, AC-R3, AC-R4; typecheck + lint + test đạt
### MR
