import React, { useState } from 'react';
import FilterPanel from './components/FilterPanel';
import ExamScreen from './components/ExamScreen';
import ResultScreen from './components/ResultScreen';
import Dashboard from './components/Dashboard';
import { ExamData, ExamResult } from './types';

type ViewState = 'home' | 'exam' | 'result';

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Giả lập ID học sinh đang đăng nhập
  const studentId = 'HS12345';
  const studentName = 'Nguyễn Văn A';

  const handleStartExam = async (config: any, type: 'exam' | 'practice' | 'wrong') => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, studentId, config })
      });
      const data = await res.json();
      
      if (data.success) {
        setExamData(data.data);
        setView('exam');
      } else {
        alert('Lỗi tạo đề thi: ' + data.error);
      }
    } catch (err) {
      alert('Không thể kết nối đến server');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitExam = (examResult: ExamResult) => {
    setResult(examResult);
    setView('result');
  };

  const handleBackToHome = () => {
    setExamData(null);
    setResult(null);
    setView('home');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleBackToHome}>
            <div className="w-8 h-8 bg-blue-600 text-white rounded flex items-center justify-center font-bold text-xl">
              Q
            </div>
            <h1 className="text-xl font-bold text-gray-800 hidden sm:block">Quiz Practice System</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-600">Xin chào, <span className="font-semibold">{studentName}</span></div>
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold">
              A
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {view === 'home' && (
          <>
            <Dashboard studentId={studentId} />
            {isGenerating ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Đang khởi tạo đề thi...</p>
              </div>
            ) : (
              <FilterPanel onStart={handleStartExam} studentId={studentId} />
            )}
          </>
        )}

        {view === 'exam' && examData && (
          <ExamScreen 
            examData={examData} 
            studentId={studentId} 
            studentName={studentName}
            onSubmit={handleSubmitExam} 
          />
        )}

        {view === 'result' && result && (
          <ResultScreen 
            result={result} 
            onBack={handleBackToHome} 
          />
        )}
      </main>
    </div>
  );
}
