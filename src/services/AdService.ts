import { setupAd, loadAd, displayAd, refreshAd } from "zmp-sdk";
import { adRateLimitService } from "./AdRateLimitService";

/**
 * AdService
 * Wrapper for Zalo Advertising SDK.
 * Handles Reward/Interstitial ads as well as Banner ads (Middle/Bottom).
 */
export class AdService {
  private adUnitId: string | null = null;
  private readonly DEFAULT_REWARD_ID = "ZMA_Reward"; 
  private readyAds: Set<string> = new Set();
  private loadingAds: Set<string> = new Set();

  /**
   * Initialize Ad configuration
   * @param adUnitId The Zone ID from Zalo Ads Console
   */
  public setup(adUnitId: string): void {
    this.adUnitId = adUnitId;
    console.log(`🔧 AdService: Setting up. Zone ID: ${adUnitId}`);
    
    try {
      setupAd();
      console.log("✅ AdService: setupAd initialized");
    } catch (error) {
      console.error("❌ AdService: setupAd error", error);
    }
  }

  /**
   * Pre-load advertisements
   * @param ids List of ad IDs to load (e.g., ["ZMA_Middle", "ZMA_Reward"])
   */
  public async load(ids: string[] = [this.DEFAULT_REWARD_ID]): Promise<boolean> {
    if (!this.adUnitId) {
      console.error("❌ AdService: No Zone ID configured. Call setup() first.");
      return false;
    }

    // Filter out IDs already loading
    const targetIds = ids.filter(id => !this.loadingAds.has(id));
    if (targetIds.length === 0) return true;

    targetIds.forEach(id => this.loadingAds.add(id));
    console.log(`📡 AdService: Loading ads: ${targetIds.join(", ")}`);

    try {
      return new Promise((resolve) => {
        loadAd({
          ids: targetIds,
          config: {
            display: true, // Auto-display for banners mapped to DIVs
          },
          success: (res) => {
            console.log("✅ AdService: loadAd successful", res);
            targetIds.forEach(id => {
              this.readyAds.add(id);
              this.loadingAds.delete(id);
            });
            resolve(true);
          },
          fail: (err) => {
            console.error("❌ AdService: loadAd failed", err);
            targetIds.forEach(id => {
              this.readyAds.delete(id);
              this.loadingAds.delete(id);
            });
            resolve(false);
          },
        });
      });
    } catch (error) {
      console.error("❌ AdService: Unexpected error in loadAd", error);
      targetIds.forEach(id => this.loadingAds.delete(id));
      return false;
    }
  }

  /**
   * Display a Reward advertisement manually
   * @param onComplete Callback when ad session ends
   */
  public async display(onComplete?: () => void): Promise<void> {
    const id = this.DEFAULT_REWARD_ID;

    // 1. Check Rate Limit
    if (!adRateLimitService.shouldShowAd()) {
      const remaining = adRateLimitService.getRemainingTimeSeconds();
      console.warn(`🕒 AdService: Reward ad throttled (${remaining}s left)`);
      if (onComplete) onComplete();
      return;
    }

    // 2. Check Readiness
    if (!this.readyAds.has(id)) {
      console.warn(`⚠️ AdService: ${id} not ready. Loading...`);
      const loaded = await this.load([id]);
      if (!loaded) {
        if (onComplete) onComplete();
        return;
      }
    }

    // 3. Display Ad (Specific for Reward/Interstitial)
    console.log(`🎬 AdService: Displaying ${id}...`);
    try {
      displayAd({
        id: id,
        success: () => {
          console.log(`✅ AdService: ${id} displayed`);
          adRateLimitService.recordAdFinished();
          this.readyAds.delete(id); // Clear readiness after show
          if (onComplete) onComplete();
        },
        fail: (err) => {
          console.error(`❌ AdService: ${id} display failed`, err);
          if (onComplete) onComplete();
        },
      });
    } catch (error) {
      console.error("❌ AdService: Error in displayAd", error);
      if (onComplete) onComplete();
    }
  }

  /**
   * Force refresh
   */
  public refresh(id: string = this.DEFAULT_REWARD_ID): void {
    console.log(`♻️ AdService: Refreshing ${id}...`);
    try {
      refreshAd({
        id: id,
        success: () => {
          console.log(`✅ AdService: ${id} refreshed`);
          this.load([id]);
        },
        fail: (err) => {
          console.error(`❌ AdService: ${id} refresh failed`, err);
        },
      });
    } catch (error) {
      console.error("❌ AdService: Error in refreshAd", error);
    }
  }

  /**
   * Check if specific ad is ready
   */
  public isReady(id: string = this.DEFAULT_REWARD_ID): boolean {
    return this.readyAds.has(id);
  }
}

export const adService = new AdService();
