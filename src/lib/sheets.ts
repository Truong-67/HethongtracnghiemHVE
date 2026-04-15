import { google } from 'googleapis';

// Lấy thông tin xác thực từ biến môi trường
const CLIENT_EMAIL = process.env.GOOGLE_SHEETS_CLIENT_EMAIL || '';
// Xử lý lỗi xuống dòng trong private key khi lưu trên Vercel
const PRIVATE_KEY = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, '\n') || '';
const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '';

/**
 * Khởi tạo Google Sheets Client
 */
export const getSheetsClient = () => {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: CLIENT_EMAIL,
      private_key: PRIVATE_KEY,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
};

/**
 * Đọc toàn bộ dữ liệu từ một Sheet (hoặc Range)
 * @param sheetName Tên sheet (ví dụ: 'QUESTIONS' hoặc 'QUESTIONS!A:N')
 */
export async function readSheet(sheetName: string): Promise<any[][]> {
  try {
    const sheets = getSheetsClient();
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: sheetName,
    });
    return response.data.values || [];
  } catch (error) {
    console.error(`Error reading sheet [${sheetName}]:`, error);
    throw new Error(`Không thể đọc dữ liệu từ sheet ${sheetName}`);
  }
}

/**
 * Thêm dữ liệu vào dòng cuối cùng của Sheet
 * @param sheetName Tên sheet (ví dụ: 'RESULTS')
 * @param data Mảng dữ liệu 1 chiều (1 dòng) hoặc 2 chiều (nhiều dòng)
 */
export async function appendRow(sheetName: string, data: any[] | any[][]) {
  try {
    const sheets = getSheetsClient();
    // Tự động bọc thành mảng 2 chiều nếu truyền vào mảng 1 chiều
    const values = Array.isArray(data[0]) ? data : [data];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: sheetName,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values },
    });
  } catch (error) {
    console.error(`Error appending row to [${sheetName}]:`, error);
    throw new Error('Không thể ghi dữ liệu vào Google Sheets');
  }
}

/**
 * Cập nhật dữ liệu của một dòng cụ thể
 * @param sheetName Tên sheet (ví dụ: 'QUESTIONS')
 * @param rowIndex Số thứ tự dòng trên Google Sheet (bắt đầu từ 1)
 * @param data Mảng dữ liệu mới cần cập nhật
 */
export async function updateRow(sheetName: string, rowIndex: number, data: any[]) {
  try {
    const sheets = getSheetsClient();
    // Giả sử cập nhật bắt đầu từ cột A. Ví dụ: QUESTIONS!A5
    const range = `${sheetName}!A${rowIndex}`;
    
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [data],
      },
    });
  } catch (error) {
    console.error(`Error updating row ${rowIndex} in [${sheetName}]:`, error);
    throw new Error('Không thể cập nhật dữ liệu trên Google Sheets');
  }
}
