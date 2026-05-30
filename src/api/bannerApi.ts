import apiClient from "./client";
import API_ENDPOINTS from "./endpoints";
import { Banner } from "@/types/Banner";

/**
 * API client cho Module Banner
 */
export const bannerApi = {
  /**
   * Lấy danh sách các banner đang hoạt động và thỏa mãn điều kiện hiển thị
   * @param position Vị trí hiển thị (mặc định: HOME)
   */
  getActiveBanners: async (position: string = "HOME"): Promise<Banner[]> => {
    try {
      const response = await apiClient.get<any>(
        `${API_ENDPOINTS.BANNERS.ACTIVE}?position=${position}`,
      );
      const result = response.data; // API wrapper trả về { success, data, ... }
      return result.data || [];
    } catch (error) {
      console.error("Failed to fetch active banners:", error);
      return [];
    }
  },
};
