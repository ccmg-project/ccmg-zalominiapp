import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';
import { storage, STORAGE_KEYS } from '@/utils/storage';

/**
 * API Client Configuration
 * Centralized HTTP client cho tất cả API calls
 * Hỗ trợ: Request Deduplication, In-memory Caching
 */

// Base URL từ environment variables
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

// Cache configuration
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const cache = new Map<string, { data: any; timestamp: number }>();
const pendingRequests = new Map<string, Promise<AxiosResponse<any>>>();

/**
 * Tạo key duy nhất cho mỗi request dựa trên URL và params
 */
const getCacheKey = (config: AxiosRequestConfig): string => {
    return `${config.method}:${config.url}:${JSON.stringify(config.params || {})}:${JSON.stringify(config.data || {})}`;
};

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
 */
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Thêm auth token từ storage
        const backendToken = storage.getItem<string>(STORAGE_KEYS.BACKEND_TOKEN);
        const zaloToken = storage.getItem<string>(STORAGE_KEYS.ZALO_TOKEN);
        const token = backendToken || zaloToken;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Cache & Deduplication logic cho GET requests
        const useCache = (config as any).cache !== false;

        if (config.method?.toLowerCase() === 'get' && useCache) {
            const key = getCacheKey(config);

            // 1. Kiểm tra Cache
            const cached = cache.get(key);
            if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
                // @ts-ignore - Hacking axios to return cached data
                config.adapter = () => Promise.resolve({
                    data: cached.data,
                    status: 200,
                    statusText: 'OK (from cache)',
                    headers: {},
                    config,
                });
            }

            // 2. Request Deduplication
            const pending = pendingRequests.get(key);
            if (pending) {
                // @ts-ignore - Return existing promise
                config.adapter = () => pending;
            }
        }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

/**
 * Response interceptor
 */
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        const key = getCacheKey(response.config);

        // Lưu vào cache nếu là GET request thành công
        if (response.config.method?.toLowerCase() === 'get' && response.status === 200) {
            cache.set(key, {
                data: response.data,
                timestamp: Date.now()
            });
        }

        // Xóa khỏi danh sách pending
        pendingRequests.delete(key);

        return response;
    },
    (error: AxiosError) => {
        if (error.config) {
            const key = getCacheKey(error.config);
            pendingRequests.delete(key);
        }

        // Handle specific error codes
        if (error.response) {
            switch (error.response.status) {
                case 401:
                case 511:
                    const isLoginPage = window.location.pathname.includes('/login');
                    if (!isLoginPage) {
                        console.warn('Session expired. Redirecting to login...');
                        storage.removeItem(STORAGE_KEYS.USER);
                        storage.removeItem(STORAGE_KEYS.ZALO_TOKEN);
                        storage.removeItem(STORAGE_KEYS.PHONE_TOKEN);
                        storage.removeItem(STORAGE_KEYS.BACKEND_TOKEN);
                        sessionStorage.removeItem('hasLoggedTokens');

                        // Emit event instead of window.location.reload() array to prevent Zalo Mini App crash
                        window.dispatchEvent(new CustomEvent('sessionExpired'));
                    }
                    break;
            }
        }

        return Promise.reject(error);
    }
);

/**
 * Wrapper cho API request để hỗ trợ Deduplication tốt hơn
 */
export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
    const key = getCacheKey(config);

    if (config.method?.toLowerCase() === 'get') {
        const useCache = (config as any).cache !== false;

        if (useCache) {
            const pending = pendingRequests.get(key);
            if (pending) return (await pending).data as T;
        }

        const requestPromise = apiClient.request<T>(config);
        pendingRequests.set(key, requestPromise as any);

        try {
            const response = await requestPromise;
            return response.data;
        } finally {
            pendingRequests.delete(key);
        }
    }

    const response = await apiClient.request<T>(config);
    return response.data;
};

/**
 * Clear cache (e.g., when logout or manual refresh)
 */
export const clearApiCache = () => {
    cache.clear();
    pendingRequests.clear();
};

/**
 * Selective cache invalidation — chỉ xóa các keys chứa pattern
 * VD: invalidateCacheByPattern('/exams/history') giữ lại cache của /exams list
 */
export const invalidateCacheByPattern = (pattern: string) => {
    for (const key of cache.keys()) {
        if (key.includes(pattern)) {
            cache.delete(key);
        }
    }
    for (const key of pendingRequests.keys()) {
        if (key.includes(pattern)) {
            pendingRequests.delete(key);
        }
    }
};

export default apiClient;
