import {
    UserModel,
    Course,
    Topic,
    Exam,
    ExamHistory,
    DictionaryTerm,
    FlashcardSet,
    FlashcardCard,
    FlashcardProgress,
} from '../types/models';

export const mockUser: UserModel = {
    uid: 'user_12345',
    zaloId: 'zalo_12345',
    userName: 'Nguyen Van A',
    email: 'nguyenvana@example.com',
    bod: new Date('1995-05-15'),
    gender: 'Male',
};

export const mockCourses: Course[] = [
    {
        id: 'course_001',
        name: 'Introduction to Programming',
        createdAt: new Date('2023-01-01'),
    },
    {
        id: 'course_002',
        name: 'Advanced Mathematics',
        createdAt: new Date('2023-02-15'),
    },
];

export const mockTopics: Topic[] = [
    {
        id: 'topic_001',
        name: 'Variables and Data Types',
        doc: {
            title: 'Variables and Data Types',
            content: 'Variables are containers for storing data values.'
        },
        createdAt: new Date('2023-01-02'),
        courseId: 'course_001',
    },
    {
        id: 'topic_002',
        name: 'Control Structures',
        doc: {
            title: 'Control Structures',
            content: 'If-else statements and loops.'
        },
        createdAt: new Date('2023-01-05'),
        courseId: 'course_001',
    },
];

export const mockExams: Exam[] = [
    {
        id: 'exam_001',
        name: 'Midterm Exam',
        courseId: 'course_001',
        questions: {
            q1: {
                id: 'q1',
                text: 'What is 2+2?',
                type: 'multiple-choice',
                options: ['3', '4', '5'],
                correctAnswer: '4',
                points: 5
            },
            q2: {
                id: 'q2',
                text: 'Type of "Hello"?',
                type: 'multiple-choice',
                options: ['int', 'string', 'bool'],
                correctAnswer: 'string',
                points: 5
            },
        },
        durationMinutes: 60,
    },
];

export const mockExamHistory: ExamHistory[] = [
    {
        id: 'hist_001',
        userId: 'user_12345',
        examId: 'exam_001',
        submissionTime: new Date('2023-03-10T10:00:00'),
        score: 85,
        correctCount: 17,
        totalQuestions: 20,
        timeTakenSeconds: 3400,
    },
];

export const mockDictionary: DictionaryTerm[] = [
    {
        id: 'term_001',
        term: 'Algorithm',
        definition: 'A process or set of rules to be followed in calculations or other problem-solving operations.',
    },
    {
        id: 'term_002',
        term: 'Variable',
        definition: 'A data item that may take on more than one value during the runtime of a program.',
    },
];

export const mockFlashcardSets: FlashcardSet[] = [
    {
        id: 'set_001',
        title: 'English Vocabulary',
        subtitle: 'Common words for beginners',
        difficulty: 'Easy',
        creatorId: '',
        isPublic: true,
    },
];

export const mockFlashcardCards: FlashcardCard[] = [
    {
        id: 'card_001',
        question: 'Apple',
        answer: 'Quả táo',
    },
    {
        id: 'card_002',
        question: 'Hello',
        answer: 'Xin chào',
    },
];

export const mockFlashcardProgress: FlashcardProgress = {
    isCompleted: false,
    isMarked: true,
};
