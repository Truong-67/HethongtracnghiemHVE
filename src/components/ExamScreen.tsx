import React, { useState, useEffect } from 'react';
import { ExamData } from '../types';

interface ExamScreenProps {
  examData: ExamData;
  studentId: string;
  studentName: string;
  onSubmit: (result: any) => void;
}

export default function ExamScreen({ examData, studentId, studentName, onSubmit }: ExamScreenProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(examData.duration);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleSelect = (questionId: string, option: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const formattedAnswers = examData.questions.map(q => ({
      questionId: q.id,
      selectedOption: answers[q.id] || null
    }));

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: examData.examId,
          studentId,
          studentName,
          timeSpent: examData.duration - timeLeft,
          answers: formattedAnswers
        })
      });
      const data = await res.json();
      if (data.success) {
        onSubmit(data.data);
      } else {
        alert('Lỗi nộp bài: ' + data.error);
        setIsSubmitting(false);
      }
    } catch (err) {
      alert('Lỗi kết nối khi nộp bài');
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6">
      {/* Cột câu hỏi */}
      <div className="flex-1 space-y-6">
        {examData.questions.map((q, index) => (
          <div key={q.id} id={`q-${q.id}`} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">
              Câu {index + 1}: {q.question}
            </h3>
            {q.imageUrl && (
              <img src={q.imageUrl} alt="Question" className="max-w-full h-auto mb-4 rounded" />
            )}
            <div className="space-y-2">
              {Object.entries(q.options).map(([key, value]) => (
                <label 
                  key={key} 
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    answers[q.id] === key ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50 border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={key}
                    checked={answers[q.id] === key}
                    onChange={() => handleSelect(q.id, key)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-3 text-gray-700 font-medium">{key}.</span>
                  <span className="ml-2 text-gray-600">{value}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Cột Sidebar (Timer & Bảng đáp án) */}
      <div className="w-full md:w-72 shrink-0">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
          <div className="text-center mb-6">
            <div className="text-sm text-gray-500 mb-1">Thời gian còn lại</div>
            <div className={`text-3xl font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-gray-800'}`}>
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mb-6">
            {examData.questions.map((q, index) => (
              <a 
                key={q.id}
                href={`#q-${q.id}`}
                className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                  answers[q.id] 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </a>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            {isSubmitting ? 'Đang nộp bài...' : 'Nộp bài'}
          </button>
        </div>
      </div>
    </div>
  );
}
