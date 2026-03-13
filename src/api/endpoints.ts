/**
 * API Endpoints Configuration
 * Centralized endpoint constants
 */

export const API_ENDPOINTS = {
    // Users
    USERS: {
        BASE: '/users',
        BY_ID: (id: string) => `/users/${id}`,
        BY_ZALO_ID: (zaloId: string) => `/users/zalo/${zaloId}`,
        CREATE: '/users',
        UPDATE: (id: string) => `/users/${id}`,
        DELETE: (id: string) => `/users/${id}`,
    },

    // Courses
    COURSES: {
        BASE: '/courses',
        BY_ID: (id: string) => `/courses/${id}`,
        TOPICS: (courseId: string) => `/courses/${courseId}/topics`,
    },

    // Topics
    TOPICS: {
        BASE: '/topics',
        BY_ID: (id: string) => `/topics/${id}`,
        LESSONS: (topicId: string) => `/topics/${topicId}/lessons`,
    },

    // Exams
    EXAMS: {
        BASE: '/exams',
        BY_ID: (id: string) => `/exams/${id}`,
        SUBMIT: (examId: string) => `/exams/${examId}/submit`,
    },

    // Exam History
    EXAM_HISTORY: {
        BASE: '/exam-history',
        BY_USER: (userId: string) => `/exam-history/user/${userId}`,
    },

    // Flashcards
    FLASHCARDS: {
        SETS: '/flashcard-sets',
        SET_BY_ID: (setId: string) => `/flashcard-sets/${setId}`,
        CARDS: (setId: string) => `/flashcard-sets/${setId}/cards`,
    },

    // Dictionary
    DICTIONARY: {
        BASE: '/dictionary',
        SEARCH: '/dictionary/search',
        BY_ID: (termId: string) => `/dictionary/${termId}`,
    },

    // AI Chatbot
    CHAT: {
        SEND: '/chat/',
    },
} as const;

export default API_ENDPOINTS;
