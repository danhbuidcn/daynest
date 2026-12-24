# S10: Chụp bill → đọc số tiền + gợi ý nhóm — spec, khả thi, mockup, plan code

## Handoff
2026-12-24 — phiên 1 dừng vì context dài.
- Xong: Mục BA (4/4), file [sprint-10/index.md](../docs/specs/sprint-10/index.md).
- Tiếp: Mục Architect. Đã tra (chưa ghi file):
  - ML Kit Text Recognition v2 hỗ trợ tiếng Việt (Latin, mức "supported") — https://developers.google.com/ml-kit/vision/text-recognition/v2/languages (2026-12-24). Thư viện Expo: `expo-mlkit-ocr` (Expo Module, cần dev build — app đã dùng `expo prebuild`), `expo-text-extractor`, `@react-native-ml-kit/text-recognition`.
  - Claude Haiku 5.5: 0,10 / 0,50 USD mỗi 1 triệu token vào/ra; Sonnet 5.5: 2 / 10; Haiku 4.5: 1 / 5 — https://platform.claude.com/docs/en/about-claude/pricing (2026-12-24). Token ảnh = ⌈w/28⌉×⌈h/28⌉ → 1280×960 ≈ 1.610 token — https://platform.claude.com/docs/en/build-with-claude/vision. Ước 1 bill ≈ 2.100 token vào + 150 ra → Haiku 5.5 ≈ 0,29 USD/1.000 bill; Sonnet 5.5 ≈ 5,7 USD/1.000.
  - Gemini 3.1 Flash-Lite: 0,25 / 1,50 USD mỗi 1 triệu token — https://ai.google.dev/gemini-api/docs/pricing (≈ 0,6 USD/1.000 bill).
  - Google Cloud Vision TEXT_DETECTION: 1.000 lần/tháng miễn phí, sau đó 1,5 USD/1.000 — https://cloud.google.com/vision/pricing.
  - Máy không có tesseract, không có khoá API (không lấy, không cần). Spike đề xuất: tự tạo ≥ 12 ảnh bill VN bằng PIL (font DejaVu, thêm mờ/xoay) trong `/tmp`, dùng `tesseract.js` (npm, cài ở /tmp) + gói `vie` làm proxy cho đọc trên máy; viết luật tìm tổng (prototype JS trong /tmp, không vào app) chạy trên chữ đọc được → % đúng tổng + % đúng nhóm. Cách B/Gemini: không đo được (không khoá) → ghi rõ, đưa bước spike thật có khoá owner vào plan code. Bộ ảnh bill VN thật công khai: MC-OCR 2021 (RIVF) — ghi làm nguồn cho spike thật.
  - Gợi ý nhóm từ lịch sử: không cần bảng mới — app query `expenses` (`note ilike '<cửa hàng>%'`, 180 ngày, RLS sẵn) → nhóm nhiều nhất. Chống lạm dụng (B): bảng `receipt_scans(user_id, day, count)` + Edge Function kiểm JWT, ≤ 20/ngày, ảnh ≤ 1 MB.
  - Edge Functions gói Free: 500.000 lần gọi/tháng (cần kiểm lại nguồn).
- Sửa ở spec §7 Q2: số tiền sai (xem `### Kết quả` của Mục BA).
- Sau đó: Mục Designer (mockup theo `docs/specs/sprint-9/design/mockups.html`, plan code `wip/2026-12-24-s10-code-plan.md`), cuối cùng `## MR` + đổi dòng index sang `✅ xong`.

Lịch: ba → architect → designer
Nhánh: docs/s10-receipt-scan
Model: opus — việc thiết kế + điều tra kiến trúc

## Input
Owner (2026-12-24): "tôi muốn bạn mở rộng tính năng tính toán chi tiêu. đọc số tiền và gợi ý danh mục khi user chụp ảnh khoản chi. bil"

## Context
- Chỉ spec + điều tra + mockup + plan code. KHÔNG sửa code app, KHÔNG migration, KHÔNG build/release, KHÔNG deploy.
- Đã có (S9, v9.0.0, owner thử máy thật đạt): ảnh gắn khoản chi (≤ 3 ảnh, bảng `attachments`, bucket riêng tư, nén 1280 px/q0,7) — `app/src/features/attachments/`, `app/src/lib/attachments/`; nhập bằng giọng nói điền sẵn số tiền + ghi chú + đoán nhóm — `app/src/lib/spokenAmount.ts:193` (`guessCategory`), `app/src/features/voice/`.
- S9 Q2 (owner chốt 2026-12-23): "đọc hoá đơn từ ảnh" để sau — `docs/specs/sprint-9/index.md` §7. Spec tổng `docs/specs/index.md` §2 ghi "Sau GĐ1: Go API (đọc bill bằng Claude API)". Server hiện có: Supabase Edge Functions (`supabase/functions/send-bug-report`, `delete-account`), gói Free. Từ S7 không còn nhóm chi tiêu mặc định: nhóm là của từng user.
- Mẫu tài liệu: `docs/specs/sprint-9/index.md`, `feasibility.md`, `design/mockups.html`, `wip/2026-12-23-s9-code-plan.md`. Sprint mới = `docs/specs/sprint-10/`.
- Giả định của đội (owner xem lúc demo):
  - Luồng: ở form khoản chi, chụp/chọn ảnh bill → app đọc → điền sẵn **số tiền** (tổng cộng), **nhóm gợi ý**, ghi chú (tên quán) nếu đọc được → user xem lại, sửa, bấm Lưu. Không tự lưu. Ảnh bill vẫn gắn vào khoản chi như S9.
  - Gợi ý nhóm chỉ chọn trong nhóm user đã có; không tự tạo nhóm mới. Đọc sai / không đọc được → để trống ô, báo ngắn, user nhập tay.
  - Bill tiếng Việt (VND) là chính; bill EN đọc được thì tốt.
- **Owner đã chốt (2026-12-24): cách A, "xử lý đơn giản nhất".** Đọc chữ trên máy (ML Kit) + luật tách số + `guessCategory`. 0 đ, ảnh không rời máy, không server mới, không gọi Claude/dịch vụ trả tiền. Không làm B/C. Ghi quyết định này vào spec S10 (§ câu hỏi owner) và cập nhật dòng "Sau GĐ1: Go API (đọc bill bằng Claude API)" ở `docs/specs/index.md` §2.
- Đơn giản nhất: chỉ điền **số tiền** + **nhóm gợi ý** (ghi chú/tên quán chỉ khi dễ). Gợi ý nhóm dùng lại `guessCategory`, không thêm bảng/cột nếu tránh được. Đọc sai thì user sửa tay.
- `docs/` và `wip/` viết tiếng Việt; tên file kebab-case tiếng Anh. Commit Conventional Commits 1 dòng, vd `docs: add sprint 10 receipt scan spec`.
- Câu hỏi nghiệp vụ mới → dòng `Cần PO:` trong `### Kết quả` (A/B/C + đề xuất + mặc định), không tự chốt.
- Cỡ: M.

## Mục: Phạm vi và luồng người dùng
Vai: ba
- [x] Đọc spec S9 (`docs/specs/sprint-9/index.md`), form khoản chi + ảnh + giọng nói hiện có (`app/src/features/expenses/`, `attachments/`, `voice/`) để biết luồng đang chạy
- [x] Viết `docs/specs/sprint-10/index.md`: mục tiêu, luồng (chụp bill → đang đọc → điền sẵn → xem lại → Lưu), trường nào điền (số tiền, nhóm, ghi chú, ngày?), cách gợi ý nhóm (từ khoá + lịch sử chi của user)
- [x] Tình huống lỗi có câu chữ VI + EN: ảnh mờ, không thấy tổng tiền, nhiều số tiền, mất mạng, không có nhóm nào khớp; tiêu chí nghiệm thu Given/When/Then
- [x] Câu hỏi cho owner (A/B/C + đề xuất + mặc định), ghi §"Câu hỏi cho owner"
### Kết quả
- Đã viết [sprint-10/index.md](../docs/specs/sprint-10/index.md): R1–R8, luồng, luật tìm tổng tiền, 17 tình huống lỗi VI+EN, AC-R1…R12, Q1–Q3.
- Quyết định tự chọn (BA): nút "Đọc bill" riêng cạnh mic (dòng Ảnh S9 giữ nguyên); điền thêm Ngày nếu trong 30 ngày (Q3); gợi ý nhóm: lịch sử → tên nhóm → từ khoá loại cửa hàng; chỉ form Chi.
- Cần PO: Q1 cách đọc (A máy / B Claude / C A rồi B) — đề xuất + mặc định **A**; Q2 giới hạn lượt (chỉ B/C) — mặc định 20/ngày; Q3 điền Ngày — mặc định có.
- Sổ lời khách: "pop up ở giữa màn" → mọi hộp (chọn nguồn, đang đọc, chọn số tiền, hỏi gửi ảnh) ở giữa màn; "đối chiếu với code hiện tại" → §2 bảng "Đã có / Dùng lại".
- **Việc còn cho Architect**: số tiền ở Q2 (§7) đang sai — làm lại theo feasibility: tối đa 20 × 10.000 × 30 = 6 triệu bill × ~0,000285 USD ≈ 1.700 USD/tháng (trường hợp xấu), trung bình ~60.000 bill ≈ 17 USD/tháng.

## Mục: Điều tra khả thi
Vai: architect
Phụ thuộc: Phạm vi và luồng người dùng
- [x] Chọn thư viện đọc chữ trên máy cho Expo SDK 57 (ML Kit text recognition, chạy được với prebuild hiện có) — so 2–3 thư viện theo: còn bảo trì, đọc dấu tiếng Việt, kích thước APK tăng, cần mạng không
  - Chọn `expo-mlkit-ocr` 0.2.7 (Expo Module, MIT, ML Kit gói sẵn, trả khung chữ từng dòng). So 3 thư viện: feasibility §2.
- [ ] Spike: ≥ 10 ảnh bill VN (siêu thị, quán cà phê, hoá đơn điện, bill viết tay) — chạy chữ đọc được qua luật tách tổng tiền (hàm thuần TS, dùng lại `spokenAmount.ts` nếu hợp) — đo % đúng tổng tiền + % đúng nhóm gợi ý; ghi nguồn ảnh. Spike trên máy tính được (vd Tesseract/ML Kit mẫu) nếu chưa build app
- [ ] Thiết kế gợi ý nhóm: dùng lại `guessCategory` (từ khoá trên bill khớp tên nhóm của user); chỉ đề xuất học từ lịch sử nếu không cần bảng/cột mới
- [ ] Ghi `docs/specs/sprint-10/feasibility.md`: thư viện chọn, số đo spike, rủi ro (bill VN đọc sai), kết luận + ước công S/M/L
### Kết quả

## Mục: Mockup và plan code
Vai: designer
Phụ thuộc: Điều tra khả thi
- [ ] Mockup HTML `docs/specs/sprint-10/design/mockups.html` theo `docs/specs/design-system.md`: nút đọc bill ở form khoản chi, đang đọc, kết quả điền sẵn (đánh dấu ô cần xem lại như S9), đọc không ra; VI + EN; hộp thoại ở giữa màn
- [ ] Mở mockup bằng trình duyệt, chụp kiểm: 0 phần tử tràn, 0 chữ Việt ở bản EN
- [ ] Viết plan code `wip/2026-12-24-s10-code-plan.md` (mỗi bước ≤ 1 ngày) chỉ cho cách A
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
