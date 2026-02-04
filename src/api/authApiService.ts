import { ZaloAuthData } from '@/services/providers/IZaloAuthProvider';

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
    private baseUrl: string;

    constructor(baseUrl: string = import.meta.env.VITE_API_BASE_URL || '') {
        // Đảm bảo baseUrl luôn kết thúc bằng dấu / để tránh lỗi nối chuỗi
        this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        console.log('🔧 AuthApiService initialized with base URL:', this.baseUrl);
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

            // Gọi API với cả Header và Body
            const response = await fetch(`${this.baseUrl}auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // FIX LỖI 401: Thêm token vào Header theo chuẩn Bearer
                    'zalo-access-token': `Bearer ${authData.accessToken}`
                },
                body: JSON.stringify(request)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('❌ Backend response error:', response.status, errorData);
                throw new Error(errorData.message || `Login failed: ${response.statusText}`);
            }

            const data: LoginResponse = await response.json();

            // LOG ĐỂ DEBUG: Xem cấu trúc response thực tế từ backend
            console.log('📦 RAW Backend Response:', JSON.stringify(data, null, 2));
            console.log('📦 Response structure check:');
            console.log('   - Has data?', !!data.data);
            console.log('   - Has data.user?', !!(data.data && data.data.user));
            console.log('   - Has data.backendToken?', !!(data.data && data.data.backendToken));

            console.log('✅ Login successful:', data.data?.user?.userName || 'Unknown');

            return data;
        } catch (error: any) {
            console.error('❌ Error during login with Zalo:', error.message);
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
            const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint.slice(1) : endpoint}`;
            console.log('🔵 GET request to:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('❌ GET request failed:', response.status, errorData);
                throw new Error(errorData.message || `Request failed: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('✅ GET request successful');
            return data;
        } catch (error: any) {
            console.error('❌ Error during GET request:', error.message);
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
            const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint.slice(1) : endpoint}`;
            console.log('🔵 POST request to:', url);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('❌ POST request failed:', response.status, errorData);
                throw new Error(errorData.message || `Request failed: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('✅ POST request successful');
            return data;
        } catch (error: any) {
            console.error('❌ Error during POST request:', error.message);
            throw error;
        }
    }

    async healthCheck(): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}health`, {
                method: 'GET'
            });
            return response.ok;
        } catch (error) {
            console.error('❌ Backend health check failed:', error);
            return false;
        }
    }
}