import { ZaloAuthData } from "@/services/providers/IZaloAuthProvider";
import apiClient from "./client";
import { API_ENDPOINTS } from "./endpoints";

/**
 * Login Request Interface
 */
export interface LoginRequest {
  accessToken: string;
  phoneToken?: string;
  userInfo?: {
    zaloId: string;
    name: string;
    avatar: string;
  };
}

/**
 * Server User DTO
 */
export interface BackendUserDto {
  uid: string;
  name: string;
  zaloId?: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
  provider: string;
}

/**
 * Server Token Pair
 */
export interface BackendTokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Server Auth Response
 */
export interface BackendAuthResponse {
  user: BackendUserDto;
  tokens: BackendTokenPair;
}

/**
 * Global API Response Wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
}

/**
 * Legacy Login Response for internal client compatibility
 */
export interface LoginResponse {
  success: boolean;
  data: {
    user: {
      uid: string;
      zaloId: string;
      userName: string;
      phoneNumber?: string;
      avatar: string;
      email?: string;
    };
    backendToken: string;
    refreshToken?: string;
  };
  message?: string;
}

export class AuthApiService {
  constructor() {
    console.log("🔧 AuthApiService initialized");
  }

  async loginWithZalo(authData: ZaloAuthData): Promise<LoginResponse> {
    try {
      console.log("🔵 Sending auth data to backend...");

      // Kiểm tra nếu token trống thì cảnh báo ngay ở FE
      if (!authData.accessToken) {
        console.warn("⚠️ Access Token rỗng! Kiểm tra lại Zalo SDK.");
      }

      const request: LoginRequest = {
        accessToken: authData.accessToken,
        phoneToken: authData.phoneToken,
      };

      if (authData.userInfo) {
        request.userInfo = {
          zaloId: authData.userInfo.id,
          name: authData.userInfo.name,
          avatar: authData.userInfo.avatar,
        };
      }

      // Gọi API bằng apiClient để tự động handle headers và baseUrl
      // Sử dụng /v1/auth/zalo-login theo backend mới
      const response = await apiClient.post<ApiResponse<BackendAuthResponse>>(
        API_ENDPOINTS.AUTH.ZALO_LOGIN,
        request,
        {
          headers: {
            // FIX LỖI 401: Thêm token vào Header theo chuẩn Bearer
            "zalo-access-token": `Bearer ${authData.accessToken}`,
          },
        },
      );

      const serverResponse = response.data;

      // LOG ĐỂ DEBUG: Xem cấu trúc response thực tế từ backend
      console.log("📦 RAW Backend Response:", JSON.stringify(serverResponse, null, 2));

      if (serverResponse.success && serverResponse.data) {
        const { user, tokens } = serverResponse.data;
        console.log("✅ Login successful:", user.name);

        // Map server implementation to client-side LoginResponse structure
        return {
          success: true,
          message: serverResponse.message,
          data: {
            user: {
              uid: user.uid,
              zaloId: user.zaloId || "",
              userName: user.name, // Map 'name' to 'userName'
              phoneNumber: user.phoneNumber,
              avatar: user.avatar || "",
              email: user.email,
            },
            backendToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
          },
        };
      } else {
        console.warn("⚠️ Login response success=false or missing data:", serverResponse);
        return {
          success: false,
          message: serverResponse.message || "Login failed",
          data: null as any,
        };
      }
    } catch (error: any) {
      console.error("❌ Error during login with Zalo:", error.message || error);
      throw error;
    }
  }

  /**
   * Làm mới token bằng refreshToken
   */
  async refreshToken(refreshToken: string): Promise<BackendTokenPair> {
    try {
      console.log("🔵 Requesting token refresh...");
      const response = await apiClient.post<ApiResponse<BackendTokenPair>>(
        API_ENDPOINTS.AUTH.REFRESH_TOKEN,
        { refreshToken }
      );

      if (response.data.success && response.data.data) {
        console.log("✅ Token refresh successful");
        return response.data.data;
      } else {
        throw new Error(response.data.message || "Refresh token failed");
      }
    } catch (error: any) {
      console.error("❌ Error during token refresh:", error.message || error);
      throw error;
    }
  }

  /**
   * Generic GET request with authentication
   * @param endpoint - API endpoint (without base URL)
   * @returns Promise with response data
   */
  async get(endpoint: string): Promise<any> {
    try {
      console.log("🔵 GET request to:", endpoint);
      const response = await apiClient.get(endpoint);
      console.log("✅ GET request successful");
      return response.data;
    } catch (error: any) {
      console.error("❌ Error during GET request:", error.message || error);
      throw error;
    }
  }

  /**
   * Generic POST request with authentication
   * @param endpoint - API endpoint (without base URL)
   * @param body - Request payload
   * @returns Promise with response data
   */
  async post(endpoint: string, body: any): Promise<any> {
    try {
      console.log("🔵 POST request to:", endpoint);
      const response = await apiClient.post(endpoint, body);
      console.log("✅ POST request successful");
      return response.data;
    } catch (error: any) {
      console.error("❌ Error during POST request:", error.message || error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await apiClient.get(API_ENDPOINTS.AUTH.HEALTH);
      return response.status === 200;
    } catch (error) {
      console.error("❌ Backend health check failed:", error);
      return false;
    }
  }
}
