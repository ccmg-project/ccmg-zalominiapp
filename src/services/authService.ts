import { IStorageService } from "./storage/IStorageService";
import { StoredUser } from "@/types/StoredUser";

// Dịch vụ quản lý lưu trữ và trạng thái xác thực cục bộ ở client
export class AuthService {
  constructor(private storage: IStorageService) {}

  // Đăng xuất và xóa sạch mọi token cùng thông tin user khỏi bộ nhớ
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

  // Kiểm tra xem người dùng đã đăng nhập chưa dựa trên dữ liệu user tồn tại
  isAuthenticated(): boolean {
    const user = this.storage.getItem("user");
    return !!user;
  }

  // Lấy thông tin người dùng hiện tại từ bộ nhớ cục bộ
  getCurrentUser(): StoredUser | null {
    const user = this.storage.getItem<StoredUser>("user");
    if (!user) return null;

    try {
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

  // Kiểm tra cấu trúc dữ liệu người dùng hợp lệ
  private isValidStoredUser(obj: any): obj is StoredUser {
    return (
      obj &&
      typeof obj === "object" &&
      typeof obj.uid === "string" &&
      typeof obj.zaloId === "string" &&
      typeof obj.userName === "string"
    );
  }

  // Lưu thông tin người dùng vào bộ nhớ cục bộ
  saveUser(user: StoredUser): void {
    try {
      this.storage.setItem("user", JSON.stringify(user));
    } catch (error) {
      console.error("Error saving user data:", error);
      throw error;
    }
  }

  // Lưu access token của Zalo vào bộ nhớ cục bộ
  saveZaloToken(token: string): void {
    try {
      this.storage.setItem("zaloToken", token);
    } catch (error) {
      console.error("Error saving Zalo token:", error);
      throw error;
    }
  }

  // Lấy access token của Zalo từ bộ nhớ cục bộ
  getZaloToken(): string | null {
    return this.storage.getItem("zaloToken");
  }

  // Lưu token số điện thoại vào bộ nhớ cục bộ
  savePhoneToken(token: string): void {
    try {
      this.storage.setItem("phoneToken", token);
      console.log("✅ Phone token saved successfully");
    } catch (error) {
      console.error("❌ Error saving phone token:", error);
      throw error;
    }
  }

  // Lấy token số điện thoại từ bộ nhớ cục bộ
  getPhoneToken(): string | null {
    return this.storage.getItem("phoneToken");
  }

  // Lưu token định danh phía backend vào bộ nhớ cục bộ
  saveBackendToken(token: string): void {
    try {
      this.storage.setItem("backendToken", token);
    } catch (error) {
      console.error("Error saving backend token:", error);
      throw error;
    }
  }

  // Lấy token định danh phía backend từ bộ nhớ cục bộ
  getBackendToken(): string | null {
    return this.storage.getItem("backendToken");
  }

  // Lưu refresh token dùng để cấp lại access token vào bộ nhớ
  saveRefreshToken(token: string): void {
    try {
      this.storage.setItem("refreshToken", token);
    } catch (error) {
      console.error("Error saving refresh token:", error);
      throw error;
    }
  }

  // Lấy refresh token từ bộ nhớ cục bộ
  getRefreshToken(): string | null {
    return this.storage.getItem("refreshToken");
  }

  // Lưu đồng thời tất cả các dữ liệu xác thực nhận được sau khi đăng nhập thành công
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

  // Lấy tập hợp tất cả dữ liệu xác thực hiện đang có trong bộ nhớ cục bộ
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
