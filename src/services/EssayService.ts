import { Essay } from "@/types/Essay";
import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

export class EssayService {
  constructor() { }

  private mapEssay(data: any): Essay {
    return {
      ...data,
      id: data._id || data.id,
    };
  }

  async getAll(): Promise<Essay[]> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ESSAYS.BASE,
        method: 'GET'
      });
      const items = response.data || response;
      return (Array.isArray(items) ? items : []).map((item: any) => this.mapEssay(item));
    } catch (error) {
      console.error("Error fetching all essays:", error);
      return [];
    }
  }

  async getByCategory(categoryName: string): Promise<Essay[]> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ESSAYS.BY_CATEGORY(categoryName),
        method: 'GET'
      });
      const items = response.data || response;
      return (Array.isArray(items) ? items : []).map((item: any) => this.mapEssay(item));
    } catch (error) {
      console.error("Error fetching essays by category:", error);
      return [];
    }
  }

  async getByGroup(group: string): Promise<Essay[]> {
    // Map group name to category value for API
    const categoryMap: Record<string, string> = {
      "Kiến thức cơ sở": "CO_SO",
      "Kiến thức chuyên môn": "CHUYEN_MON"
    };
    const category = categoryMap[group] || group;
    return this.getByCategory(category);
  }

  async getById(id: string): Promise<Essay | null> {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.ESSAYS.BY_ID(id),
        method: 'GET'
      });
      const data = response.data || response;
      return data ? this.mapEssay(data) : null;
    } catch (error) {
      console.error("Error fetching essay by ID:", error);
      return null;
    }
  }
}