import apiClient from "./client";
import API_ENDPOINTS from "./endpoints";

export interface IDictionaryTerm {
  _id: string;
  term: string;
  definition: string;
}

export const dictionaryApi = {
  // Lấy chi tiết một thuật ngữ từ điển theo ID
  getTermById: async (termId: string): Promise<IDictionaryTerm | null> => {
    try {
      const response = await apiClient.get<any>(
        API_ENDPOINTS.DICTIONARY.BY_ID(termId),
      );
      const result = response.data; // result is the body { success, data, ... }
      return result.data;
    } catch (error) {
      console.error("Failed to fetch dictionary term:", error);
      return null;
    }
  },

  // Lấy danh sách thuật ngữ từ điển phân trang từ server
  getTerms: async (
    page = 1,
    limit = 20,
    search?: string,
  ): Promise<{
    data: IDictionaryTerm[];
    pagination?: { totalPages: number };
  }> => {
    try {
      const response = await apiClient.get<any>(API_ENDPOINTS.DICTIONARY.BASE, {
        params: { page, limit, search },
      });
      const result = response.data;
      return {
        data: result.data || [],
        pagination: result.meta,
      };
    } catch (error) {
      console.error("Failed to fetch dictionary terms:", error);
      return { data: [] };
    }
  },
};
