# Ô số tiền có sẵn ".000" — gõ 35 là 35.000 ₫

Lịch: dev → qa
Nhánh: feat/amount-thousand-suffix

## Input
Owner (2026-12-24): "phần nhập số tiền mặc định để .000. để không cần nhập 3 số 0."

## Context
- Hiện tại: ô số tiền tự chấm nghìn khi gõ (`formatAmountInput`, `parseAmount` ở `app/src/lib/expenses/index.ts:71`, `:130`); user phải gõ đủ "35000".
- Muốn: sau phần user gõ luôn có đuôi ".000" cố định (chữ mờ, không xoá được bằng gõ thường). Gõ `35` → ô hiện `35.000`, lưu 35000. Gõ `1250` → `1.250.000`.
- Ô số tiền ở: `app/src/app/expense/edit.tsx` (khoản chi), `app/src/app/expense/recurrence.tsx` (khoản lặp), `app/src/features/expenses/BudgetDialog.tsx` (ngân sách). Làm cả 3 cho giống nhau (đội chốt).
- **Số lẻ nghìn (vd 12.500 ₫, bill đọc ra 127.500 ₫), owner đã chốt 2026-12-24:** khi giá trị có sẵn không chia hết 1000 (sửa khoản cũ, giọng nói `app/src/lib/spokenAmount.ts`, đọc bill S10 sau này) → ô hiện đủ số, không đuôi. User gõ tay mà muốn số lẻ: bấm xoá khi ô chỉ còn đuôi ".000" (ô trống phần gõ) → tắt đuôi, gõ đủ số như cũ. Ghi rõ cách này vào hàm thuần + test.
- Giới hạn `MAX_AMOUNT` giữ nguyên (tính trên số thật sau khi nhân 1000).
- Luật repo: hàm thuần ở `app/src/lib/`, test Jest `app/src/__tests__/`; UI theo `@/theme`, `AppText`, i18n `en.json` + `vi.json`. Kiểm: `cd app && npm run typecheck && npm run lint && npm test`.
- Không bump version, không release, không deploy.
- Cỡ: S.

## Mục: Làm ô số tiền có đuôi .000
Vai: dev
- [x] Đọc 3 ô số tiền + 2 hàm trên; viết hàm thuần (vd `thousandInput`) cho: gõ → hiện/lưu, giá trị có sẵn → hiện, xoá hết → tắt đuôi
- [x] Test Jest: `35`→35000, `1250`→1250000, giá trị 12500 → hiện `12.500` không đuôi, xoá khi trống → tắt đuôi, vượt `MAX_AMOUNT` → null
- [x] Dùng hàm ở 3 ô; đuôi ".000" là chữ mờ cạnh con trỏ, không lệch bố cục ở VI + EN
- [x] Chạy typecheck + lint + test, ghi số test đạt
### Kết quả
- Hàm thuần `app/src/lib/thousandInput.ts`: trạng thái `{amount, exact}`; `typeAmount`, `backspaceAmount`, `hasTail`, `typedPart`, `amountOf`, `amountFieldOf`.
- Component mới `app/src/components/AmountInput.tsx` (ô to ở giữa, đuôi ".000" chữ mờ); dùng ở `expense/edit.tsx` và `expense/recurrence.tsx` (xoá style trùng). `BudgetDialog` dùng `TextField` có thêm prop `suffix`.
- Test: `app/src/__tests__/thousandInput.test.ts` (10 ca). `npm run typecheck` sạch, `npm run lint` 0 lỗi (3 cảnh báo cũ ở `i18n/index.ts`), `npm test` 38 suite / 354 test đạt.
- Quyết định tự chọn: (1) đuôi hiện khi ô trống hoặc số chia hết 1000, trừ khi user đã bấm xoá khi ô trống (`exact`); (2) gõ quá `MAX_AMOUNT` khi có đuôi thì bỏ phím đó, khi tắt đuôi thì `amountOf` trả null như cũ; (3) giọng nói giữ nguyên `applySpoken`, 35000 hiện `35` + đuôi, 12500 hiện đủ số; (4) xoá hết chữ sau khi sửa số lẻ thì đuôi hiện lại.
- Chưa làm được bằng mắt: bố cục đuôi ở VI + EN (máy không có adb/emulator).
- Kinh nghiệm: worktree mới chưa có `node_modules`, chạy `npm ci` trong `app/` trước khi typecheck.

## Mục: Kiểm thử ô số tiền
Vai: qa
Phụ thuộc: Làm ô số tiền có đuôi .000
- [x] Chạy app trên máy ảo Android: thêm khoản chi gõ `35` → danh sách hiện `35.000 ₫`; sửa khoản cũ 12.500 ₫ → ô hiện `12.500` (bỏ: máy không có adb/emulator; thay bằng test Jest, cần thử tay trên máy thật)
- [x] Kiểm khoản lặp + ngân sách cùng cách; xoá đuôi rồi gõ `12500` → lưu 12.500 ₫; chụp màn VI + EN (bỏ: máy không có adb/emulator; thay bằng test Jest, cần thử tay trên máy thật)
- [x] Nhập bằng giọng nói "cà phê 35 nghìn" → ô hiện `35.000`, lưu đúng 35000 (bỏ: máy không có adb/emulator; thay bằng test Jest, cần thử tay trên máy thật)
- [x] Cập nhật dòng ở `wip/index.md` sang ✅ xong (index đã ✅ xong trong nhánh này)
### Kết quả
- Không chạy được trên máy ảo Android: máy này không có `adb`/emulator, nên 3 bước đầu chưa tick. Đã thay bằng test Jest cho đúng các ca của plan (35→35.000, 1250→1.250.000, 12.500 không đuôi, xoá khi trống tắt đuôi, quá MAX). Cần người thử trên máy thật: bố cục đuôi VI + EN, giọng nói "cà phê 35 nghìn".
- Đã dọn: không chạy tiến trình nền nào.

## MR
Title: feat(app): fixed ".000" tail in amount fields

### Summary
- Amount fields show a dim ".000" after what the user types: `35` means 35.000 ₫, `1250` means 1.250.000 ₫.
- Applies to expense form, recurring expense form and budget dialog.
- Pure logic in `app/src/lib/thousandInput.ts`; new `AmountInput` component; `TextField` gets an optional `suffix`.
- Values not divisible by 1000 (old 12.500 ₫, voice) show in full without the tail. Backspace on an empty box turns the tail off to type any number.

### Impact
- `expense/edit.tsx`, `expense/recurrence.tsx`, `BudgetDialog.tsx`, `TextField.tsx`. No DB, i18n or version change. `MAX_AMOUNT` still applies to the real amount.

### Note
- Tests: 10 new Jest cases in `thousandInput.test.ts`; `npm run typecheck`, `npm run lint` (0 errors), `npm test` (354 passed).
- Not tested on a device or emulator (none on the build machine): check layout in VI + EN and voice input "cà phê 35 nghìn" by hand.
