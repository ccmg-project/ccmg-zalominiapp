import { storage, STORAGE_KEYS } from "@/utils/storage";

/**
 * AdRateLimitService
 * Manages the timing of advertisement displays to ensure they are spaced out.
 * Default rule: At least 1 hour between two ad displays.
 */
export class AdRateLimitService {
  private readonly AD_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes in milliseconds

  /**
   * Check if an advertisement should be shown now.
   * @returns true if enough time has passed since the last ad, false otherwise.
   */
  shouldShowAd(): boolean {
    const lastAdTimestamp = storage.getItem<number>(STORAGE_KEYS.LAST_AD_TIMESTAMP);
    
    if (!lastAdTimestamp) {
      return true; // No record of previous ad, show it
    }

    const currentTime = Date.now();
    const timeSinceLastAd = currentTime - lastAdTimestamp;

    return timeSinceLastAd >= this.AD_INTERVAL_MS;
  }

  /**
   * Register that an advertisement was just shown and finished.
   * Updates the timestamp in storage.
   */
  recordAdFinished(): void {
    storage.setItem(STORAGE_KEYS.LAST_AD_TIMESTAMP, Date.now());
  }

  /**
   * Get the remaining time in seconds until the next ad can be shown.
   * Useful for debugging or UI feedback.
   */
  getRemainingTimeSeconds(): number {
    const lastAdTimestamp = storage.getItem<number>(STORAGE_KEYS.LAST_AD_TIMESTAMP);
    if (!lastAdTimestamp) return 0;

    const currentTime = Date.now();
    const elapsed = currentTime - lastAdTimestamp;
    const remaining = Math.max(0, this.AD_INTERVAL_MS - elapsed);
    
    return Math.ceil(remaining / 1000);
  }
}

export const adRateLimitService = new AdRateLimitService();
