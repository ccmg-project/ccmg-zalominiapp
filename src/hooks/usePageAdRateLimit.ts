import { useState } from "react";

const AD_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes between ads within the same page session

/**
 * Per-page ad rate limiter.
 * - Timer resets to null on each component mount (fresh page visit → first ad always shows).
 * - After an ad is recorded, a 1-hour cooldown applies within the same page session.
 */
export const usePageAdRateLimit = () => {
  const [pageAdTimestamp, setPageAdTimestamp] = useState<number | null>(null);

  /** Returns true when an ad should be shown (first visit or cooldown expired). */
  const shouldShowAd = (): boolean =>
    pageAdTimestamp === null || Date.now() - pageAdTimestamp >= AD_INTERVAL_MS;

  /** Call this after the user finishes watching an ad. */
  const recordAdShown = () => setPageAdTimestamp(Date.now());

  return { shouldShowAd, recordAdShown };
};
