import {
  getUserInfo,
  getAccessToken,
  getPhoneNumber,
  authorize,
} from "zmp-sdk/apis";
import {
  IZaloAuthProvider,
  ZaloUserInfo,
  ZaloAuthData,
} from "./IZaloAuthProvider";

/**
 * Concrete implementation của IZaloAuthProvider sử dụng Zalo SDK
 * Wrapper cho zmp-sdk để tuân thủ Dependency Inversion Principle
 */
export class ZaloSDKAuthProvider implements IZaloAuthProvider {
  // Yêu cầu quyền truy cập từ user một cách tường minh cho cả thông tin cá nhân và số điện thoại
  async authorize(): Promise<void> {
    try {
      console.log("🔵 Requesting Zalo userInfo and phone permission...");
      await authorize({
        scopes: ["scope.userInfo", "scope.userPhonenumber"],
      });
      console.log("✅ Zalo userInfo and phone permission granted");
    } catch (error) {
      console.error("❌ Error requesting Zalo userInfo and phone permission:", error);
      throw new Error("User denied or failed to authorize");
    }
  }

  // Yêu cầu quyền truy cập chỉ riêng scope số điện thoại
  async authorizePhone(): Promise<void> {
    try {
      console.log("🔵 Requesting Zalo phone permission only...");
      await authorize({
        scopes: ["scope.userPhonenumber"],
      });
      console.log("✅ Zalo phone permission granted");
    } catch (error) {
      console.error("❌ Error requesting Zalo phone permission:", error);
      throw new Error("User denied or failed to authorize phone");
    }
  }

  /**
   * Lấy thông tin user từ Zalo SDK
   */
  async getUserInfo(autoRequestPermission: boolean = false): Promise<ZaloUserInfo> {
    try {
      const { userInfo } = await getUserInfo({
        autoRequestPermission,
        avatarType: "normal",
      });

      return {
        id: userInfo.id,
        name: userInfo.name,
        avatar: userInfo.avatar,
        followedOA: userInfo.followedOA,
      };
    } catch (error) {
      console.error("❌ Error getting Zalo user info:", error);
      throw new Error("Failed to get Zalo user information");
    }
  }

  /**
   * Lấy access token từ Zalo SDK
   */
  async getAccessToken(): Promise<string> {
    try {
      console.log("🔵 Fetching access token from Zalo SDK...");
      const response = await getAccessToken({});

      // Log để debug
      console.log("📦 Raw getAccessToken response:", response);
      console.log("📦 Response type:", typeof response);

      // Zalo SDK có thể trả về object hoặc string
      let token: string;
      if (typeof response === "string") {
        token = response;
      } else if (response && typeof response === "object") {
        // Thử các key có thể có
        token =
          (response as any).accessToken ||
          (response as any).access_token ||
          (response as any).token ||
          "";
      } else {
        token = "";
      }

      if (!token) {
        console.warn("⚠️ Access token is empty from Zalo SDK!");
        console.warn("⚠️ Nguyên nhân có thể:");
        console.warn("   1. Đang chạy trên browser thay vì Zalo App");
        console.warn("   2. Chưa đăng nhập Zalo hoặc session hết hạn");
        console.warn("   3. APP_ID hoặc ZMP_TOKEN không đúng");

        // // DEVELOPMENT MODE: Sử dụng mock token để test
        // if (import.meta.env.DEV) {
        //     console.warn('🔧 DEV MODE: Sử dụng mock token để test');
        //     token = 'MOCK_TOKEN_FOR_DEVELOPMENT_' + Date.now();
        // } else {
        //     throw new Error('Access token is empty');
        // }

        if (!token) {
          // Nếu chạy trên trình duyệt web thông thường, SDK sẽ luôn trả về rỗng
          throw new Error("Access token is empty. Please run on Zalo App.");
        }
      }

      console.log("✅ Got access token:", token.substring(0, 20) + "...");
      return token;
    } catch (error) {
      console.error("❌ Error getting Zalo access token:", error);
      throw new Error("Failed to get Zalo access token");
    }
  }

  // Lấy phone number token từ Zalo SDK
  // Lưu ý: Caller phải gọi authorize() trước khi dùng hàm này
  async getPhoneNumberToken(): Promise<string | null> {
    try {
      console.log("🔵 Fetching phone token...");
      const { token } = await getPhoneNumber({});

      if (!token) {
        console.warn("⚠️ Phone token is empty");
        return null;
      }

      console.log("✅ Got phone token successfully");
      return token;
    } catch (error: any) {
      // Kiểm tra nếu user từ chối quyền
      if (error?.code === -202 || error?.message?.includes("User denied")) {
        console.warn("⚠️ User denied phone permission");
        return null;
      }

      console.warn("⚠️ Error getting phone token:", error);
      return null;
    }
  }

  /**
   * Lấy tất cả dữ liệu xác thực một lần
   * Gọi song song để tối ưu performance
   */
  async getAllAuthData(): Promise<ZaloAuthData> {
    try {
      console.log("🔵 Fetching all auth data from Zalo...");

      // Gọi song song để tối ưu performance
      const [accessToken, userInfo, phoneToken] = await Promise.all([
        this.getAccessToken(),
        this.getUserInfo(false),
        this.getPhoneNumberToken(),
      ]);

      console.log("✅ Successfully fetched all auth data");
      console.log("   - Access Token:", accessToken ? "✓" : "✗");
      console.log("   - User Info:", userInfo.name); 
      console.log(
        "   - Phone Token:",
        phoneToken ? "✓" : "✗ (user denied or not requested)",
      );

      return {
        accessToken,
        userInfo,
        phoneToken: phoneToken || undefined,
      };
    } catch (error) {
      console.error("❌ Error fetching all auth data:", error);
      throw new Error("Failed to fetch authentication data from Zalo");
    }
  }
}
