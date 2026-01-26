/**
 * Storage Utilities
 * Type-safe localStorage wrapper
 */

/**
 * Get item from localStorage
 * @param key - Storage key
 * @param defaultValue - Default value if key doesn't exist
 * @returns Parsed value or default
 */
export const getStorageItem = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key "${key}":`, error);
        return defaultValue;
    }
};

/**
 * Set item in localStorage
 * @param key - Storage key
 * @param value - Value to store
 */
export const setStorageItem = <T>(key: string, value: T): void => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing to localStorage key "${key}":`, error);
    }
};

/**
 * Remove item from localStorage
 */
export const removeStorageItem = (key: string): void => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Error removing localStorage key "${key}":`, error);
    }
};

/**
 * Clear all localStorage
 */
export const clearStorage = (): void => {
    try {
        localStorage.clear();
    } catch (error) {
        console.error('Error clearing localStorage:', error);
    }
};

/**
 * Check if key exists in localStorage
 */
export const hasStorageItem = (key: string): boolean => {
    return localStorage.getItem(key) !== null;
};

// Storage keys constants
export const STORAGE_KEYS = {
    USER: 'user',
    LANGUAGE: 'language',
    THEME: 'theme',
    AUTH_TOKEN: 'auth_token',
} as const;
