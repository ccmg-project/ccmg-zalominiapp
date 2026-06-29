import { apiRequest } from "./client";
import API_ENDPOINTS from "./endpoints";
import { getCurrentLanguage } from "@/i18n";

export interface IDictionaryTerm {
  _id: string;
  term: string;
  definition: string;
  autoAnnotateEnabled?: boolean;
}

// Hàm hỗ trợ phân tích và chuyển đổi dữ liệu thuật ngữ từ điển đa ngôn ngữ sang cấu trúc phẳng cho client sử dụng
export const resolveDictionaryData = (item: any): IDictionaryTerm => {
  if (!item) return { _id: "", term: "", definition: "" };

  const currentLang = getCurrentLanguage();
  const translations = item.translations || {};
  const translation =
    translations[currentLang] ||
    translations.vi ||
    Object.values(translations)[0] as any;

  return {
    _id: item.id || item._id || "",
    term: translation?.term || item.term || "",
    definition: translation?.definition || item.definition || "",
    autoAnnotateEnabled: Boolean(item.autoAnnotateEnabled),
  };
};

export const dictionaryApi = {
  // Lấy chi tiết một thuật ngữ từ điển theo ID từ server
  getTermById: async (termId: string): Promise<IDictionaryTerm | null> => {
    try {
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.DICTIONARY.BY_ID(termId),
        method: "GET",
      });
      return response?.data ? resolveDictionaryData(response.data) : null;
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
      const response = await apiRequest<any>({
        url: API_ENDPOINTS.DICTIONARY.BASE,
        method: "GET",
        params: { page, limit, search },
      });
      const rawData = Array.isArray(response?.data) ? response.data : [];
      return {
        data: rawData.map(resolveDictionaryData),
        pagination: response?.meta,
      };
    } catch (error) {
      console.error("Failed to fetch dictionary terms:", error);
      return { data: [] };
    }
  },
};
