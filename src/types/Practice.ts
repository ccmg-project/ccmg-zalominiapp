export interface PracticeOption {
  key: string;
  text: string;
  isCorrect: boolean;
  audioKey?: string; // Optional audio key for S3
}

export interface PracticeQuestion {
  questionId: string;
  originalQuestionId?: string; // ID câu hỏi gốc để gọi API lấy audio/detail
  content: string;
  options: PracticeOption[];
  explanation?: string;
  audioKey?: string; // S3 audio key cho câu hỏi chính trong phần Luyện tập
  audioPresignedUrl?: string; // URL audio đã ký phát trực tiếp
}
