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
- [ ] Đọc 3 ô số tiền + 2 hàm trên; viết hàm thuần (vd `thousandInput`) cho: gõ → hiện/lưu, giá trị có sẵn → hiện, xoá hết → tắt đuôi
- [ ] Test Jest: `35`→35000, `1250`→1250000, giá trị 12500 → hiện `12.500` không đuôi, xoá khi trống → tắt đuôi, vượt `MAX_AMOUNT` → null
- [ ] Dùng hàm ở 3 ô; đuôi ".000" là chữ mờ cạnh con trỏ, không lệch bố cục ở VI + EN
- [ ] Chạy typecheck + lint + test, ghi số test đạt
### Kết quả

## Mục: Kiểm thử ô số tiền
Vai: qa
Phụ thuộc: Làm ô số tiền có đuôi .000
- [ ] Chạy app trên máy ảo Android: thêm khoản chi gõ `35` → danh sách hiện `35.000 ₫`; sửa khoản cũ 12.500 ₫ → ô hiện `12.500`
- [ ] Kiểm khoản lặp + ngân sách cùng cách; xoá đuôi rồi gõ `12500` → lưu 12.500 ₫; chụp màn VI + EN
- [ ] Nhập bằng giọng nói "cà phê 35 nghìn" → ô hiện `35.000`, lưu đúng 35000
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
