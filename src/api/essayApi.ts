import { Essay } from "@/types/Essay";
import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

// Chuyển đổi dữ liệu thô từ backend thành kiểu Essay ở client
const mapEssay = (data: any): Essay => {
  return {
    ...data,
    id: data._id || data.id,
  };
};

export const essayApi = {
  // Lấy toàn bộ danh sách bài luận từ backend
  getAll: async (): Promise<Essay[]> => {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ESSAYS.BASE,
        method: "GET",
      });
      const data = response?.data || response;
      return (Array.isArray(data) ? data : []).map(mapEssay);
    } catch (error) {
      console.error("Error fetching all essays:", error);
      return [];
    }
  },

  // Lấy danh sách bài luận theo danh mục từ backend
  getByCategory: async (categoryName: string): Promise<Essay[]> => {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ESSAYS.BY_CATEGORY(categoryName),
        method: "GET",
      });
      const data = response?.data || response;
      return (Array.isArray(data) ? data : []).map(mapEssay);
    } catch (error) {
      console.error("Error fetching essays by category:", error);
      return [];
    }
  },

  // Lấy danh sách bài luận theo nhóm Kiến thức cơ sở hoặc Kiến thức chuyên môn
  getByGroup: async (group: string): Promise<Essay[]> => {
    const categoryMap: Record<string, string> = {
      "Kiến thức cơ sở": "CO_SO",
      "Kiến thức chuyên môn": "CHUYEN_MON",
    };
    const category = categoryMap[group] || group;
    return essayApi.getByCategory(category);
  },

  // Lấy chi tiết một bài luận theo ID từ backend
  getById: async (id: string): Promise<Essay | null> => {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ESSAYS.BY_ID(id),
        method: "GET",
      });
      let data = response?.data || response;
      if (data && data.data && !data.id && !data._id) data = data.data;
      return data ? mapEssay(data) : null;
    } catch (error) {
      console.error("Error fetching essay by ID:", error);
      return null;
    }
  },
};
