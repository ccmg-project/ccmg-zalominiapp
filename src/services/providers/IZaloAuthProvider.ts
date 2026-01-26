/**
 * Zalo User Information
 * Data structure cho thông tin user từ Zalo
 */
export interface ZaloUserInfo {
    id: string;
    name: string;
    avatar: string;
    followedOA?: boolean;
}

/**
 * Interface cho Zalo Authentication Provider
 * Abstraction layer cho Zalo SDK để dễ testing và không phụ thuộc trực tiếp vào zmp-sdk
 */
export interface IZaloAuthProvider {
    /**
     * Lấy thông tin user từ Zalo
     * @returns Promise chứa ZaloUserInfo
     */
    getUserInfo(): Promise<ZaloUserInfo>;

    /**
     * Lấy access token từ Zalo
     * @returns Promise chứa access token string
     */
    getAccessToken(): Promise<string>;
}
