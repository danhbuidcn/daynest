# S10: Chụp bill → đọc số tiền + gợi ý nhóm — spec, khả thi, mockup, plan code

## Handoff
2026-12-24 — phiên 3 dừng vì context dài.
- Xong phiên 3: sửa spec theo owner chốt A (commit `8c0cd47`: Trạng thái, R1 dòng hướng dẫn chụp, R4 "không nhãn tổng → luôn hỏi", §4, §5 bỏ 3 dòng máy chủ, bỏ AC-R12, Q1 "Owner chốt A", Q2 "không áp dụng"; `docs/specs/index.md` §2). Mockup `docs/specs/sprint-10/design/mockups.html` (commit `4df1063`): dựng từ CSS + icon S9, 14 màn A1–A4, B1–B6, C1–C4, nút VI/EN, chú thích 2 thứ tiếng. JS chạy được (`new Function` ok), **chưa mở trình duyệt**.
- Quyết định Designer: nút "Đọc bill" là viên thuốc dưới dòng số tiền (không cạnh mic) vì số 7 chữ số + mic + viên thuốc > 296 px bề rộng nội dung máy 360 px. Ghi lại vào `### Kết quả` Mục Designer.
- Tiếp (phiên 4): (1) tick bước mockup; (2) mở mockup bằng playwright (file://), đo tràn: `[...document.querySelectorAll('.phone *')].filter(e=>e.scrollWidth>e.clientWidth+1 || e.getBoundingClientRect().right>e.closest('.phone').getBoundingClientRect().right)`, bấm EN rồi tìm chữ có dấu Việt trong `.phone` + `figcaption` + `h2`; chụp 1 ảnh mỗi nhóm, sửa nếu lỗi; (3) plan code `wip/2026-12-24-s10-code-plan.md` theo feasibility §5 + bảng ước công (S10-A…G, G = thử máy thật ≥ 10 bill); (4) `### Kết quả` Mục Designer + `## MR` + dòng index `wip/index.md` sang `✅ xong`.
- Cũ phiên 2: Mục BA (4/4), Mục Architect (4/4) → [feasibility.md](../docs/specs/sprint-10/feasibility.md), mã spike `docs/specs/sprint-10/spike/`.
- Ghi chú cũ phiên 1 (đã dùng, giữ để tham khảo cách B/C):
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
- [x] Spike: ≥ 10 ảnh bill VN (siêu thị, quán cà phê, hoá đơn điện, bill viết tay) — chạy chữ đọc được qua luật tách tổng tiền (hàm thuần TS, dùng lại `spokenAmount.ts` nếu hợp) — đo % đúng tổng tiền + % đúng nhóm gợi ý; ghi nguồn ảnh. Spike trên máy tính được (vd Tesseract/ML Kit mẫu) nếu chưa build app
  - Tesseract 5.1.1 + 15 ảnh tự tạo: ảnh rõ 14/15 tổng tự điền đúng (1 hỏi đúng), 15/15 nhóm; ảnh chụp vội (12, không chỉnh luật) 2/12 tổng, 1/12 điền sai, 10/12 nhóm. Mã: `docs/specs/sprint-10/spike/`.
- [x] Thiết kế gợi ý nhóm: dùng lại `guessCategory` (từ khoá trên bill khớp tên nhóm của user); chỉ đề xuất học từ lịch sử nếu không cần bảng/cột mới
  - Lịch sử = 1 truy vấn `expenses` có sẵn (180 ngày, `note ilike`), không bảng/cột mới. Từ khoá khớp theo tên nhóm VI+EN (nhóm không lưu `key`). Feasibility §4.
- [x] Ghi `docs/specs/sprint-10/feasibility.md`: thư viện chọn, số đo spike, rủi ro (bill VN đọc sai), kết luận + ước công S/M/L
  - Đã ghi [feasibility.md](../docs/specs/sprint-10/feasibility.md): khả thi, 0 đ/tháng, ước **M** (~5 ngày + 1 ngày máy thật).
### Kết quả
- Quyết định tự chọn (Architect): `expo-mlkit-ocr` (cần vị trí chữ, chạy khi mất mạng; APK +~16 MB); đọc ảnh gốc trước khi nén; **không có nhãn tổng → luôn hỏi**, không tự điền (spike: điền sai 3/12 → 1/12); thêm dòng hướng dẫn chụp ở hộp chọn nguồn; cờ `RECEIPT_SCAN_ENABLED` để tắt.
- Sổ lời khách (Architect): "đối chiếu code hiện tại" → feasibility §1 mô tả theo schema thật (`expense_categories.key` chỉ nhận `food|transport|bills`, nhóm gợi ý S7 không lưu key).
- Nguồn web: ML Kit languages + Android (2026-12-24), npm API lượt tải (2026-12-24) — ghi ở feasibility §8.
- Đã dọn: xoá `/tmp/s10spike` (ảnh, tesseract.js, cache).
- Còn cho Designer/phiên sau: cập nhật spec `index.md` theo owner chốt A (dòng Trạng thái, §4 câu "chờ owner chọn", §5 bỏ 3 dòng chỉ cho cách gửi máy chủ, AC-R12 bỏ, §7 Q1 ghi "Owner chốt A 2026-12-24", Q2 "không áp dụng"; R4 thêm "không nhãn tổng → luôn hỏi"; thêm dòng hướng dẫn chụp VI+EN) + sửa `docs/specs/index.md` §2 dòng "Sau GĐ1: Go API (đọc bill bằng Claude API)".

## Mục: Mockup và plan code
Vai: designer
Phụ thuộc: Điều tra khả thi
- [x] Mockup HTML `docs/specs/sprint-10/design/mockups.html` theo `docs/specs/design-system.md`: nút đọc bill ở form khoản chi, đang đọc, kết quả điền sẵn (đánh dấu ô cần xem lại như S9), đọc không ra; VI + EN; hộp thoại ở giữa màn
  - 14 màn A1–A4, B1–B6, C1–C4; CSS + icon S9; nút VI/EN; commit `4df1063`.
- [x] Mở mockup bằng trình duyệt, chụp kiểm: 0 phần tử tràn, 0 chữ Việt ở bản EN
  - Playwright 1300×900 (qua `http.server`, vì `file://` bị chặn): 14 máy, 0 phần tử vượt khung máy (VI + EN), 0 dòng chữ Việt ở EN; chụp 3 nhóm A/B/C. Lỗi console duy nhất: thiếu favicon. `.thumb` báo `scrollWidth` lớn vì nút xoá cố ý thò ra (như S9), vẫn trong khung.
  - Sửa: C2 (0 đ) nút Lưu sáng → mờ khi số tiền 0; chú thích A1 "cạnh mic" → "dòng riêng dưới số tiền + mic".
- [ ] Viết plan code `wip/2026-12-24-s10-code-plan.md` (mỗi bước ≤ 1 ngày) chỉ cho cách A
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
