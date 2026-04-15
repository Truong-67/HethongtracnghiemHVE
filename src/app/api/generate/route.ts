import { NextResponse } from 'next/server';
import { readSheet } from '@/lib/sheets';

// Hàm xáo trộn mảng (Fisher-Yates shuffle)
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, studentId, config } = body;

    // Đọc ngân hàng câu hỏi
    const rows = await readSheet('QUESTIONS!A:N');
    const dataRows = rows.slice(1); // Bỏ qua header

    // 1. Lọc câu hỏi theo config và trạng thái Active
    let filteredQuestions = dataRows.filter(row => {
      const active = row[13];
      if (active !== 'TRUE' && active !== 'true') return false;

      if (config?.subject && row[1] !== config.subject) return false;
      if (config?.grade && row[2] !== config.grade) return false;
      if (config?.topic && row[3] !== config.topic) return false;
      if (config?.level && row[4] !== config.level) return false;

      return true;
    });

    // 2. Xử lý riêng cho trường hợp "Luyện câu sai"
    if (type === 'wrong') {
      if (!studentId) {
        return NextResponse.json({ success: false, error: 'Thiếu studentId để luyện câu sai' }, { status: 400 });
      }
      
      // Đọc sheet USER_WRONG (Giả định cột: StudentID, QuestionID, Timestamp)
      const wrongRows = await readSheet('USER_WRONG!A:C');
      const wrongQuestionIds = new Set(
        wrongRows.slice(1)
          .filter(r => r[0] === studentId)
          .map(r => r[1])
      );

      // Chỉ giữ lại những câu học sinh đã làm sai
      filteredQuestions = filteredQuestions.filter(row => wrongQuestionIds.has(row[0]));
    }

    // 3. Xáo trộn và giới hạn số lượng câu hỏi
    filteredQuestions = shuffleArray(filteredQuestions);
    if (config?.limit && config.limit > 0) {
      filteredQuestions = filteredQuestions.slice(0, config.limit);
    }

    // 4. Map dữ liệu trả về cho Client (ẨN ĐÁP ÁN ĐÚNG VÀ GIẢI THÍCH)
    const questions = filteredQuestions.map(row => ({
      id: row[0],
      subject: row[1],
      grade: row[2],
      topic: row[3],
      level: row[4],
      question: row[5],
      options: {
        A: row[6],
        B: row[7],
        C: row[8],
        D: row[9],
      },
      imageUrl: row[12] || null,
    }));

    // Tính toán thời gian (ví dụ: 1 phút / 1 câu)
    const duration = questions.length * 60;

    return NextResponse.json({
      success: true,
      data: {
        examId: `EXAM_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        type,
        duration,
        questions,
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Lỗi server' },
      { status: 500 }
    );
  }
}
