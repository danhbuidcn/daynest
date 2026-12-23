# S9-C: Ảnh ở khoản chi + note (bước 3–6)

Phụ thuộc cứng: 2026-12-23-s9-b-attachments-db.md
Nhánh: feat/s9-photos

## Input
Owner (2026-12-23): "ok" — làm sprint 9.

## Context
- Spec: `docs/specs/sprint-9/index.md` · khả thi: `docs/specs/sprint-9/feasibility.md` · mockup: `docs/specs/sprint-9/design/mockups.html` · plan code gốc: `wip/2026-12-23-s9-code-plan.md` (bước số trong ngoặc).
- Owner đã chốt (2026-12-23): Q1–Q4 theo mặc định A: tối đa 3 ảnh / khoản chi, 5 ảnh / note; chưa đọc hoá đơn; nhận giọng của máy (`expo-speech-recognition`, 0 đ); giới hạn mỗi user, 800 MB báo owner.
- Owner thêm (2026-12-23): **Ghi chú cũng nhập được bằng giọng nói**, ngôn ngữ nhận = ngôn ngữ chọn trong Cài đặt (VI / EN). Giống Chi tiêu.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm run typecheck && npm run lint && npm test`, i18n `en.json` + `vi.json` cùng khoá, theme token, migration chỉ qua `supabase/db new`). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- KHÔNG chạy `supabase/db migrate` lên server thật, KHÔNG release, KHÔNG tag (chờ owner). Chỉ chạy Supabase local.
- Mẫu chọn/nén/tải ảnh: `app/src/features/bugReport/api.ts`. Module mới `app/src/features/attachments/` (feasibility §1.6). Mockup màn A1–A6, C1–C3, D1–D3.

## Mục: Module ảnh
Vai: mobile-dev
- [ ] `features/attachments/`: chọn camera / thư viện, nén 1280 px q0,7 + ảnh nhỏ 256 px, tải lên, signed URL, xoá
- [ ] Hộp hỏi quyền camera (giữa màn), `Linking.openSettings()`; Jest cho hàm thuần
### Kết quả

## Mục: Ảnh ở form khoản chi
Vai: mobile-dev
Phụ thuộc: Module ảnh
- [ ] Dòng Ảnh + đếm n/3, hộp chọn nguồn giữa màn, hàng ảnh 72×72, nút ×, tải khi bấm Lưu, lỗi → dấu ! + Thử lại (A1–A6)
- [ ] Icon ảnh ở dòng khoản chi; xoá khoản chi / nhóm → file vào hàng đợi dọn
### Kết quả

## Mục: Ảnh ở note + xem lớn
Vai: mobile-dev
Phụ thuộc: Ảnh ở form khoản chi
- [ ] Nút ảnh ở thanh editor note, lưới 3 cột (C1–C2), icon ảnh ở thẻ note (C3)
- [ ] Màn xem lớn vuốt trái/phải, xoá có hỏi, ảnh lỗi + Thử lại (D1–D3)
- [ ] Xoá note → file vào hàng đợi dọn; typecheck + lint + test xanh
### MR
