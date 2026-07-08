import { nativeStorage } from "zmp-sdk/apis";

/**
 * Secure Storage Utility
 * Provides a wrapper around nativeStorage with simple obfuscation
 * to prevent storing sensitive data in plain text.
 */

// Simple XOR cipher with a fixed key for obfuscation (not military grade encryption)
// This is mainly to prevent casual inspection of storage
const SECRET_KEY = "zalo-miniapp-secret-key";

const encrypt = (text: string): string => {
  try {
    const textToChars = (text: string) =>
      text.split("").map((c) => c.charCodeAt(0));
    const byteHex = (n: number) => ("0" + Number(n).toString(16)).substr(-2);
    const splitKey = textToChars(SECRET_KEY);
    const applySaltToChar = (code: number) =>
      splitKey.reduce((a, b) => a ^ b, code);

    return text
      .split("")
      .map((c) => c.charCodeAt(0))
      .map(applySaltToChar)
      .map(byteHex)
      .join("");
  } catch (error) {
    console.error("Error encrypting data", error);
    return text;
  }
};

const decrypt = (encoded: string): string => {
  try {
    const textToChars = (text: string) =>
      text.split("").map((c) => c.charCodeAt(0));
    const splitKey = textToChars(SECRET_KEY);
    const applySaltToChar = (code: number) =>
      splitKey.reduce((a, b) => a ^ b, code);

    return encoded
      .match(/.{1,2}/g)!
      .map((hex) => parseInt(hex, 16))
      .map(applySaltToChar)
      .map((charCode) => String.fromCharCode(charCode))
      .join("");
  } catch (error) {
    // Return original if decryption fails (fallback for old plain text data)
    return encoded;
  }
};

export const storage = {
  setItem: (key: string, value: any) => {
    if (value === undefined || value === null) return;
    const stringValue = JSON.stringify(value);
    // Không mã hóa cache từ điển, đề thi tự luyện và mốc cấp bậc gần nhất (chứa ký tự Unicode tiếng Việt)
    const isNoEncrypt =
      key === "ccmg_dictionary_cache" ||
      key === "ccmg_last_known_tier" ||
      key.startsWith("ccmg_current_custom_exam");
    const finalValue = isNoEncrypt ? stringValue : encrypt(stringValue);
    nativeStorage.setItem(key, finalValue);
  },

  getItem: <T>(key: string): T | null => {
    const value = nativeStorage.getItem(key);
    if (!value) return null;

    // Không giải mã nếu là cache từ điển, đề thi tự luyện hoặc mốc cấp bậc gần nhất
    const isNoEncrypt =
      key === "ccmg_dictionary_cache" ||
      key === "ccmg_last_known_tier" ||
      key.startsWith("ccmg_current_custom_exam");
    if (isNoEncrypt) {
      try {
        return JSON.parse(value) as T;
      } catch (e) {
        // Trả về null đối với cấp bậc cũ đã bị mã hóa lỗi trước đó để hệ thống thiết lập lại mốc cơ sở
        if (key === "ccmg_last_known_tier") return null;
        return value as unknown as T;
      }
    }

    try {
      const decrypted = decrypt(value);
      return JSON.parse(decrypted) as T;
    } catch (e) {
      // Try parsing as plain JSON if decryption fails (migration support)
      try {
        return JSON.parse(value) as T;
      } catch (e2) {
        return value as unknown as T; // Return as string
      }
    }
  },

  removeItem: (key: string) => {
    nativeStorage.removeItem(key);
  },

  clear: () => {
    nativeStorage.clear();
  },
};

/**
 * Legacy support / Helper functions
 */
export const getStorageItem = <T>(key: string, defaultValue: T): T => {
  const item = storage.getItem<T>(key);
  return item !== null ? item : defaultValue;
};

export const setStorageItem = <T>(key: string, value: T): void => {
  storage.setItem(key, value);
};

export const removeStorageItem = storage.removeItem;
export const clearStorage = storage.clear;

// Storage keys constants
export const STORAGE_KEYS = {
  USER: "user",
  LANGUAGE: "language",
  THEME: "theme",
  AUTH_TOKEN: "auth_token",
  BACKEND_TOKEN: "backendToken",
  ZALO_TOKEN: "zaloToken",
  PHONE_TOKEN: "phoneToken",
  LAST_AD_TIMESTAMP: "last_ad_timestamp",

  // Cấu hình âm thanh
  AUDIO_MUTED: "ccmg_audio_muted",

  // Đánh giá ứng dụng
  HAS_RATED_APP: "has_rated_app",
  LAST_ASK_RATING_TIME: "last_ask_rating_time",

  // Hướng dẫn người dùng (Tour Guide)
  TOUR_ENABLED: "ccmg_tour_enabled",
  TOUR_COMPLETED_PREFIX: "ccmg_tour_completed_", // Ví dụ: ccmg_tour_completed_home

  // Tiền tố cho các khóa động (Dynamic Key Prefixes)
  EXAM_SESSION_PREFIX: "exam_session_", // Ví dụ: exam_session_userId_examId
  WRONG_QUESTIONS_PREFIX: "wrong_questions_", // Ví dụ: wrong_questions_userId
  BOOKMARKED_QUESTIONS_PREFIX: "bookmarked_questions_", // Ví dụ: bookmarked_questions_userId

  // Thuật ngữ đã đánh dấu trong từ điển
  BOOKMARKED_DICTIONARY_TERMS: "ccmg_bookmarked_dictionary_terms",

  // Bộ đệm danh sách từ điển (terms, page, totalPages)
  DICTIONARY_CACHE: "ccmg_dictionary_cache",
  DICTIONARY_RECENT_SEARCHES: "ccmg_dictionary_recent_searches",
  DICTIONARY_BOOKMARKS: "ccmg_dictionary_bookmarks",
  
  // Đề thi tự luyện
  CURRENT_CUSTOM_EXAM: "ccmg_current_custom_exam",
  CUSTOM_EXAMS_COUNT_PREFIX: "ccmg_custom_exams_count_",
  LAST_KNOWN_TIER: "ccmg_last_known_tier",
} as const;
