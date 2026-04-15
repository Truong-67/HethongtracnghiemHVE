# Hướng dẫn Kết nối Google Sheets với Vercel bằng Service Account

Để hệ thống Next.js trên Vercel có thể đọc/ghi dữ liệu vào Google Sheets mà không cần người dùng đăng nhập, chúng ta sử dụng **Google Service Account**.

Dưới đây là các bước thực hiện chi tiết:

## Bước 1: Tạo Service Account và Lấy file JSON Credentials

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/).
2. Tạo một Project mới (hoặc chọn Project hiện có).
3. Bật API Google Sheets:
   - Vào menu **APIs & Services** > **Library**.
   - Tìm kiếm **Google Sheets API** và bấm **Enable**.
4. Tạo Service Account:
   - Vào menu **IAM & Admin** > **Service Accounts**.
   - Bấm **Create Service Account**.
   - Đặt tên (ví dụ: `vercel-sheets-bot`). Bấm *Create and Continue*.
   - Phần cấp quyền (Role) có thể bỏ qua. Bấm *Done*.
5. Tạo khóa (Key) JSON:
   - Click vào Service Account vừa tạo.
   - Chuyển sang tab **Keys**.
   - Bấm **Add Key** > **Create new key**.
   - Chọn định dạng **JSON** và bấm **Create**.
   - Một file `.json` sẽ được tải về máy tính của bạn. Mở file này ra bằng Notepad hoặc VS Code.

## Bước 2: Chia sẻ quyền truy cập Google Sheet

Service Account hoạt động như một "người dùng máy" (bot). Bạn cần chia sẻ file Google Sheet của bạn cho email của bot này.

1. Mở file Google Sheet chứa dữ liệu trắc nghiệm của bạn.
2. Bấm nút **Share** (Chia sẻ) ở góc trên bên phải.
3. Mở file JSON vừa tải về, copy địa chỉ email ở trường `client_email` (ví dụ: `vercel-sheets-bot@your-project.iam.gserviceaccount.com`).
4. Dán email đó vào ô chia sẻ trên Google Sheet.
5. Chọn quyền **Editor** (Người chỉnh sửa) và bấm **Send**.
6. Lấy ID của file Sheet:
   - Nhìn lên thanh địa chỉ trình duyệt, URL có dạng: `https://docs.google.com/spreadsheets/d/1ABCDEFG1234567890/edit`
   - Đoạn `1ABCDEFG1234567890` chính là **Spreadsheet ID**. Hãy copy nó.

## Bước 3: Cài đặt Biến môi trường (Environment Variables) trên Vercel

1. Đăng nhập vào [Vercel Dashboard](https://vercel.com/).
2. Chọn Project Next.js của bạn.
3. Vào tab **Settings** > **Environment Variables**.
4. Thêm lần lượt 3 biến sau:

| Key | Value | Ghi chú |
| :--- | :--- | :--- |
| `GOOGLE_SHEETS_CLIENT_EMAIL` | `vercel-sheets-bot@...` | Lấy từ trường `client_email` trong file JSON |
| `GOOGLE_SHEETS_PRIVATE_KEY` | `-----BEGIN PRIVATE KEY-----\nMIIE...` | Copy **toàn bộ** giá trị của trường `private_key` trong file JSON (bao gồm cả các ký tự `\n`) |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | `1ABCDEFG1234567890` | Lấy từ URL của file Google Sheet (Bước 2) |

*Lưu ý quan trọng: Vercel đôi khi xử lý sai ký tự xuống dòng `\n` trong Private Key. Trong file `src/lib/sheets.ts`, mình đã viết sẵn đoạn code `.replace(/\\n/g, '\n')` để tự động fix lỗi này, nên bạn cứ copy nguyên văn từ file JSON dán vào Vercel là được.*

---

## Bước 4: Sử dụng các Helper Functions đã viết

Trong file `src/lib/sheets.ts`, mình đã viết sẵn 3 hàm helper chuẩn xác theo yêu cầu của bạn để sử dụng trong các API Routes:

### 1. `readSheet(sheetName)`
Đọc toàn bộ dữ liệu từ một Sheet.
```typescript
import { readSheet } from '@/lib/sheets';

// Ví dụ: Đọc toàn bộ tab QUESTIONS
const rows = await readSheet('QUESTIONS'); 
// Hoặc đọc 1 vùng cụ thể:
const rows = await readSheet('QUESTIONS!A:N');
```

### 2. `appendRow(sheetName, data)`
Thêm một dòng mới vào cuối Sheet.
```typescript
import { appendRow } from '@/lib/sheets';

// Ví dụ: Lưu kết quả thi
await appendRow('RESULTS', [
  'EXAM_123', 'HS001', 'Nguyễn Văn A', '2026-04-15', 8.5, 34, 2500
]);
```

### 3. `updateRow(sheetName, rowIndex, data)`
Cập nhật dữ liệu của một dòng cụ thể (ví dụ khi muốn sửa câu hỏi).
```typescript
import { updateRow } from '@/lib/sheets';

// Ví dụ: Cập nhật dòng số 5 trong tab QUESTIONS
await updateRow('QUESTIONS', 5, [
  'Q_004', 'Toán', 'Lớp 12', 'Tích phân', 'Vận dụng', 'Câu hỏi mới...', ...
]);
```
