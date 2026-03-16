import { Announcement } from "@/types/Announcement";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

export class AnnouncementService {
    async getActiveAnnouncements(): Promise<Announcement[]> {
        try {
            const response = await apiClient.get<Announcement[]>(API_ENDPOINTS.ANNOUNCEMENTS.ACTIVE);
            
            // Map data if needed (MongoDB _id to id)
            return (response.data || []).map((doc: any) => ({
                ...doc,
                id: doc._id?.toString() || doc.id,
            }));
        } catch (error) {
            console.error("Error fetching announcements:", error);
            return [];
        }
    }
}