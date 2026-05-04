import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { IHistoryDetailOption } from "@/api/examApi";

/**
 * Interface ánh xạ dữ liệu câu hỏi sai từ API server.
 * _id: ID của bản ghi WrongQuestion (dùng khi submit retry)
 * questionId: ID câu hỏi gốc
 * questionSnapshot: bản chụp câu hỏi tại thời điểm làm sai
 */
export interface WrongQuestion {
  _id: string;
  questionId: string;
  attempts: number;
  status: "PENDING" | "SOLVED";
  questionSnapshot?: {
    content: string;
    options: IHistoryDetailOption[];
    explanation?: string;
  };
}

/**
 * Lấy danh sách các câu hỏi sai (status = PENDING) của user hiện tại.
 * Trả về cả data và total thực tế từ API metadata để hiển thị đúng số câu.
 */
const getAll = async (
  page = 1,
  limit = 100,
): Promise<{ data: WrongQuestion[]; total: number }> => {
  try {
    const response = await apiClient.get<any>(API_ENDPOINTS.WRONG_QUESTIONS.BASE, {
      params: { page, limit },
    });
    const data: WrongQuestion[] = response.data.data || [];
    // Lấy total từ metadata nếu có, fallback về data.length
    const total: number = response.data.meta?.total ?? data.length;
    return { data, total };
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách câu hỏi sai:", error);
    return { data: [], total: 0 };
  }
};


/**
 * Lấy số lượng câu hỏi sai đang pending
 */
const getCount = async (): Promise<number> => {
  try {
    const response = await apiClient.get<any>(API_ENDPOINTS.WRONG_QUESTIONS.STATISTICS);
    return response.data.data?.pending ?? 0;
  } catch (error) {
    console.error("❌ Lỗi khi lấy thống kê câu hỏi sai:", error);
    return 0;
  }
};

/**
 * Làm lại một câu hỏi sai.
 * Nếu trả lời đúng → server sẽ đánh dấu SOLVED (tương đương xóa khỏi danh sách).
 * Nếu sai → server tăng attempts.
 */
const submitRetry = async (
  id: string,
  chosenOption: string,
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.post<any>(
      API_ENDPOINTS.WRONG_QUESTIONS.SUBMIT(id),
      { chosenOption },
    );
    return response.data.data;
  } catch (error) {
    console.error("❌ Lỗi khi submit câu hỏi sai:", error);
    throw error;
  }
};

/**
 * Xóa toàn bộ danh sách câu hỏi sai.
 * TODO: Đang chờ backend bổ sung endpoint DELETE /v1/wrong-questions.
 * Hàm này sẽ được kích hoạt khi API sẵn sàng.
 */
const clearAll = async (): Promise<void> => {
  // TODO: Thay bằng API call khi backend sẵn sàng
  // await apiClient.delete(API_ENDPOINTS.WRONG_QUESTIONS.BASE);
  console.warn("⏳ clearAll đang chờ backend bổ sung endpoint.");
};

export const wrongQuestionsApi = {
  getAll,
  getCount,
  submitRetry,
  clearAll,
};
