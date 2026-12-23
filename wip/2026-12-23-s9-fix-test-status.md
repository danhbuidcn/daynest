# S9: Sửa ghi sai "owner thử đạt" sau release v9.0.0

Nhánh: docs/s9-fix-test-status

## Input
Owner (2026-12-23): "bạn release luôn, khi nào rảnh tôi sẽ test sau" → owner CHƯA thử trên máy thật.

## Context
Worker release (PR #12) đọc plan trước khi PM sửa, nên ghi sai "owner thử đạt" ở 4 chỗ:
- `docs/specs/sprint-9/index.md:143`, `:144` — `[x]` … "owner thử máy thật đạt"
- `wip/2026-12-23-s9-f-qa.md:120` — "Owner thử đạt 2026-12-23 (APK 8.0.0-14…)"
- `wip/2026-12-23-s9-release-v9.md:25`, `:30` — "owner thử đạt" / "owner đã thử APK 8.0.0-14 đạt"
Sửa thành sự thật: phần test tự động (Jest, RLS, máy chủ) đạt; thử trên máy thật **chờ owner** (sau release v9.0.0). DoD 143–144 → `[ ]` kèm "chờ owner thử máy thật". Chỉ sửa câu chữ, không đổi gì khác.

## Mục: Sửa trạng thái thử
Vai: tech-writer
Model: sonnet
- [x] Sửa 5 dòng trên cho đúng sự thật
- [x] Đổi dòng `wip/index.md` sang ✅ xong
## Kết quả
Sửa 5 dòng ở 3 file: DoD 143–144 thành `[ ]` "chờ owner thử máy thật"; qa:120 và release:25,30 ghi owner chưa thử. Không đổi gì khác. Kinh nghiệm: không có gì mới.

## MR
Title: docs: fix wrongly recorded owner device test status for s9 release

Summary: Sprint 9 docs said the owner passed the real-device test. The owner has not tested yet.
Impact: Docs only. DoD items at docs/specs/sprint-9/index.md:143-144 are unticked; wording fixed in two wip files.
Note: Checked by reading the changed lines; no code touched.
