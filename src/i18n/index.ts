/**
 * i18n Configuration
 * Simple internationalization setup
 */
import { useState, useEffect } from "react";
import viTranslations from "./vi.json";
import enTranslations from "./en.json";
import { storage, STORAGE_KEYS } from "@/utils/storage";

type Translations = typeof viTranslations;

type Language = "vi" | "en";

const translations: Record<Language, Translations> = {
  vi: viTranslations,
  en: enTranslations,
};
const listeners = new Set<() => void>();
let currentLanguage: Language = "vi";

/**
 * Get current language
 */
export const getCurrentLanguage = (): Language => currentLanguage;

/**
 * Set language
 */
export const setLanguage = (lang: Language): void => {
  currentLanguage = lang;
  storage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  listeners.forEach((listener) => listener()); // Thông báo cho React re-render
};
/**
 * Get translation by key
 * Supports nested keys with dot notation: "common.loading"
 */
export const t = (key: string, variables?: Record<string, any>): string => {
  const keys = key.split(".");
  let value: any = translations[currentLanguage];

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = value[k];
    } else {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
  }

  let translation = typeof value === "string" ? value : key;

  if (variables) {
    Object.keys(variables).forEach((variable) => {
      const placeholder = `{{${variable}}}`;
      translation = translation.replace(new RegExp(placeholder, "g"), variables[variable]);
    });
  }

  return translation;
};

export const useTranslation = () => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick((t) => t + 1);
    listeners.add(handler);
    return () => { listeners.delete(handler); };
  }, []);
  return { t, currentLanguage };
};

/**
 * Initialize i18n
 * Load saved language from localStorage
 */
export const initI18n = (): void => {
  const savedLang = storage.getItem<Language>(STORAGE_KEYS.LANGUAGE);
  if (savedLang && (savedLang === "vi" || savedLang === "en")) {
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
