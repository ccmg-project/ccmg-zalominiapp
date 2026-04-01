import { IStorageService } from "./storage/IStorageService";
import { StoredUser } from "@/types/StoredUser";

/**
 * Authentication Service
 * Service layer cho authentication-related business logic
 * Sử dụng Dependency Injection để tuân thủ SOLID principles
 */
export class AuthService {
  constructor(private storage: IStorageService) {}

  /**
   * Đăng xuất user
   * Clear user data from storage
   */
  async logout(): Promise<void> {
    try {
      this.storage.removeItem("user");
      this.storage.removeItem("zaloToken");
      this.storage.removeItem("phoneToken");
      this.storage.removeItem("backendToken");
      this.storage.removeItem("refreshToken");
      console.log("✅ User logged out successfully");
    } catch (error) {
      console.error("❌ Error during logout:", error);
      throw error;
    }
  }

  /**
   * Kiểm tra trạng thái đăng nhập
   * @returns true nếu user đã đăng nhập
   */
  isAuthenticated(): boolean {
    const user = this.storage.getItem("user");
    return !!user;
  }

  /**
   * Lấy current user từ storage
   * @returns User data hoặc null
   */
  getCurrentUser(): StoredUser | null {
    // storage.getItem already parses the JSON
    const user = this.storage.getItem<StoredUser>("user");
    if (!user) return null;

    try {
      // Type guard: verify the object has required fields
      if (this.isValidStoredUser(user)) {
        return user;
      }
      console.error("Invalid user data structure in storage");
      return null;
    } catch (error) {
      console.error("Error validating user data:", error);
      return null;
    }
  }

  /**
   * Type guard để validate StoredUser structure
   */
  private isValidStoredUser(obj: any): obj is StoredUser {
    return (
      obj &&
      typeof obj === "object" &&
      typeof obj.uid === "string" &&
      typeof obj.zaloId === "string" &&
      typeof obj.userName === "string"
    );
  }

  /**
   * Lưu user data vào storage
   * @param user - User data để lưu
   */
  saveUser(user: StoredUser): void {
    try {
      this.storage.setItem("user", JSON.stringify(user));
    } catch (error) {
      console.error("Error saving user data:", error);
      throw error;
    }
  }

  /**
   * Lưu Zalo token vào storage
   * @param token - Zalo access token
   */
  saveZaloToken(token: string): void {
    try {
      this.storage.setItem("zaloToken", token);
    } catch (error) {
      console.error("Error saving Zalo token:", error);
      throw error;
    }
  }

  /**
   * Lấy Zalo token từ storage
   * @returns Zalo token hoặc null
   */
  getZaloToken(): string | null {
    return this.storage.getItem("zaloToken");
  }

  /**
   * Lưu phone token vào storage
   * @param token - Phone number token
   */
  savePhoneToken(token: string): void {
    try {
      this.storage.setItem("phoneToken", token);
      console.log("✅ Phone token saved successfully");
    } catch (error) {
      console.error("❌ Error saving phone token:", error);
      throw error;
    }
  }

  /**
   * Lấy phone token từ storage
   * @returns Phone token hoặc null
   */
  getPhoneToken(): string | null {
    return this.storage.getItem("phoneToken");
  }

  /**
   * Lưu backend token vào storage
   * @param token - Backend JWT token
   */
  saveBackendToken(token: string): void {
    try {
      this.storage.setItem("backendToken", token);
    } catch (error) {
      console.error("Error saving backend token:", error);
      throw error;
    }
  }

  /**
   * Lấy backend token từ storage
   * @returns Backend token hoặc null
   */
  getBackendToken(): string | null {
    return this.storage.getItem("backendToken");
  }

  /**
   * Lưu refresh token vào storage
   * @param token - Refresh JWT token
   */
  saveRefreshToken(token: string): void {
    try {
      this.storage.setItem("refreshToken", token);
    } catch (error) {
      console.error("Error saving refresh token:", error);
      throw error;
    }
  }

  /**
   * Lấy refresh token từ storage
   * @returns Refresh token hoặc null
   */
  getRefreshToken(): string | null {
    return this.storage.getItem("refreshToken");
  }

  /**
   * Lưu tất cả dữ liệu xác thực vào storage
   * @param data - Object chứa accessToken, phoneToken (optional), backendToken (new), và user
   */
  saveAuthData(data: {
    accessToken: string;
    phoneToken?: string;
    backendToken?: string;
    refreshToken?: string;
    user: StoredUser;
  }): void {
    try {
      this.saveZaloToken(data.accessToken);
      if (data.phoneToken) {
        this.savePhoneToken(data.phoneToken);
      }
      if (data.backendToken) {
        this.saveBackendToken(data.backendToken);
      }
      if (data.refreshToken) {
        this.saveRefreshToken(data.refreshToken);
      }
      this.saveUser(data.user);
      console.log("✅ All auth data saved successfully");
    } catch (error) {
      console.error("❌ Error saving auth data:", error);
      throw error;
    }
  }

  /**
   * Lấy tất cả dữ liệu xác thực từ storage
   * @returns Object chứa accessToken, phoneToken, và user
   */
  getAuthData() {
    return {
      accessToken: this.getZaloToken(),
      phoneToken: this.getPhoneToken(),
      backendToken: this.getBackendToken(),
      refreshToken: this.getRefreshToken(),
      user: this.getCurrentUser(),
    };
  }
}
