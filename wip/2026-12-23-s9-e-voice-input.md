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
- [x] Thêm `expo-speech-recognition` (config plugin, quyền mic), prebuild được
- [x] Nút mic cạnh Số tiền, hộp "Đang nghe" giữa màn, tự dừng 2 giây im / 15 giây; dùng `spokenAmount` điền sẵn có viền nhấn, không tự lưu
- [x] Lỗi: từ chối quyền, không nghe rõ, mất mạng, máy không hỗ trợ → ẩn mic (B1–B6); ngôn ngữ = ngôn ngữ Cài đặt
### Kết quả
Đã làm (2026-12-23):
- Thư viện `expo-speech-recognition@58.2.0` + plugin trong `app/app.config.ts`. `expo prebuild --platform android` chạy được, manifest có `RECORD_AUDIO` + `RecognitionService`. Đã bỏ `microphonePermission: false` của `expo-image-picker` vì nó xoá `RECORD_AUDIO` (tools:node="remove").
- Code dùng chung (mục Mic ở ghi chú dùng lại): `app/src/features/voice/useVoice.tsx` (`open()`, `dialogs`, `onText`; xin quyền, toast lỗi, hộp "Cần quyền micro", chặn khi mất mạng), `useVoiceInput.ts` (nghe, tự dừng 2 giây im / 15 giây không có chữ), `ListeningDialog.tsx` (B1–B2), `app/src/lib/voice.ts` (`speechLang`, `failureOf`, `applySpoken`, `insertAt` cho ghi chú), icon `mic`, khoá i18n `voice.*` (vi + en).
- Form khoản chi (`app/src/app/expense/edit.tsx`): nút mic cạnh Số tiền; điền Số tiền / Nhóm / Ghi chú bằng `parseSpokenExpense`; ô đã điền có nền nhấn, dòng "Đã điền từ giọng nói…" hoặc "Chưa nghe rõ số tiền…"; không tự lưu. Mic ẩn khi máy không hỗ trợ.
- Test: `app/src/__tests__/voice.test.ts` (9 test mới). `npm run typecheck`, `lint` (0 lỗi), `npm test` (339 test) đều xanh.
Quyết định tự chọn:
- Nói lại: ghi đè ô do giọng điền, ô trống; giữ ô người dùng đã gõ/sửa (đọc spec §4.2).
- Số tiền vượt `MAX_AMOUNT`: parser trả trống → hiện "Chưa nghe rõ số tiền", không điền.
- Mic hiện ở mọi form khoản chi (thêm/sửa), không ở màn khoản lặp lại.
Chưa làm / còn lại:
- Chưa thử trên máy ảo/máy thật: không có người nói, build APK chưa chạy. Owner thử 20 câu thật khi cài APK.
- Chưa so ảnh với mockup B1–B6 bằng mắt (sóng âm là thanh tĩnh, chưa nhấp nháy).
Kinh nghiệm: plugin của thư viện khác (image-picker) có thể xoá quyền Android bằng `tools:node="remove"`; sau prebuild phải grep manifest.

## Mục: Mic ở ghi chú
Vai: mobile-dev
Phụ thuộc: Mic ở khoản chi
- [x] Nút mic ở thanh editor note, chèn chữ tại con trỏ, ngôn ngữ theo Cài đặt
- [x] Dùng chung hook nghe với khoản chi; typecheck + lint + test xanh
### Kết quả
Đã làm (2026-12-23):
- `app/src/app/note/[id].tsx`: nút mic trong thanh công cụ (giữa checklist và ảnh), dùng lại `useVoice`; chữ nghe được chèn vào thân note tại con trỏ (`insertAt`, thay đoạn đang chọn). Ngôn ngữ nhận theo Cài đặt (do `useVoice`). Mic ẩn khi máy không hỗ trợ.
- i18n `voice.noteExample`, `voice.tooLong` (vi + en).
- `typecheck`, `lint` (0 lỗi), `npm test` (339 test) xanh.
Quyết định tự chọn:
- Quá `NOTE_BODY_MAX` → không chèn, hiện toast "Ghi chú quá dài…".
- Chưa có con trỏ (chưa chạm thân note) → chèn cuối thân note.
- Không thêm test mới: `insertAt` đã có test ở mục khoản chi.
Chưa làm: chưa thử trên máy thật (cần người nói); owner thử khi cài APK.
Kinh nghiệm: không có gì mới.

### Kết quả
Đã làm (2026-12-23):
- `app/src/app/note/[id].tsx`: nút mic trong thanh công cụ (cạnh checklist/ảnh), ẩn khi máy không hỗ trợ. Chữ nghe được chèn tại con trỏ (thay vùng đang chọn) bằng `insertAt`; con trỏ nhảy ra sau chữ mới. Dùng chung `useVoice`; ngôn ngữ theo Cài đặt.
- Khoá i18n mới (vi + en): `voice.noteExample`, `voice.tooLong` (quá `NOTE_BODY_MAX` thì không chèn, báo toast).
- `typecheck`, `lint` (0 lỗi), `npm test` (339) xanh.
Quyết định tự chọn: chỉ chèn vào phần thân ghi chú, không vào checklist.
Chưa làm: chưa thử trên máy thật (cần người nói); owner thử khi cài APK.
Kinh nghiệm: không có gì mới
### MR
Title: feat(app): voice input in the note editor (mic button, insert at caret)

Summary
- Nút mic ở thanh công cụ ghi chú; chữ nghe được chèn tại con trỏ trong thân ghi chú.
- Dùng chung `useVoice` với form khoản chi; ngôn ngữ nhận = ngôn ngữ Cài đặt (VI/EN).
- Thêm khoá i18n `voice.noteExample`, `voice.tooLong`.

Impact
- Chỉ màn ghi chú `note/[id].tsx` và 2 file locale. Không đổi DB, không migration.

Note
- Test: `npm run typecheck && npm run lint && npm test` xanh (339 test). Chưa thử nói thật trên máy.
Title: feat(app): voice input in expense form and notes (mic button, listening dialog, spoken amount)

## Summary
- Expense form: mic button next to Amount, "Listening" dialog (auto-stop after 2 s silence / 15 s), fills Amount / Category / Note via `parseSpokenExpense`; filled fields are highlighted, nothing is saved automatically.
- Note editor: mic button in the toolbar; heard text is inserted at the caret (selection replaced) in the note body.
- Shared code in `app/src/features/voice/` and `app/src/lib/voice.ts`; recognition language follows the app language (VI / EN) via `expo-speech-recognition`.
- Errors handled: mic permission denied, nothing heard, offline, device unsupported (mic hidden).

## Impact
- New dependency `expo-speech-recognition@58.2.0` + config plugin; Android manifest gains `RECORD_AUDIO`; removed `microphonePermission: false` from `expo-image-picker` (it stripped that permission).
- No database change.

## Note
- Tested: `npm run typecheck`, `npm run lint` (0 errors), `npm test` (339 pass, 9 new in `voice.test.ts`).
- Not tested on a device: needs a person speaking; owner to try ~20 spoken phrases on the APK.
