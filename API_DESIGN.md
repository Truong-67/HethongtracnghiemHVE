# Thiết kế API Backend (Next.js / Vercel)

Tài liệu này mô tả chi tiết danh sách các API, cấu trúc dữ liệu (Data Structures) và Request/Response mẫu cho hệ thống Luyện thi Trắc nghiệm.

## 1. Cấu trúc Dữ liệu (Data Structures)

```typescript
// Câu hỏi gửi cho học sinh (Đã ẩn đáp án và giải thích)
interface ClientQuestion {
  id: string;
  subject: string;
  grade: string;
  topic: string;
  level: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  imageUrl?: string;
}

// Câu hỏi đầy đủ (Trả về sau khi nộp bài)
interface GradedQuestion extends ClientQuestion {
  correct: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
  isCorrect: boolean;
}
```

---

## 2. Danh sách API Chi tiết

### 2.1. `GET /api/app-info`
Lấy thông tin cấu hình chung của hệ thống (tương đương `getAppInfo`).

*   **Method**: `GET`
*   **Request**: Không có
*   **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "appName": "Hệ thống Luyện thi Trắc nghiệm",
    "version": "2.0.0",
    "maintenanceMode": false,
    "contactEmail": "support@example.com"
  }
}
```

---

### 2.2. `GET /api/filter`
Lấy danh sách các tùy chọn lọc để hiển thị trên Dropdown (tương đương `getFilterOptions`).

*   **Method**: `GET`
*   **Request**: Không có
*   **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "subjects": ["Toán", "Lý", "Hóa", "Anh"],
    "grades": ["Lớp 10", "Lớp 11", "Lớp 12"],
    "topics": ["Đạo hàm", "Tích phân", "Động lực học"],
    "levels": ["Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao"]
  }
}
```

---

### 2.3. `POST /api/generate`
Sinh đề thi, bài luyện tập, hoặc bài luyện câu sai (Gộp `generateExam`, `generatePracticeExam`, `generateWrongPracticeExam`).

*   **Method**: `POST`
*   **Request Body**:
```json
{
  "type": "exam", // "exam" | "practice" | "wrong"
  "studentId": "HS12345", // Bắt buộc nếu type là "wrong"
  "config": {
    "subject": "Toán",
    "grade": "Lớp 12",
    "topic": "Đạo hàm", // Có thể null nếu chọn tất cả
    "level": "Vận dụng", // Có thể null
    "limit": 40 // Số lượng câu hỏi
  }
}
```
*   **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "examId": "EXAM_987654321", // Dùng để nộp bài sau này
    "type": "exam",
    "duration": 2700, // Thời gian làm bài (giây) - ví dụ 45 phút
    "questions": [
      {
        "id": "Q_001",
        "subject": "Toán",
        "grade": "Lớp 12",
        "topic": "Đạo hàm",
        "level": "Vận dụng",
        "question": "Đạo hàm của hàm số y = x^3 là gì?",
        "options": {
          "A": "3x^2",
          "B": "x^2",
          "C": "3x",
          "D": "x^3"
        },
        "imageUrl": null
      }
      // ... 39 câu khác
    ]
  }
}
```

---

### 2.4. `POST /api/submit`
Nộp bài và chấm điểm (tương đương `gradeExam`).

*   **Method**: `POST`
*   **Request Body**:
```json
{
  "examId": "EXAM_987654321",
  "studentId": "HS12345",
  "studentName": "Nguyễn Văn A",
  "timeSpent": 2500, // Thời gian đã làm (giây)
  "answers": [
    { "questionId": "Q_001", "selectedOption": "A" },
    { "questionId": "Q_002", "selectedOption": "C" },
    { "questionId": "Q_003", "selectedOption": null } // Bỏ trống
  ]
}
```
*   **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "score": 8.5, // Thang điểm 10
    "totalQuestions": 40,
    "correctCount": 34,
    "wrongCount": 5,
    "skippedCount": 1,
    "details": [
      {
        "id": "Q_001",
        "question": "Đạo hàm của hàm số y = x^3 là gì?",
        "options": { "A": "3x^2", "B": "x^2", "C": "3x", "D": "x^3" },
        "correct": "A",
        "explanation": "Áp dụng công thức (x^n)' = n*x^(n-1)",
        "selectedOption": "A",
        "isCorrect": true
      }
      // ... chi tiết các câu khác
    ]
  }
}
```

---

### 2.5. `GET /api/dashboard`
Lấy dữ liệu thống kê (Gộp `getExamDashboard` và `getStudentDashboard`). Dùng Query Parameter `type` để phân biệt.

#### Trường hợp 1: Thống kê Học sinh (`?type=student&studentId=HS12345`)
*   **Method**: `GET`
*   **Request URL**: `/api/dashboard?type=student&studentId=HS12345`
*   **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "studentInfo": {
      "id": "HS12345",
      "name": "Nguyễn Văn A"
    },
    "overview": {
      "totalExamsTaken": 15,
      "averageScore": 7.8,
      "totalPracticeQuestions": 450
    },
    "recentResults": [
      {
        "examId": "EXAM_987654321",
        "date": "2026-04-15T10:00:00Z",
        "score": 8.5,
        "subject": "Toán"
      }
    ],
    "weakTopics": [
      { "topic": "Tích phân", "wrongRate": "65%" },
      { "topic": "Động lực học", "wrongRate": "50%" }
    ]
  }
}
```

#### Trường hợp 2: Thống kê Bài thi/Đề thi (`?type=exam&examId=EXAM_987654321`)
*   **Method**: `GET`
*   **Request URL**: `/api/dashboard?type=exam&examId=EXAM_987654321`
*   **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "examInfo": {
      "id": "EXAM_987654321",
      "subject": "Toán",
      "createdAt": "2026-04-10T08:00:00Z"
    },
    "overview": {
      "totalParticipants": 120,
      "averageScore": 6.5,
      "highestScore": 10,
      "lowestScore": 2.5
    },
    "questionStats": [
      {
        "questionId": "Q_001",
        "correctRate": "95%", // Câu dễ
        "wrongRate": "5%"
      },
      {
        "questionId": "Q_040",
        "correctRate": "15%", // Câu khó
        "wrongRate": "85%"
      }
    ]
  }
}
```
