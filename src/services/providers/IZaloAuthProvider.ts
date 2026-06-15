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
 * Zalo Authentication Data
 * Tổng hợp tất cả dữ liệu xác thực từ Zalo
 */
export interface ZaloAuthData {
  accessToken: string;
  userInfo?: ZaloUserInfo; // Optional — backend fetches server-side for silent auth
  phoneToken?: string;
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
  getUserInfo(autoRequestPermission?: boolean): Promise<ZaloUserInfo>;

  /**
   * Lấy access token từ Zalo
   * @returns Promise chứa access token string
   */
  getAccessToken(): Promise<string>;

  /**
   * Lấy phone number token từ Zalo
   * @returns Promise chứa phone token hoặc null nếu user từ chối
   */
  getPhoneNumberToken(): Promise<string | null>;

  /**
   * Yêu cầu quyền truy cập từ user một cách tường minh
   * @returns Promise<void>
   */
  authorize(): Promise<void>;

  // Yêu cầu quyền chỉ riêng scope số điện thoại
  authorizePhone(): Promise<void>;

  /**
   * Lấy tất cả dữ liệu xác thực một lần
   * Gọi song song các APIs để tối ưu performance
   * @returns Promise chứa ZaloAuthData
   */
  getAllAuthData(): Promise<ZaloAuthData>;
}
