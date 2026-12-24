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
- [x] Đặt kiến trúc chip `armeabi-v7a,arm64-v8a` qua cấu hình Expo, prebuild lại, xác nhận trong `android/gradle.properties`
- [x] `cd app && npm run release`; đo APK mới so 112,2 MB (v9.0.0) và 147,8 MB (S10-F); liệt kê `lib/*/` trong APK để chắc không còn x86
- [x] Copy APK ra `/home/thuongbv/Documents/Projects/laboratory/daynest/app/dist/daynest-s10-test.apk`; ghi đường dẫn + dung lượng vào `wip/2026-12-24-s10-g-device-test.md` (mục cài đặt)
- [x] Typecheck + lint + test đạt; cập nhật dòng ở `wip/index.md` sang ✅ xong

## Kết quả
- Thêm plugin Expo `app/plugins/withArmOnly.js` (không thêm thư viện), đăng ký trong `app/app.config.ts`. Sau `prebuild --clean`, `android/gradle.properties` có `reactNativeArchitectures=armeabi-v7a,arm64-v8a`.
- `npm run release` đạt (8 phút 50 giây, Gradle 2 worker). APK: **85,2 MB** (81,3 MiB), so với 147,8 MB (S10-F, giảm 62,6 MB) và 112,2 MB (v9.0.0, giảm 27,0 MB). Thấp hơn cả v9.0.0, đạt mục tiêu +20 MB của spec.
- `unzip -l`: chỉ còn `lib/arm64-v8a/` và `lib/armeabi-v7a/`, không có x86.
- APK copy ra `/home/thuongbv/Documents/Projects/laboratory/daynest/app/dist/daynest-s10-test.apk` (85.242.718 byte). Đường dẫn + dung lượng ghi vào mục Chuẩn bị của [S10-G](2026-12-24-s10-g-device-test.md).
- Typecheck, lint, test đạt (43 suite, 395 test).
- Quyết định tự chọn: dùng plugin tự viết `withGradleProperties` thay vì `expo-build-properties` (tránh thêm thư viện). Không bump version (APK vẫn tên v9.0.0-15). Không mở máy ảo.
- Phát hiện: máy chính chưa có `app/node_modules`; worktree chạy `npm ci` và dùng `.env` copy từ máy chính (git bỏ qua).
- Kinh nghiệm: giới hạn chip ARM qua `reactNativeArchitectures` cắt ~23 MB mỗi thư viện native lớn.
- Đã dọn: xoá log trong /tmp; không còn tiến trình chạy nền.

## MR
Title: chore(app): build release APK for ARM chips only

### Summary
- Add Expo config plugin `app/plugins/withArmOnly.js` that sets `reactNativeArchitectures=armeabi-v7a,arm64-v8a` in `android/gradle.properties` (kept by `expo prebuild --clean`).
- Release APK drops from 147,8 MB to 85,2 MB (v9.0.0 was 112,2 MB) because x86/x86_64 copies of the ML Kit OCR library are no longer packed.

### Impact
- The APK no longer installs on x86 emulators or x86 devices. All real phones are ARM.
- No app code, version or OCR behavior change.

### Note
- Tested: `npm run release` succeeds; `unzip -l` shows only `lib/arm64-v8a` and `lib/armeabi-v7a`; typecheck, lint, 395 tests pass.
- Device test of the APK is S10-G (owner).
