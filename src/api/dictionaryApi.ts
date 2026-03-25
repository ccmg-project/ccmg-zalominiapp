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
      const response = await apiClient.get<IDictionaryTerm>(
        API_ENDPOINTS.DICTIONARY.BY_ID(termId)
      );
      return response.data;
    } catch (error) {
      console.error("Failed to fetch dictionary term:", error);
      return null;
    }
  },
};
