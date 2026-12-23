# Sprint 9 — Điều tra khả thi: ảnh + giọng nói

Thuộc: [Spec S9](index.md) · Việc: [wip](../../../wip/2026-12-23-photo-voice-mockup-feasibility.md) · Vai: Architect · Ngày: 2026-12-23

**Kết luận:** khả thi cả 3 phần, không cần server mới, không tốn tiền dịch vụ ở giai đoạn đầu.

| Phần | Khả thi | Cách chọn | Công | Rủi ro còn lại |
| --- | --- | --- | --- | --- |
| [1. Ảnh](#1-ảnh) | Có | 1 bucket riêng tư `attachments` + bảng `attachments`, nén 1280 px JPEG 0,7 | M (~4 ngày) | Hết 1 GB Storage gói Free khi ~6.000 ảnh ([Q4](index.md#7-câu-hỏi-cho-owner)) |
| [2. Giọng nói](#2-giọng-nói) | Có | Nhận giọng có sẵn của máy qua `expo-speech-recognition` | M (~3 ngày) | Thư viện chưa ghi rõ hỗ trợ Expo SDK 57 → spike ngày đầu |
| [3. Tách số tiền](#3-tách-số-tiền-từ-câu-nói) | Có | Hàm viết tay trong `app/src/lib/`, có test | S (~1,5 ngày) | Máy nghe sai chữ ("35" → "305") — không tự lưu, người dùng kiểm |

Ước công cả sprint: ~9–10 ngày (chi tiết từng bước: [plan code](../../../wip/2026-12-23-s9-code-plan.md)).

## Yêu cầu phi chức năng (NFR)

| Mục | Số | Nguồn |
| --- | --- | --- |
| Người dùng | 10.000 tổng, 100 cùng lúc | [traffic.md](../architecture/traffic.md) |
| Ảnh / user / tháng | Giả định 10 (dùng đều) — 2.000 user dùng tính năng ảnh trong năm đầu | Giả định của đội |
| Dung lượng 1 ảnh | ≤ 300 KB (đích ~150 KB) + ảnh nhỏ ~15 KB | AC-P1 |
| Thời gian thêm 1 ảnh | Nén < 1 s trên máy tầm trung; tải lên < 3 s trên 4G | Giả định, đo ở bước spike |
| Giọng nói → form | Điền form < 1 s sau khi nói xong (nhận giọng trên máy, không gọi server của mình) | V2 |
| Ngân sách | 0 đ thêm ở gói Free; khi lên Pro: 25 USD/tháng (đã có trong [supabase-plans.md](../architecture/supabase-plans.md)) | Spec tổng |
| Khả dụng | Theo Supabase (online-only, như hiện tại) | [Spec tổng](../index.md) |

## 1. Ảnh

### Hiện tại (đọc migration 2026-12-23)

- Chưa có bảng nào lưu ảnh cho `expenses` hay `notes`. Chưa có cột ảnh.
- Bucket có sẵn: `bug-reports` (riêng tư, ≤ 2 MB, chỉ `image/jpeg`, đường dẫn `<user_id>/<report_id>/<n>.jpg`, chỉ có policy insert) — [s5 migration](../../../supabase/migrations/20261013081057_s5_todo_cycle_bug_report.sql). `avatars` đã bỏ policy ở `20261009102301_drop_profile_edit.sql`.
- Nén ảnh mẫu: [`bugReport/api.ts`](../../../app/src/features/bugReport/api.ts) (1600 px, JPEG 0,8).
- Note **không** tự dọn thùng rác sau 30 ngày (không có cron nào trong migration). Chỉ xoá vĩnh viễn khi người dùng bấm. → Spec §4.1 "tự dọn sau 30 ngày" chưa có, không làm ở S9.

### Phương án lưu

| | A. **1 bucket `attachments` + bảng `attachments`** (chọn) | B. Cột `photo_paths text[]` trong `expenses` / `notes` | C. Lưu file ở Google Drive của user |
| --- | --- | --- | --- |
| Được | 1 chỗ cho cả khoản chi lẫn note; thêm ảnh ở 2 máy không đè nhau; giới hạn số ảnh bằng trigger; mở rộng cho Lịch sau này | Ít bảng, đọc 1 lần | 0 dung lượng Supabase |
| Mất | Thêm 1 bảng + 1 query | Sửa ở 2 máy cùng lúc → ghi đè mảng, mất ảnh (vi phạm [conflicts.md](../architecture/conflicts.md)); không lưu được kích thước, thứ tự từng ảnh | Phải xin quyền Drive (chỉ user Google), thêm luồng OAuth; user không dùng Google thì không có ảnh |
| Chi phí | Storage Supabase | Storage Supabase | 0 đ, nhưng ~5 ngày công thêm |
| Hoàn tác | Xoá bảng + bucket bằng 1 migration | — | — |

Chọn **A** vì phải giữ quy tắc "sửa ở 2 máy không mất dữ liệu" (spec §5 dòng cuối) và tái dùng mẫu bucket riêng tư sẵn có.

### Bảng `attachments` (chỉ thiết kế, chưa viết migration)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid PK, `default gen_random_uuid()` | App tự tạo trước khi tải file (để đặt tên file) |
| `user_id` | uuid, `default auth.uid()`, FK `auth.users` on delete cascade | RLS |
| `expense_id` | uuid null, FK `expenses` on delete cascade | Đúng 1 trong 2 cột này khác null: `check (num_nonnulls(expense_id, note_id) = 1)` |
| `note_id` | uuid null, FK `notes` on delete cascade | |
| `path` | text not null | `<user_id>/<id>.jpg` |
| `thumb_path` | text not null | `<user_id>/<id>_t.jpg` |
| `width`, `height` | int not null | Để giữ chỗ đúng tỉ lệ khi ảnh chưa tải |
| `bytes` | int not null | Cộng dung lượng theo user (Q4) |
| `position` | smallint not null default 0 | Thứ tự hiển thị |
| `created_at`, `updated_at` | timestamptz | Theo mẫu các bảng khác |

- Index: `(expense_id)`, `(note_id)`, `(user_id)`.
- RLS: select/insert/update/delete khi `user_id = auth.uid() and session_active()` (giống mọi bảng khác).
- Trigger `before insert`: đếm ảnh của cùng `expense_id` (≤ 3) / `note_id` (≤ 5) → vượt thì lỗi mã riêng → app báo "Tối đa 3 ảnh". Số tối đa để 1 chỗ trong SQL + 1 hằng trong `app/src/lib/` (chờ [Q1](index.md#7-câu-hỏi-cho-owner)).
- Dấu "có ảnh" ở danh sách (P5): đọc thêm `attachments(count)` trong select danh sách (PostgREST nhúng quan hệ), không tải ảnh.

### Bucket `attachments`

- Riêng tư, `file_size_limit` = 1 MB, chỉ `image/jpeg`.
- Policy select/insert/delete trên `storage.objects`: `bucket_id = 'attachments' and (storage.foldername(name))[1] = auth.uid()::text and session_active()` — như `bug-reports`, thêm select + delete.
- Xem ảnh: `createSignedUrls` (hạn 1 giờ) cho cả hàng ảnh một lần; cache theo `id` trong React Query.
- **Sửa spec:** AC-P1 đổi `expense-photos/<user_id>/…` → `attachments/<user_id>/<id>.jpg` (đã sửa ở [index.md](index.md#6-tiêu-chí-chấp-nhận)).

### Luồng ghi và xoá

```text
Lưu form → upsert expense/note (có id) → với mỗi ảnh mới:
  upload <id>.jpg + <id>_t.jpg → insert attachments
  lỗi → ảnh nhỏ có dấu !, [Thử lại] (spec §5)
Xoá 1 ảnh → delete attachments row → storage.remove([path, thumb_path])
Xoá khoản chi (sau 4 s Hoàn tác, S6) / xoá vĩnh viễn note
  → app đọc path các ảnh → delete row cha (cascade xoá attachments) → storage.remove(paths)
```

- Supabase không cho xoá file bằng SQL trên `storage.objects` → không dùng trigger xoá file; app gọi Storage API.
- File mồ côi (app chết giữa chừng): chấp nhận tạm (nợ kỹ thuật). Sau này: 1 script dọn file không có dòng `attachments` (so `storage.objects` với bảng), chạy tay mỗi tháng.

### Nén ảnh và dung lượng

| Kích thước | Ước dung lượng | Đọc được hoá đơn? |
| --- | --- | --- |
| 1600 px, JPEG 0,8 (như Báo lỗi) | ~250–350 KB | Rõ |
| **1280 px, JPEG 0,7** (chọn) | **~120–180 KB** | Rõ chữ in hoá đơn |
| 1024 px, JPEG 0,6 | ~70–100 KB | Chữ nhỏ bị nhoè |
| Ảnh nhỏ 320 px, JPEG 0,6 | ~15 KB | Chỉ để xem hàng ảnh |

Số trên là ước (ảnh điện thoại 12 MP, chụp hoá đơn); đo thật ở bước spike đầu plan code và ghi lại.

| Kịch bản | Mỗi tháng thêm | Hết 1 GB (Free) sau | Ghi chú |
| --- | --- | --- | --- |
| 1 ảnh ≈ 165 KB (ảnh + ảnh nhỏ) | — | ~6.000 ảnh | |
| 2.000 user × 10 ảnh | ~3,3 GB | < 1 tháng | Cần Pro (100 GB gồm sẵn) |
| 10.000 user × 10 ảnh | ~16,5 GB | — | Pro: 100 GB đủ ~6 tháng, sau đó 0,0213 USD/GB → ~0,35 USD/tháng mỗi 16,5 GB thêm |
| Egress: mỗi lần mở 1 khoản chi có 3 ảnh lớn | ~0,5 MB | Free 5 GB ≈ 10.000 lần xem | Ảnh nhỏ ở form, ảnh lớn chỉ khi bấm |

→ Gói Free chỉ đủ thử nghiệm và vài trăm user dùng ảnh. Cần owner chọn ở [Q4](index.md#7-câu-hỏi-cho-owner) trước khi mở cho tất cả. Đề xuất đặt giới hạn mỗi user (ví dụ 100 MB, cộng `bytes`) và theo dõi tổng dung lượng trong Supabase Dashboard → Usage hằng tuần.

### Bảo mật, dữ liệu cá nhân

- Ảnh hoá đơn có thể có tên, số thẻ → bucket riêng tư, URL ký có hạn, không bao giờ public.
- Xoá tài khoản → `auth.users` cascade xoá dòng; file cần xoá theo thư mục `<user_id>/` (thêm vào luồng xoá tài khoản nếu có, ghi vào plan code).
- `expo-image-manipulator` xuất JPEG mới → bỏ dữ liệu EXIF (vị trí GPS) của ảnh gốc.

## 2. Giọng nói

### So sánh

| | A. **Nhận giọng của máy** — `expo-speech-recognition` (chọn) | B. Dịch vụ đám mây trả theo phút (Google STT v2, OpenAI `gpt-4o-mini-transcribe`) | C. Ghi âm → LLM (Claude/GPT) tách luôn số tiền | D. Whisper chạy trên máy (`whisper.rn`) |
| --- | --- | --- | --- | --- |
| Tiếng Việt | Tốt — dùng Google trên Android, Apple trên iOS | Tốt | Tốt (qua bước chép lời) | Trung bình với model nhỏ; model lớn quá nặng cho điện thoại |
| Giá | 0 đ | Google 0,016 USD/phút; OpenAI ~0,003 USD/phút → 10.000 phút/tháng ≈ 160 USD / ~30 USD | Như B + tiền LLM | 0 đ |
| Cần mạng | Có (mặc định); offline được nếu máy có gói tiếng Việt (`requiresOnDeviceRecognition`) | Có | Có | Không |
| Cần server của mình | Không | Có — không được để khoá API trong app → cần Edge Function/Go API | Có | Không |
| Expo | Có config plugin, cần dev build (app đã dùng prebuild) | Chỉ ghi âm (`expo-audio`) | Như B | Thư viện native, app nặng thêm ~75–500 MB model |
| Chữ hiện dần khi nói | Có (`interimResults`) | Không (gửi sau khi nói xong) | Không | Không |
| Riêng tư | Âm thanh gửi tới Google/Apple như bàn phím giọng nói | Âm thanh qua server mình + bên thứ ba | Như B | Không rời máy |
| Công | M (~3 ngày) | L (~6 ngày: server, khoá, quota) | L | L + rủi ro dung lượng app |

Ước phút: 2.000 user × 2 câu/ngày × 5 giây × 30 ngày ≈ 10.000 phút/tháng.

Chọn **A** vì 0 đ, không cần server (đúng quy tắc "không server riêng" ở [traffic.md](../architecture/traffic.md)), có chữ hiện dần cho tấm "Đang nghe" (V2). B/C chỉ xét lại nếu owner muốn đọc hoá đơn từ ảnh ([Q2](index.md#7-câu-hỏi-cho-owner)) — khi đó dùng chung Go API đã có trong lộ trình "Sau GĐ1".

### Cách dùng (thiết kế cho DEV)

- Thư viện `expo-speech-recognition` (MIT). Thêm vào `plugins` của `app.config.ts` với câu xin quyền micro VI/EN; `app.config.ts` đang khai `permissions` tường minh → thêm `RECORD_AUDIO` (và `CAMERA` cho phần ảnh).
- Gọi `start({ lang: 'vi-VN' | 'en-US', interimResults: true, contextualStrings: [tên các nhóm chi tiêu, "nghìn", "triệu"] })`.
- Dừng: sự kiện `end` (máy tự dừng khi im lặng), hoặc bấm Xong → `stop()`; quá 15 s → `abort()` + báo "Chưa nghe thấy gì".
- Module `app/src/features/expenses/voice/`: hook `useVoiceInput()` trả `{ state: 'idle'|'listening'|'error', transcript, start, stop, cancel }`. Lỗi map sang câu chữ §5 spec: `not-allowed` → hộp quyền micro; `network` → toast mất mạng; `no-speech`/`speech-timeout` → "Chưa nghe thấy gì"; `language-not-supported`/`service-not-allowed` → toast "Máy này chưa hỗ trợ…" + ẩn nút mic.
- Kiểm `isRecognitionAvailable()` khi mở form; `false` → không hiện nút mic.

### Rủi ro và cách kiểm

| Rủi ro | Mức | Cách kiểm / giảm |
| --- | --- | --- |
| Thư viện chưa ghi rõ chạy với Expo SDK 57 | Cao | Bước 1 plan code: cài, `npm run release`, nói thử trên máy thật. Hỏng → phương án dự phòng: gọi intent nhận giọng của Android (`RecognizerIntent`) qua module nhỏ tự viết (mất chữ hiện dần), ~1 ngày thêm |
| Android ≤ 12: `getSupportedLocales()` trả rỗng, `continuous` không chạy | Trung bình | Không dùng 2 thứ này; câu ngắn nên không cần `continuous` |
| Máy không có Google app / dịch vụ nhận giọng (máy Trung Quốc không GMS) | Thấp | `isRecognitionAvailable()` → ẩn mic |
| Chữ máy trả về khác dự đoán ("35.000 đồng" thay vì "35 nghìn") | Trung bình | Bộ tách §3 hiểu cả hai; ghi 20 câu nói thật vào test ở bước spike |

## 3. Tách số tiền từ câu nói

### Phương án

| | A. **Hàm viết tay** `parseSpokenExpense()` trong `app/src/lib/expenses/` (chọn) | B. Gửi câu cho LLM (Claude) trả JSON | C. Dùng thư viện chữ → số có sẵn |
| --- | --- | --- | --- |
| Được | 0 đ, không mạng, < 1 ms, test Jest được | Hiểu câu lạ, đoán nhóm thông minh | Ít code |
| Mất | Phải liệt kê cách nói; câu lạ → trống số tiền (V4) | Cần server + khoá API, tốn tiền, chậm 1–2 s | Không tìm thấy thư viện cho tiếng Việt "1 triệu 2", "35k" |
| Hoàn tác | Thay hàm | — | — |

Chọn **A**: câu nói chi tiêu ngắn, theo mẫu "<việc> <số> <đơn vị>"; spike bên dưới đạt 40/40 câu.

### Quy tắc

1. Bỏ chữ tiền tệ: "đồng", "dong", "VND", "₫", "dollar".
2. Gộp số có dấu nghìn: "45.000", "20,000" → 45000, 20000. "1.5", "1,5" → 1,5.
3. Tách dính: "50k" → "50 k", "1tr2" → "1 tr 2".
4. Đơn vị: nghìn/ngàn/k/thousand = ×1.000 · triệu/tr/củ/m/million = ×1.000.000 · tỷ/tỉ/billion = ×10⁹ · lít (tiếng lóng = 100.000) · "trăm"/"hundred" = ×100 trước đơn vị.
5. Chuỗi tiền: `SỐ [trăm] ĐƠN_VỊ (SỐ [trăm] ĐƠN_VỊ)* [SỐ_LẺ | rưỡi]`. Số lẻ sau đơn vị theo vị trí: "1 triệu 2" = 1,2 triệu; "1 triệu 05" = 1,05 triệu; "rưỡi" = +½ đơn vị.
6. Nhiều chuỗi → lấy **chuỗi có đơn vị cuối cùng** ("tiền điện tháng 12 800 nghìn" → 800.000; "2 vé 90 nghìn" → 90.000).
7. Không có đơn vị → lấy số cuối; số < 1.000 hiểu là nghìn ("phở 50" → 50.000) — cách nói VND thường gặp.
8. Kết quả ngoài `1 … MAX_AMOUNT` (100 tỷ) → trống (V4/§5).
9. Ghi chú = câu nói bỏ chuỗi tiền. Nhóm = nhóm có tên nằm trong ghi chú (không dấu, không phân biệt hoa thường), ưu tiên tên dài nhất; không khớp → giữ nhóm đang chọn.

### Spike (2026-12-23)

Bản thử 32 dòng JavaScript, chạy `node test.mjs` với 40 câu VI + EN:

```text
$ node test.mjs
40/40 đúng
cà phê 35 nghìn → {"amount":35000,"note":"cà phê"}
tiền nhà 1 triệu 2 → {"amount":1200000,"note":"tiền nhà"}
vé xem phim 2 vé 90 nghìn → {"amount":90000,"note":"vé xem phim 2 vé"}
mua sách → {"amount":null,"note":"mua sách"}
```

Lần chạy đầu 33/40: sai ở "20,000 dong", "2 trăm nghìn", "1tr2", "tháng 12 800 nghìn", "1 triệu 250 nghìn" → đã thêm quy tắc 2, 3, 5, 6. Bản thử không đưa vào repo; DEV viết lại theo quy tắc trên kèm 40 câu làm test (AC-V5).

Danh sách câu test (giữ cho Jest):

| Câu | Số tiền | Câu | Số tiền |
| --- | --- | --- | --- |
| cà phê 35 nghìn | 35.000 | đổ xăng 50k | 50.000 |
| tiền nhà 1 triệu 2 | 1.200.000 | ăn trưa 45.000 đồng | 45.000 |
| coffee 35 thousand | 35.000 | mua sách | (trống) |
| taxi 120 ngàn | 120.000 | điện 1 triệu 250 nghìn | 1.250.000 |
| học phí 5 triệu | 5.000.000 | xe máy 25 triệu rưỡi | 25.500.000 |
| vàng 1 tỷ 2 | 1.200.000.000 | bún 30k | 30.000 |
| bánh mì 15 nghìn đồng | 15.000 | grab 1.5 triệu | 1.500.000 |
| lunch 45k | 45.000 | rent 5 million | 5.000.000 |
| snacks 20,000 dong | 20.000 | sữa 2 trăm nghìn | 200.000 |
| trà sữa 2 lít 5 | 250.000 | internet 220000 | 220.000 |
| thuốc 1 triệu 05 | 1.050.000 | quà 3 củ | 3.000.000 |
| xăng 100 nghìn | 100.000 | cắt tóc 80k | 80.000 |
| đi chợ 350 nghìn | 350.000 | vé xem phim 2 vé 90 nghìn | 90.000 |
| parking 5k | 5.000 | book 150 thousand | 150.000 |
| điện thoại 12 triệu 990 nghìn | 12.990.000 | phở 50 | 50.000 |
| nước 10 ngàn | 10.000 | sách 1tr2 | 1.200.000 |
| gas 500k | 500.000 | siêu thị 520.000 | 520.000 |
| bảo hiểm 2.500.000 đồng | 2.500.000 | ăn tối 1 trăm rưỡi nghìn | 150.000 |
| groceries 300 thousand dong | 300.000 | tiền điện tháng 12 800 nghìn | 800.000 |
| mua áo 450 nghìn | 450.000 | gửi xe 3 nghìn | 3.000 |

### Rủi ro

- Máy nghe sai số ("35" → "305", "năm" ↔ "lăm") → không sửa được bằng hàm; giảm bằng viền nhấn + "Vui lòng kiểm tra trước khi lưu", không tự lưu.
- Số đọc bằng chữ ("ba mươi lăm nghìn"): máy nhận giọng thường trả chữ số, nên S9 không đọc số bằng chữ; nếu spike trên máy thật thấy trả chữ → thêm bảng từ số (một…chín, mười, mươi) ~0,5 ngày.
- "phở 50" có thể là 50 đồng thật? Không thực tế với VND → chấp nhận quy tắc 7.

## Theo dõi vận hành

| Theo dõi | Ở đâu | Ngưỡng |
| --- | --- | --- |
| Tổng Storage | Supabase Dashboard → Usage | 800 MB (Free) → báo owner (Q4) |
| Egress | Dashboard → Usage | 4 GB/tháng (Free) |
| Tải ảnh lỗi | Báo lỗi trong app (S5) + toast [Thử lại] | Người dùng báo |
| Nhận giọng không ra số | Không gửi gì lên server (riêng tư); kiểm bằng test câu mẫu | — |

## Nguồn (tra 2026-12-23)

- Supabase giá, Storage/egress gói Free: https://supabase.com/pricing , https://supabase.com/kb/faqs/platform/egress-cost
- Google Cloud Speech-to-Text v2 giá: https://cloud.google.com/speech-to-text/pricing
- OpenAI `gpt-4o-mini-transcribe`: https://developers.openai.com/api/docs/models/gpt-4o-mini-transcribe.md , giá ước của bên thứ ba: https://www.economize.cloud/resources/open-ai/pricing/gpt-4o-mini-transcribe/
- `expo-speech-recognition` (tài liệu qua context7 `/jamsch/expo-speech-recognition`): https://github.com/jamsch/expo-speech-recognition
