# Sprint 10 — Chụp bill: đọc số tiền + gợi ý nhóm

Thuộc: [Spec tổng](../index.md) · Việc: [wip](../../../wip/2026-12-24-s10-receipt-scan-design.md) · Khả thi: [feasibility.md](feasibility.md) · Mockup: [mockups.html](design/mockups.html) · Plan code: [wip](../../../wip/2026-12-24-s10-code-plan.md)

Trạng thái: **chờ owner chọn cách đọc bill** ([§7 Q1](#7-câu-hỏi-cho-owner)). Chưa bắt đầu code.

## 1. Mục tiêu

| Ai dùng | Để làm gì | Thành công trông như thế nào |
| --- | --- | --- |
| Người ghi chi tiêu, vừa trả tiền xong, cầm bill trên tay | Không phải gõ số tiền dài, không phải chọn nhóm | Chụp bill siêu thị → form có Số tiền 487.500 ₫, Nhóm "Đi chợ", Ghi chú "Co.opmart" → xem lại → bấm Lưu. Ảnh bill gắn vào khoản chi như S9 |

Viết lại bằng lời của đội: user chụp bill → app điền sẵn 3–4 ô → user chỉ kiểm và bấm Lưu. App **không tự lưu**. Đọc sai thì user sửa tay như nhập thường.

## 2. Đã có trong app (đọc code 2026-12-24)

| Đã có | Ở đâu | Dùng lại ở S10 |
| --- | --- | --- |
| Ảnh ở khoản chi: dòng "Ảnh n/3", hộp chọn Chụp ảnh / Chọn từ thư viện, nén 1280 px JPEG 0,7, tải lên khi bấm Lưu | [`PhotoField.tsx`](../../../app/src/features/attachments/PhotoField.tsx), [`pick.ts`](../../../app/src/features/attachments/pick.ts), [`usePhotoDraft.ts`](../../../app/src/features/attachments/usePhotoDraft.ts) | Ảnh bill đi vào đúng draft này → gắn vào khoản chi, tính vào giới hạn 3 ảnh |
| Giọng nói điền sẵn: viền nhấn ô đã điền, dòng "Đã điền từ giọng nói…", sửa tay → bỏ viền, nói lại chỉ ghi đè ô máy điền | [`edit.tsx:101-129`](../../../app/src/app/expense/edit.tsx), [`lib/voice.ts`](../../../app/src/lib/voice.ts) (`applySpoken`) | Cùng cách đánh dấu và ghi đè; thêm ô Ngày |
| Đoán nhóm từ chữ: khớp đúng 1 tên nhóm của user | [`spokenAmount.ts:193`](../../../app/src/lib/spokenAmount.ts) (`guessCategory`) | Dùng lại, thêm từ khoá theo loại cửa hàng + lịch sử chi |
| Nhóm là của từng user (từ S7 không còn nhóm mặc định); gợi ý tên nhóm khi tạo | [`suggestedCategories.ts`](../../../app/src/features/expenses/suggestedCategories.ts) | Từ khoá gắn với `key` gợi ý (vd `groceries`) |
| Quy tắc online-only: mất mạng → banner chung, khoá Lưu | S6 | Giữ |

## 3. Phạm vi

| # | Việc | Chi tiết |
| --- | --- | --- |
| R1 | Nút "Đọc bill" | Nút icon bill (máy ảnh + dòng chữ) cạnh nút mic ở ô Số tiền, chỉ ở form **Chi** (không ở Thu, không ở khoản lặp lại). Bấm → hộp chọn giữa màn: [Chụp bill] [Chọn ảnh có sẵn] [Huỷ] |
| R2 | Đang đọc | Hộp giữa màn: ảnh bill nhỏ + vòng xoay + "Đang đọc bill…" + [Huỷ]. Huỷ → form giữ nguyên, ảnh vẫn được thêm vào hàng ảnh |
| R3 | Điền sẵn | Điền **Số tiền** (tổng phải trả), **Nhóm** (nếu đoán được), **Ghi chú** (tên cửa hàng, ≤ 200 ký tự), **Ngày** (ngày in trên bill, nếu trong 30 ngày gần nhất và không ở tương lai). Ô được điền có viền nhấn + dòng "Đã điền từ bill. Vui lòng kiểm tra trước khi lưu." · **không tự lưu** |
| R4 | Nhiều số tiền | Không chắc số nào là tổng (≥ 2 số ứng viên khác nhau) → hộp giữa màn "Số nào là tổng tiền?" liệt kê tối đa 3 số, số lớn nhất ở trên, kèm chữ cạnh số trên bill ("Tổng cộng", "Tiền mặt"…) · [Nhập tay] |
| R5 | Không đọc được | Ô Số tiền giữ nguyên, báo ngắn dưới ô (chữ đỏ) theo [§5](#5-trường-hợp-lỗi-và-trạng-thái); ảnh vẫn gắn vào khoản chi |
| R6 | Ảnh bill gắn vào khoản chi | Ảnh vừa đọc được thêm vào hàng ảnh S9 (nén như S9), lên Storage khi bấm Lưu. Hàng ảnh đã đủ 3 → nút "Đọc bill" mờ + toast "Tối đa 3 ảnh" |
| R7 | Gợi ý nhóm | Thứ tự: (1) **lịch sử**: khoản chi cũ của user có ghi chú trùng tên cửa hàng → nhóm user chọn nhiều nhất; (2) **tên nhóm**: tên cửa hàng / chữ trên bill chứa tên nhóm của user (`guessCategory`); (3) **từ khoá loại cửa hàng**: "Co.opmart", "Bách hoá Xanh" → nhóm user có `key`/tên khớp "Đi chợ" · "Highlands", "cà phê" → "Cà phê"/"Trà sữa"… Chỉ chọn trong nhóm user đã có; **không tự tạo nhóm**. Không đoán được → để ô Nhóm như cũ |
| R8 | Đọc lại | Bấm "Đọc bill" lần 2 → ghi đè ô máy đã điền và ô trống; giữ ô user tự sửa (như `applySpoken`) |

Không làm ở S10: tách từng món trên bill thành nhiều khoản chi, chia bill cho nhiều người, đọc bill ở khoản Thu, đọc lại ảnh đã lưu từ trước, hoá đơn PDF / hoá đơn điện tử gửi qua email, quét QR hoá đơn điện tử.

## 4. Luồng

```text
Form Chi → bấm "Đọc bill"
  → hộp: [Chụp bill] [Chọn ảnh có sẵn] [Huỷ]
       ├─ Chụp bill → (lần đầu) quyền máy ảnh → camera hệ thống
       └─ Chọn ảnh có sẵn → bộ chọn ảnh hệ thống (1 ảnh)
  → nén (1280 px) → ảnh vào hàng ảnh của form
  → hộp "Đang đọc bill…" (≤ 10 giây, quá → R5 "Chưa đọc được")
  → tìm tổng tiền
       ├─ 1 số chắc chắn → điền
       ├─ ≥ 2 số ứng viên → hộp "Số nào là tổng tiền?" → user chọn → điền
       └─ không có số → R5
  → đoán nhóm (R7) + tên cửa hàng + ngày → điền, viền nhấn
  → user sửa nếu cần → bấm Lưu → lưu khoản chi + tải ảnh (S9)
```

Cách đọc bill (trên máy hay gửi ảnh lên máy chủ) chờ owner chọn ([Q1](#7-câu-hỏi-cho-owner)). Luồng trên giống nhau cho cả 2 cách; khác ở lỗi mạng và chữ báo quyền riêng tư (§5).

Cách app tìm **tổng tiền** trên bill VN (luật cho cách đọc trên máy, chi tiết + số đo: [feasibility §3](feasibility.md#3-spike)):

| Dòng trên bill | Hành vi |
| --- | --- |
| "Tổng cộng", "Tổng tiền", "Thanh toán", "Khách phải trả", "Tổng thanh toán", "Total", "Grand total", "Amount due" | Ứng viên mạnh: lấy số cùng dòng hoặc dòng ngay dưới |
| "Tiền mặt", "Khách đưa", "Cash", "Tiền thừa", "Change", "Thối lại" | Bỏ (tiền khách đưa, tiền thối) |
| "Tạm tính", "Subtotal", "Thuế", "VAT", "Giảm giá", "Chiết khấu" | Ứng viên yếu, chỉ dùng khi không có ứng viên mạnh |
| Số có dấu chấm / phẩy nghìn ("487.500", "487,500", "487.500đ", "487.500 VND") | Đọc như `parseAmount`; < 1.000 hoặc > `MAX_AMOUNT` → bỏ |
| Số điện thoại, mã số thuế, số hoá đơn, giờ ("0909…", "MST", "Số HĐ", "14:32") | Bỏ |

Ví dụ điền sẵn (dữ liệu từ bộ ảnh spike):

| Bill | Số tiền | Ghi chú | Nhóm (user có nhóm này) | Ngày |
| --- | --- | --- | --- | --- |
| Co.opmart, "TỔNG CỘNG 487.500", "TIỀN MẶT 500.000", "TIỀN THỐI 12.500" | 487.500 | Co.opmart | Đi chợ | 24/12 |
| Highlands Coffee, "Total 59.000" | 59.000 | Highlands Coffee | Cà phê | 24/12 |
| Hoá đơn tiền điện EVN, "Tổng cộng tiền thanh toán 1.284.360" | 1.284.360 | EVN | Tiền điện | (ngày in trên hoá đơn) |
| Bill viết tay quán cơm, "Cộng: 135k" | (trống, hoặc 135.000 nếu đọc được) | — | — | — |

## 5. Trường hợp lỗi và trạng thái

| Tình huống | Hiện gì (VI / EN) | Hành vi |
| --- | --- | --- |
| Ảnh mờ / tối / không có chữ | Dưới ô Số tiền: "Chưa đọc được bill. Vui lòng chụp lại rõ hơn hoặc nhập tay." / "Couldn't read the receipt. Please retake a clearer photo or enter it manually." | Ô giữ nguyên; ảnh vẫn ở hàng ảnh (user xoá bằng × nếu không cần) |
| Có chữ nhưng không thấy tổng tiền | "Chưa thấy tổng tiền trên bill. Vui lòng nhập tay." / "Couldn't find the total. Please enter it manually." | Vẫn điền Ghi chú, Nhóm, Ngày nếu đọc được |
| Nhiều số tiền | Hộp "Số nào là tổng tiền?" / "Which amount is the total?" · mỗi dòng: số + chữ trên bill · [Nhập tay] / [Enter manually] | Chọn → điền + viền nhấn; Nhập tay → đóng hộp, focus ô Số tiền |
| Không có nhóm nào khớp | Không báo riêng; dòng chung "Đã điền từ bill…" | Ô Nhóm giữ như cũ ("Chọn nhóm") — nút Lưu khoá đến khi chọn nhóm (như hiện nay) |
| User chưa có nhóm chi nào | Như trên | Bấm ô Nhóm → luồng tạo nhóm hiện có (S7) |
| Đọc quá 10 giây | Như "Chưa đọc được bill…" | Huỷ việc đọc |
| Bấm Huỷ khi đang đọc | — | Form giữ nguyên, ảnh vẫn ở hàng ảnh |
| Mất mạng — **cách đọc trên máy** | Không báo gì khác | Đọc được bình thường; Lưu khoá theo online-only (banner chung S6) |
| Mất mạng — **cách gửi ảnh lên máy chủ** | Toast: "Cần kết nối mạng để đọc bill." / "Reading a receipt needs an internet connection." | Không đọc; ảnh vẫn được thêm |
| Hết lượt đọc trong ngày (chỉ cách gửi máy chủ) | Toast: "Hôm nay bạn đã đọc đủ 20 bill. Vui lòng nhập tay." / "You've read 20 receipts today. Please enter it manually." | Số 20 là giả định, chờ owner ([Q2](#7-câu-hỏi-cho-owner)) |
| Lần đầu dùng (chỉ cách gửi máy chủ) | Hộp: "Gửi ảnh bill để đọc?" · "Ảnh được gửi tới dịch vụ đọc chữ, không dùng vào việc khác." · [Gửi ảnh] [Nhập tay] / "Send the receipt photo to read it?" · "The photo is sent to a text-reading service and isn't used for anything else." · [Send photo] [Enter manually] | Chọn 1 lần, nhớ trong Cài đặt |
| Hàng ảnh đã đủ 3 | Toast "Tối đa 3 ảnh" (khoá i18n S9) | Nút "Đọc bill" mờ |
| Từ chối quyền máy ảnh | Hộp "Cần quyền máy ảnh" của S9 | Vẫn dùng được "Chọn ảnh có sẵn" |
| Số đọc > `MAX_AMOUNT` hoặc < 1.000 | Như "Chưa thấy tổng tiền…" | Không điền |
| Ngày trên bill ở tương lai / cũ hơn 30 ngày / không có | — | Giữ ngày đang chọn trên form |
| Bill tiếng Anh, tiền USD ("$12.50") | "Chưa thấy tổng tiền…" | App chỉ có VND; không đổi tiền |
| Đọc sai (vd 487.500 thành 437.500) | Viền nhấn + "Vui lòng kiểm tra trước khi lưu." | Không tự lưu — user sửa tay, viền bỏ |

Câu chữ theo [design-system § Câu chữ](../design-system.md#câu-chữ): không dùng "OCR", "AI", "server", "API" với user.

## 6. Tiêu chí chấp nhận

| Mã | Given / When / Then |
| --- | --- |
| AC-R1 | Given form Chi mới, hàng ảnh 0/3 · When bấm "Đọc bill" → Chọn ảnh có sẵn → ảnh bill Co.opmart mẫu (`receipt-01`) · Then Số tiền 487.500 ₫, Ghi chú "Co.opmart", có dòng "Đã điền từ bill…", hàng ảnh 1/3, khoản chi **chưa** được lưu |
| AC-R2 | Given user có nhóm "Đi chợ" (key `groceries`) và không có khoản chi cũ ghi "Co.opmart" · When đọc `receipt-01` · Then Nhóm = Đi chợ, viền nhấn ở ô Nhóm |
| AC-R3 | Given user có 3 khoản chi cũ ghi chú "Highlands Coffee" đều ở nhóm "Hẹn bạn" · When đọc bill Highlands (`receipt-02`) · Then Nhóm = Hẹn bạn (lịch sử thắng từ khoá "Cà phê") |
| AC-R4 | Given user không có nhóm nào khớp · When đọc bill bất kỳ · Then ô Nhóm giữ "Chọn nhóm", nút Lưu khoá đến khi chọn |
| AC-R5 | Given bill có "Tạm tính 520.000" và "Thanh toán 487.500" · When đọc · Then điền 487.500, không hiện hộp chọn |
| AC-R6 | Given bill chỉ có "200.000" và "150.000" không kèm chữ khoá · When đọc · Then hiện hộp "Số nào là tổng tiền?" với 200.000 ở trên, 150.000 ở dưới; chọn 150.000 → ô Số tiền 150.000 |
| AC-R7 | Given ảnh trắng / mờ (`receipt-blur`) · When đọc · Then hiện "Chưa đọc được bill…" dưới ô Số tiền, ô Số tiền giữ nguyên, ảnh vẫn ở hàng ảnh |
| AC-R8 | Given user đã sửa tay Số tiền thành 480.000 · When bấm "Đọc bill" lần 2 · Then Số tiền giữ 480.000; Ghi chú, Nhóm (do máy điền) được ghi đè |
| AC-R9 | Given hàng ảnh 3/3 · When bấm "Đọc bill" · Then nút mờ, toast "Tối đa 3 ảnh" |
| AC-R10 | Given đọc xong `receipt-01` · When bấm Lưu · Then mở lại khoản chi thấy 487.500 ₫ + 1 ảnh (như AC-P1 của S9) |
| AC-R11 | Hàm tìm tổng tiền + đoán nhóm (logic thuần, `app/src/lib/receipt/`) qua Jest với ≥ 20 bản chữ bill mẫu VI + EN; đúng tổng ≥ 85 % trên bộ chữ in, 100 % không lấy nhầm "Tiền mặt"/"Tiền thối" |
| AC-R12 | Chỉ cách gửi máy chủ: Given chưa đăng nhập hoặc token sai · When gọi hàm đọc bill · Then 401; Given đã đọc 20 lần hôm nay · Then 429 + toast hết lượt |
| AC-ALL | i18n `en.json` + `vi.json` cùng khoá; `npm run typecheck && npm run lint && npm test` qua; thử trên máy Android thật với ≥ 5 bill thật |

Truy vết: R1→AC-R1 · R3→AC-R1, AC-R5 · R4→AC-R6 · R5→AC-R7 · R6→AC-R9, AC-R10 · R7→AC-R2…AC-R4 · R8→AC-R8 · luật tách→AC-R11 · chống lạm dụng→AC-R12.

**Giả định của đội** (tầng 1–2, hoàn tác dễ, owner xem lúc demo):

- Điền thêm **Ngày** từ bill (owner chỉ nói số tiền + nhóm): chỉ khi trong 30 ngày gần nhất. Bỏ được bằng 1 cờ.
- Nút "Đọc bill" riêng cạnh mic, không gộp vào dòng "Ảnh" của S9: dòng Ảnh vẫn chỉ gắn ảnh, không đọc (user chụp món đồ không muốn bị điền số).
- Ảnh bill luôn gắn vào khoản chi (đúng giả định trong plan); user bỏ bằng nút × của S9.

## 7. Câu hỏi cho owner

| # | Câu hỏi | A | B | C | Đề xuất (mặc định nếu chưa trả lời) |
| --- | --- | --- | --- | --- | --- |
| Q1 | Đọc bill bằng cách nào? | **Đọc trên máy** (ML Kit) + luật tìm tổng: 0 đ, ảnh không rời máy, chạy khi mất mạng; bill in đọc khá, bill viết tay/nhăn hay sai | **Gửi ảnh lên dịch vụ AI đọc** (Claude Haiku qua Edge Function): đọc tốt cả bill khó, ~0,3 USD/1.000 bill, ảnh gửi bên thứ ba → sửa chính sách quyền riêng tư + hộp hỏi lần đầu | **A trước, khó thì B**: đọc trên máy; không thấy tổng → nút "Đọc kỹ hơn" gửi ảnh (user bấm mới gửi) | **A ở S10**, làm sẵn chỗ cắm cho C. Lý do: 0 đ, không đổi chính sách, số đo spike đủ cho bill in ([feasibility §5](feasibility.md#5-kết-luận)). Owner chọn B/C → thêm 3 bước code (S10-H…J) |
| Q2 | (Chỉ khi chọn B/C) Giới hạn lượt đọc mỗi user? | 20 lượt / ngày cho mọi user | 5 / ngày, không giới hạn cho Pro (app chưa có gói Pro) | Không giới hạn | **A**: 20 × 10.000 user × 30 ngày tối đa ~ 180 USD/tháng trường hợp xấu nhất; trung bình ~ 18 USD ([feasibility §4](feasibility.md#4-giá-với-10000-user)) |
| Q3 | Có điền Ngày từ bill không? | **Có**, nếu trong 30 ngày gần nhất | Không, luôn giữ ngày hôm nay | — | **A**: bill nhập muộn vài hôm vẫn đúng ngày; hoàn tác dễ |
