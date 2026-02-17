import { atom } from "recoil";

/**
 * Zalo User Information
 * Thông tin cơ bản của người dùng từ Zalo
 */
export interface ZaloUserInfo {
    id: string;
    name: string;
    avatar: string;
    followedOA?: boolean;
}

/**
 * Zalo Authentication Data
 * Tổng hợp tất cả dữ liệu xác thực từ Zalo
 */
export interface ZaloAuthData {
    accessToken: string;
    userInfo: ZaloUserInfo;
    phoneToken?: string;
}

/**
 * Backend User
 * Thông tin người dùng đầy đủ từ backend
 */
export interface BackendUser {
    uid: string;
    zaloId: string;
    userName: string;
    phoneNumber?: string;
    avatar: string;
    email?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Authentication State
 * Trạng thái xác thực của ứng dụng
 */
export interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    user: BackendUser | null;
}

export const useState = atom<ZaloUserInfo | {}>({
    key: "user",
    default: {},
})