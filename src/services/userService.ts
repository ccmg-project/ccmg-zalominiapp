import { UserModel } from "@/types/User";
import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

/**
 * User Service
 * Service layer cho user-related business logic sử dụng REST API
 * Thay thế Firebase Repository cũ
 */
export class UserService {
  constructor() { }

  /**
   * Lấy thông tin user hiện tại
   */
  async getMe(): Promise<UserModel | null> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.USERS.ME,
        method: 'GET'
      });
      return response?.data || null;
    } catch (error) {
      console.error("Error fetching current user profile:", error);
      return null;
    }
  }

  /**
   * Lấy user từ database dựa trên User ID (Deprecated, use getMe)
   */
  async getUserById(_uid: string): Promise<UserModel | null> {
    return this.getMe();
  }

  /**
   * Cập nhật thông tin user
   */
  async updateUser(
    _uid: string,
    updates: Partial<UserModel>,
  ): Promise<UserModel> {
    const response = await apiRequest<any>({
      url: API_ENDPOINTS.USERS.UPDATE,
      method: 'PATCH',
      data: updates
    });
    return response.data;
  }

  /**
   * Xóa user
   */
  async deleteUser(_uid: string): Promise<boolean> {
    console.warn("Delete user is not supported via this API yet");
    return false;
  }
}
