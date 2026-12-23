# S9-G: Build lại APK thử, chép ra chỗ cố định

Nhánh: chore/s9-rebuild-apk

## Input
Owner (2026-12-23): "ok" — làm sprint 9; cần APK thử trên máy thật.

## Context
- Lần trước (`wip/2026-12-23-s9-f-qa.md` mục APK) build xong `app/dist/daynest-8.0.0-14.apk` nhưng worktree bị xoá sau merge → mất file.
- Cách build đã chạy được: `npm run release` trong `app/` (không bump version, không tag, không release). Cần `JAVA_HOME=/home/thuongbv/development/jdk-17` và `$JAVA_HOME/bin` trong PATH (cho `keytool`). Khoảng 17 phút.
- Env: chép `/home/thuongbv/Documents/Projects/laboratory/daynest/app/.env` vào worktree (không commit, không in ra log, không `bash -x`).
- **Bắt buộc:** chép APK ra `/home/thuongbv/Downloads/daynest-apk/daynest-s9-test.apk` (ngoài worktree).

## Mục: Build APK
Vai: release-manager
- [ ] Build `npm run release`, kiểm chữ ký pass
- [ ] Chép APK ra `/home/thuongbv/Downloads/daynest-apk/daynest-s9-test.apk`, ghi kích thước + sha256
- [ ] Đổi dòng `wip/index.md` sang ✅ xong
### MR
