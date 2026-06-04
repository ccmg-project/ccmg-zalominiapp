import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosError,
  AxiosResponse,
} from "axios";
import { storage, STORAGE_KEYS } from "@/utils/storage";

/**
 * API Client Configuration
 * Centralized HTTP client cho tất cả API calls
 * Hỗ trợ: Request Deduplication, In-memory Caching
 */

// Base URL từ environment variables
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.example.com";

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
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true", // Bypass Ngrok warning page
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

    if (config.method?.toLowerCase() === "get" && useCache) {
      const key = getCacheKey(config);

      // 1. Kiểm tra Cache
      const cached = cache.get(key);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        // @ts-ignore - Hacking axios to return cached data
        config.adapter = () =>
          Promise.resolve({
            data: cached.data,
            status: 200,
            statusText: "OK (from cache)",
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
  },
);

// Cờ chống gọi refresh token nhiều lần đồng thời
let isRefreshingToken = false;
// Hàng đợi các request bị chặn trong khi đang refresh token
let refreshSubscribers: ((token: string) => void)[] = [];

// Thêm request vào hàng đợi chờ token mới
const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

// Phát lại tất cả request đang đợi với token mới
const onTokenRefreshed = (newToken: string) => {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
};

/**
 * Thực hiện silent auth để lấy token mới từ Zalo SDK
 * Trả về backendToken mới hoặc null nếu thất bại
 */
const refreshAuthToken = async (): Promise<string | null> => {
  try {
    // Import động để tránh circular dependency với ServiceContainer
    const { serviceContainer } = await import("@/services/ServiceContainer");

    const accessToken =
      await serviceContainer.zaloAuthProvider.getAccessToken();
    if (!accessToken) return null;

    const response = await serviceContainer.authApiService.loginWithZalo({
      accessToken,
    });
    if (response?.data?.backendToken) {
      const newToken = response.data.backendToken;
      serviceContainer.authService.saveAuthData({
        accessToken,
        backendToken: newToken,
        refreshToken: response.data.refreshToken,
        user: response.data.user as any,
      });
      return newToken;
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Response interceptor
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const key = getCacheKey(response.config);

    // Lưu vào cache nếu là GET request thành công
    if (
      response.config.method?.toLowerCase() === "get" &&
      response.status === 200
    ) {
      cache.set(key, {
        data: response.data,
        timestamp: Date.now(),
      });
    }

    // Xóa khỏi danh sách pending
    pendingRequests.delete(key);

    return response;
  },
  async (error: AxiosError) => {
    if (error.config) {
      const key = getCacheKey(error.config);
      pendingRequests.delete(key);
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Xử lý 401: tự động refresh token và retry request thay vì clear session
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshingToken) {
        // Nếu đang refresh thì đợi token mới và retry
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken: string) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      isRefreshingToken = true;

      const newToken = await refreshAuthToken();

      isRefreshingToken = false;

      if (newToken) {
        // Retry tất cả request đang đợi với token mới
        onTokenRefreshed(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }

      // Refresh thất bại → mới clear session và báo lỗi
      const isLoginPage = window.location.pathname.includes("/login");
      if (!isLoginPage) {
        console.warn(
          "Session expired và không thể refresh. Redirecting to login...",
        );
        storage.removeItem(STORAGE_KEYS.USER);
        storage.removeItem(STORAGE_KEYS.ZALO_TOKEN);
        storage.removeItem(STORAGE_KEYS.PHONE_TOKEN);
        storage.removeItem(STORAGE_KEYS.BACKEND_TOKEN);
        sessionStorage.removeItem("hasLoggedTokens");
        window.dispatchEvent(new CustomEvent("sessionExpired"));
      }
    }

    if (error.response?.status === 511) {
      const isLoginPage = window.location.pathname.includes("/login");
      if (!isLoginPage) {
        console.warn("Session expired. Redirecting to login...");
        storage.removeItem(STORAGE_KEYS.USER);
        storage.removeItem(STORAGE_KEYS.ZALO_TOKEN);
        storage.removeItem(STORAGE_KEYS.PHONE_TOKEN);
        storage.removeItem(STORAGE_KEYS.BACKEND_TOKEN);
        sessionStorage.removeItem("hasLoggedTokens");
        window.dispatchEvent(new CustomEvent("sessionExpired"));
      }
    }

    return Promise.reject(error);
  },
);

/**
 * Wrapper cho API request để hỗ trợ Deduplication tốt hơn
 */
export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const key = getCacheKey(config);

  if (config.method?.toLowerCase() === "get") {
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
