/**
 * API Endpoints Configuration
 * Centralized endpoint constants
 */

export const API_ENDPOINTS = {
    // Authentication
    AUTH: {
        LOGIN: '/auth/login',
        HEALTH: '/auth/health',
    },

    // Users
    USERS: {
        BASE: '/users',
        PROFILE: '/users/profile',
        BY_ID: (id: string) => `/users/${id}`,
        BY_ZALO_ID: (zaloId: string) => `/users/zalo/${zaloId}`,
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

    // Questions (MongoDB)
    QUESTIONS: {
        BASE: '/questions',
        BY_ID: (id: string) => `/questions/${id}`,
        BY_CATEGORY: (category: string) => `/questions?category=${category}`,
    },

    // Exams
    EXAMS: {
        BASE: '/exams',
        BY_ID: (id: string) => `/exams/${id}`,
        SUBMIT: '/exams/submit',
        STATISTICS: '/exams/statistics',
        HISTORY: '/exams/history',
        HISTORY_BY_EXAM: (examId: string) => `/exams/${examId}/history`,
        HISTORY_DETAIL: (historyId: string) => `/exams/history/${historyId}`,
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

    // Essays
    ESSAYS: {
        BASE: '/essays',
        BY_ID: (id: string) => `/essays/${id}`,
        BY_CATEGORY: (category: string) => `/essays?category=${category}`,
    },
} as const;

export default API_ENDPOINTS;
