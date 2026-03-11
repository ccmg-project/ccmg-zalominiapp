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
