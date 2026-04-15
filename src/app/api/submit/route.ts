import { NextResponse } from 'next/server';
import { readSheet, appendRow } from '@/lib/sheets';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { examId, studentId, studentName, timeSpent, answers } = body;

    if (!examId || !studentId || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ success: false, error: 'Dữ liệu không hợp lệ' }, { status: 400 });
    }

    // 1. Đọc ngân hàng câu hỏi để lấy đáp án chuẩn
    const rows = await readSheet('QUESTIONS!A:N');
    const dataRows = rows.slice(1);
    
    // Tạo Map để tra cứu câu hỏi nhanh theo ID
    const questionMap = new Map(dataRows.map(r => [r[0], r]));

    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    const details = [];
    const wrongQuestionsToSave: any[][] = [];

    // 2. Chấm điểm từng câu
    for (const ans of answers) {
      const qRow = questionMap.get(ans.questionId);
      if (!qRow) continue;

      const correctOpt = qRow[10]; // Cột Correct
      const isCorrect = ans.selectedOption === correctOpt;

      if (!ans.selectedOption) {
        skippedCount++;
      } else if (isCorrect) {
        correctCount++;
      } else {
        wrongCount++;
        // Chuẩn bị dữ liệu ghi vào USER_WRONG (StudentID, QuestionID, Timestamp)
        wrongQuestionsToSave.push([studentId, ans.questionId, new Date().toISOString()]);
      }

      // Đưa vào chi tiết kết quả trả về cho học sinh
      details.push({
        id: qRow[0],
        question: qRow[5],
        options: { A: qRow[6], B: qRow[7], C: qRow[8], D: qRow[9] },
        correct: correctOpt,
        explanation: qRow[11],
        selectedOption: ans.selectedOption,
        isCorrect
      });
    }

    const totalQuestions = answers.length;
    // Thang điểm 10
    const score = totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 10).toFixed(2)) : 0;

    // 3. Lưu kết quả vào sheet RESULTS (ExamID, StudentID, Name, Date, Score, CorrectCount, TimeSpent)
    await appendRow('RESULTS!A:G', [
      examId, 
      studentId, 
      studentName || 'Unknown', 
      new Date().toISOString(), 
      score, 
      correctCount, 
      timeSpent
    ]);

    // 4. Lưu câu sai vào sheet USER_WRONG
    if (wrongQuestionsToSave.length > 0) {
      await appendRow('USER_WRONG!A:C', wrongQuestionsToSave);
    }

    return NextResponse.json({
      success: true,
      data: {
        score,
        totalQuestions,
        correctCount,
        wrongCount,
        skippedCount,
        details
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Lỗi server' },
      { status: 500 }
    );
  }
}
