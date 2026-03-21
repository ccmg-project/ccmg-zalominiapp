// import apiClient from "./apiClient";
// import API_ENDPOINTS from "./endpoints";

export interface IDictionaryTerm {
  _id: string;
  term: string;
  definition: string;
}

// Giữ lại Mock Data theo yêu cầu của bạn, tạm thời đóng vai trò database
const MOCK_DICTIONARY_DATA: Record<string, Omit<IDictionaryTerm, "_id">> = {
  "69bcf1d730bcd770103c2614": {
    term: "khi tư vấn",
    definition:
      "Tư vấn bất động sản là hoạt động giải đáp, hướng dẫn, và cung cấp thông tin hữu ích về bất động sản cho khách hàng, giúp họ đưa ra quyết định đúng đắn.",
  },
};

export const dictionaryApi = {
  getTermById: async (termId: string): Promise<IDictionaryTerm> => {
    // Call API thật sau này
    // const response = await apiClient.get(API_ENDPOINTS.DICTIONARY.BY_ID(termId));
    // return response.data;

    // Giả lập call API tốn 500ms
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const mockData = MOCK_DICTIONARY_DATA[termId];
        if (mockData) {
          resolve({
            _id: termId,
            term: mockData.term,
            definition: mockData.definition,
          });
        } else {
          // Trả về undefined thay vì văng Lỗi để Modal có thể hiển thị Text "Đang cập nhật"
          resolve({
            _id: termId,
            term: "Không tìm thấy",
            definition: "Nội dung giải nghĩa đang được hệ thống cập nhật...",
          });
        }
      }, 500);
    });
  },
};
