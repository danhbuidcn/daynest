# S10: Chụp bill → đọc số tiền + gợi ý nhóm — spec, khả thi, mockup, plan code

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
- **Câu hỏi tiền + quyền riêng tư đã gửi owner (2026-12-24), chưa trả lời** — đội cứ so sánh, KHÔNG tự chốt:
  - A. Đọc chữ trên máy (ML Kit) + luật tách số + `guessCategory` — 0 đ, ảnh không rời máy, dễ sai bill VN.
  - B. Claude API đọc ảnh qua Edge Function (giữ khoá ở server) — đọc tốt hơn, tốn tiền mỗi bill, ảnh gửi bên thứ ba → sửa chính sách quyền riêng tư.
  - C. A trước, đọc không ra mới gọi B (hoặc B chỉ cho Pro).
  - Mặc định nếu owner chưa trả lời: theo số đo của Architect, đề xuất kèm lý do.
- `docs/` và `wip/` viết tiếng Việt; tên file kebab-case tiếng Anh. Commit Conventional Commits 1 dòng, vd `docs: add sprint 10 receipt scan spec`.
- Câu hỏi nghiệp vụ mới → dòng `Cần PO:` trong `### Kết quả` (A/B/C + đề xuất + mặc định), không tự chốt.
- Cỡ: M.

## Mục: Phạm vi và luồng người dùng
Vai: ba
- [ ] Đọc spec S9 (`docs/specs/sprint-9/index.md`), form khoản chi + ảnh + giọng nói hiện có (`app/src/features/expenses/`, `attachments/`, `voice/`) để biết luồng đang chạy
- [ ] Viết `docs/specs/sprint-10/index.md`: mục tiêu, luồng (chụp bill → đang đọc → điền sẵn → xem lại → Lưu), trường nào điền (số tiền, nhóm, ghi chú, ngày?), cách gợi ý nhóm (từ khoá + lịch sử chi của user)
- [ ] Tình huống lỗi có câu chữ VI + EN: ảnh mờ, không thấy tổng tiền, nhiều số tiền, mất mạng, không có nhóm nào khớp; tiêu chí nghiệm thu Given/When/Then
- [ ] Câu hỏi cho owner (A/B/C + đề xuất + mặc định), ghi §"Câu hỏi cho owner"
### Kết quả

## Mục: Điều tra khả thi
Vai: architect
Phụ thuộc: Phạm vi và luồng người dùng
- [ ] So sánh ≥ 3 cách đọc bill (ML Kit trên máy; Claude API qua Edge Function; ≥ 1 dịch vụ khác, vd Google Vision / Gemini) theo: đúng tổng tiền bill VN, giá / 1.000 bill, độ trễ, cần mạng, Expo dev build, quyền riêng tư, chống lạm dụng (giới hạn lượt / user / ngày)
- [ ] Spike: ≥ 10 ảnh bill VN (siêu thị, quán cà phê, hoá đơn điện, bill viết tay) — đo % đúng tổng tiền + % đúng nhóm gợi ý cho từng cách; ghi nguồn ảnh. Không lưu khoá API vào repo
- [ ] Thiết kế gợi ý nhóm: dùng lại `guessCategory` + học từ khoản chi cũ của user (tên quán → nhóm đã chọn); cần thêm bảng/cột không (chỉ thiết kế)
- [ ] Ghi `docs/specs/sprint-10/feasibility.md`: bảng so sánh, số đo spike, giá/tháng với 10.000 user, kết luận + ước công S/M/L
### Kết quả

## Mục: Mockup và plan code
Vai: designer
Phụ thuộc: Điều tra khả thi
- [ ] Mockup HTML `docs/specs/sprint-10/design/mockups.html` theo `docs/specs/design-system.md`: nút đọc bill ở form khoản chi, đang đọc, kết quả điền sẵn (đánh dấu ô cần xem lại như S9), đọc không ra, chọn giữa nhiều số tiền; VI + EN; hộp thoại ở giữa màn
- [ ] Mở mockup bằng trình duyệt, chụp kiểm: 0 phần tử tràn, 0 chữ Việt ở bản EN
- [ ] Viết plan code `wip/2026-12-24-s10-code-plan.md` (mỗi bước ≤ 1 ngày) cho cả A và B; ghi rõ bước nào chờ owner chọn
- [ ] Cập nhật dòng ở `wip/index.md` sang ✅ xong
### MR
