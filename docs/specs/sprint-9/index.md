# Sprint 9 — Ảnh (Chi tiêu, Ghi chú) + nhập Chi tiêu và Ghi chú bằng giọng nói

Thuộc: [Spec tổng](../index.md) · Việc: [wip](../../../wip/2026-12-23-photo-voice-mockup-feasibility.md) · Khả thi: [feasibility.md](feasibility.md) · Mockup: [mockups.html](design/mockups.html) · Plan code: [wip](../../../wip/2026-12-23-s9-code-plan.md)

Trạng thái: **owner đã duyệt (2026-12-23)** — Q1–Q4 chốt theo mặc định A ([§7](#7-câu-hỏi-cho-owner)); owner thêm giọng nói ở Ghi chú. Chưa bắt đầu code.

## 1. Mục tiêu

| Tính năng | Ai dùng | Để làm gì | Thành công trông như thế nào |
| --- | --- | --- | --- |
| Ảnh ở khoản chi | Người ghi chi tiêu | Giữ ảnh hoá đơn, món đồ đã mua | Mở khoản chi "Siêu thị 520.000 ₫" thấy ảnh hoá đơn, bấm xem lớn |
| Ảnh ở ghi chú | Người ghi chú | Lưu ảnh kèm note (bảng trắng, công thức, giấy tờ) | Note "Công thức bánh" có 2 ảnh dưới nội dung |
| Nhập chi tiêu bằng giọng | Người ghi nhanh khi đang bận tay | Nói 1 câu thay vì gõ số | Nói "cà phê 35 nghìn" → form có Số tiền 35.000 ₫, Ghi chú "cà phê", nhóm Cà phê → bấm Lưu |
| Nhập ghi chú bằng giọng | Người ghi note khi bận tay | Nói thay vì gõ nội dung | Ở note "Công thức bánh", nói "nhớ mua thêm bơ và vani" → câu đó chèn vào nội dung tại con trỏ → bấm Lưu |

## 2. Đã có trong app (đọc code 2026-12-23)

- Form khoản chi [`app/src/app/expense/edit.tsx`](../../../app/src/app/expense/edit.tsx): Chi/Thu · Số tiền · Nhóm · Ngày · Lặp lại · Ghi chú (1 dòng) · Lưu / Xoá.
- Note: tiêu đề · nội dung · checklist · danh mục · ghim · thùng rác (`deleted_at`) — [`note.ts`](../../../app/src/features/notes/note.ts).
- Đã có thư viện `expo-image-picker`, `expo-image-manipulator`, `expo-file-system`; đã có mẫu nén + tải ảnh lên Storage ở Báo lỗi ([`bugReport/api.ts`](../../../app/src/features/bugReport/api.ts): cạnh dài ≤ 1600 px, JPEG 0,8) và bucket riêng tư theo thư mục `user_id` (`avatars`, `bug-reports`).
- `parseAmount("50.000")` chỉ đọc chữ số — chưa hiểu "35 nghìn", "1 triệu 2".
- Build bằng `expo prebuild` + `npm run release` (không dùng Expo Go) → thêm thư viện có mã native được.

## 3. Phạm vi

| # | Việc | Chi tiết |
| --- | --- | --- |
| P1 | Thêm ảnh vào khoản chi | Form Chi tiêu có dòng **Ảnh**: bấm → chọn "Chụp ảnh" hoặc "Chọn từ thư viện". Ảnh hiện thành hàng ảnh nhỏ (72×72) dưới form |
| P2 | Thêm ảnh vào ghi chú | Thanh dưới editor note có nút ảnh; ảnh hiện dưới nội dung, lưới 3 cột |
| P3 | Xem ảnh lớn | Bấm ảnh nhỏ → màn đen toàn màn, vuốt trái/phải qua ảnh khác, nút Xoá, nút Đóng |
| P4 | Xoá ảnh | Ở màn xem lớn hoặc nút × trên ảnh nhỏ trong form · hỏi "Xoá ảnh này?" · xoá khoản chi/note → ảnh bị xoá theo |
| P5 | Dấu có ảnh ở danh sách | Dòng khoản chi và thẻ note có icon ảnh nhỏ cạnh số tiền/tiêu đề khi có ≥ 1 ảnh (không tải ảnh ở danh sách) |
| V1 | Nút mic ở form Chi tiêu | Nút mic tròn cạnh ô Số tiền (chỉ ở form thêm/sửa khoản chi, không ở khoản lặp lại) |
| V2 | Đang nghe | Tấm giữa màn: sóng âm, chữ đang nghe được hiện dần, gợi ý "Ví dụ: cà phê 35 nghìn", nút Xong / Huỷ · tự dừng sau 2 giây im lặng hoặc 15 giây |
| V3 | Điền sẵn | Tách câu nói thành Số tiền + Ghi chú (+ Nhóm nếu khớp tên nhóm). Ô được điền có viền nhấn + dòng "Đã điền từ giọng nói. Vui lòng kiểm tra trước khi lưu." · **không tự lưu** |
| V4 | Nhận không ra số tiền | Giữ chữ nghe được ở Ghi chú, ô Số tiền trống + báo "Chưa nghe rõ số tiền. Vui lòng nói lại hoặc nhập tay." |
| N1 | Nút mic ở editor note | Nút mic ở thanh dưới editor (cạnh nút ảnh), cả note mới và note đang sửa |
| N2 | Đang nghe | Cùng hộp "Đang nghe…" như V2 (sóng âm, chữ hiện dần, Xong / Huỷ); gợi ý "Ví dụ: nhớ mua thêm bơ"; tự dừng sau 2 giây im lặng hoặc 15 giây |
| N3 | Chèn chữ | Nói xong → chữ chèn vào **nội dung** note tại con trỏ (chưa có con trỏ → cuối nội dung); **không tách số tiền**. Chữ vừa chèn có nền nhấn + dòng "Đã điền từ giọng nói. Vui lòng kiểm tra trước khi lưu." · **không tự lưu** |
| N4 | Ngôn ngữ nhận | Theo ngôn ngữ chọn ở Cài đặt (VI → `vi-VN`, EN → `en-US`), giống V |

Không làm ở S9: đọc hoá đơn từ ảnh (tự điền số tiền), nhiều khoản trong 1 câu nói, giọng nói ở Lịch và ở tiêu đề / checklist của note (chỉ nội dung), ảnh ở khoản lặp lại, sửa/cắt ảnh trong app.

## 4. Luồng

### 4.1 Ảnh

```text
Form khoản chi / editor note
  └─ bấm "Ảnh" → tấm chọn: [Chụp ảnh] [Chọn từ thư viện] [Huỷ]
       ├─ Chụp ảnh → (lần đầu) hỏi quyền camera → camera hệ thống → ảnh
       └─ Chọn từ thư viện → bộ chọn ảnh hệ thống (không cần quyền) → chọn tối đa còn lại
  → nén trên máy → ảnh nhỏ hiện ngay (đang tải: vòng xoay trên ảnh)
  → bấm Lưu → lưu khoản chi/note → tải ảnh lên → xong
```

- Ảnh chỉ được tải lên **khi bấm Lưu** (thêm mới chưa có `id` trên server; huỷ form thì không tốn dung lượng).
- Owner đã chốt: tối đa **3 ảnh / khoản chi**, **5 ảnh / note** ([Q1](#7-câu-hỏi-cho-owner)). Đủ số → nút Ảnh mờ + "Tối đa 3 ảnh".
- Note vào thùng rác → ảnh giữ nguyên; xoá vĩnh viễn → ảnh bị xoá (app chưa có tự dọn thùng rác — [feasibility §1](feasibility.md#1-ảnh)).

### 4.2 Giọng nói

```text
Form khoản chi → bấm mic
  → (lần đầu) hỏi quyền micro
  → tấm "Đang nghe…" (chữ hiện dần)
  → im 2 giây / bấm Xong → tách câu → điền form, viền nhấn ô đã điền
  → người dùng sửa nếu cần → bấm Lưu
```

- Ngôn ngữ nhận giọng = ngôn ngữ app (VI → `vi-VN`, EN → `en-US`). Owner đã chốt ([Q3](#7-câu-hỏi-cho-owner): nhận giọng của máy).
- Nói lại (bấm mic lần 2) → ghi đè các ô đã điền từ giọng nói, giữ ô người dùng tự sửa.

**Ghi chú (N1–N4):**

```text
Editor note → bấm mic ở thanh dưới
  → (lần đầu) hỏi quyền micro
  → hộp "Đang nghe…" (chữ hiện dần)
  → im 2 giây / bấm Xong → chèn chữ vào nội dung tại con trỏ, nền nhấn
  → người dùng sửa nếu cần → bấm Lưu
```

- Ngôn ngữ nhận = ngôn ngữ chọn ở Cài đặt (VI / EN), cùng cách với Chi tiêu.
- Nói lại → chèn thêm tại con trỏ mới, không xoá chữ cũ. Bấm Huỷ → nội dung giữ nguyên.
- Quyền micro, không có dịch vụ nhận giọng, mất mạng, im lặng 15 giây: dùng đúng các dòng ở [§5](#5-trường-hợp-lỗi-và-trạng-thái); nội dung note luôn giữ nguyên khi lỗi.

Ví dụ tách câu (bản đầy đủ: [feasibility.md §3](feasibility.md#3-tách-số-tiền-từ-câu-nói)):

| Câu nói (chữ máy nghe được) | Số tiền | Ghi chú | Nhóm |
| --- | --- | --- | --- |
| "cà phê 35 nghìn" | 35.000 | cà phê | Cà phê (nếu có nhóm tên "Cà phê") |
| "đổ xăng 50k" | 50.000 | đổ xăng | — |
| "tiền nhà 1 triệu 2" | 1.200.000 | tiền nhà | — |
| "ăn trưa 45.000 đồng" | 45.000 | ăn trưa | Ăn uống |
| "coffee 35 thousand" | 35.000 | coffee | — |
| "mua sách" | (trống) | mua sách | — → báo V4 |

## 5. Trường hợp lỗi và trạng thái

| Tình huống | Hiện gì (VI / EN) | Hành vi |
| --- | --- | --- |
| Từ chối quyền camera | Hộp: "Cần quyền máy ảnh" · "Vui lòng bật quyền máy ảnh trong Cài đặt để chụp ảnh." · [Mở Cài đặt] [Đóng] / "Camera access needed" · "Please allow camera access in Settings to take photos." · [Open Settings] [Close] | Vẫn dùng được "Chọn từ thư viện" |
| Từ chối quyền micro | Hộp: "Cần quyền micro" · "Vui lòng bật quyền micro trong Cài đặt để nhập bằng giọng nói." / "Microphone access needed" · "Please allow microphone access in Settings to use voice input." | Form vẫn nhập tay được |
| Máy không có dịch vụ nhận giọng | Toast: "Máy này chưa hỗ trợ nhập bằng giọng nói." / "Voice input isn't available on this device." | Ẩn nút mic lần sau |
| Mất mạng (khi bấm mic) | Toast: "Cần kết nối mạng để nhập bằng giọng nói." / "Voice input needs an internet connection." | Theo quy tắc online-only: banner chung, khoá Lưu |
| Mất mạng (khi thêm ảnh) | Banner chung (đã có từ S6), nút Ảnh + Lưu khoá | Không mất ảnh đã chọn khi form còn mở |
| Lưu xong nhưng tải ảnh lỗi | Toast: "Chưa lưu được ảnh. Vui lòng thử lại." [Thử lại] / "Couldn't save the photo. Please try again." [Retry] | Khoản chi đã lưu; ảnh lỗi có dấu ! trên ảnh nhỏ, bấm để thử lại |
| Ảnh xem lớn tải lỗi | Ô xám + "Không tải được ảnh." [Thử lại] | — |
| Không nghe thấy gì 15 giây | "Chưa nghe thấy gì. Vui lòng thử lại." / "Didn't catch that. Please try again." | Đóng tấm, form giữ nguyên |
| Nghe được nhưng không có số tiền | V4 ở §3 | Ghi chú được điền, Số tiền trống |
| Số tiền > giới hạn `MAX_AMOUNT` | Báo lỗi ô Số tiền như nhập tay | Không điền |
| Nhận sai (vd "35" thành "305") | Viền nhấn + dòng "Vui lòng kiểm tra trước khi lưu." | Không tự lưu — người dùng sửa tay |
| Khoản chi/note có 0 ảnh | Không hiện hàng ảnh, chỉ dòng "Ảnh" | — |
| Đang tải ảnh | Vòng xoay trên ảnh nhỏ, nút Lưu vẫn bấm được | — |
| Sửa cùng lúc 2 máy | Ảnh là dòng riêng (bảng `attachments`), thêm ở 2 máy cùng giữ cả hai; vượt giới hạn → máy sau báo "Tối đa 3 ảnh" | — |

## 6. Tiêu chí chấp nhận

| Mã | Given / When / Then |
| --- | --- |
| AC-P1 | Given form thêm khoản chi 35.000 ₫ · When chụp 1 ảnh rồi bấm Lưu · Then mở lại khoản chi thấy 1 ảnh nhỏ; file trên Storage nằm ở `attachments/<user_id>/<id>.jpg`, cạnh dài ≤ 1280 px, ≤ 300 KB |
| AC-P2 | Given note "Công thức bánh" · When chọn 2 ảnh từ thư viện, Lưu · Then thẻ note ở danh sách có icon ảnh, mở note thấy 2 ảnh |
| AC-P3 | Given khoản chi có 3 ảnh · When bấm nút Ảnh · Then nút mờ, hiện "Tối đa 3 ảnh" |
| AC-P4 | Given khoản chi có 2 ảnh · When xoá khoản chi · Then 2 file trên Storage bị xoá (đếm object = 0) |
| AC-P5 | Given user A có ảnh · When user B gọi Storage đọc đường dẫn ảnh của A · Then bị từ chối (test RLS) |
| AC-P6 | Given từ chối quyền camera · When bấm Chụp ảnh · Then hiện hộp "Cần quyền máy ảnh", Chọn từ thư viện vẫn dùng được |
| AC-V1 | Given app tiếng Việt, có nhóm "Cà phê" · When bấm mic, nói "cà phê 35 nghìn" · Then Số tiền 35.000 ₫, Ghi chú "cà phê", Nhóm Cà phê, chưa lưu |
| AC-V2 | Given app tiếng Anh · When nói "lunch 120 thousand" · Then Số tiền 120.000 ₫, Ghi chú "lunch" |
| AC-V3 | Given bất kỳ · When nói "mua sách" · Then Số tiền trống, Ghi chú "mua sách", hiện "Chưa nghe rõ số tiền…" |
| AC-V4 | Given từ chối quyền micro · When bấm mic · Then hiện hộp "Cần quyền micro", form vẫn nhập tay |
| AC-V5 | Hàm tách số tiền qua bộ test Jest ≥ 40 câu mẫu VI + EN ([feasibility §3](feasibility.md#3-tách-số-tiền-từ-câu-nói)) |
| AC-N1 | Given app tiếng Việt, note "Công thức bánh" có con trỏ giữa nội dung · When bấm mic, nói "nhớ mua thêm bơ và vani" · Then chữ chèn tại con trỏ, có nền nhấn + dòng "Đã điền từ giọng nói…", chưa lưu; bấm Lưu → mở lại thấy chữ |
| AC-N2 | Given app tiếng Anh · When nói "remember to buy butter" ở note · Then chèn đúng chữ đó, không tách số tiền ("buy 2 kg" giữ nguyên) |
| AC-N3 | Given đang nghe ở note · When bấm Huỷ hoặc im 15 giây · Then nội dung note giữ nguyên, hiện "Chưa nghe thấy gì…" (trường hợp im) |
| AC-N4 | Given từ chối quyền micro · When bấm mic ở note · Then hiện hộp "Cần quyền micro", vẫn gõ tay được |
| AC-ALL | i18n `en.json` + `vi.json` cùng khoá; `npm run typecheck && npm run lint && npm test` qua; thử trên máy Android thật |

Truy vết: P1→AC-P1 · P2,P5→AC-P2 · giới hạn→AC-P3 · P4→AC-P4 · RLS→AC-P5 · quyền→AC-P6, AC-V4 · V1–V3→AC-V1, AC-V2 · V4→AC-V3 · N1–N4→AC-N1…AC-N4 · bộ tách→AC-V5. Bước code tương ứng: [plan code](../../../wip/2026-12-23-s9-code-plan.md).

**Definition of Done (2026-12-23):**

- [x] Ảnh Chi tiêu + Ghi chú (AC-P1…P6): test máy chủ/RLS đạt (S9-F); owner thử máy thật đạt 2026-12-23 (APK v9.0.0).
- [x] Nhập giọng nói Chi tiêu + Ghi chú (AC-V1…V5, AC-N1…N4): Jest đạt; owner thử máy thật đạt 2026-12-23 (APK v9.0.0).
- [x] Migration S9 đã chạy lên Supabase thật (S9-H, S9-J).
- [x] i18n + `npm run typecheck && npm run lint && npm test` qua (AC-ALL).
- [x] Thử trên máy thật (owner, 2026-12-23).

## 7. Câu hỏi cho owner

**Owner đã chốt Q1–Q4 theo phương án A/B mặc định (2026-12-23)**; cột "Đề xuất" là phương án được chọn. Ghi lại để truy vết.

| # | Câu hỏi | A | B | C | Đề xuất (mặc định) |
| --- | --- | --- | --- | --- | --- |
| Q1 | Số ảnh tối đa? | 1 ảnh / khoản chi, 3 / note — ít tốn dung lượng nhất, đủ cho 1 hoá đơn | **3 / khoản chi, 5 / note** — đủ hoá đơn dài nhiều trang | Không giới hạn — tiện nhưng 1 GB Storage hết rất nhanh | **B**: cân bằng tiện và dung lượng ([feasibility §1](feasibility.md#1-ảnh)) |
| Q2 | Có cần đọc hoá đơn từ ảnh (tự điền số tiền) không? | **Không ở S9**, để sau khi có Go API như spec tổng ghi | Có, dùng Claude API đọc ảnh — cần server giữ khoá + tốn tiền mỗi lần đọc | Đọc chữ trên máy (ML Kit) — miễn phí nhưng hoá đơn VN dễ đọc sai | **A**: S9 đã đủ lớn; spec tổng đã đặt việc này sau GĐ1 |
| Q3 | Chấp nhận tốn tiền dịch vụ nhận giọng không? | **Không tốn**: dùng nhận giọng có sẵn của máy (Google), 0 đ | Dịch vụ đám mây trả theo phút (~0,016 USD/phút) — cần server | Chỉ cho Pro dùng dịch vụ trả tiền, người thường dùng A | **A**: miễn phí, tiếng Việt tốt, không cần server ([feasibility §2](feasibility.md#2-giọng-nói)) |
| Q4 | Ảnh khi vượt gói Free 1 GB? | **Giới hạn mỗi user** (vd 100 ảnh) + nén mạnh, ở lại gói Free | Lên Supabase Pro (25 USD/tháng, 100 GB) khi gần 1 GB | Ảnh chỉ cho người dùng Pro | **A** lúc đầu, theo dõi dung lượng, đạt 800 MB thì chọn B hoặc C |
