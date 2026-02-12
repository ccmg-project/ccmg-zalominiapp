import { ZaloAuthData } from '@/services/providers/IZaloAuthProvider';
import apiClient from './client';

/**
 * Login Request Interface
 */
export interface LoginRequest {
    accessToken: string;
    phoneToken?: string;
    userInfo: {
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
        backendToken: string;
    };
    message?: string;
}

export class AuthApiService {
    constructor() {
        console.log('🔧 AuthApiService initialized');
    }

    async loginWithZalo(authData: ZaloAuthData): Promise<LoginResponse> {
        try {
            console.log('🔵 Sending auth data to backend...');

            // Kiểm tra nếu token trống thì cảnh báo ngay ở FE
            if (!authData.accessToken) {
                console.warn('⚠️ Access Token rỗng! Kiểm tra lại Zalo SDK.');
            }

            const request: LoginRequest = {
                accessToken: authData.accessToken,
                phoneToken: authData.phoneToken,
                userInfo: {
                    zaloId: authData.userInfo.id,
                    name: authData.userInfo.name,
                    avatar: authData.userInfo.avatar
                }
            };

            // Gọi API bằng apiClient để tự động handle headers và baseUrl
            const response = await apiClient.post<LoginResponse>('/auth/login', request, {
                headers: {
                    // FIX LỖI 401: Thêm token vào Header theo chuẩn Bearer
                    'zalo-access-token': `Bearer ${authData.accessToken}`
                }
            });

            const data = response.data;

            // LOG ĐỂ DEBUG: Xem cấu trúc response thực tế từ backend
            console.log('📦 RAW Backend Response:', JSON.stringify(data, null, 2));

            if (data.success && data.data) {
                console.log('✅ Login successful:', data.data.user?.userName || 'Unknown');
            } else {
                console.warn('⚠️ Login response success=false or missing data:', data);
            }

            return data;
        } catch (error: any) {
            console.error('❌ Error during login with Zalo:', error.message || error);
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
            console.log('🔵 GET request to:', endpoint);
            const response = await apiClient.get(endpoint);
            console.log('✅ GET request successful');
            return response.data;
        } catch (error: any) {
            console.error('❌ Error during GET request:', error.message || error);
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
            console.log('🔵 POST request to:', endpoint);
            const response = await apiClient.post(endpoint, body);
            console.log('✅ POST request successful');
            return response.data;
        } catch (error: any) {
            console.error('❌ Error during POST request:', error.message || error);
            throw error;
        }
    }

    async healthCheck(): Promise<boolean> {
        try {
            const response = await apiClient.get('/health');
            return response.status === 200;
        } catch (error) {
            console.error('❌ Backend health check failed:', error);
            return false;
        }
    }
}