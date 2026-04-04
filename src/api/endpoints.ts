/**
 * API Endpoints Configuration
 * Centralized endpoint constants
 */

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    // AUTH API v0
    LOGIN: "/auth/login",

    //  AUTH API v1
    ZALO_LOGIN: "/v1/auth/zalo-login",
    REFRESH_TOKEN: "/v1/auth/refresh-token",
    LOGOUT: "/v1/auth/logout",
    ME: "/v1/auth/me",
    HEALTH: "/v1/auth/health",
  },

  // Users
  USERS: {
    //  USERS API v0
    BASE: "/users",
    PROFILE: "/users/profile",
    BY_ID: (id: string) => `/users/${id}`,
    BY_ZALO_ID: (zaloId: string) => `/users/zalo/${zaloId}`,
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,

    //  USERS API v1
    // BASE: "/v1/users",
    // ME: "/v1/users/me",
    // PROFILE: "/v1/users/me", // Alias for backward compatibility
    // UPDATE: "/v1/users/me",
  },

  // Courses
  COURSES: {
    BASE: "/courses",
    BY_ID: (id: string) => `/courses/${id}`,
    TOPICS: (courseId: string) => `/courses/${courseId}/topics`,
  },

  // Topics
  TOPICS: {
    BASE: "/topics",
    BY_ID: (id: string) => `/topics/${id}`,
    LESSONS: (topicId: string) => `/topics/${topicId}/lessons`,
  },

  // Questions (MongoDB)
  QUESTIONS: {
    BASE: "/questions",
    BY_ID: (id: string) => `/questions/${id}`,
    BY_CATEGORY: (category: string) => `/questions?category=${category}`,
  },

  // Exams
  EXAMS: {
    BASE: "/exams",
    BY_ID: (id: string) => `/exams/${id}`,
    SUBMIT: "/exams/submit",
    STATISTICS: "/exams/statistics",
    HISTORY: "/exams/history",
    HISTORY_BY_EXAM: (examId: string) => `/exams/${examId}/history`,
    HISTORY_DETAIL: (historyId: string) => `/exams/history/${historyId}`,
  },

  // Flashcards
  FLASHCARDS: {
    SETS: "/flashcard-sets",
    SET_BY_ID: (setId: string) => `/flashcard-sets/${setId}`,
    CARDS: (setId: string) => `/flashcard-sets/${setId}/cards`,
  },

  // Dictionary
  DICTIONARY: {
    BASE: "/dictionaries",
    SEARCH: "/dictionaries/search",
    BY_ID: (termId: string) => `/dictionaries/${termId}`,
  },

  // AI Chatbot
  CHAT: {
    SEND: "/chat/",
  },

  // Essays
  ESSAYS: {
    BASE: "/essays",
    BY_ID: (id: string) => `/essays/${id}`,
    BY_CATEGORY: (category: string) => `/essays?category=${category}`,
  },

  // Announcements
  ANNOUNCEMENTS: {
    ACTIVE: "/announcements/active",
  },
} as const;

export default API_ENDPOINTS;
