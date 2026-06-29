import { apiRequest } from "./client";
import API_ENDPOINTS from "./endpoints";
import { Banner } from "@/types/Banner";

export const bannerApi = {
  // Lấy danh sách các banner đang hoạt động và thỏa mãn điều kiện hiển thị theo vị trí
  getActiveBanners: async (position: string = "HOME"): Promise<Banner[]> => {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.BANNERS.ACTIVE,
        method: "GET",
        params: { position },
      });
      return response?.data || [];
    } catch (error) {
      console.error("Failed to fetch active banners:", error);
      return [];
    }
  },
};
