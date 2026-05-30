export interface PracticeOption {
  key: string;
  text: string;
  isCorrect: boolean;
  audioKey?: string; // Optional audio key for S3
}

export interface PracticeQuestion {
  questionId: string;
  content: string;
  options: PracticeOption[];
  explanation?: string;
  audioKey?: string; // S3 audio key cho câu hỏi chính trong phần Luyện tập
}
