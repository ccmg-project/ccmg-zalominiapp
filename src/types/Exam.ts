import { QuestionMap } from './Question';

export interface Exam {
    id: string;
    name: string;
    courseId: string;
    questions: QuestionMap;
    durationMinutes: number;
}
