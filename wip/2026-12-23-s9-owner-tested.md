# S9: Owner thử máy thật đạt — tick DoD còn lại

Nhánh: docs/s9-owner-tested

## Input
Owner (2026-12-23, sau release v9.0.0): "thử xong rồi, tick 2 mục còn lại sprint 9".

## Context
- `docs/specs/sprint-9/index.md:143-144`: 2 mục DoD `[ ]` "chờ owner thử máy thật" → `[x]`, ghi "owner thử máy thật đạt 2026-12-23 (APK v9.0.0)".
- `wip/2026-12-23-s9-f-qa.md` dòng "chờ owner" ở checklist máy thật → ghi owner thử đạt 2026-12-23 (APK v9.0.0).
- Chỉ sửa câu chữ trạng thái.

## Mục: Tick DoD
Vai: tech-writer
- [x] Sửa 2 mục DoD + dòng trạng thái checklist S9-F
- [x] Đổi dòng `wip/index.md` sang ✅ xong
### MR
## Kết quả
Sửa 2 mục DoD sprint 9 sang `[x]` và dòng trạng thái checklist S9-F. Chỉ đổi câu chữ. Quyết định tự chọn: không có.
Đã dọn: không có tiến trình nào.
Kinh nghiệm: không có gì mới

## MR
Title: docs: record owner device test pass for s9

Summary
- `docs/specs/sprint-9/index.md`: tick 2 remaining DoD items, note owner device test passed 2026-12-23 (APK v9.0.0).
- `wip/2026-12-23-s9-f-qa.md`: update owner test status line to passed.

Impact
- Docs only; no code or migration change.

Note
- Verified by reading the changed lines with git diff.
