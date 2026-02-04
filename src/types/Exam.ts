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
    answers: {
        A: string;
        B: string;
        C: string;
        D: string;
    };
    correctIndex: string; // "A", "B", "C", or "D"
    explanation?: string;
    youtubeLink?: string;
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
    isCompleted: boolean;
}

/**
 * Exam result after submission
 */
export interface IExamResult {
    examId: string;
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    incorrectAnswers: number;
    timeTaken: number; // in seconds
    answers: Record<string, string>; // questionId -> selected answer
    submittedAt: Date;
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