/**
 * Secure Storage Utility
 * Provides a wrapper around localStorage with simple obfuscation
 * to prevent storing sensitive data in plain text.
 */

// Simple XOR cipher with a fixed key for obfuscation (not military grade encryption)
// This is mainly to prevent casual inspection of localStorage
const SECRET_KEY = 'zalo-miniapp-secret-key';

const encrypt = (text: string): string => {
    try {
        const textToChars = (text: string) => text.split('').map((c) => c.charCodeAt(0));
        const byteHex = (n: number) => ('0' + Number(n).toString(16)).substr(-2);
        const splitKey = textToChars(SECRET_KEY);
        const applySaltToChar = (code: number) => splitKey.reduce((a, b) => a ^ b, code);

        return text
            .split('')
            .map((c) => c.charCodeAt(0))
            .map(applySaltToChar)
            .map(byteHex)
            .join('');
    } catch (error) {
        console.error('Error encrypting data', error);
        return text;
    }
};

const decrypt = (encoded: string): string => {
    try {
        const textToChars = (text: string) => text.split('').map((c) => c.charCodeAt(0));
        const splitKey = textToChars(SECRET_KEY);
        const applySaltToChar = (code: number) => splitKey.reduce((a, b) => a ^ b, code);

        return encoded
            .match(/.{1,2}/g)!
            .map((hex) => parseInt(hex, 16))
            .map(applySaltToChar)
            .map((charCode) => String.fromCharCode(charCode))
            .join('');
    } catch (error) {
        // Return original if decryption fails (fallback for old plain text data)
        return encoded;
    }
};

export const storage = {
    setItem: (key: string, value: any) => {
        if (value === undefined || value === null) return;
        const stringValue = JSON.stringify(value);
        const encryptedValue = encrypt(stringValue);
        localStorage.setItem(key, encryptedValue);
    },

    getItem: <T>(key: string): T | null => {
        const value = localStorage.getItem(key);
        if (!value) return null;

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
        localStorage.removeItem(key);
    },

    clear: () => {
        localStorage.clear();
    }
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
    USER: 'user',
    LANGUAGE: 'language',
    THEME: 'theme',
    AUTH_TOKEN: 'auth_token',
    BACKEND_TOKEN: 'backendToken',
    ZALO_TOKEN: 'zaloToken',
    PHONE_TOKEN: 'phoneToken'
} as const;
