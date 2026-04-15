import React, { useState, useEffect } from 'react';

interface DashboardProps {
  studentId: string;
}

export default function Dashboard({ studentId }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/dashboard?type=student&studentId=${studentId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setStats(data.data);
      })
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) return <div className="p-4 text-center">Đang tải thống kê...</div>;
  if (!stats) return <div className="p-4 text-center text-gray-500">Chưa có dữ liệu thống kê</div>;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-4xl mx-auto mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Thống kê học tập: {stats.studentInfo.name}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="p-4 bg-blue-50 rounded-xl">
          <div className="text-blue-600 text-sm font-medium mb-1">Tổng số bài đã làm</div>
          <div className="text-3xl font-bold text-blue-700">{stats.overview.totalExamsTaken}</div>
        </div>
        <div className="p-4 bg-green-50 rounded-xl">
          <div className="text-green-600 text-sm font-medium mb-1">Điểm trung bình</div>
          <div className="text-3xl font-bold text-green-700">{stats.overview.averageScore}</div>
        </div>
        <div className="p-4 bg-purple-50 rounded-xl">
          <div className="text-purple-600 text-sm font-medium mb-1">Xếp loại</div>
          <div className="text-3xl font-bold text-purple-700">
            {stats.overview.averageScore >= 8 ? 'Giỏi' : stats.overview.averageScore >= 6.5 ? 'Khá' : 'Trung bình'}
          </div>
        </div>
      </div>

      {stats.recentResults && stats.recentResults.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">Lịch sử làm bài gần đây</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-3 border-b">Mã đề</th>
                  <th className="p-3 border-b">Ngày làm</th>
                  <th className="p-3 border-b">Điểm số</th>
                  <th className="p-3 border-b">Số câu đúng</th>
                  <th className="p-3 border-b">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentResults.map((r: any, idx: number) => (
                  <tr key={idx} className="border-b hover:bg-gray-50">
                    <td className="p-3 text-sm font-medium text-blue-600">{r.examId}</td>
                    <td className="p-3 text-sm text-gray-600">{new Date(r.date).toLocaleDateString('vi-VN')}</td>
                    <td className="p-3 text-sm font-bold text-gray-800">{r.score}</td>
                    <td className="p-3 text-sm text-gray-600">{r.correctCount}</td>
                    <td className="p-3 text-sm text-gray-600">{Math.floor(r.timeSpent / 60)} phút</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
