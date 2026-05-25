export interface PracticeOption {
  key: string;
  text: string;
  isCorrect: boolean;
}

export interface PracticeQuestion {
  questionId: string;
  content: string;
  options: PracticeOption[];
  explanation?: string;
}
