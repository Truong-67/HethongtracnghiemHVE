import { NextResponse } from 'next/server';
import { readSheet } from '@/lib/sheets';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    // 1. Thống kê Học sinh
    if (type === 'student') {
      const studentId = searchParams.get('studentId');
      if (!studentId) {
        return NextResponse.json({ success: false, error: 'Thiếu studentId' }, { status: 400 });
      }

      // Đọc sheet RESULTS (ExamID, StudentID, Name, Date, Score, CorrectCount, TimeSpent)
      const resultsRows = await readSheet('RESULTS!A:G');
      const studentResults = resultsRows.slice(1).filter(r => r[1] === studentId);

      const totalExamsTaken = studentResults.length;
      const averageScore = totalExamsTaken > 0
        ? studentResults.reduce((acc, r) => acc + parseFloat(r[4] || '0'), 0) / totalExamsTaken
        : 0;

      // Lấy 5 bài thi gần nhất
      const recentResults = studentResults.slice(-5).map(r => ({
        examId: r[0],
        date: r[3],
        score: parseFloat(r[4] || '0'),
        correctCount: parseInt(r[5] || '0', 10),
        timeSpent: parseInt(r[6] || '0', 10),
      })).reverse(); // Đảo ngược để bài mới nhất lên đầu

      return NextResponse.json({
        success: true,
        data: {
          studentInfo: {
            id: studentId,
            name: studentResults.length > 0 ? studentResults[0][2] : 'Unknown',
          },
          overview: {
            totalExamsTaken,
            averageScore: Number(averageScore.toFixed(2)),
          },
          recentResults
        }
      });
    }

    // 2. Thống kê Đề thi
    if (type === 'exam') {
      const examId = searchParams.get('examId');
      if (!examId) {
        return NextResponse.json({ success: false, error: 'Thiếu examId' }, { status: 400 });
      }

      const resultsRows = await readSheet('RESULTS!A:G');
      const examResults = resultsRows.slice(1).filter(r => r[0] === examId);

      const totalParticipants = examResults.length;
      let totalScore = 0;
      let highestScore = 0;
      let lowestScore = 10;

      examResults.forEach(r => {
        const score = parseFloat(r[4] || '0');
        totalScore += score;
        if (score > highestScore) highestScore = score;
        if (score < lowestScore) lowestScore = score;
      });

      if (totalParticipants === 0) lowestScore = 0;

      return NextResponse.json({
        success: true,
        data: {
          examInfo: { id: examId },
          overview: {
            totalParticipants,
            averageScore: totalParticipants > 0 ? Number((totalScore / totalParticipants).toFixed(2)) : 0,
            highestScore,
            lowestScore
          }
        }
      });
    }

    return NextResponse.json({ success: false, error: 'Loại thống kê không hợp lệ' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Lỗi server' },
      { status: 500 }
    );
  }
}
