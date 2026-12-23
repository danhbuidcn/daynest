# S9-E: Mic ở form khoản chi + ghi chú (bước 1 + 8)

Phụ thuộc cứng: 2026-12-23-s9-a-voice-notes-spec.md, 2026-12-23-s9-d-spoken-amount.md
Phụ thuộc: 2026-12-23-s9-c-photos-ui.md
Nhánh: feat/s9-voice-input

## Input
Owner (2026-12-23): "ok" + "ghi chú cũng cho phép lời nói tiếng việt/ anh theo set up ở cài đặt".

## Context
- Spec: `docs/specs/sprint-9/index.md` · khả thi: `docs/specs/sprint-9/feasibility.md` · mockup: `docs/specs/sprint-9/design/mockups.html` · plan code gốc: `wip/2026-12-23-s9-code-plan.md` (bước số trong ngoặc).
- Owner đã chốt (2026-12-23): Q1–Q4 theo mặc định A: tối đa 3 ảnh / khoản chi, 5 ảnh / note; chưa đọc hoá đơn; nhận giọng của máy (`expo-speech-recognition`, 0 đ); giới hạn mỗi user, 800 MB báo owner.
- Owner thêm (2026-12-23): **Ghi chú cũng nhập được bằng giọng nói**, ngôn ngữ nhận = ngôn ngữ chọn trong Cài đặt (VI / EN). Giống Chi tiêu.
- Luật repo: `CLAUDE.md` (lệnh kiểm `cd app && npm run typecheck && npm run lint && npm test`, i18n `en.json` + `vi.json` cùng khoá, theme token, migration chỉ qua `supabase/db new`). Mẫu code: `AI_coordinator/projects/daynest/profile.md`.
- KHÔNG chạy `supabase/db migrate` lên server thật, KHÔNG release, KHÔNG tag (chờ owner). Chỉ chạy Supabase local.
- Chờ S9-C để tránh đụng cùng file form. Mockup B1–B6 + màn note có mic (S9-A thêm).
- Không có người nói vào máy: thử trên máy ảo được tới đâu ghi tới đó; việc nói 20 câu thật để owner làm lúc thử APK.

## Mục: Mic ở khoản chi
Vai: mobile-dev
- [ ] Thêm `expo-speech-recognition` (config plugin, quyền mic), prebuild được
- [ ] Nút mic cạnh Số tiền, hộp "Đang nghe" giữa màn, tự dừng 2 giây im / 15 giây; dùng `spokenAmount` điền sẵn có viền nhấn, không tự lưu
- [ ] Lỗi: từ chối quyền, không nghe rõ, mất mạng, máy không hỗ trợ → ẩn mic (B1–B6); ngôn ngữ = ngôn ngữ Cài đặt
### Kết quả

## Mục: Mic ở ghi chú
Vai: mobile-dev
Phụ thuộc: Mic ở khoản chi
- [ ] Nút mic ở thanh editor note, chèn chữ tại con trỏ, ngôn ngữ theo Cài đặt
- [ ] Dùng chung hook nghe với khoản chi; typecheck + lint + test xanh
### MR
