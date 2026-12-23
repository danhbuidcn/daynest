# S9-D: Tách số tiền từ câu nói (bước 7)

Nhánh: feat/s9-spoken-amount

## Input
Owner (2026-12-23): "ok" — làm sprint 9.

## Context
- Spec: `docs/specs/sprint-9/index.md` · khả thi: `docs/specs/sprint-9/feasibility.md` · mockup: `docs/specs/sprint-9/design/mockups.html` · plan code gốc: `wip/2026-12-23-s9-code-plan.md` (bước số trong ngoặc).
- Owner đã chốt (2026-12-23): Q1–Q4 theo mặc định A: tối đa 3 ảnh / khoản chi, 5 ảnh / note; chưa đọc hoá đơn; nhận giọng của máy (`expo-speech-recognition`, 0 đ); giới hạn mỗi user, 800 MB báo owner.
- Owner thêm (2026-12-23): **Ghi chú cũng nhập được bằng giọng nói**, ngôn ngữ nhận = ngôn ngữ chọn trong Cài đặt (VI / EN). Giống Chi tiêu.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm run typecheck && npm run lint && npm test`, i18n `en.json` + `vi.json` cùng khoá, theme token, migration chỉ qua `supabase/db new`). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- KHÔNG chạy `supabase/db migrate` lên server thật, KHÔNG release, KHÔNG tag (chờ owner). Chỉ chạy Supabase local.
- Câu mẫu + rủi ro: feasibility §3.3, §3.4 (bản thử 21/21 đúng). Hàm thuần, không gọi mạng.

## Mục: Hàm spokenAmount
Vai: dev
- [x] `app/src/lib/spokenAmount.ts`: "35 nghìn", "35k", "1 triệu 2", "coffee 35 thousand" → số tiền + phần chữ còn lại làm ghi chú
- [x] Đoán nhóm chi theo tên nhóm của user (hàm thuần, nhận danh sách nhóm)
- [x] Jest `app/src/__tests__/spokenAmount.test.ts` ≥ 21 câu + các rủi ro §3.4
- [x] typecheck + lint + test xanh
### Kết quả
- Thêm `app/src/lib/spokenAmount.ts`: `parseSpokenExpense(text, categories)` → `{amount, note, categoryId}` và `guessCategory`. Hàm thuần, không gọi mạng. Số bằng chữ VI/EN, `k/tr/củ/lít`, "rưỡi", số lẻ sau đơn vị, nhiều số trong câu (lấy cụm có đơn vị, cụm cuối).
- Thêm `app/src/__tests__/spokenAmount.test.ts`: 46 test (40 câu mẫu §3.3/§3.4 + giới hạn + nhóm). typecheck, lint, 318 test đều xanh.
- Quyết định tự chọn: số chữ không có chữ số và không có đơn vị ("đi chơi ba người") không tính là tiền; "2 xị" (không hỗ trợ) vẫn ra 2.000 vì luật "số < 1000 × 1000", không để trống như feasibility §3.4 — chấp nhận, người dùng sửa tay.
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình/thư mục tạm (chỉ `app/node_modules` đã bị git bỏ qua).

### MR
Title: feat(app): add spokenAmount parser for voice expense input

Summary
- Add `parseSpokenExpense` in `app/src/lib/spokenAmount.ts`: extracts the amount (VND) and note from a spoken sentence ("coffee 35 thousand", "1 triệu 2", "ba mươi nghìn", "1tr2", "25 triệu rưỡi") and guesses the category by name from the user's list.
- Pure function, no network, not wired into any screen yet.

Impact
- New files only; existing code unchanged. Amounts outside 1..MAX_AMOUNT return null.

Note
- Tested: `app/src/__tests__/spokenAmount.test.ts` (46 cases from feasibility §3.3/§3.4); `npm run typecheck && npm run lint && npm test` all green (318 tests).
- Known gap: unsupported slang ("2 xị") is read as 2.000 by the "number < 1000 means thousands" rule.
