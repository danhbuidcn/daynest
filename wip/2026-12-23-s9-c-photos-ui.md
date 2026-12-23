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
- [x] `features/attachments/`: chọn camera / thư viện, nén 1280 px q0,7 + ảnh nhỏ 256 px, tải lên, signed URL, xoá
- [x] Hộp hỏi quyền camera (giữa màn), `Linking.openSettings()`; Jest cho hàm thuần
### Kết quả
- Hàm thuần: `app/src/lib/attachments/index.ts` (fitSide, filePath, thumbPath, remainingSlots, classifyAttachmentError). Test: `src/__tests__/attachments.test.ts`.
- `features/attachments/`: `pick.ts` (thư viện, camera, nén 1280 px q0,7 + ảnh nhỏ 256 px), `api.ts` (uploadPhoto, listAttachments, signedUrls, removeAttachments, removeFiles, pathsFor), `PermissionDialog.tsx` (hộp giữa màn; bị chặn → `Linking.openSettings()`).
- i18n khoá `attachments.*` (en + vi); `app.config.ts` thêm plugin `expo-image-picker` (quyền camera).
- Kiểm: typecheck, lint, 330 test xanh. Chưa chạy trên máy thật (UI chưa có; làm ở mục sau).
- Quyết định tự chọn: tải file trước, dòng DB sau; lỗi DB thì xoá file vừa tải. Id ảnh tạo ở app (retry dùng lại cùng đường dẫn). `PhotoRow`/`PhotoViewer` để mục sau làm (cần UI).
- Việc còn lại cho mục sau: `pathsFor` + `removeFiles` gọi trước khi xoá khoản chi / nhóm / note.
- Kinh nghiệm: worktree mới chưa có `node_modules` → chạy `npm ci` trong `app/` trước khi typecheck.
- Đã dọn: không có tiến trình nền.

## Mục: Ảnh ở form khoản chi
Vai: mobile-dev
Phụ thuộc: Module ảnh
- [x] Dòng Ảnh + đếm n/3, hộp chọn nguồn giữa màn, hàng ảnh 72×72, nút ×, tải khi bấm Lưu, lỗi → dấu ! + Thử lại (A1–A6)
- [x] Icon ảnh ở dòng khoản chi; xoá khoản chi / nhóm → file vào hàng đợi dọn
### Kết quả
- Mới: `features/attachments/usePhotoDraft.ts` (ảnh chờ Lưu, ảnh đánh dấu xoá, commit từng ảnh), `PhotoRow.tsx` (72×72, nút ×, vòng xoay, dấu ! bấm để thử lại), `PhotoField.tsx` (dòng Ảnh n/3, hộp chọn nguồn giữa màn, hộp quyền máy ảnh). Khoá i18n `attachments.*` (en + vi).
- `app/expense/edit.tsx`: Lưu khoản chi trước, tải ảnh sau; ảnh lỗi → form ở lại, toast lỗi, bấm ! hoặc Lưu để thử lại (không ghi lại khoản chi). Ảnh đủ 3 → dòng mờ, bấm báo "Tối đa 3 ảnh".
- Icon ảnh ở dòng khoản chi (`ExpenseSummary`, `CategoryExpensesDialog`): `fetchExpenses` thêm `attachments(count)` → `Expense.photoCount`.
- Xoá khoản chi / nhóm: `api.ts` lấy đường dẫn ảnh, xoá dòng, rồi `removeFiles` (lỗi thì trigger DB đã xếp hàng dọn).
- Kiểm: typecheck, lint (0 lỗi), 330 test xanh. Chưa chạy trên máy thật / emulator.
- Quyết định tự chọn: khoản chi lặp lại mới (thành luật) ẩn dòng Ảnh vì các khoản sinh ra có id khác. Xoá dòng trước, file sau (xoá file trước mà xoá dòng lỗi sẽ mất ảnh). Không làm Jest cho hook (cần mock Supabase; hàm thuần đã có test ở mục trước).
- Việc còn lại: mục note dùng lại `usePhotoDraft` / `PhotoRow`.
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình nền.

## Mục: Ảnh ở note + xem lớn
Vai: mobile-dev
Phụ thuộc: Ảnh ở form khoản chi
- [x] Nút ảnh ở thanh editor note, lưới 3 cột (C1–C2), icon ảnh ở thẻ note (C3)
- [x] Màn xem lớn vuốt trái/phải, xoá có hỏi, ảnh lỗi + Thử lại (D1–D3)
- [x] Xoá note → file vào hàng đợi dọn; typecheck + lint + test xanh
### Kết quả
- Mới: `PhotoViewer.tsx` (xem lớn, vuốt, n/total, xoá có hỏi, lỗi + Thử lại), `PhotoGrid.tsx` (lưới 3 cột). `PhotoField` thêm `layout="button"` (nút ảnh ở thanh công cụ note); `PhotoRow` thêm `onOpen`, xuất `Thumb`. Form khoản chi cũng bấm ảnh để xem lớn.
- `app/note/[id].tsx`: tối đa 5 ảnh; chọn xong thì lưu note (nếu chưa có) rồi tải ảnh ngay; rời màn mà ảnh lỗi → hộp hỏi "Một số ảnh chưa được tải lên". `useNoteEditor` nhận `hasPhotos` để note chỉ có ảnh vẫn tạo được dòng.
- Thẻ note: icon ảnh cạnh ngày (`Note.photoCount`, list query thêm `attachments(count)`).
- Xoá vĩnh viễn note / dọn thùng rác: lấy đường dẫn ảnh trước, xoá dòng, rồi xoá file (lỗi thì trigger DB đã xếp hàng dọn). Chuyển vào thùng rác giữ ảnh.
- Kiểm: typecheck, lint (0 lỗi), 330 test xanh. Chưa chạy trên máy thật / emulator.
- Quyết định tự chọn: xoá ảnh ở viewer = đánh dấu xoá, thật sự xoá khi lưu (giống nút ×); viewer nền đen cố định. Ghi chú nhập bằng giọng nói không thuộc mục này.
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình nền.

### MR
Title: feat(app): photos in notes and full-screen photo viewer

Summary
- Note editor: photo button in the toolbar, 3-column grid (max 5 photos), upload right after picking, prompt when photos fail on leave.
- Full-screen viewer (swipe, n/total, delete with confirm, error + retry), also opened from the expense form.
- Photo icon on note cards; deleting a note forever or emptying the trash removes its files.

Impact
- `notes` list queries now embed `attachments(count)`; `Note` has `photoCount`.
- `useNoteEditor` accepts `hasPhotos` so a photo-only note is created.

Note
- `npm run typecheck`, `npm run lint`, `npm test` (330 tests) pass. Not yet run on a device.

