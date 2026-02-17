import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';
import { storage, STORAGE_KEYS } from '@/utils/storage';

/**
 * API Client Configuration
 * Centralized HTTP client cho tất cả API calls
 */

// Base URL từ environment variables
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

/**
 * Axios instance với default config
 */
export const apiClient: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true', // Bypass Ngrok warning page
    },
});

/**
 * Request interceptor
 * Thêm authentication token, logging, etc.
 */
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Thêm auth token từ storage (đã được AuthService lưu)
        // Ưu tiên backendToken (JWT) cho các request gọi lên backend
        const backendToken = storage.getItem<string>(STORAGE_KEYS.BACKEND_TOKEN);
        const zaloToken = storage.getItem<string>(STORAGE_KEYS.ZALO_TOKEN);

        const token = backendToken || zaloToken;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

/**
 * Response interceptor
 * Handle errors globally, transform responses
 */
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error: AxiosError) => {
        // Handle specific error codes
        if (error.response) {
            switch (error.response.status) {
                case 401:
                case 511: // Network Authentication Required
                    // Unauthorized - redirect to login

                    // Prevent infinite loop if already on login page or verifying
                    const isLoginPage = window.location.pathname.includes('/login');
                    if (!isLoginPage) {
                        console.warn('Session expired. Redirecting to login...');

                        // Clear auth data from storage
                        storage.removeItem(STORAGE_KEYS.USER);
                        storage.removeItem(STORAGE_KEYS.ZALO_TOKEN);
                        storage.removeItem(STORAGE_KEYS.PHONE_TOKEN);
                        storage.removeItem(STORAGE_KEYS.BACKEND_TOKEN);

                        // Clear session state
                        sessionStorage.removeItem('hasLoggedTokens');

                        // Reload page to trigger re-auth flow
                        setTimeout(() => {
                            window.location.reload();
                        }, 500);
                    }
                    break;
                case 403:
                    // console.error('Forbidden - insufficient permissions');
                    break;
                case 404:
                    // console.error('Not found');
                    break;
                case 500:
                    // console.error('Server error');
                    break;
                default:
                // console.error('API Error:', error.response.data);
            }
        }

        return Promise.reject(error);
    }
);

/**
 * Generic API request helper
 */
export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.request<T>(config);
    return response.data;
};

export default apiClient;
