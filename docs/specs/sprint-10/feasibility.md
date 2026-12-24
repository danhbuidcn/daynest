# Sprint 10 — Điều tra khả thi: đọc bill trên máy

Thuộc: [Sprint 10](index.md) · Ngày: 2026-12-24 · Vai: Architect

**Kết luận: khả thi với cách A (owner chốt 2026-12-24): đọc chữ trên máy bằng ML Kit + luật tìm tổng + đoán nhóm. 0 đ/tháng, không server mới, không bảng/cột mới.** Rủi ro lớn nhất: ảnh chụp ẩu (nghiêng, mờ, xa) đọc sai tổng — spike chỉ đúng 2/12 (§3.3). Cách giảm: không tự lưu, hỏi khi không chắc, chữ hướng dẫn chụp, đo lại trên máy thật ở bước code S10-G.

| Phần | Khả thi? | Cách chọn | Ước công |
| --- | --- | --- | --- |
| Đọc chữ trên máy | Có | `expo-mlkit-ocr` (ML Kit Latin gói sẵn trong app) | **S** (~1 ngày, gồm prebuild + build thử) |
| Tìm tổng tiền + ngày + tên cửa hàng | Có | Hàm thuần TS `app/src/lib/receipt/`, test Jest | **S** (~1,5 ngày) |
| Đoán nhóm (lịch sử → tên nhóm → từ khoá) | Có | Dùng lại ý `guessCategory` + 1 truy vấn `expenses` có sẵn | **S** (~1 ngày) |
| Giao diện: nút, hộp đang đọc, hộp chọn số, điền sẵn | Có | Theo cách giọng nói S9 | **S** (~1,5 ngày) |
| Tổng | | | **M** (~5 ngày + 1 ngày thử máy thật) |

## 0. Yêu cầu phi chức năng (NFR)

| NFR | Số | Nguồn |
| --- | --- | --- |
| Người dùng | ~10.000 tổng, 100 cùng lúc | [Spec tổng §3](../index.md) |
| Ngân sách | 0 đ/tháng | Owner chốt cách A 2026-12-24 |
| Thời gian đọc | ≤ 2 s từ lúc có ảnh tới lúc điền (p95), quá 10 s thì dừng | Giả định; spike Tesseract trên máy tính 73–469 ms/ảnh (§3.2) |
| Đúng tổng tiền | ≥ 85 % trên chữ bill in (AC-R11, Jest); ≥ 70 % trên ảnh thật chụp rõ (S10-G) | Spec §6 · giả định của đội |
| Điền sai số | 0 lần lấy nhầm "Tiền mặt" / "Tiền thối" | Spec AC-R11 |
| APK tăng | ≤ 20 MB bản `.apk` cài thử; ≤ 5 MB mỗi máy qua `.aab` | APK v9.0.0 hiện 112 MB (GitHub Release `daynest-9.0.0-15.apk`) |
| Mạng | Đọc được khi mất mạng; Lưu vẫn online-only (S6) | Spec §5 |
| Quyền riêng tư | Ảnh không rời máy để đọc; chỉ lên Storage khi Lưu (như S9) | Owner chốt cách A |

## 1. Hiện có (đọc code 2026-12-24)

- Chọn/chụp + nén ảnh 1280 px JPEG 0,7: `app/src/features/attachments/pick.ts`, draft ảnh `usePhotoDraft.ts`. Ảnh bill đi vào đúng draft này.
- Điền sẵn + viền nhấn + ghi đè ô máy điền: `app/src/lib/voice.ts` (`applySpoken`), `app/src/app/expense/edit.tsx:101-129`.
- Đoán nhóm: `app/src/lib/spokenAmount.ts:193` (`guessCategory`): bỏ dấu, khớp **đúng 1** tên nhóm. Dùng lại hàm `fold` (cần export) và ý "đúng 1 hit".
- Nhóm: bảng `expense_categories` chỉ có `name` do user đặt. Cột `key` (S4) chỉ nhận `food|transport|bills` → nhóm tạo từ gợi ý S7 **không lưu key**. Vì vậy từ khoá cửa hàng phải khớp theo **tên nhóm** (VI + EN của `expenses.suggested.*` + vài tên hay gặp như "Cà phê", "Ăn uống").
- Khoản chi: `expenses(user_id, category_id, amount, spent_on, note ≤ 200)`, chỉ mục `expenses_period_idx (user_id, spent_on desc, created_at desc)` — `supabase/migrations/20261012102236_s4_expenses.sql:53-64`.
- Expo SDK 57, RN 0.86 (`app/package.json`), app build bằng `expo prebuild` → thêm được Expo Module có mã Android.

## 2. Thư viện đọc chữ — so 3 cách

Dấu tiếng Việt: ML Kit v2 nhóm chữ Latin hỗ trợ tiếng Việt ([languages](https://developers.google.com/ml-kit/vision/text-recognition/v2/languages)). Cả 3 thư viện đều dùng ML Kit, khác ở cách gói và dữ liệu trả về.

| | `expo-mlkit-ocr` 0.2.7 | `expo-text-extractor` 2.0.0 | `@react-native-ml-kit/text-recognition` 2.0.0 |
| --- | --- | --- | --- |
| Kiểu | Expo Module | Expo Module | Native module kiểu cũ (`NativeModules`) |
| Gói ML Kit (Android) | `com.google.mlkit:text-recognition:16.0.1` (gói sẵn) | `play-services-mlkit-text-recognition:19.0.1` (tải qua Google Play) | gói sẵn **5 bộ chữ** (Latin, Trung, Devanagari, Nhật, Hàn) |
| APK tăng | ~4 MB mỗi kiến trúc máy → ~16 MB bản `.apk` 4 kiến trúc, ~4 MB qua `.aab` | ~260 KB mỗi kiến trúc | ~5 × 4 MB mỗi kiến trúc → quá NFR |
| Cần mạng | Không | Lần đầu phải tải mô hình qua Google Play; "trước khi tải xong không ra kết quả" | Không |
| Trả về | `text` + `blocks → lines → elements`, mỗi cái có `boundingBox` | Chỉ `string[]` (không có vị trí) | `blocks → lines → elements` có `frame` |
| Lượt tải / tuần (npm, 2026-12-16…22) | 4.885 | 55.018 | 64.027 |
| Cập nhật gần nhất | 2026-05 | 2026-02 | 2025-09 |
| Giấy phép | MIT | MIT | MIT |

**Chọn `expo-mlkit-ocr`.** Lý do:

- Cần **vị trí chữ** để ghép "TỔNG CỘNG" (cột trái) với "487.500" (cột phải): ML Kit hay tách 2 cột thành 2 khối. `expo-text-extractor` không trả vị trí → loại.
- Đọc khi mất mạng + không chờ tải mô hình (NFR Mạng). APK +16 MB nằm trong NFR ≤ 20 MB.
- `@react-native-ml-kit` gói thêm 4 bộ chữ không cần (+16 MB mỗi kiến trúc) và dùng cầu nối kiểu cũ trên RN 0.86.

Rủi ro: thư viện ít người dùng (4.885 lượt/tuần). Hoàn tác: phần gọi ML Kit nằm gọn trong 1 file `app/src/features/receipt/recognize.ts` trả kiểu `OcrWord[]` của mình; thư viện bỏ bảo trì → thay bằng Expo Module tự viết (~80 dòng Kotlin gọi `TextRecognition.getClient(...)`) mà không đụng logic.

## 3. Spike

### 3.1 Cách làm

- Máy tính không có ML Kit → dùng **Tesseract** (`tesseract.js` 5.1.1, `vie+eng`) làm bản thay thế để thử **luật**. Tesseract trên ảnh chụp thường kém ML Kit → số đo ảnh khó là cận dưới.
- Không có bộ bill thật trên máy và không lấy dữ liệu khách → **tự tạo 15 ảnh** bill VN bằng PIL (font DejaVu, 2 cột như máy in nhiệt): siêu thị (Co.opmart, Bách hoá Xanh, WinMart+), cà phê/trà (Highlands, Phúc Long, The Coffee House), tiện lợi (Circle K, bill EN), hoá đơn tiền điện, nhà thuốc, cây xăng, quán cơm ("Cộng 135k", nghiêng 3°), bill không có chữ "tổng", 1 ảnh mờ, 1 ảnh nghiêng 5°, 1 ảnh mờ màu.
- Bộ 2 (**không dùng để chỉnh luật**): 12 ảnh đầu nghiêng 7°, mờ 1,5, thu nhỏ 0,7 — như chụp vội.
- Luật: dựng lại dòng từ vị trí từng chữ (ước độ nghiêng từ các chữ cạnh nhau rồi nắn thẳng) → bảng nhãn ở [spec §4](index.md#4-luồng) → đoán nhóm với 7 nhóm mẫu: Đi chợ, Trà sữa, Cà phê, Điện, Thuốc, Xăng xe, Ăn uống.
- Mã spike (không vào app): [spike/](spike/) — `gen.py`, `degrade.py`, `ocr.js`, `parse.js`.

```bash
python3 -I gen.py img && node ocr.js img && node parse.js
```

### 3.2 Kết quả bộ 1 (ảnh rõ, 15 ảnh)

| Đo | Kết quả |
| --- | --- |
| Đúng tổng (gồm "hỏi" đúng ở bill không nhãn, "không đọc được" đúng ở ảnh mờ) | **15/15** |
| Đúng nhóm (gồm "không đoán" đúng ở Circle K, quán cơm) | **15/15** |
| Lấy nhầm Tiền mặt / Tiền thối / Change | 0 |
| Thời gian đọc / ảnh (Tesseract, máy tính) | 73–469 ms |

Lần chạy đầu 13/15. 2 lỗi đã sửa vào luật:

- Ảnh nghiêng 3–5°: gom dòng theo toạ độ y thẳng → "TIỀN MẶT 500.000" bị ghép với nhãn "TỔNG CỘNG". Sửa: ước độ nghiêng (trung vị) từ các cặp chữ gần nhau rồi nắn y.
- "Cộng 135k": cùng lỗi ghép dòng; sau khi nắn → 135.000 đúng.

### 3.3 Kết quả bộ 2 (ảnh chụp vội, 12 ảnh, không chỉnh luật)

| Đo | Kết quả |
| --- | --- |
| Đúng tổng | **2/12** |
| Điền **sai** số (nguy hiểm nhất) | 3/12: WinMart lấy 300.000 (tiền mặt, nhãn đọc sai), cây xăng lấy 22.120 (đơn giá), tạp hoá lấy 150.000 |
| Không chắc → hỏi / không đọc được (an toàn: user nhập tay) | 7/12 |
| Đúng nhóm | 10/12 (Bách hoá Xanh đọc sai tên; Phúc Long ra "Cà phê" thay "Trà sữa") |

Lý do chính: sau khi thu nhỏ, chữ còn ~11 px; ML Kit khuyên mỗi chữ ≥ 16×16 px ([ML Kit Android](https://developers.google.com/ml-kit/vision/text-recognition/v2/android)). App nén 1280 px (S9) → bill chiếm cả khung thì chữ ~20 px, đủ.

### 3.4 Điều rút ra cho thiết kế

- Luật đủ tốt khi chữ rõ; chất lượng ảnh quyết định. → Ở hộp chọn nguồn thêm 1 dòng: "Chụp thẳng, đủ sáng, bill chiếm cả khung." / "Hold the phone straight, use good light, fill the frame with the receipt."
- **Đọc bill dùng ảnh trước khi nén** (ảnh gốc từ camera, thường ≥ 3000 px) rồi mới nén để gắn như S9. Chi phí: 0, chỉ đổi thứ tự trong `pick.ts`.
- Nhãn đọc sai → luật rơi về "số lớn nhất" dễ lấy nhầm tiền khách đưa. → **Không có nhãn mạnh thì không tự điền**, luôn hiện hộp "Số nào là tổng tiền?" (cả khi chỉ 1 số). Đã chạy lại với luật này: bộ 1 còn 14/15 tự điền đúng (cây xăng chỉ có "Thành tiền" → hỏi với 1 số 100.000, đúng); bộ 2 điền sai giảm từ **3/12 xuống 1/12** (WinMart: ghép nhãn "Tổng thanh toán" với số tiền mặt ở dòng dưới). [`parse.js`](spike/parse.js) đã có luật mới.
- Bỏ "đơn giá", "thành tiền" từng món khỏi ứng viên khi đã có nhãn mạnh.

## 4. Đoán nhóm

Thứ tự (spec R7). Không bảng/cột mới.

| Bước | Cách làm | Dữ liệu | Ví dụ |
| --- | --- | --- | --- |
| 1. Lịch sử | Tên cửa hàng = dòng chữ đầu tiên có ≥ 3 chữ cái, không phải MST/ĐT/ngày. Truy vấn khoản chi cũ cùng tên → nhóm xuất hiện nhiều nhất (hoà → mới nhất) | `expenses` đã có, RLS sẵn | 3 khoản "Highlands Coffee" ở "Hẹn bạn" → Hẹn bạn |
| 2. Tên nhóm trên bill | Như `guessCategory` nhưng khớp **trọn từ** trên toàn chữ bill, đúng 1 nhóm khớp | Danh sách nhóm đã tải ở form | "NHÀ THUỐC LONG CHÂU" + nhóm "Thuốc" → Thuốc |
| 3. Từ khoá cửa hàng | Bảng hằng `STORE_KEYWORDS: Record<key, string[]>` → tên nhóm VI + EN của key đó (`expenses.suggested.<key>` ở cả 2 file i18n) + tên phụ | Hằng trong `app/src/lib/receipt/storeKeywords.ts` | "Co.opmart" → `groceries` → user có "Đi chợ" hoặc "Groceries" |

Truy vấn bước 1 (ở `app/src/features/receipt/api.ts`):

```ts
supabase.from('expenses').select('category_id, spent_on')
  .gte('spent_on', isoDate(addDays(today, -180)))
  .ilike('note', `${escapeLike(store)}%`)
  .order('spent_on', { ascending: false }).limit(50);
```

- Chạy trên `expenses_period_idx` (RLS lọc `user_id`, rồi `spent_on`). Mỗi user ~3 khoản/ngày × 180 = ~540 dòng → quét nhỏ, ước < 100 ms. `escapeLike` thoát `%` `_` `\`.
- Lỗi/mất mạng → bỏ bước 1, chạy tiếp bước 2–3 (không báo lỗi).
- Kết quả chỉ nhận `category_id` có trong danh sách nhóm **Chi** hiện tại (nhóm đã xoá/nhóm Thu bị bỏ).

## 5. Thiết kế module (cho DEV)

```text
features/receipt/ReceiptButton.tsx ─ bấm → hộp nguồn (giữa màn) → pick ảnh gốc
  → features/receipt/recognize.ts   recognize(uri): Promise<OcrWord[]>     (bọc expo-mlkit-ocr, timeout 10 s)
  → lib/receipt/rows.ts             toRows(words): string[]               (nắn nghiêng, gom dòng)
  → lib/receipt/total.ts            findTotal(rows): TotalResult           ({kind:'ok',amount} | {kind:'ask',options[≤3]} | {kind:'none'})
  → lib/receipt/meta.ts             findStore(rows), findDate(rows, today) (ngày trong 30 ngày, không tương lai)
  → features/receipt/api.ts         historyCategory(store, categories)     (bước 1, lỗi → null)
  → lib/receipt/category.ts         guessReceiptCategory(text, categories) (bước 2–3)
  → lib/voice.ts applySpoken        (mở rộng thêm ô Ngày) → form như S9
  → attachments/usePhotoDraft       thêm ảnh đã nén vào hàng ảnh
```

- Kiểu: `OcrWord = { text: string; x: number; y: number; h: number }` (tâm y, cao) — tách khỏi kiểu của thư viện.
- Lỗi: `recognize` ném `ReceiptError('unreadable' | 'timeout')`; ảnh không có chữ → `[]` → "Chưa đọc được bill…". Từ chối quyền máy ảnh → hộp S9 có sẵn.
- Không đổi DB, không Edge Function, không biến môi trường mới.
- Hoàn tác: tắt nút bằng cờ `RECEIPT_SCAN_ENABLED` trong `app/src/lib/receipt/index.ts`; gỡ `expo-mlkit-ocr` + prebuild lại → APK về như cũ.

## 6. Rủi ro còn lại

| Rủi ro | Mức | Giảm |
| --- | --- | --- |
| Ảnh chụp vội đọc sai tổng (spike 3/12 điền sai) | Cao | Không nhãn mạnh → hỏi; đọc ảnh gốc; dòng hướng dẫn chụp; viền nhấn + không tự lưu; đo ≥ 10 bill thật ở S10-G, < 70 % đúng → Change Request cho owner |
| Bill viết tay | Cao | Ngoài mục tiêu; thường ra "hỏi"/"không đọc được" → user nhập tay |
| Bộ ảnh spike là ảnh tự tạo, luật chỉnh trên cùng bộ 1 | Trung bình | Bộ 2 giữ riêng; Jest ≥ 20 bản chữ (AC-R11) + bill thật ở S10-G. Bộ bill thật công khai để thử thêm: MC-OCR 2021 (RIVF, bill VN) |
| `expo-mlkit-ocr` ít người dùng, bỏ bảo trì | Trung bình | Bọc trong 1 file; thay bằng module tự viết |
| APK +16 MB | Thấp | Nằm trong NFR; Google Play dùng `.aab` (+4 MB mỗi máy) |
| Tên nhóm user đặt lạ ("Ăn vặt sáng") không khớp từ khoá | Thấp | Bước 1 lịch sử học dần sau vài lần user chọn tay |

## 7. Vận hành

- Chi phí: **0 đ/tháng** (không gọi dịch vụ, không thêm Storage ngoài ảnh S9 đã có giới hạn 3 ảnh).
- Log: không gửi chữ bill đi đâu (có thể chứa tên, MST). Chỉ `console.warn` mã lỗi (`unreadable`, `timeout`) ở bản dev.
- Phát hiện hỏng: báo lỗi qua "Gửi báo lỗi" S8 có sẵn; QA thử 10 bill thật mỗi bản release.

## 8. Nguồn (xem 2026-12-24)

- ML Kit ngôn ngữ: https://developers.google.com/ml-kit/vision/text-recognition/v2/languages
- ML Kit Android (gói sẵn ~4 MB, Play services ~260 KB, chữ ≥ 16 px, minSdk 23): https://developers.google.com/ml-kit/vision/text-recognition/v2/android
- npm: `npm view` + `npm pack` 3 thư viện (build.gradle, kiểu trả về); lượt tải: https://api.npmjs.org/downloads/point/last-week/<tên>
- Cách B/C đã tra trước khi owner chốt A (để tham khảo nếu sau này đổi): giá Claude https://platform.claude.com/docs/en/about-claude/pricing, token ảnh https://platform.claude.com/docs/en/build-with-claude/vision, Gemini https://ai.google.dev/gemini-api/docs/pricing, Cloud Vision https://cloud.google.com/vision/pricing.
