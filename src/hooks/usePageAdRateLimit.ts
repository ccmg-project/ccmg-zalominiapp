import { useState } from "react";

const AD_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes between ads within the same page session

/**
 * Per-page ad rate limiter.
 * - Timer resets to null on each component mount (fresh page visit → first ad always shows).
 * - After an ad is recorded, a 1-hour cooldown applies within the same page session.
 */
export const usePageAdRateLimit = () => {
  const [pageAdTimestamp, setPageAdTimestamp] = useState<number | null>(null);
  const [explanationViewCount, setExplanationViewCount] = useState(0);

  /** Increments the count of explanations viewed in this session. */
  const incrementViewCount = () => {
    setExplanationViewCount((prev) => prev + 1);
  };

  /** Returns true when an ad should be shown.
   * Logic: 
   * - If no ad shown yet: must reach 5 views (explanationViewCount >= 5).
   * - If ad already shown: check cooldown interval.
   */
  const shouldShowAd = (): boolean => {
    if (pageAdTimestamp === null) {
      // Show on the 5th attempt (stale state check: count will be 4 on 5th click)
      return explanationViewCount >= 4;
    }
    // Subsequent ads after interval
    return Date.now() - pageAdTimestamp >= AD_INTERVAL_MS;
  };

  /** Call this after the user finishes watching an ad. */
  const recordAdShown = () => setPageAdTimestamp(Date.now());

  return { shouldShowAd, recordAdShown, incrementViewCount, explanationViewCount };
};
