/**
 * Type definitions cho Zalo SDK
 * Định nghĩa các types cho responses từ Zalo Mini Program SDK
 */

/**
 * Zalo User Info từ getUserInfo() API
 */
export interface ZaloUserInfo {
    id: string;           // Zalo User ID
    name: string;         // Tên người dùng
    avatar?: string;      // URL avatar
    birthday?: string;    // Ngày sinh (format: YYYY-MM-DD)
    gender?: number;      // 0: Nữ, 1: Nam, -1: Không xác định
}

/**
 * Response từ getAccessToken() API
 */
export interface ZaloAccessTokenResponse {
    accessToken: string;
    errorCode?: number;
    errorMessage?: string;
}

/**
 * Response từ getUserInfo() API
 */
export interface ZaloUserInfoResponse {
    userInfo: ZaloUserInfo;
    errorCode?: number;
    errorMessage?: string;
}

/**
 * Zalo API Error
 */
export interface ZaloAPIError {
    errorCode: number;
    errorMessage: string;
}

/**
 * Zalo Setting Response
 */
export interface ZaloSettingResponse {
    authSetting: {
        'scope.userInfo': boolean;
        'scope.userLocation': boolean;
        [key: string]: boolean;
    };
}

/**
 * Type guard để kiểm tra ZaloAPIError
 */
export function isZaloAPIError(response: any): response is ZaloAPIError {
    return response && typeof response.errorCode === 'number' && typeof response.errorMessage === 'string';
}

/**
 * Convert Zalo gender number to string
 */
export function convertZaloGender(gender?: number): string {
    if (gender === undefined || gender === -1) return '';
    return gender === 1 ? 'male' : 'female';
}
