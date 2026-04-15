# Kiến trúc Hệ thống Luyện thi Trắc nghiệm (Next.js + Vercel + Google Sheets)

Tài liệu này mô tả kiến trúc và cấu trúc thư mục chuẩn để chuyển đổi hệ thống từ Google Apps Script sang Next.js.

## 1. Phân tích Kiến trúc (Architecture Analysis)

### 1.1. Frontend (Next.js - React)
- **Framework**: Next.js (App Router) cho phép kết hợp Server-Side Rendering (SSR) và Client-Side Rendering (CSR), giúp tải trang nhanh và SEO tốt.
- **UI/UX**: Sử dụng **Tailwind CSS** kết hợp với **shadcn/ui** để xây dựng giao diện hiện đại, responsive và dễ tùy biến.
- **State Management**: 
  - Sử dụng React Context hoặc Zustand để quản lý trạng thái bài thi (Exam State), thời gian làm bài, và thông tin học sinh.
- **Data Fetching**: Sử dụng SWR hoặc React Query để gọi API mượt mà, hỗ trợ caching và revalidation.

### 1.2. Backend (Next.js API Routes / Server Actions)
- Thay thế hoàn toàn `Code.gs`.
- Chạy trên môi trường Serverless của Vercel.
- **Bảo mật**: API Routes sẽ ẩn logic xử lý và API keys (Google Service Account) khỏi client.
- **Endpoints dự kiến**:
  - `GET /api/questions`: Lấy danh sách câu hỏi (có filter).
  - `POST /api/exams/generate`: Sinh đề thi ngẫu nhiên dựa trên cấu hình.
  - `POST /api/exams/submit`: Nộp bài, chấm điểm và lưu vào Google Sheets.
  - `GET /api/stats`: Lấy thống kê học sinh.

### 1.3. Database (Google Sheets API)
- Sử dụng thư viện `google-spreadsheet` (npm) hoặc `googleapis`.
- **Authentication**: Sử dụng **Google Service Account**. Cấp quyền Editor cho email của Service Account trên file Google Sheet hiện tại.
- **Lưu trữ Credentials**: Lưu `GOOGLE_PRIVATE_KEY` và `GOOGLE_CLIENT_EMAIL` trong Environment Variables của Vercel (`.env.local`).

---

## 2. Đề xuất Cấu trúc Project Chuẩn (Next.js App Router)

```text
/
├── src/
│   ├── app/                        # Next.js App Router (Routing chính)
│   │   ├── api/                    # Backend API Routes (Thay thế Code.gs)
│   │   │   ├── questions/route.ts  # API lấy/lọc câu hỏi
│   │   │   ├── exams/route.ts      # API sinh đề thi, nộp bài
│   │   │   └── stats/route.ts      # API thống kê
│   │   ├── (auth)/                 # Nhóm route đăng nhập/đăng ký
│   │   │   └── login/page.tsx
│   │   ├── dashboard/              # Trang thống kê tổng quan của học sinh
│   │   │   └── page.tsx
│   │   ├── practice/               # Trang luyện tập tự do / câu sai
│   │   │   └── page.tsx
│   │   ├── exam/                   # Trang làm bài thi chính thức
│   │   │   ├── [id]/page.tsx       # Dynamic route cho từng mã đề
│   │   │   └── result/page.tsx     # Trang hiển thị kết quả sau khi nộp
│   │   ├── layout.tsx              # Root layout (Header, Footer, Providers)
│   │   └── page.tsx                # Trang chủ (Landing page)
│   │
│   ├── components/                 # React Components dùng chung
│   │   ├── ui/                     # Các component UI cơ bản (shadcn/ui: Button, Card, Dialog...)
│   │   ├── exam/                   # Component đặc thù cho bài thi (QuestionCard, Timer, AnswerSheet)
│   │   └── shared/                 # Component dùng chung (Navbar, Sidebar)
│   │
│   ├── lib/                        # Thư viện, cấu hình và tiện ích
│   │   ├── google-sheets.ts        # Logic kết nối và tương tác với Google Sheets API
│   │   ├── utils.ts                # Các hàm helper (format date, classNames...)
│   │   └── constants.ts            # Các hằng số (Grade, Subject, Level...)
│   │
│   ├── types/                      # TypeScript Interfaces/Types
│   │   └── index.ts                # Định nghĩa type cho Question, Result, User...
│   │
│   └── hooks/                      # Custom React Hooks
│       ├── useExamTimer.ts         # Hook đếm ngược thời gian làm bài
│       └── useExamState.ts         # Hook quản lý trạng thái chọn đáp án
│
├── public/                         # Chứa file tĩnh (images, icons)
├── .env.local                      # Biến môi trường (KHÔNG push lên git)
├── next.config.js                  # Cấu hình Next.js
├── tailwind.config.ts              # Cấu hình Tailwind CSS
└── package.json                    # Quản lý dependencies
```

---

## 3. Giải pháp Kỹ thuật cho các Tính năng Chính

1. **Lọc câu hỏi & Sinh đề thi**:
   - Client gửi request POST kèm filter (Grade, Subject, Level, số lượng câu) lên `/api/exams/generate`.
   - Backend đọc tab `QUESTIONS` từ Google Sheet, lọc data trên RAM (hoặc dùng query nếu data quá lớn), random câu hỏi và trả về mảng JSON cho Client.

2. **Làm bài & Chấm điểm**:
   - Client lưu trạng thái chọn đáp án (A, B, C, D) vào React State hoặc LocalStorage (để chống mất dữ liệu khi F5).
   - Khi nộp bài, Client gửi mảng đáp án lên `/api/exams/submit`.
   - Backend so sánh với đáp án chuẩn, tính điểm, ghi dòng mới vào tab `RESULTS` và cập nhật tab `QUESTION_STATS`, `USER_WRONG`.

3. **Xuất PDF đề thi**:
   - Có thể xử lý ở Client bằng thư viện `html2pdf.js` hoặc `react-to-pdf` (chụp DOM element của đề thi và chuyển thành PDF).
   - Hoặc xử lý ở Server bằng `puppeteer-core` (nâng cao hơn). Khuyến nghị dùng Client-side để giảm tải cho Vercel.

4. **Tối ưu hóa Google Sheets API**:
   - Google Sheets API có giới hạn quota (khoảng 60 requests/phút/user).
   - **Giải pháp**: 
     - Backend nên implement caching (ví dụ: cache danh sách câu hỏi trong bộ nhớ tạm hoặc Redis của Vercel KV trong 5-10 phút) để tránh gọi API Sheets liên tục mỗi khi học sinh tải trang.
     - Dùng cơ chế Batch Update khi ghi dữ liệu.
