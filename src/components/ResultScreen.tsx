import React from 'react';
import { ExamResult } from '../types';

interface ResultScreenProps {
  result: ExamResult;
  onBack: () => void;
}

export default function ResultScreen({ result, onBack }: ResultScreenProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Tổng quan kết quả */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Kết quả bài làm</h2>
        <div className="text-6xl font-black text-blue-600 mb-6">{result.score.toFixed(2)}</div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-gray-500 mb-1">Tổng số câu</div>
            <div className="text-xl font-semibold text-gray-800">{result.totalQuestions}</div>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="text-green-600 mb-1">Số câu đúng</div>
            <div className="text-xl font-semibold text-green-700">{result.correctCount}</div>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <div className="text-red-600 mb-1">Số câu sai</div>
            <div className="text-xl font-semibold text-red-700">{result.wrongCount}</div>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg">
            <div className="text-yellow-600 mb-1">Chưa làm</div>
            <div className="text-xl font-semibold text-yellow-700">{result.skippedCount}</div>
          </div>
        </div>

        <button 
          onClick={onBack}
          className="mt-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
        >
          Về trang chủ
        </button>
      </div>

      {/* Chi tiết từng câu */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800 px-2">Chi tiết đáp án</h3>
        {result.details.map((q, index) => (
          <div 
            key={q.id} 
            className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${
              q.isCorrect ? 'border-green-500' : (q.selectedOption ? 'border-red-500' : 'border-yellow-500')
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <h4 className="font-semibold text-gray-800">
                Câu {index + 1}: {q.question}
              </h4>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                q.isCorrect ? 'bg-green-100 text-green-700' : (q.selectedOption ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700')
              }`}>
                {q.isCorrect ? 'Đúng' : (q.selectedOption ? 'Sai' : 'Bỏ qua')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {Object.entries(q.options).map(([key, value]) => {
                let bgColor = 'bg-gray-50';
                let borderColor = 'border-gray-200';
                
                if (key === q.correct) {
                  bgColor = 'bg-green-50';
                  borderColor = 'border-green-500';
                } else if (key === q.selectedOption && !q.isCorrect) {
                  bgColor = 'bg-red-50';
                  borderColor = 'border-red-500';
                }

                return (
                  <div key={key} className={`p-3 border rounded-lg ${bgColor} ${borderColor}`}>
                    <span className="font-medium mr-2">{key}.</span>
                    {value}
                  </div>
                );
              })}
            </div>

            {q.explanation && (
              <div className="mt-4 p-4 bg-blue-50 text-blue-800 rounded-lg text-sm">
                <span className="font-bold mr-2">Giải thích:</span>
                {q.explanation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
