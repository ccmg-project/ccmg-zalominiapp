/**
 * i18n Configuration
 * Simple internationalization setup
 */

import viTranslations from './vi.json';
import enTranslations from './en.json';

type Translations = typeof viTranslations;

type Language = 'vi' | 'en';

const translations: Record<Language, Translations> = {
    vi: viTranslations,
    en: enTranslations,
};

let currentLanguage: Language = 'vi';

/**
 * Get current language
 */
export const getCurrentLanguage = (): Language => currentLanguage;

/**
 * Set language
 */
export const setLanguage = (lang: Language): void => {
    currentLanguage = lang;
    // TODO: Save to localStorage
    localStorage.setItem('language', lang);
};

/**
 * Get translation by key
 * Supports nested keys with dot notation: "common.loading"
 */
export const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[currentLanguage];

    for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
            value = value[k];
        } else {
            console.warn(`Translation key not found: ${key}`);
            return key;
        }
    }

    return typeof value === 'string' ? value : key;
};

/**
 * Initialize i18n
 * Load saved language from localStorage
 */
export const initI18n = (): void => {
    const savedLang = localStorage.getItem('language') as Language;
    if (savedLang && (savedLang === 'vi' || savedLang === 'en')) {
        currentLanguage = savedLang;
    }
};

// Auto-initialize
initI18n();

export default {
    t,
    getCurrentLanguage,
    setLanguage,
    initI18n,
};
