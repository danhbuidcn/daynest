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
- [ ] `app/src/lib/spokenAmount.ts`: "35 nghìn", "35k", "1 triệu 2", "coffee 35 thousand" → số tiền + phần chữ còn lại làm ghi chú
- [ ] Đoán nhóm chi theo tên nhóm của user (hàm thuần, nhận danh sách nhóm)
- [ ] Jest `app/src/__tests__/spokenAmount.test.ts` ≥ 21 câu + các rủi ro §3.4
- [ ] typecheck + lint + test xanh
### MR
