 import { Announcement } from "@/types/Announcement";
import { apiRequest } from "@/api/client";
import API_ENDPOINTS from "@/api/endpoints";

export const announcementApi = {
  // Thực hiện gọi API lấy danh sách các thông báo đang hoạt động từ máy chủ và chuẩn hóa ID của thông báo
  getActiveAnnouncements: async (): Promise<Announcement[]> => {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ANNOUNCEMENTS.ACTIVE,
        method: "GET",
      });
      const list = response?.data || [];

      return list.map((doc: any) => ({
        ...doc,
        id: doc._id?.toString() || doc.id,
      }));
    } catch (error) {
      console.error("Error fetching announcements:", error);
      return [];
    }
  },
};
