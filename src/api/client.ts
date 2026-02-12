import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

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
        // Thêm auth token từ localStorage (đã được AuthService lưu)
        const token = localStorage.getItem('zaloToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
        return config;
    },
    (error: AxiosError) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

/**
 * Response interceptor
 * Handle errors globally, transform responses
 */
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        console.log('📥 API Response:', response.status, response.config.url);
        return response;
    },
    (error: AxiosError) => {
        console.error('❌ Response Error:', error.response?.status, error.config?.url);

        // Handle specific error codes
        if (error.response) {
            switch (error.response.status) {
                case 401:
                    // Unauthorized - redirect to login
                    console.error('Unauthorized - please login');
                    // TODO: Trigger logout/redirect
                    break;
                case 403:
                    console.error('Forbidden - insufficient permissions');
                    break;
                case 404:
                    console.error('Not found');
                    break;
                case 500:
                    console.error('Server error');
                    break;
                default:
                    console.error('API Error:', error.response.data);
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
