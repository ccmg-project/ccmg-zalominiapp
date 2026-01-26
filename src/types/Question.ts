/**
 * Interface cho câu hỏi trong bài thi
 */
export interface Question {
    id: string;
    text: string;
    type: 'multiple-choice' | 'true-false' | 'essay';
    options?: string[];
    correctAnswer?: string | string[];
    points: number;
    explanation?: string;
}

/**
 * Type cho collection của questions
 */
export type QuestionMap = Record<string, Question>;
