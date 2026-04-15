import { NextResponse } from 'next/server';
import { readSheet } from '@/lib/sheets';

export async function GET() {
  try {
    // Đọc dữ liệu từ sheet QUESTIONS. 
    // Cấu trúc cột giả định: ID, Subject, Grade, Topic, Level, Question, A, B, C, D, Correct, Explanation, ImageURL, Active
    const rows = await readSheet('QUESTIONS!A:N');
    
    if (rows.length === 0) {
      throw new Error('Không tìm thấy dữ liệu câu hỏi');
    }

    const dataRows = rows.slice(1); // Bỏ qua dòng header

    const subjects = new Set<string>();
    const grades = new Set<string>();
    const topics = new Set<string>();
    const levels = new Set<string>();

    dataRows.forEach(row => {
      const active = row[13];
      // Chỉ lấy filter từ các câu hỏi đang Active
      if (active !== 'TRUE' && active !== 'true') return;

      if (row[1]) subjects.add(row[1]); // Subject
      if (row[2]) grades.add(row[2]);   // Grade
      if (row[3]) topics.add(row[3]);   // Topic
      if (row[4]) levels.add(row[4]);   // Level
    });

    return NextResponse.json({
      success: true,
      data: {
        subjects: Array.from(subjects),
        grades: Array.from(grades),
        topics: Array.from(topics),
        levels: Array.from(levels),
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Lỗi server' },
      { status: 500 }
    );
  }
}
