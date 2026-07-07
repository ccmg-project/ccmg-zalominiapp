export interface IExam {
  id: string;
  name: string;
  courseId: string;
  questions: Record<string, IQuestion>;
  durationSeconds: number;
  category?: string;
}

export interface IQuestion {
  id: string;
  content: string;
  answers: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctIndex: string; // "A", "B", "C", or "D"
  explanation?: string;
  youtubeLink?: string;
  audioKey?: string;    // S3 key của file audio (nếu có)
  audioUrl?: string;    // Tích hợp phát Audio
  optionAudioKeys?: Record<string, string>; // Bảng ánh xạ audioKey cho từng đáp án A, B, C, D
  audioPresignedUrl?: string; // URL audio đã ký phát trực tiếp
  displayOrder?: string[]; // Used for shuffling answers locally
}

/**
 * Exam list item for displaying in exam list page
 */
export interface IExamListItem {
  id: string;
  name: string;
  courseId: string;
  questionCount: number;
  durationSeconds: number;
  isCompleted: boolean;
  category: string;
}

/**
 * Exam submission data from user
 */
export interface IExamSubmission {
  examId: string;
  userAnswers: Array<{
    questionId: string;
    chosenOption: string;
    displayOrder?: string[];
  }>;
  correctCount: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  questionOrder?: string[];
  startedAt?: string;
  submittedAt?: string;
}

/**
 * Exam result after submission
 */
export interface IExamResult {
  examId: string;
  examName?: string;
  historyId?: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  correctQuestions?: number;
  correctCount?: number;
  timeTakenSeconds?: number;
  timeSpent?: number;
  answers: Array<{
    questionId: string;
    questionContent: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation?: string;
  }>;
}

/**
 * Exam history item
 */
export interface IExamHistory {
  id: string;
  examId: string;
  examName: string;
  courseId: string;
  userId: string;
  result: IExamResult;
  createdAt: Date;
}

/**
 * Statistics for exam history
 */
export interface IExamHistoryStatistics {
  totalExams: number;
  averageScore: number;
  passRate: number;
}

/**
 * Raw API types
 */
export interface IRawOption {
  key: string;
  text: string;
  isCorrect: boolean;
}

export interface IRawQuestion {
  _id: string;
  order: number;
  questionId: {
    _id: string;
    content: string;
    options: IRawOption[];
    category: string;
    explanation: string;
    audioUrl?: string;
  };
}

export interface IRawExam {
  _id: string;
  name: string;
  category: string;
  time: number; // minutes
  questions: IRawQuestion[];
  createdAt: string;
  updatedAt: string;
}
