import { IUserRepository } from "./IUserRepository";
import { UserModel } from "@/types/User";
import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

/**
 * API implementation của IUserRepository
 * Concrete implementation cho REST API (NestJS)
 */
export class ApiUserRepository implements IUserRepository {
  constructor() {}

  /**
   * Lấy user từ API dựa trên Zalo ID
   */
  async getUserByZaloId(zaloId: string): Promise<UserModel | null> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.USERS.BY_ZALO_ID(zaloId),
        method: "GET",
      });
      return response?.data || null;
    } catch (error) {
      console.error("Error fetching user from API by Zalo ID:", error);
      return null;
    }
  }

  /**
   * Lấy user từ API dựa trên User ID
   */
  async getUserById(uid: string): Promise<UserModel | null> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.USERS.BY_ID(uid),
        method: "GET",
      });
      return response?.data || null;
    } catch (error) {
      console.error("Error fetching user from API by ID:", error);
      return null;
    }
  }

  /**
   * Tạo user mới qua API
   */
  async createUser(user: Partial<UserModel>): Promise<UserModel> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.AUTH.REGISTER,
        method: "POST",
        data: user,
      });
      return response.data;
    } catch (error) {
      console.error("Error creating user via API:", error);
      throw error;
    }
  }

  /**
   * Cập nhật user qua API
   */
  async updateUser(
    _uid: string,
    updates: Partial<UserModel>,
  ): Promise<UserModel> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.USERS.UPDATE,
        method: "PATCH",
        data: updates,
      });
      return response.data;
    } catch (error) {
      console.error("Error updating user via API:", error);
      throw error;
    }
  }

  /**
   * Xóa user qua API
   */
  async deleteUser(uid: string): Promise<boolean> {
    try {
      await apiRequest<any>({
        url: API_ENDPOINTS.USERS.DELETE(uid),
        method: "DELETE",
      });
      return true;
    } catch (error) {
      console.error("Error deleting user via API:", error);
      return false;
    }
  }
}
