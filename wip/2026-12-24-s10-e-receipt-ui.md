# S10: Giao diện đọc bill (bước S10-E)

Nhánh: feat/s10-e-receipt-ui
Phụ thuộc cứng: 2026-12-24-s10-a-ocr-library.md, 2026-12-24-s10-d-receipt-category.md

## Input
Owner (2026-12-24): "làm ngay" — code S10 đọc bill theo [plan code](2026-12-24-s10-code-plan.md).

## Context
- Spec: `docs/specs/sprint-10/index.md` · khả thi: `docs/specs/sprint-10/feasibility.md` · mockup: `docs/specs/sprint-10/design/mockups.html` · spike luật: `docs/specs/sprint-10/spike/` · plan code gốc: `wip/2026-12-24-s10-code-plan.md` (bước S10-E, làm đúng nội dung dòng đó).
- Owner chốt (2026-12-24): cách A — đọc chữ trên máy (ML Kit), 0 đ, không server, không Claude API, không bảng/cột mới, không migration. Đơn giản nhất. Không tự lưu.
- Đã có: ô số tiền đuôi ".000" (`app/src/lib/thousandInput.ts`, `app/src/components/AmountInput.tsx`, PR #16) — giá trị điền từ bill (vd 127.500) hiện đủ số, chia hết 1000 thì hiện `127` + đuôi; dùng `amountFieldOf`.
- Công cụ Android có sẵn nhưng không nằm trong PATH: `export JAVA_HOME=/home/thuongbv/development/jdk-17 ANDROID_HOME=/home/thuongbv/Android/Sdk; export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH`. adb + máy ảo `Pixel_5_API_34` (`emulator -avd Pixel_5_API_34 -no-window -no-audio`). Máy đang thiếu RAM: chỉ mở máy ảo khi cần, tắt ngay khi xong.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm ci` nếu thiếu `node_modules`, rồi `npm run typecheck && npm run lint && npm test`; i18n `en.json` + `vi.json` cùng khoá; theme token; hàm thuần ở `app/src/lib/` có test). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- Các bước S10 khác chạy song song trên nhánh riêng: chỉ sửa file của bước mình, không đổi tên/không sửa file của bước khác.
- Không bump version, không release, không deploy.

## Mục: Nút và hộp thoại đọc bill
Vai: dev
- [ ] `features/receipt/ReceiptButton.tsx` theo mockup A1–A4: viên thuốc "Đọc bill" dòng riêng dưới Số tiền + mic, chỉ ở Chi; hộp chọn nguồn giữa màn + dòng hướng dẫn chụp; nút mờ + toast khi 3/3 ảnh; quyền máy ảnh dùng hộp S9
- [ ] Hộp "Đang đọc bill…" + Huỷ (B1), hộp "Số nào là tổng tiền?" + "Nhập tay" (B4, B5), lỗi dưới ô Số tiền (C1, C2) — nhận dữ liệu qua props, chưa nối luồng
- [ ] i18n `receipt.*` ở `en.json` + `vi.json` (câu chữ spec §5); cờ `RECEIPT_SCAN_ENABLED` trong `lib/receipt/index.ts`
- [ ] Typecheck + lint + test đạt; ghi màn nào chưa xem bằng mắt
### MR
