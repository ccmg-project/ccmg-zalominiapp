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
  questionId: string | { _id: string; [key: string]: any };
  attempts: number;
  status: "PENDING" | "SOLVED";
  questionSnapshot?: {
    content: string;
    options: IHistoryDetailOption[];
    explanation?: string;
    audioKey?: string; // S3 key của audio câu hỏi chính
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
 * Xóa toàn bộ danh sách câu hỏi sai của người dùng.
 */
const clearAll = async (): Promise<void> => {
  try {
    await apiClient.delete(API_ENDPOINTS.WRONG_QUESTIONS.CLEAR_ALL);
  } catch (error) {
    console.error("❌ Lỗi khi xóa danh sách câu hỏi sai:", error);
    throw error;
  }
};

/**
 * Thêm hàng loạt câu hỏi sai lên database (dùng khi di chuyển từ local storage).
 */
const bulkCreate = async (questionIds: string[]): Promise<void> => {
  try {
    await apiClient.post(API_ENDPOINTS.WRONG_QUESTIONS.BULK, { questionIds });
  } catch (error) {
    console.error("❌ Lỗi khi thêm hàng loạt câu hỏi sai:", error);
    throw error;
  }
};

export const wrongQuestionsApi = {
  getAll,
  getCount,
  submitRetry,
  clearAll,
  bulkCreate,
};
