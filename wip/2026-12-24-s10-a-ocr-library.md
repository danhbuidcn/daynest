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
- [ ] Cài `expo-mlkit-ocr` 0.2.7 vào `app/`, cấu hình plugin, `npx expo prebuild` chạy được
- [ ] `app/src/features/receipt/recognize.ts`: `recognize(uri): Promise<OcrWord[]>`, timeout 10 s, lỗi → `ReceiptError('unreadable' | 'timeout')`; Jest với mock thư viện
- [ ] Build APK release (`cd app && npm run release` hoặc lệnh build hiện có) trước/sau khi thêm thư viện, ghi APK tăng bao nhiêu MB (giới hạn +20 MB; vượt → dừng, ghi `Cần PO:`)
- [ ] Typecheck + lint + test đạt, ghi số test
### MR
