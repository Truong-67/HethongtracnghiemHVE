import { NextResponse } from 'next/server';
import { readSheet } from '@/lib/sheets';

export async function GET() {
  try {
    // Giả sử sheet CONFIG có 2 cột: Cột A là Key, Cột B là Value
    const rows = await readSheet('CONFIG!A:B');
    
    const config: Record<string, string> = {};
    // Bỏ qua dòng tiêu đề (nếu có) và map dữ liệu
    rows.forEach(row => {
      if (row[0] && row[1]) {
        config[row[0]] = row[1];
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        appName: config['APP_NAME'] || 'Hệ thống Luyện thi Trắc nghiệm',
        version: config['VERSION'] || '2.0.0',
        maintenanceMode: config['MAINTENANCE_MODE'] === 'true',
        contactEmail: config['CONTACT_EMAIL'] || 'support@example.com'
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Lỗi server' },
      { status: 500 }
    );
  }
}
