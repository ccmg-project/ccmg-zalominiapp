import { Announcement } from "@/types/Announcement";
import apiClient from "@/api/client";
import API_ENDPOINTS from "@/api/endpoints";

export class AnnouncementService {
  async getActiveAnnouncements(): Promise<Announcement[]> {
    try {
      const response = await apiClient.get<any>(
        API_ENDPOINTS.ANNOUNCEMENTS.ACTIVE,
      );
      const result = response.data;
      const list = result.data || [];

      return list.map((doc: any) => ({
        ...doc,
        id: doc._id?.toString() || doc.id,
      }));
    } catch (error) {
      console.error("Error fetching announcements:", error);
      return [];
    }
  }
}