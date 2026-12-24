# S10: Nối luồng đọc bill + kiểm (bước S10-F)

Nhánh: feat/s10-f-receipt-wire
Phụ thuộc cứng: 2026-12-24-s10-a-ocr-library.md, 2026-12-24-s10-b-receipt-total.md, 2026-12-24-s10-c-receipt-meta.md, 2026-12-24-s10-d-receipt-category.md, 2026-12-24-s10-e-receipt-ui.md

## Input
Owner (2026-12-24): "làm ngay" — code S10 đọc bill theo [plan code](2026-12-24-s10-code-plan.md).

## Context
- Spec: `docs/specs/sprint-10/index.md` · khả thi: `docs/specs/sprint-10/feasibility.md` · mockup: `docs/specs/sprint-10/design/mockups.html` · spike luật: `docs/specs/sprint-10/spike/` · plan code gốc: `wip/2026-12-24-s10-code-plan.md` (bước S10-F, làm đúng nội dung dòng đó).
- Owner chốt (2026-12-24): cách A — đọc chữ trên máy (ML Kit), 0 đ, không server, không Claude API, không bảng/cột mới, không migration. Đơn giản nhất. Không tự lưu.
- Đã có: ô số tiền đuôi ".000" (`app/src/lib/thousandInput.ts`, `app/src/components/AmountInput.tsx`, PR #16) — giá trị điền từ bill (vd 127.500) hiện đủ số, chia hết 1000 thì hiện `127` + đuôi; dùng `amountFieldOf`.
- Công cụ Android có sẵn nhưng không nằm trong PATH: `export JAVA_HOME=/home/thuongbv/development/jdk-17 ANDROID_HOME=/home/thuongbv/Android/Sdk; export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH`. adb + máy ảo `Pixel_5_API_34` (`emulator -avd Pixel_5_API_34 -no-window -no-audio`). Máy đang thiếu RAM: chỉ mở máy ảo khi cần, tắt ngay khi xong.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm ci` nếu thiếu `node_modules`, rồi `npm run typecheck && npm run lint && npm test`; i18n `en.json` + `vi.json` cùng khoá; theme token; hàm thuần ở `app/src/lib/` có test). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- Các bước S10 khác chạy song song trên nhánh riêng: chỉ sửa file của bước mình, không đổi tên/không sửa file của bước khác.
- Lệch kiểu cần gộp: S10-A `features/receipt/recognize.ts` trả `OcrWord` {text, x, y, h}; S10-B `lib/receipt/types.ts` `OcrWord` {text, left, top, width, height}. Giữ 1 kiểu (của `lib/receipt/types.ts`), sửa `recognize.ts` đổi sang, cập nhật test.
- Không bump version, không release, không deploy.

## Mục: Nối luồng
Vai: dev
- [x] Form khoản chi (`app/src/app/expense/edit.tsx`): ảnh gốc → `recognize` → `toRows` → `findTotal`/`findDate`/`findStore` → đoán nhóm → điền sẵn; ảnh nén vào `usePhotoDraft` (AC-R10)
- [x] `applySpoken` (`lib/voice.ts`) thêm ô Ngày; không ghi đè ô user đã sửa tay (AC-R8); số tiền qua `amountFieldOf`; không tự lưu
- [x] Mất mạng: vẫn đọc, bỏ qua lịch sử im lặng (C4); Jest cho luồng (mock `recognize`)
- [x] Typecheck + lint + test đạt
### Kết quả
- Đổi: `edit.tsx` (nút Đọc bill, hộp đọc/chọn tổng, dòng lỗi, ô Ngày tô nổi), `features/receipt/readReceipt.ts` (mới: recognize → toRows → findTotal/findDate/findStore → nhóm: lịch sử rồi từ khoá), `lib/voice.ts` (`applySpoken` thêm ô `date`, cờ `dateEdited`), `recognize.ts` dùng chung `OcrWord` của `lib/receipt/types.ts`; test mới `receiptRead.test.ts`, sửa `receiptRecognize.test.ts`.
- Kiểm: typecheck, lint, 43 suite / 395 test đạt. Chưa chạy trên máy ảo/máy thật (việc của mục Soát code).
- Quyết định tự chọn: (1) đọc ảnh đã nén 1280 px (nút ReceiptButton đã trả ảnh nén; đủ cho ML Kit, nhanh hơn) thay vì ảnh gốc; (2) ngày mới tạo coi là "chưa sửa" tới khi user chọn ngày (cờ `dateEdited`); form sửa khoản cũ coi là đã sửa; (3) chọn tổng từ hộp chỉ ghi khi ô tiền trống hoặc do bill điền; (4) số tiền điền qua `amountFieldOf`; (5) lịch sử lỗi/mất mạng → `historyCategory` trả null, đọc vẫn chạy (có test); (6) ảnh vào `usePhotoDraft` ngay khi chọn, kể cả đọc hỏng.
- Còn lại: thử trên máy (mục Soát code / S10-G).
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình/tmp còn lại (`/tmp/x` rỗng đã xoá).


## Mục: Soát code và build APK cho owner thử
Vai: reviewer
Phụ thuộc: Nối luồng
- [ ] Soát diff S10 trên `main` + nhánh này theo spec §6 AC-R1…AC-R11: ghi AC nào đã có test, AC nào chỉ thử được trên máy
- [ ] Build APK (`cd app && npm run release`), ghi đường dẫn file APK ở máy chính để owner cài; so dung lượng với APK v9.0.0 trên GitHub Release (S10-A chưa đo: giới hạn +20 MB, vượt → `Cần PO:`)
- [ ] Cài APK lên máy ảo, mở form khoản chi: chụp màn nút "Đọc bill" + ô ".000" (VI + EN), chọn 1 ảnh bill mẫu từ `docs/specs/sprint-10/spike/` xem có điền số tiền
- [ ] Viết `wip/2026-12-24-s10-g-device-test.md`: checklist cho owner thử ≥ 10 bill thật (bảng: đúng tổng / hỏi đúng / điền sai / nhóm đúng / thời gian đọc) + thử ô ".000" (gõ 35, sửa 12.500, giọng nói)
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
