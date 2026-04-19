import { atom } from "jotai";

/**
 * Global state for Scroll to Top feature
 */
export const scrollStateAtom = atom({
  isVisible: false,
  scrollToTop: () => {
    console.warn("Scroll to Top handler not initialized");
  },
});

/**
 * Stores scroll positions for different pages/containers
 * Key: unique string (e.g. location.pathname or a custom ID)
 * Value: number (scrollTop)
 */
export const scrollPositionsAtom = atom<Record<string, number>>({});

/**
 * Persisted state for EssayPage
 */
export const essayPageStateAtom = atom({
  activeTab: "Kiến thức cơ sở" as any,
  searchQuery: "",
});

/**
 * Persisted state for ExamsPage (Trắc nghiệm)
 */
export const examPageStateAtom = atom({
  activeTab: "CO_SO" as any, // Mặc định là Cơ sở
});
