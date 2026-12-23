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
- [x] Build `npm run release`, kiểm chữ ký pass — BUILD SUCCESSFUL 12m37s; `apksigner verify` pass, chữ ký CN=Daynest
- [x] Chép APK ra `/home/thuongbv/Downloads/daynest-apk/daynest-s9-test.apk` — 112188673 byte, sha256 `c2b754d3d5ce75fb2c48d3ea8e571f343c56c363347a5553541238eafae4b921`
- [x] Đổi dòng `wip/index.md` sang ✅ xong
### MR
Title: docs(wip): s9-g rebuild test APK

#### Summary
- Build lại APK thử v8.0.0 (versionCode 14) bằng `npm run release`, chép ra thư mục cố định ngoài worktree.
- Ghi kích thước và sha256 vào plan; đánh dấu việc xong trong `wip/index.md`.

#### Impact
- Chỉ đổi file `wip/`. Không đổi code, DB, version.

#### Note
- Build thành công (12m37s), `apksigner verify` pass. Chưa cài lên máy thật.

## Kết quả
- APK v8.0.0 (versionCode 14) build lại, chép ra `/home/thuongbv/Downloads/daynest-apk/daynest-s9-test.apk` (112188673 byte).
- sha256: `c2b754d3d5ce75fb2c48d3ea8e571f343c56c363347a5553541238eafae4b921`.
- Quyết định tự chọn: `npm ci` vì worktree chưa có node_modules; giới hạn Gradle `workers.max=2`, `-Xmx2g`. Không bump version, không tag, không release.
- Đã dọn: `app/.env`, `app/dist`, `app/android` không commit (đã ignore); không còn tiến trình nền.
- Kinh nghiệm: worktree mới cần `npm ci` trước `npm run release`.
