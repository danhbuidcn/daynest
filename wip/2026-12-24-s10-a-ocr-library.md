# S10: Thư viện đọc chữ (bước S10-A)

Nhánh: feat/s10-a-ocr-library
Model: sonnet

## Input
Owner (2026-12-24): "làm ngay" — code S10 đọc bill theo [plan code](2026-12-24-s10-code-plan.md).

## Context
- Spec: `docs/specs/sprint-10/index.md` · khả thi: `docs/specs/sprint-10/feasibility.md` · mockup: `docs/specs/sprint-10/design/mockups.html` · spike luật: `docs/specs/sprint-10/spike/` · plan code gốc: `wip/2026-12-24-s10-code-plan.md` (bước S10-A, làm đúng nội dung dòng đó).
- Owner chốt (2026-12-24): cách A — đọc chữ trên máy (ML Kit), 0 đ, không server, không Claude API, không bảng/cột mới, không migration. Đơn giản nhất. Không tự lưu.
- Đã có: ô số tiền đuôi ".000" (`app/src/lib/thousandInput.ts`, `app/src/components/AmountInput.tsx`, PR #16) — giá trị điền từ bill (vd 127.500) hiện đủ số, chia hết 1000 thì hiện `127` + đuôi; dùng `amountFieldOf`.
- Máy build KHÔNG có adb/emulator: không thử được trên máy ảo/máy thật. Thay bằng test Jest + typecheck + lint; ghi rõ phần chưa thử bằng mắt vào `### Kết quả` để owner thử ở bước G.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm ci` nếu thiếu `node_modules`, rồi `npm run typecheck && npm run lint && npm test`; i18n `en.json` + `vi.json` cùng khoá; theme token; hàm thuần ở `app/src/lib/` có test). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- Các bước S10 khác chạy song song trên nhánh riêng: chỉ sửa file của bước mình, không đổi tên/không sửa file của bước khác.
- Không bump version, không release, không deploy.

## Mục: Cài thư viện đọc chữ
Vai: dev
- [x] Cài `expo-mlkit-ocr` 0.2.7 vào `app/`, cấu hình plugin, `npx expo prebuild` chạy được
- [x] `app/src/features/receipt/recognize.ts`: `recognize(uri): Promise<OcrWord[]>`, timeout 10 s, lỗi → `ReceiptError('unreadable' | 'timeout')`; Jest với mock thư viện
- [x] (bỏ: máy không có JDK, chưa đo được; xem Kết quả) Build APK release (`cd app && npm run release` hoặc lệnh build hiện có) trước/sau khi thêm thư viện, ghi APK tăng bao nhiêu MB (giới hạn +20 MB; vượt → dừng, ghi `Cần PO:`)
- [x] Typecheck + lint + test đạt, ghi số test
### Kết quả
- Đã cài `expo-mlkit-ocr` 0.2.7 (pin cố định), thêm plugin vào `app/app.config.ts`; `npx expo prebuild --platform android` chạy xong, không lỗi.
- `recognize.ts`: `recognize(uri)` trả `OcrWord[]` (text, x, y giữa dòng, h), timeout 10 s, lỗi → `ReceiptError('unreadable'|'timeout')`. Test `receiptRecognize.test.ts` (4 ca, mock thư viện).
- Typecheck + lint đạt; Jest 39 suite, 358 test đạt.
- **Chưa làm: đo APK tăng bao nhiêu MB.** Máy build không có JDK/Android SDK nên không chạy được Gradle. Cần đo trên máy có JDK (`npm run release` trước/sau). Ước tính từ tài liệu ML Kit (mô hình Latin gói sẵn): vài MB mỗi ABI, chưa xác nhận.
- Chưa thử trên máy thật (không có adb); owner thử ở bước G.
- Quyết định tự chọn: giữ `OcrWord` riêng, không dùng kiểu của thư viện, để đổi thư viện chỉ sửa 1 file.
- Kinh nghiệm: không có gì mới. Đã dọn: xoá `app/android` do prebuild tạo.

### MR
Title: feat(app): add on-device text recognition library for receipt scan

**Summary**
- Add `expo-mlkit-ocr` 0.2.7 and its Expo plugin.
- Add `recognize(uri)` in `app/src/features/receipt/recognize.ts`: returns words with position, 10 s timeout, errors as `ReceiptError`.

**Impact**
- No screen, DB or migration change. Native build now includes ML Kit text recognition.
- APK size increase not measured (no JDK on the build machine); limit is +20 MB, check with `npm run release` before/after.

**Note**
- Tested: typecheck, lint, Jest (358 tests, 4 new with a mocked library); `expo prebuild` succeeds. Not tried on a device.
