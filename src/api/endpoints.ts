/**
 * API Endpoints Configuration
 * Centralized endpoint constants
 */

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    // AUTH API v1 (NestJS)
    LOGIN: "/v1/auth/login",
    REGISTER: "/v1/auth/register",
    ZALO_LOGIN: "/v1/auth/zalo-login",
    REFRESH_TOKEN: "/v1/auth/refresh-token",
    LOGOUT: "/v1/auth/logout",
    ME: "/v1/auth/me",
    HEALTH: "/v1/auth/health",
  },

  // Users
  USERS: {
    BASE: "/v1/users",
    ME: "/v1/auth/me", // Server uses /v1/auth/me for current user
    PROFILE: "/v1/auth/me",
    UPDATE: "/v1/users/me", // Server uses PATCH /v1/users/me
    BY_ID: (id: string) => `/v1/users/${id}`,
    BY_ZALO_ID: (zaloId: string) => `/v1/users/zalo/${zaloId}`,
    DELETE: (id: string) => `/v1/users/${id}`,
  },

  // Courses
  COURSES: {
    BASE: "/v1/courses",
    BY_ID: (id: string) => `/v1/courses/${id}`,
    TOPICS: (courseId: string) => `/courses/${courseId}/topics`, // Nested topics
    EXAMS: (courseId: string) => `/v1/courses/${courseId}/exams`,
    QUESTIONS: (courseId: string) => `/v1/courses/${courseId}/questions`,
  },

  // Topics
  TOPICS: {
    BASE: "/topics",
    BY_ID: (id: string) => `/topics/${id}`,
    LESSONS: (courseId: string, topicId: string) =>
      `/courses/${courseId}/topics/${topicId}/lessons`,
  },

  // Questions (MongoDB)
  QUESTIONS: {
    BASE: "/v1/questions",
    PRATICE_TOPIC: (topicNumber: number) =>
      `/v1/questions/practice/topic/${topicNumber}`,
    BY_ID: (id: string) => `/v1/questions/${id}`,
    BOOKMARKED: "/v1/questions/bookmarked",
    BOOKMARK_TOGGLE: (id: string) => `/v1/questions/${id}/bookmark`,
  },

  // Exams
  EXAMS: {
    BASE: "/v1/exams",
    BY_ID: (id: string) => `/v1/exams/${id}`,
    SUBMIT: (examId: string) => `/v1/exams/${examId}/submit`,
    STATISTICS: "/v1/exams/statistics",
    HISTORY: "/v1/users/me/exam-history", // Server uses this route
    HISTORY_BY_EXAM: (examId: string) => `/v1/exams/${examId}/history`,
    HISTORY_DETAIL: (historyId: string) => `/v1/exams/history/${historyId}`,
  },

  // Custom Exams
  CUSTOM_EXAMS: {
    BASE: "/v1/custom-exams",
    SUBMIT: "/v1/custom-exams/submit",
  },

  // Dictionary
  DICTIONARY: {
    BASE: "v1/dictionaries",
    SEARCH: "/v1/dictionaries/search",
    BY_ID: (termId: string) => `/v1/dictionaries/${termId}`,
  },

  // AI Chatbot
  CHAT: {
    SEND: "/chat/",
  },

  // Essays
  ESSAYS: {
    BASE: "/v1/essays",
    BY_ID: (id: string) => `/v1/essays/${id}`,
    BY_CATEGORY: (category: string) => `/v1/essays?category=${category}`,
  },

  // Wrong Questions (Mistake Bank)
  WRONG_QUESTIONS: {
    BASE: "/v1/wrong-questions",
    SUBMIT: (id: string) => `/v1/wrong-questions/${id}/submit`,
    STATISTICS: "/v1/wrong-questions/statistics",
    CLEAR_ALL: "/v1/wrong-questions/clear/all",
    BULK: "/v1/wrong-questions/bulk",
  },

  // Bookmarks
  BOOKMARKS: {
    BASE: "/v1/bookmarks",
    BULK: "/v1/bookmarks/bulk",
    CLEAR_ALL: "/v1/bookmarks/clear/all",
  },

  // Announcements
  ANNOUNCEMENTS: {
    ACTIVE: "/v1/announcements/active",
  },

  // Registration Forms
  REGISTRATION: {
    BASE: "/v1/registration",
  },

  // Banners
  BANNERS: {
    ACTIVE: "/v1/banners/active",
  },

  // Storage
  STORAGE: {
    PRESIGN_UPLOAD: "/v1/storage/presign-upload",
  },

  // Bảng xếp hạng và cấp bậc
  RANKING: {
    ME: "/v1/ranking/me",
    LEARNING_STREAK: "/v1/ranking/me/learning-streak", // API lấy thông tin chuỗi ngày học liên tục của người dùng
    LEADERBOARD: "/v1/ranking/leaderboard",
    TRANSACTIONS: "/v1/ranking/transactions",
  },
} as const;

export default API_ENDPOINTS;
