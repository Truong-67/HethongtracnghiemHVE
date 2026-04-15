export interface Question {
  id: string;
  subject: string;
  grade: string;
  topic: string;
  level: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  imageUrl?: string | null;
}

export interface ExamData {
  examId: string;
  type: string;
  duration: number;
  questions: Question[];
}

export interface GradedQuestion extends Question {
  correct: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
  isCorrect: boolean;
}

export interface ExamResult {
  score: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  details: GradedQuestion[];
}

export interface FilterOptions {
  subjects: string[];
  grades: string[];
  topics: string[];
  levels: string[];
}
