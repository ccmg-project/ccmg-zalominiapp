import { UserService } from "./userService";
import { AuthService } from "./authService";
import { IZaloAuthProvider } from "./providers/IZaloAuthProvider";
import { ZaloSDKAuthProvider } from "./providers/ZaloSDKAuthProvider";
import { IStorageService } from "./storage/IStorageService";
import { LocalStorageService } from "./storage/LocalStorageService";
import { EssayService } from "./EssayService";
import { AuthApiService } from "@/api/authApiService";
import { AdService } from "./AdService";
import { ImageService } from "./ImageService";
import { AdRateLimitService } from "./AdRateLimitService";
import { AdService } from "./AdService";

/**
 * Service Container
 * Dependency Injection Container để quản lý tất cả services và dependencies
 * Sử dụng Singleton pattern
 */
class ServiceContainer {
  private static instance: ServiceContainer;

  public readonly userService: UserService;
  public readonly authService: AuthService;
  public readonly zaloAuthProvider: IZaloAuthProvider;
  public readonly storageService: IStorageService;
  public readonly essayService: EssayService;
  public readonly authApiService: AuthApiService;
  public readonly adService: AdService;
  public readonly imageService: ImageService;
  public readonly adRateLimitService: AdRateLimitService;
  public readonly adService: AdService;

  private constructor() {
    console.log("🔧 Initializing ServiceContainer...");

    // Initialize providers (low-level dependencies)
    this.storageService = new LocalStorageService();
    this.zaloAuthProvider = new ZaloSDKAuthProvider();

    // Initialize services (high-level dependencies)
    this.userService = new UserService();
    this.authService = new AuthService(this.storageService);
    this.essayService = new EssayService();
    this.authApiService = new AuthApiService();
    this.adService = new AdService();
    this.imageService = new ImageService();
    this.adRateLimitService = new AdRateLimitService();
    this.adService = new AdService();

    // Setup Zalo Ads if Unit ID is available
    const adUnitId = import.meta.env.VITE_ZALO_AD_UNIT_ID;
    if (adUnitId) {
      this.adService.setup(adUnitId);
    }

    // Setup Zalo Ads if Unit ID is available
    const adUnitId = import.meta.env.VITE_ZALO_AD_UNIT_ID;
    if (adUnitId) {
      this.adService.setup(adUnitId);
    }

    // DEV MODE: Clear persistent auth data on startup to test login flow
    // Only clear if not already cleared in this session to avoid clearing on hot reloads if possible
    if (import.meta.env.DEV && !sessionStorage.getItem("dev_auth_cleared")) {
      console.log("env dev", import.meta.env.DEV);
      console.log(
        "🔧 DEV MODE: Clearing persistent auth data for fresh start...",
      );
      this.storageService.removeItem("user");
      this.storageService.removeItem("zaloToken");
      this.storageService.removeItem("backendToken");
      this.storageService.removeItem("phoneToken");
      sessionStorage.setItem("dev_auth_cleared", "true");
    }

    console.log("✅ ServiceContainer initialized successfully");
  }

  /**
   * Get singleton instance của ServiceContainer
   */
  public static getInstance(): ServiceContainer {
    if (!ServiceContainer.instance) {
      ServiceContainer.instance = new ServiceContainer();
    }
    return ServiceContainer.instance;
  }

  /**
   * Reset instance (chỉ dùng cho testing)
   */
  public static resetInstance(): void {
    ServiceContainer.instance = null as any;
  }
}

/**
 * Export singleton instance để sử dụng trong toàn bộ app
 */
export const serviceContainer = ServiceContainer.getInstance();
