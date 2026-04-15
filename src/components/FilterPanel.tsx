import React, { useState, useEffect } from 'react';
import { FilterOptions } from '../types';

interface FilterPanelProps {
  onStart: (config: any, type: 'exam' | 'practice' | 'wrong') => void;
  studentId: string;
}

export default function FilterPanel({ onStart, studentId }: FilterPanelProps) {
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('');
  const [limit, setLimit] = useState(40);
  const [examType, setExamType] = useState<'exam' | 'practice' | 'wrong'>('practice');

  useEffect(() => {
    fetch('/api/filter')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setOptions(data.data);
        } else {
          setError(data.error || 'Lỗi tải bộ lọc');
        }
      })
      .catch(err => setError('Không thể kết nối đến server'))
      .finally(() => setLoading(false));
  }, []);

  const handleStart = () => {
    onStart({ subject, grade, topic, level, limit }, examType);
  };

  if (loading) return <div className="p-4 text-center">Đang tải cấu hình...</div>;
  if (error) return <div className="p-4 text-center text-red-500">{error}</div>;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Thiết lập bài tập</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chế độ</label>
          <select 
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={examType} 
            onChange={(e) => setExamType(e.target.value as any)}
          >
            <option value="practice">Luyện tập tự do</option>
            <option value="exam">Thi thử</option>
            <option value="wrong">Luyện câu sai</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số lượng câu</label>
          <input 
            type="number" 
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={limit} 
            onChange={(e) => setLimit(Number(e.target.value))}
            min={5} max={100}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Môn học</label>
          <select className="w-full p-2 border border-gray-300 rounded-lg" value={subject} onChange={e => setSubject(e.target.value)}>
            <option value="">-- Tất cả --</option>
            {options?.subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lớp</label>
          <select className="w-full p-2 border border-gray-300 rounded-lg" value={grade} onChange={e => setGrade(e.target.value)}>
            <option value="">-- Tất cả --</option>
            {options?.grades.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chuyên đề</label>
          <select className="w-full p-2 border border-gray-300 rounded-lg" value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="">-- Tất cả --</option>
            {options?.topics.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ</label>
          <select className="w-full p-2 border border-gray-300 rounded-lg" value={level} onChange={e => setLevel(e.target.value)}>
            <option value="">-- Tất cả --</option>
            {options?.levels.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <button 
        onClick={handleStart}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
      >
        Bắt đầu làm bài
      </button>
    </div>
  );
}
