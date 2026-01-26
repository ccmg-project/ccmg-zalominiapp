export interface ExamHistory {
    id: string;
    userId: string;
    examId: string;
    submissionTime: Date;
    score: number;
    correctCount: number;
    totalQuestions: number;
    timeTakenSeconds: number;
}
