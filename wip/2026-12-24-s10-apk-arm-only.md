# S10: APK chỉ cho chip ARM (giảm dung lượng) + build bản cho owner thử

Nhánh: chore/s10-apk-arm-only

## Input
Owner (2026-12-24): "làm ngay" — S10 đọc bill. Bước S10-F đo APK 147,8 MB, v9.0.0 = 112,2 MB (+35,6 MB, vượt +20 MB của spec).

## Context
- Nguyên nhân (S10-F, `wip/2026-12-24-s10-f-receipt-wire.md` § Kết quả): `libmlkit_google_ocr_pipeline.so` có 4 bản (arm64-v8a 11,1 · armeabi-v7a 6,8 · x86 11,6 · x86_64 11,6 MB).
- Đội chốt cách A của S10-F: chỉ build `armeabi-v7a,arm64-v8a` (máy thật đều ARM). Không đổi code app, không đổi cách đọc bill.
- App dùng `expo prebuild`: nếu `android/` không commit thì đặt qua cấu hình Expo (vd `expo-build-properties` hoặc plugin trong `app/app.config.ts`), để prebuild lần sau vẫn giữ. Không thêm thư viện nếu có cách sẵn.
- Công cụ: `export JAVA_HOME=/home/thuongbv/development/jdk-17 ANDROID_HOME=/home/thuongbv/Android/Sdk; export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH`. Máy thiếu RAM: không mở máy ảo (máy ảo x86 không cài được bản ARM).
- APK phải còn sau khi worktree bị xoá: copy ra `/home/thuongbv/Documents/Projects/laboratory/daynest/app/dist/` (thư mục bị git bỏ qua) và ghi đường dẫn đó.
- Không bump version, không release, không deploy. Kiểm: `cd app && npm run typecheck && npm run lint && npm test`.
- Cỡ: S.

## Mục: Build APK chỉ cho ARM
Vai: devops
- [ ] Đặt kiến trúc chip `armeabi-v7a,arm64-v8a` qua cấu hình Expo, prebuild lại, xác nhận trong `android/gradle.properties`
- [ ] `cd app && npm run release`; đo APK mới so 112,2 MB (v9.0.0) và 147,8 MB (S10-F); liệt kê `lib/*/` trong APK để chắc không còn x86
- [ ] Copy APK ra `/home/thuongbv/Documents/Projects/laboratory/daynest/app/dist/daynest-s10-test.apk`; ghi đường dẫn + dung lượng vào `wip/2026-12-24-s10-g-device-test.md` (mục cài đặt)
- [ ] Typecheck + lint + test đạt; cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
