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
   * Lấy user từ database dựa trên Zalo ID
   */
  async getUserByZaloId(zaloId: string): Promise<UserModel | null> {
    try {
      return await apiRequest<UserModel>({
        url: API_ENDPOINTS.USERS.BY_ZALO_ID(zaloId),
        method: 'GET'
      });
    } catch (error) {
      console.error("Error fetching user by Zalo ID:", error);
      return null;
    }
  }

  /**
   * Lấy user từ database dựa trên User ID
   */
  async getUserById(uid: string): Promise<UserModel | null> {
    try {
      return await apiRequest<UserModel>({
        url: API_ENDPOINTS.USERS.BY_ID(uid),
        method: 'GET'
      });
    } catch (error) {
      console.error("Error fetching user by ID:", error);
      return null;
    }
  }

  /**
   * Tạo user mới trong database từ thông tin Zalo
   */
  async createUserFromZalo(
    zaloId: string,
    zaloName: string,
    zaloAvatar?: string,
  ): Promise<UserModel> {
    try {
      const newUser: Partial<UserModel> = {
        zaloId: zaloId,
        userName: zaloName,
        avatar: zaloAvatar,
      };

      return await apiRequest<UserModel>({
        url: API_ENDPOINTS.USERS.CREATE,
        method: 'POST',
        data: newUser
      });
    } catch (error) {
      console.error("Error creating user from Zalo:", error);
      throw error;
    }
  }

  /**
   * Cập nhật thông tin user
   */
  async updateUser(
    uid: string,
    updates: Partial<UserModel>,
  ): Promise<UserModel> {
    return await apiRequest<UserModel>({
      url: API_ENDPOINTS.USERS.UPDATE(uid),
      method: 'PATCH', // Giả định dùng PATCH hoặc PUT theo backend chuẩn
      data: updates
    });
  }

  /**
   * Xóa user
   */
  async deleteUser(uid: string): Promise<boolean> {
    try {
      await apiRequest({
        url: API_ENDPOINTS.USERS.DELETE(uid),
        method: 'DELETE'
      });
      return true;
    } catch (error) {
      console.error("Error deleting user:", error);
      return false;
    }
  }
}
