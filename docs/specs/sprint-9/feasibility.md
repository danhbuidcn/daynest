# Sprint 9 — Điều tra khả thi: ảnh + nhập chi tiêu bằng giọng nói

Thuộc: [Sprint 9](index.md) · Ngày: 2026-12-23 · Vai: Architect

**Kết luận: khả thi, không cần server mới, 0 đ/tháng ở quy mô hiện tại.** Rủi ro lớn nhất: dung lượng Storage 1 GB của gói Free (§1.3) — cần giới hạn mỗi user ngay từ đầu.

| Phần | Khả thi? | Cách chọn | Ước công |
| --- | --- | --- | --- |
| Ảnh khoản chi + note (P1–P5) | Có | Supabase Storage, bucket riêng tư, bảng `attachments` | **M** (~4 ngày) |
| Nhận giọng (V1–V2) | Có | Nhận giọng có sẵn của Android qua `expo-speech-recognition` | **S** (~1,5 ngày) |
| Tách số tiền + điền form (V3–V4) | Có | Hàm thuần TS theo luật, có test Jest | **S** (~1,5 ngày) |
| Tổng | | | **M–L** (~7 ngày + 1 ngày test máy thật) |

## 0. Yêu cầu phi chức năng (NFR) dùng để chọn

| NFR | Số | Nguồn |
| --- | --- | --- |
| Người dùng | ~10.000 tổng, 100 cùng lúc | [Spec tổng §3](../index.md#mục-tiêu-tải) |
| Ngân sách | 0 đ/tháng (Supabase Free) tới khi có thu nhập (Pro S7) | Spec tổng |
| Storage | 1 GB file · egress (tải xuống) 5 GB + 5 GB cache / tháng | [supabase.com/pricing](https://supabase.com/pricing) (xem 2026-12-23) |
| Thời gian tải ảnh | ≤ 3 s / ảnh trên 4G (ảnh ≤ 300 KB) | Giả định |
| Thời gian nghe → điền form | ≤ 1 s sau khi ngừng nói | Giả định |
| Mạng | Online-only (đã có từ S6) | Spec tổng |

## 1. Ảnh

### 1.1 Hiện có (đọc code 2026-12-23)

- Bucket `bug-reports` riêng tư, đường dẫn `<user_id>/<report_id>/<n>.jpg`, giới hạn 2 MB, chỉ `image/jpeg` — [`s5 migration`](../../../supabase/migrations/20261013081057_s5_todo_cycle_bug_report.sql) dòng 226–237.
- Nén ở [`bugReport/api.ts`](../../../app/src/features/bugReport/api.ts): `ImageManipulator`, cạnh dài ≤ 1600 px, JPEG 0,8.
- Xoá file: **SQL không xoá được bảng `storage.objects`** (ghi chú ở [`drop_profile_edit.sql`](../../../supabase/migrations/20261009102301_drop_profile_edit.sql) dòng 24) → phải xoá qua Storage API.
- Edge Function `delete-account` chỉ dọn bucket `bug-reports` ([`index.ts`](../../../supabase/functions/delete-account/index.ts) dòng 5) → phải thêm bucket mới.
- Note: thùng rác bằng `deleted_at`, **không có tự dọn 30 ngày**; xoá vĩnh viễn = `notes.delete()` ([`notes/api.ts`](../../../app/src/features/notes/api.ts) dòng 135, 140). Spec S9 §4.1 nhắc "tự dọn sau 30 ngày" → chỉ áp dụng nếu sau này có.
- `expenses` xoá theo `on delete cascade` khi xoá nhóm (`category_id`) → nếu chỉ dọn file ở app, xoá nhóm sẽ bỏ sót file (xem §1.5).

### 1.2 Nén ảnh — đo thử

Spike 2026-12-23: Python PIL, 4 ảnh thật 3840×2160 (tương đương ảnh camera 8 MP):

| Ảnh gốc | 1600 px / q80 (như Báo lỗi) | **1280 px / q70** | 1024 px / q60 |
| --- | --- | --- | --- |
| Nhiều chi tiết, 3,6 MB | 447 KB | **233 KB** | 127 KB |
| Người + nền, 3,6 MB | 261 KB | **132 KB** | 74 KB |
| Ít chi tiết, 1,4 MB | 51 KB | **30 KB** | 19 KB |
| Ít chi tiết, 0,8 MB | 75 KB | **41 KB** | 25 KB |

**Chọn 1280 px / JPEG 0,7**: chữ trên hoá đơn vẫn đọc được khi phóng to, mọi ảnh ≤ 300 KB (đạt AC-P1). Tính dung lượng với **150 KB/ảnh** (ảnh hoá đơn nhiều chữ, lấy dư). Ảnh nhỏ ở form/note: tạo thêm bản 256 px (~10 KB) để không tải ảnh lớn khi mở form → giảm egress.

### 1.3 Dung lượng với 10.000 user

1 GB ÷ (150 + 10) KB ≈ **6.500 ảnh cho cả app**.

| Kịch bản | Ảnh | Dung lượng | So 1 GB |
| --- | --- | --- | --- |
| 5 % user (500) dùng ảnh, mỗi người 10 ảnh | 5.000 | 0,8 GB | Sát ngưỡng |
| 10 % user (1.000) × 20 ảnh | 20.000 | 3,2 GB | **Vượt 3 lần** |
| 30 % user × 2 ảnh/tuần × 1 năm | 312.000 | 50 GB | Vượt 50 lần, cần Pro (100 GB) |

Egress: mở 1 ảnh lớn = 150 KB → 5 GB/tháng ≈ 33.000 lần xem lớn; ảnh nhỏ 10 KB → 500.000 lần. Đủ nếu danh sách không tải ảnh (P5 chỉ hiện icon).

**Kết luận:** gói Free chỉ đủ khi ít user dùng ảnh. Phải có **giới hạn mỗi user** (mặc định Q4-A: 100 ảnh ≈ 16 MB) và theo dõi dung lượng; đạt 800 MB → owner chọn Pro (25 USD/tháng, 100 GB) hoặc ảnh chỉ cho Pro. Giới hạn đọc từ `app_config` (bảng 1 dòng đã có từ S3, thêm cột `photos_per_expense`, `photos_per_note`, `photos_per_user`), không hằng cứng.

### 1.4 Phương án lưu ảnh

| | A. Supabase Storage + bảng `attachments` (**chọn**) | B. Cột `photos text[]` trong `expenses`/`notes` | C. Google Drive của user |
| --- | --- | --- | --- |
| Được | Theo mẫu `bug-reports` đã chạy; RLS theo user; đếm/giới hạn bằng SQL; 2 máy thêm ảnh cùng lúc không mất | Ít bảng, ít code | 0 dung lượng của mình (15 GB của user) |
| Mất | Thêm 1 bảng + policy | Ghi đè khi sửa 2 máy (mất ảnh); khó giới hạn tổng/user; đổi 2 bảng cũ | Cần thêm scope Drive (Google duyệt lại app), tải chậm, user xoá file là hỏng |
| Chi phí | 0 đ tới 1 GB | 0 đ tới 1 GB | 0 đ |
| Rủi ro | Hết 1 GB (§1.3) | Mất dữ liệu khi sửa đồng thời | Duyệt OAuth lâu, phức tạp |
| Hoàn tác | Xoá bảng + bucket (migration ngược) | Xoá cột | Gỡ scope |

Chọn **A** vì đúng mẫu đã có, giữ được dữ liệu khi sửa 2 máy (spec tổng §Rủi ro) và giới hạn được dung lượng (NFR ngân sách).

### 1.5 Thiết kế DB (chỉ thiết kế, chưa migration)

Trước: chưa có bảng/bucket ảnh cho khoản chi, note. Sau:

```sql
create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  expense_id uuid references public.expenses (id) on delete cascade,
  note_id uuid references public.notes (id) on delete cascade,
  path text not null,            -- <user_id>/<attachment_id>.jpg trong bucket `attachments`
  width int not null, height int not null,
  bytes int not null check (bytes between 1 and 2097152),
  created_at timestamptz not null default now(),
  check (num_nonnulls(expense_id, note_id) = 1)
);
create index attachments_expense_idx on public.attachments (expense_id) where expense_id is not null;
create index attachments_note_idx on public.attachments (note_id) where note_id is not null;
create index attachments_user_idx on public.attachments (user_id);
-- RLS: user_id = auth.uid() cho select/insert/delete (không update), như mọi bảng.
-- Trigger before insert: đếm ảnh theo expense_id (≤ 3) / note_id (≤ 5) / user_id (≤ 100), đọc giới hạn từ app_config; vượt → raise 'attachment_limit'.
```

- Bucket `attachments` riêng tư, `file_size_limit` 2 MB, `image/jpeg`; policy select/insert/delete khi `(storage.foldername(name))[1] = auth.uid()` (theo `avatars` cũ) + `session_active()` (theo `bug-reports`). Ảnh nhỏ: `<user_id>/<attachment_id>_t.jpg`.
- Xem ảnh: `createSignedUrl(path, 3600)` — không mở bucket công khai.
- **Xoá file** (SQL không xoá được object): xoá dòng `attachments` bằng cascade, còn file dọn bằng 2 cách:
  1. App: khi xoá ảnh/khoản chi/note, gọi `storage.remove([...])` trước rồi mới xoá dòng.
  2. Lưới an toàn: bảng `attachment_deletes(path, deleted_at)` ghi bởi trigger `after delete on attachments`; Edge Function chạy tay/định kỳ đọc bảng này và xoá file sót (trường hợp xoá nhóm chi tiêu cascade, mất mạng giữa chừng). Không có job định kỳ → AC-P4 vẫn đạt nhờ cách 1; cách 2 có thể để sau S9 nếu thiếu thời gian.
- `delete-account`: thêm bucket `attachments` vào danh sách dọn.
- Test RLS (AC-P5) + test tải theo quy tắc mỗi sprint: seed 10.000 user × 3 ảnh dòng DB (~200 B/dòng ≈ 6 MB DB).

### 1.6 Luồng dữ liệu (module)

```text
features/attachments/
  pick.ts      expo-image-picker (camera | thư viện) → uri
  compress.ts  expo-image-manipulator → 1280 px q0.7 + 256 px thumb
  api.ts       upload(entity, id, files) · list(entity, id) · remove(ids) · signedUrl(path)
  PhotoRow.tsx · PhotoViewer.tsx (dùng chung form chi tiêu + note)
```

Lỗi: `attachment_limit` → "Tối đa 3 ảnh"; upload lỗi → giữ uri cục bộ, dấu ! + Thử lại (spec §5); camera bị từ chối → `Linking.openSettings()`.

## 2. Giọng nói

### 2.1 So sánh 3 cách

| Tiêu chí | A. Nhận giọng của máy — `expo-speech-recognition` (**chọn**) | B. Dịch vụ đám mây (Google Cloud STT / OpenAI transcribe) | C. Ghi âm → Claude/LLM nghe + tách luôn |
| --- | --- | --- | --- |
| Tiếng Việt | Tốt (dịch vụ Google trên Android, `vi-VN`) | Tốt | Tốt cho tách ý; nghe tiếng Việt kém hơn STT chuyên dụng |
| Giá | **0 đ** | Google STT v2 ~0,016 USD/phút; OpenAI gpt-4o-mini-transcribe ~0,003 USD/phút | Theo token, đắt nhất trong 3 |
| Ví dụ 10.000 user × 3 lần/ngày × 5 s | 0 đ | ~2.500 phút/ngày → 225–1.200 USD/tháng (theo giá trên) | Cao hơn B |
| Cần mạng | Có (trừ khi máy có gói offline `vi-VN`, Android 13+) | Có | Có |
| Cần server | Không | **Có** (giữ khoá API, không đặt khoá trong app) — GĐ1 không có Go server | **Có** |
| Expo | Có config plugin, cần dev build (`expo prebuild` — đã dùng) | Chỉ cần ghi âm (`expo-audio`) + gọi server | Như B |
| Chữ hiện dần khi nói | Có (`interimResults`) | Không (gửi xong mới có) | Không |
| Quyền riêng tư | Âm thanh qua dịch vụ Google của máy (như bàn phím giọng nói) | Âm thanh qua server mình + bên thứ ba | Như B |
| Rủi ro | Máy không có dịch vụ Google (máy Trung Quốc, Huawei) → ẩn mic | Hoá đơn tăng theo user; cần Edge Function + chống lạm dụng | Như B, độ trễ lớn (2–4 s) |
| Hoàn tác | Gỡ thư viện + plugin | Xoá Edge Function | Như B |

Chọn **A**: đạt NFR ngân sách 0 đ, không cần server (spec tổng GĐ1 không có Go), có chữ hiện dần (V2). B/C để dành cho Q3-C (chỉ Pro) nếu sau này A nhận sai nhiều.

### 2.2 Chi tiết cách A

- Thư viện `expo-speech-recognition` (jamsch), hỗ trợ Expo config plugin: thêm `["expo-speech-recognition", { microphonePermission, speechRecognitionPermission, androidSpeechServicePackages: ["com.google.android.googlequicksearchbox"] }]` vào `app.json` (Context7 `/jamsch/expo-speech-recognition`, xem 2026-12-23). Giấy phép: MIT — kiểm lại `package.json` của thư viện khi cài.
- Gọi: `isRecognitionAvailable()` khi mở form → không có thì ẩn mic (spec §5). `start({ lang: 'vi-VN' | 'en-US', interimResults: true, continuous: false })`; sự kiện `result` → hiện chữ; `end` → gọi `parseSpokenExpense()`.
- Tự dừng: Android tự dừng khi im lặng; app thêm hẹn giờ 15 s → `stop()`.
- `getSupportedLocales()` trả mảng rỗng ở Android ≤ 12 → không dựa vào nó để quyết định ẩn mic, chỉ dùng `isRecognitionAvailable()`.
- Offline: `androidTriggerOfflineModelDownload` (Android 13+) — **không dùng ở S9** (app online-only).
- Spike trên máy thật **chưa làm** (việc này chỉ điều tra, không build) → bước đầu của plan code là spike 0,5 ngày: nói 20 câu mẫu §3 trên máy Android thật, ghi chữ máy nghe được.

## 3. Tách số tiền từ câu nói

### 3.1 Vấn đề

Chữ máy trả về không cố định: "35 nghìn", "35.000", "35000 đồng", "ba mươi lăm nghìn", "35k", "1 triệu 2", "1,2 triệu", "một triệu rưỡi". `parseAmount` hiện có chỉ lấy chữ số → "1 triệu 2" thành 12.

### 3.2 Phương án

| | A. Hàm luật thuần TS trong `app/src/lib/` (**chọn**) | B. Gửi chữ cho Claude/LLM tách | C. Thư viện số-thành-chữ có sẵn |
| --- | --- | --- | --- |
| Được | 0 đ, chạy ngay trên máy (< 1 ms), test Jest được | Hiểu câu lạ, đoán nhóm tốt | Ít code |
| Mất | Phải tự gom luật, câu lạ trả về trống | Cần server + tiền + mạng, trễ 1–2 s | Không thấy thư viện npm phổ biến cho tiếng Việt + "k/củ/lít"; tiếng Anh có `words-to-numbers` nhưng không đủ "1 million 2" |
| Rủi ro | Bỏ sót cách nói → V4 (nhập tay) | Chi phí, quyền riêng tư | Phụ thuộc gói ít người dùng |

### 3.3 Đo thử phương án A

Spike 2026-12-23 (`node parse.mjs`, ~40 dòng JS, đã xoá sau khi đo): **21/21 câu đúng**, gồm:

| Câu | Số tiền | Ghi chú |
| --- | --- | --- |
| cà phê 35 nghìn · bánh mì 20 ngàn · đổ xăng 50k | 35.000 · 20.000 · 50.000 | phần chữ còn lại |
| tiền nhà 1 triệu 2 · học phí 3 triệu 500 · 1 triệu rưỡi tiền điện | 1.200.000 · 3.500.000 · 1.500.000 | |
| ăn trưa 45.000 đồng · grab 1.250.000 | 45.000 · 1.250.000 | |
| ăn sáng ba mươi nghìn · phở năm mươi lăm nghìn | 30.000 · 55.000 | |
| quà 2 củ · trà sữa 2 lít · taxi 2 trăm nghìn | 2.000.000 · 200.000 · 200.000 | |
| coffee 35 thousand · groceries 1 million 2 | 35.000 · 1.200.000 | |
| cà phê 35 (không đơn vị) | 35.000 | luật: số < 1000 không đơn vị → × 1000 |
| mua sách | trống | "mua sách" → V4 |

Spike lần 2 (2026-12-23, bản khác, 32 dòng JS, đã xoá): **40/40 câu** chữ số. Lần chạy đầu 33/40, sai ở các câu dưới → thêm vào bộ test Jest (AC-V5):

| Câu | Số tiền đúng | Luật cần |
| --- | --- | --- |
| tiền điện tháng 12 800 nghìn · vé xem phim 2 vé 90 nghìn | 800.000 · 90.000 | Nhiều số → lấy cụm **có đơn vị** (cụm cuối), không lấy số đầu |
| điện 1 triệu 250 nghìn · điện thoại 12 triệu 990 nghìn | 1.250.000 · 12.990.000 | Đọc liền nhiều đơn vị, không cắt giữa chừng |
| sách 1tr2 · thuốc 1 triệu 05 | 1.200.000 · 1.050.000 | Tách chữ dính số; số lẻ tính theo số chữ số ("05" = 0,05 triệu) |
| snacks 20,000 dong · grab 1.5 triệu | 20.000 · 1.500.000 | Dấu phẩy/chấm + 3 chữ số = nghìn; còn lại = thập phân |
| xe máy 25 triệu rưỡi · ăn tối 1 trăm rưỡi nghìn | 25.500.000 · 150.000 | "rưỡi" sau đơn vị hoặc sau "trăm" |

Luật chính:

1. Chuẩn hoá: chữ thường, NFC, bỏ dấu chấm/phẩy nghìn (`1.250.000` → `1250000`), tách `50k` → `50 k`.
2. Tìm cụm số đầu tiên: chữ số hoặc số bằng chữ (`một…chín`, `mười`, `mươi`, `lăm`, `mốt`, `tư`; EN `one…ninety`).
3. Đơn vị: `nghìn/ngàn/k/thousand` = 10³, `triệu/củ/tr/million` = 10⁶, `tỷ/tỉ` = 10⁹, `trăm/hundred` = 10², `lít` = 10⁵ (tiếng lóng), `rưỡi/half` = ½ đơn vị trước.
4. Số lẻ sau đơn vị lớn: "1 triệu 2" → 2 là trăm nghìn; "3 triệu 500" → 500 nghìn.
5. Bỏ `đồng/đ/vnd`. Phần chữ còn lại → Ghi chú (≤ 200 ký tự, như cột `note`).
6. Nhóm: so Ghi chú với tên nhóm của user (bỏ dấu, chứa nhau) → khớp đúng 1 nhóm thì chọn, không thì để trống.
7. Ngoài `1…MAX_AMOUNT` → trả về trống (spec §5).

API: `parseSpokenExpense(text: string, categories: {id, name}[]): { amount: number | null; note: string; categoryId: string | null }` ở `app/src/lib/spokenAmount.ts`, test `app/src/__tests__/spokenAmount.test.ts` ≥ 40 câu (AC-V5).

### 3.4 Rủi ro còn lại

| Rủi ro | Ví dụ | Giảm bằng |
| --- | --- | --- |
| Máy nghe sai số | "35" → "305" | Không tự lưu, viền nhấn ô đã điền (V3) |
| Nhiều số trong câu | "2 cốc cà phê 70 nghìn" → lấy 2 | Ưu tiên cụm có đơn vị tiền (cụm cuối nếu nhiều); không có mới lấy số đầu. Thêm vào test |
| Số < 1000 là thật | "gửi xe 5" (ý 5.000) đúng; "tip 500" (ý 500 đ) sai → 500.000 | Quy ước VN hay nói tắt nghìn; người dùng sửa tay |
| Tiếng lóng mới | "2 xị" (200 đ… hay 200 nghìn?) | Không hỗ trợ ở S9, trả về trống (V4) |
| Câu tiếng Anh có "k" kiểu USD | "coffee 5 dollars" | App chỉ dùng VND; bỏ "dollars", ra 5.000 — chấp nhận, ghi vào test |

## 4. Vận hành

| Theo dõi | Cách | Ngưỡng |
| --- | --- | --- |
| Dung lượng Storage | Supabase Dashboard → Usage; hoặc `select sum(bytes) from attachments` | 800 MB → báo owner (Q4) |
| Egress | Dashboard → Usage | 4 GB/tháng |
| File sót | `select count(*) from attachment_deletes` | > 0 sau khi chạy dọn |
| Nhận giọng sai | Chưa đo tự động; xem góp ý từ Báo lỗi | — |

Chi phí vận hành/tháng: **0 đ** tới khi chạm 1 GB Storage. Bảo mật: bucket riêng tư + RLS + signed URL 1 giờ; không gửi âm thanh qua server mình; quyền camera/micro chỉ xin khi bấm nút.

## 5. Nguồn

- Supabase pricing (Free 1 GB file storage, 5 GB egress + 5 GB cached egress): https://supabase.com/pricing , https://supabase.com/changelog/38119-3x-cheaper-egress-for-cache-hits — xem 2026-12-23.
- Google Cloud Speech-to-Text pricing (v2 standard ~0,016 USD/phút; trang cache khác nhau, cần xem lại khi chọn): https://cloud.google.com/speech-to-text/pricing — xem 2026-12-23.
- OpenAI gpt-4o-mini-transcribe (~0,003 USD/phút theo giá lúc ra mắt): https://developers.openai.com/api/docs/models/gpt-4o-mini-transcribe , https://www.neowin.net/news/openai-announces-next-generation-audio-models-to-power-voice-agents/ — xem 2026-12-23.
- `expo-speech-recognition`: Context7 `/jamsch/expo-speech-recognition` (README, API `getSupportedLocales`, config plugin) — xem 2026-12-23.
