export interface IExam {
    id: string;
    name: string;
    courseId: string;
    questions: Record<string, IQuestion>;
    durationMinutes: number;
}

export interface IQuestion {
    id: string;
    content: string;
    options: string[];
    correctOption?: string;
}

/**
 * Exam list item for displaying in exam list page
 */
export interface IExamListItem {
    id: string;
    name: string;
    courseId: string;
    questionCount: number;
    durationMinutes: number;
    isCompleted?: boolean;
}

/**
 * Exam submission payload
 */
export interface IExamSubmission {
    examId: string;
    answers: Record<string, string>; // questionId -> selectedOption
    timeTaken: number; // in seconds
}

/**
 * Exam result response from backend
 */
export interface IExamResult {
    examId: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    answers: Array<{
        questionId: string;
        questionContent: string;
        userAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
    }>;
}