import { setupAd, loadAd, displayAd, refreshAd } from "zmp-sdk";
import { adRateLimitService } from "./AdRateLimitService";

/**
 * AdService
 * Wrapper for Zalo Advertising SDK.
 * Handles Reward/Interstitial ads with setup, loading, and display logic.
 */
export class AdService {
  private adUnitId: string | null = null;
  private readonly AD_ID = "ZMA_Reward"; // Standard ID for Reward Ads in ZMP
  private isAdReady: boolean = false;
  private isAdLoading: boolean = false;

  /**
   * Initialize Ad configuration
   * @param adUnitId The Zone ID from Zalo Ads Console
   */
  public setup(adUnitId: string): void {
    this.adUnitId = adUnitId;
    console.log(`🔧 AdService: Setting up ad system. Target Zone ID: ${adUnitId}`);
    
    try {
      // setupAd takes no arguments in the current SDK
      setupAd();
      console.log("✅ AdService: setupAd called");
    } catch (error) {
      console.error("❌ AdService: Error during setupAd", error);
    }
  }

  /**
   * Pre-load an advertisement before display
   */
  public async load(): Promise<boolean> {
    if (this.isAdLoading || !this.adUnitId) return false;
    
    console.log(`📡 AdService: Loading advertisement for zone: ${this.adUnitId}...`);
    this.isAdLoading = true;

    try {
      return new Promise((resolve) => {
        loadAd({
          ids: [this.AD_ID],
          config: {
            // type: "",
            // zoneId: this.adUnitId || "",
            display: false,
          },
          success: (res) => {
            console.log("✅ AdService: loadAd successful", res);
            this.isAdReady = true;
            this.isAdLoading = false;
            resolve(true);
          },
          fail: (err) => {
            console.error("❌ AdService: loadAd failed", err);
            this.isAdReady = false;
            this.isAdLoading = false;
            resolve(false);
          },
        });
      });
    } catch (error) {
      console.error("❌ AdService: Unexpected error during loadAd", error);
      this.isAdLoading = false;
      return false;
    }
  }

  /**
   * Display the advertisement to the user
   * @param onComplete Callback when ad is finished/closed (optional)
   */
  public async display(onComplete?: () => void): Promise<void> {
    // 1. Check Rate Limit
    if (!adRateLimitService.shouldShowAd()) {
      const remaining = adRateLimitService.getRemainingTimeSeconds();
      console.warn(`🕒 AdService: Ad skipped due to rate limit (${remaining}s remaining)`);
      if (onComplete) onComplete();
      return;
    }

    // 2. Check Readiness
    if (!this.isAdReady) {
      console.warn("⚠️ AdService: displayAd called but ad is not ready. Attempting to load...");
      const loaded = await this.load();
      if (!loaded) {
        if (onComplete) onComplete();
        return;
      }
    }

    // 3. Display Ad
    console.log("🎬 AdService: Displaying advertisement...");
    try {
      displayAd({
        id: this.AD_ID,
        success: () => {
          console.log("✅ AdService: displayAd successful");
          adRateLimitService.recordAdFinished();
          this.isAdReady = false; // Reset for next cycle
          if (onComplete) onComplete();
        },
        fail: (err) => {
          console.error("❌ AdService: displayAd failed", err);
          if (onComplete) onComplete();
        },
      });
    } catch (error) {
      console.error("❌ AdService: Error during displayAd", error);
      if (onComplete) onComplete();
    }
  }

  /**
   * Force refresh the advertisement status
   */
  public refresh(): void {
    console.log("♻️ AdService: Refreshing advertisement...");
    try {
      refreshAd({
        id: this.AD_ID,
        success: () => {
          console.log("✅ AdService: refreshAd successful");
          this.load(); // Load immediately after refresh
        },
        fail: (err) => {
          console.error("❌ AdService: refreshAd failed", err);
        },
      });
    } catch (error) {
      console.error("❌ AdService: Error during refreshAd", error);
    }
  }

  /**
   * Get current readiness status
   */
  public isReady(): boolean {
    return this.isAdReady;
  }
}

export const adService = new AdService();
