# S10-G: Owner thử đọc bill trên máy thật

## Input
Owner thử APK có tính năng đọc bill (S10). Cần ≥ 10 bill thật để biết đọc đúng bao nhiêu %. Không cần mạng cho phần đọc chữ.

## Chuẩn bị
- Cài APK: `/home/thuongbv/Documents/Projects/laboratory/daynest/app/dist/daynest-s10-test.apk` (85,2 MB, chỉ chip ARM; bản cũ 147,8 MB). Cài đè bản cũ, đăng nhập Google như thường.
- Chuẩn bị 10 bill thật: ≥ 3 siêu thị, ≥ 3 quán ăn/cà phê, ≥ 2 bill tiếng Anh/nhiều dòng, ≥ 1 bill nhăn hoặc mờ, ≥ 1 bill dài (hơn 15 dòng).
- Mỗi bill: Chi → Khoản chi mới → "Đọc bill" → "Chọn ảnh có sẵn" (hoặc chụp). Bấm đồng hồ khi bấm chọn ảnh, dừng khi số tiền hiện ra.
- Không bấm Lưu nếu số sai; ghi vào bảng rồi thoát.

## Bảng kết quả (1 dòng / bill)
Cột "Tổng": Đúng = ô Số tiền khớp tổng trên giấy · Hỏi đúng = hiện hộp "Số nào là tổng tiền?" và có số đúng trong hộp · Sai = tự điền số khác tổng.

| # | Loại bill | Tổng (Đúng / Hỏi đúng / Sai) | Ghi chú đúng tên quán? (Có/Không) | Ngày đúng? (Có/Không) | Nhóm đúng? (Có/Không/Trống) | Giây đọc |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |
| 6 | | | | | | |
| 7 | | | | | | |
| 8 | | | | | | |
| 9 | | | | | | |
| 10 | | | | | | |

Đạt khi: (Đúng + Hỏi đúng) ≥ 8/10 · số Sai ≤ 1 · giây đọc ≤ 5 với bill thường · không có lần nào lấy nhầm "Tiền mặt" / "Tiền thối" làm tổng.

## Thử thêm
- [ ] Ảnh trắng/mờ: hiện "Chưa đọc được bill…" dưới ô Số tiền, ô Số tiền giữ nguyên, ảnh vẫn ở hàng ảnh (AC-R7)
- [ ] Gõ số tiền 480.000 bằng tay, rồi bấm "Đọc bill" lần 2: Số tiền vẫn 480.000 (AC-R8)
- [ ] Hàng ảnh đủ 3/3: nút "Đọc bill" mờ, hiện "Tối đa 3 ảnh" (AC-R9)
- [ ] Đọc xong → Lưu → mở lại khoản chi: đủ số tiền + 1 ảnh (AC-R10)
- [ ] Bật chế độ máy bay rồi đọc 1 bill: vẫn điền số tiền, ngày, ghi chú (nhóm có thể do từ khoá)
- [ ] Tiếng Việt và English: nút, dòng "Đã điền từ bill…", hộp chọn tổng đều đúng chữ

## Thử ô số tiền ".000"
- [ ] Gõ `35` → ô hiện `35` + đuôi `.000` → lưu ra 35.000 ₫
- [ ] Mở khoản có 12.500 → ô hiện `12.500` đủ số, không cắt đuôi
- [ ] Sửa `12.500` thành `12.600` → lưu đúng 12.600 ₫
- [ ] Nói "ba mươi lăm nghìn" (giọng nói) → ô hiện `35` + `.000`
- [ ] Bill điền 127.500 → ô hiện `127.500`; bill điền 120.000 → ô hiện `120` + đuôi

## Gửi lại
Ghi kết quả vào bảng, chụp màn hình các bill Sai, gửi cho PM. Bill Sai là dữ liệu để chỉnh luật ở `app/src/lib/receipt/`.
