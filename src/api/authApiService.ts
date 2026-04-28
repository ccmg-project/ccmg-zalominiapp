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
 * Login Response Interface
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
    tokens: {
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
    };
    // Legacy mapping (added during mapping)
    backendToken?: string;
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
      if (!authData.accessToken) {
        console.warn("⚠️ Access Token rỗng! Kiểm tra lại Zalo SDK.");
      }

      const request: LoginRequest = {
        accessToken: authData.accessToken,
        phoneToken: authData.phoneToken,
        ...(authData.userInfo && {
          userInfo: {
            zaloId: authData.userInfo.id,
            name: authData.userInfo.name,
            avatar: authData.userInfo.avatar,
          },
        }),
      };

      const response = await apiClient.post<any>(
        API_ENDPOINTS.AUTH.ZALO_LOGIN,
        request,
        { headers: { "zalo-access-token": `Bearer ${authData.accessToken}` } },
      );

      const apiResponse = response.data;
      console.log("📦 RAW Backend Response:", JSON.stringify(apiResponse, null, 2));

      if (!apiResponse.success || !apiResponse.data) {
        console.warn("⚠️ Login response success=false or missing data:", apiResponse);
        return apiResponse;
      }

      return this.mapServerResponse(apiResponse);
    } catch (error: any) {
      console.error("❌ Error during login with Zalo:", error.message || error);
      throw error;
    }
  }

  /**
   * Chuẩn hóa response từ server về format mà client mong đợi.
   */
  private mapServerResponse(apiResponse: any): LoginResponse {
    const { user, tokens } = apiResponse.data;

    const mappedUser = {
      ...user,
      userName: user.userName || user.name,
    };

    const mappedData = {
      ...apiResponse.data,
      user: mappedUser,
      backendToken: tokens?.accessToken,
      refreshToken: tokens?.refreshToken,
    };

    console.log("✅ Login successful:", mappedUser.userName || "Unknown");

    return { ...apiResponse, data: mappedData };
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