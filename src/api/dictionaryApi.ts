import apiClient from "./client";
import API_ENDPOINTS from "./endpoints";

export interface IDictionaryTerm {
  _id: string;
  term: string;
  definition: string;
}

export const dictionaryApi = {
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
};
