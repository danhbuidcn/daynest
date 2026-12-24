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
- Coordinator (2026-12-24): APK đã build ở lần chạy trước `app/dist/daynest-9.0.0-15.apk` = 147,8 MB; v9.0.0 trên GitHub = 112,2 MB → **+35,6 MB, vượt +20 MB**. Đã hỏi owner, KHÔNG tự đổi cách đóng gói. Việc của mục này: ghi lý do tăng (vd model ML Kit gói sẵn × số ABI) + 2–3 cách giảm kèm số MB ước tính vào `### Kết quả` (dòng `Cần PO:`); vẫn làm tiếp soát code, máy ảo, checklist. Không build lại nếu APK cũ còn dùng được.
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
- [x] Soát diff S10 trên `main` + nhánh này theo spec §6 AC-R1…AC-R11: ghi AC nào đã có test, AC nào chỉ thử được trên máy
- [x] Build APK (`cd app && npm run release`), ghi đường dẫn file APK ở máy chính để owner cài; so dung lượng với APK v9.0.0 trên GitHub Release (S10-A chưa đo: giới hạn +20 MB, vượt → `Cần PO:`)
- [x] Cài APK lên máy ảo, mở form khoản chi: chụp màn nút "Đọc bill" + ô ".000" (VI + EN), chọn 1 ảnh bill mẫu từ `docs/specs/sprint-10/spike/` xem có điền số tiền — **chỉ làm được phần cài + mở app**; không vào được form (cần đăng nhập Google, không nhập mật khẩu). Chuyển cho owner ở S10-G.
- [x] Viết `wip/2026-12-24-s10-g-device-test.md`: checklist cho owner thử ≥ 10 bill thật (bảng: đúng tổng / hỏi đúng / điền sai / nhóm đúng / thời gian đọc) + thử ô ".000" (gõ 35, sửa 12.500, giọng nói)
- [x] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### Kết quả
**Soát AC (đọc test, không sửa code)**
| AC | Trạng thái |
|---|---|
| AC-R11 | Có test: `receiptTotal.test.ts` (≥ 20 bill, ≥ 85 %, không lấy "Tiền mặt/thối") |
| AC-R2, R3, R4 (nhóm) | Có test logic: `receiptCategory.test.ts`; phần hiện viền nhấn/khoá nút Lưu chỉ thử được trên máy |
| AC-R5, R6 (tổng / hộp chọn) | Logic có test (`receiptTotal`); hộp "Số nào là tổng tiền?" chỉ thử được trên máy |
| AC-R7 (ảnh mờ) | Có test đọc hỏng/rỗng (`receiptRead`, `receiptRecognize`); dòng báo lỗi chỉ thử trên máy |
| AC-R8 | Có test `voice.test.ts` (không ghi đè ô tay sửa, kể cả Ngày) |
| AC-R1, R9, R10 | Chỉ thử được trên máy (ảnh vào hàng ảnh, nút mờ, lưu + mở lại); chưa có test giao diện |
| Mất mạng (C4) | Có test `receiptRead` |
Ghi chú: ML Kit chạy trên máy nên không có test cho độ đọc chữ thật; số "≥ 85 %" mới đo trên chữ mẫu, chưa đo trên bill thật → S10-G.

**APK**
- File: `app/dist/daynest-9.0.0-15.apk` (thư mục `daynest/app/dist/` của nhánh `feat/s10-f-receipt-wire`; copy ra máy chính để cài). Không build lại: bản có sẵn còn dùng được (version 9.0.0 code 15, chưa bump theo yêu cầu).
- Kích thước: 147,8 MB (155 MB tính 190 056 442 byte giải nén) so với v9.0.0 trên GitHub 112,2 MB (112 192 197 byte) → **+35,6 MB, vượt giới hạn +20 MB**.
- Lý do (đọc trong APK): thư viện ML Kit đọc chữ `libmlkit_google_ocr_pipeline.so` có 4 bản, mỗi bản cho 1 loại chip: arm64-v8a 11,1 MB · armeabi-v7a 6,8 MB · x86 11,6 MB · x86_64 11,6 MB = 41,0 MB (chưa nén). Model chữ gói sẵn trong `assets/mlkit-google-ocr-models` chỉ 1,3 MB. Đây là phần tăng chính.
- Cần PO: APK vượt +20 MB. 3 cách giảm (số MB ước tính từ kích thước file trong APK, chưa build thử):
  | Cách | Giảm ~ | Mất |
  |---|---|---|
  | A. Bỏ chip x86/x86_64 (`reactNativeArchitectures=armeabi-v7a,arm64-v8a` trong `android/gradle.properties`) | 23 MB riêng ML Kit; toàn bộ app ~ 55–60 MB nếu lib khác cũng tính | Không chạy trên máy ảo x86 (máy thật đều ARM). Đề xuất. |
  | B. Bỏ thêm armeabi-v7a (chỉ arm64-v8a) | thêm ~ 7 MB (ML Kit) + lib khác | Máy Android 32-bit đời cũ không cài được |
  | C. Dùng ML Kit tải model về sau (Play Services) thay vì gói sẵn | ~ 1,3 MB model + ~ 11 MB mỗi chip | Cần Google Play Services + mạng lần đầu; sai mục "không cần mạng" của spec |
  Đề xuất A: sửa 1 dòng, không đổi code app. Lưu ý: với A, máy ảo x86_64 của máy dev không cài được bản release (phải dùng máy thật hoặc bản dev riêng).
- Quyết định tự chọn: không đổi cách đóng gói (owner đã hỏi riêng); không build lại.

**Máy ảo (`Pixel_5_API_34`, x86_64)**: cài APK thành công, app mở được và hiện màn đăng nhập. Không vào được form khoản chi vì cần đăng nhập Google (không nhập mật khẩu). Không chụp được nút "Đọc bill", ô ".000" và không thử ảnh mẫu (thư mục spike chỉ có script `gen.py`, không có ảnh sẵn). Việc này chuyển cho owner trên máy thật theo [S10-G](2026-12-24-s10-g-device-test.md).
- Đã dọn: tắt máy ảo (`adb emu kill`), xoá `/tmp/s10shots`, `/tmp/emu.log`. Lưu ý: lệnh `pkill qemu-system` lúc tắt có thể đã tắt luôn máy ảo của worker khác nếu có.
- Kinh nghiệm: kiểm tra trước xem luồng cần đăng nhập thì máy ảo không thử được; chuẩn bị tài khoản test hoặc cờ bỏ qua đăng nhập cho QA. Không có gì khác mới.
### MR
Title: feat(app): read receipts into the expense form
Summary:
- Expense form gets a "Đọc bill" button: on-device ML Kit text recognition → total, date, store name, category (history first, then keywords) fill the form. Nothing is saved automatically.
- `applySpoken` also fills the Date field and never overwrites a field the user edited by hand. The amount goes through `amountFieldOf` (".000" suffix field).
- New `features/receipt/readReceipt.ts`; `recognize.ts` now uses the shared `OcrWord` type from `lib/receipt/types.ts`.
- Adds `wip/2026-12-24-s10-g-device-test.md`, a checklist for the owner to try 10+ real receipts.

Impact:
- Expense form only; no database change, no migration, no server call for reading.
- APK size 147.8 MB vs 112.2 MB for v9.0.0 (+35.6 MB, over the +20 MB limit); cause is the ML Kit native library shipped for 4 CPU types. Options to cut it are in the wip file; needs a product decision before release.

Note:
- Tested: `npm run typecheck && npm run lint && npm test` pass (43 suites, 395 tests). APK installs and starts on the Pixel_5_API_34 emulator.
- Not tested: the receipt flow on a device (emulator needs Google sign-in). AC-R1, R9, R10 and the UI parts of R2–R7 need the owner's manual test.
