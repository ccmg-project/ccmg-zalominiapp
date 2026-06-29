import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { IHistoryDetailOption } from "@/api/examApi";

export interface WrongQuestion {
  _id: string;
  questionId: string | { _id: string; [key: string]: any };
  attempts: number;
  status: "PENDING" | "SOLVED";
  questionSnapshot?: {
    content: string;
    options: IHistoryDetailOption[];
    explanation?: string;
    audioKey?: string;
  };
}

// Lấy danh sách các câu hỏi sai có trạng thái PENDING của người dùng hiện tại
const getAll = async (
  page = 1,
  limit = 100,
): Promise<{ data: WrongQuestion[]; total: number }> => {
  try {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.WRONG_QUESTIONS.BASE,
      method: "GET",
      params: { page, limit },
    });
    const data: WrongQuestion[] = responseData?.data || [];
    const total: number = responseData?.meta?.total ?? data.length;
    return { data, total };
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách câu hỏi sai:", error);
    return { data: [], total: 0 };
  }
};

// Lấy số lượng câu hỏi sai đang ở trạng thái pending
const getCount = async (): Promise<number> => {
  try {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.WRONG_QUESTIONS.STATISTICS,
      method: "GET",
    });
    return responseData?.data?.pending ?? 0;
  } catch (error) {
    console.error("❌ Lỗi khi lấy thống kê câu hỏi sai:", error);
    return 0;
  }
};

// Gửi đáp án làm lại câu hỏi sai để chấm điểm và cập nhật trạng thái trên server
const submitRetry = async (
  id: string,
  chosenOption: string,
): Promise<{ success: boolean; message: string }> => {
  try {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.WRONG_QUESTIONS.SUBMIT(id),
      method: "POST",
      data: { chosenOption },
    });
    return responseData?.data;
  } catch (error) {
    console.error("❌ Lỗi khi submit câu hỏi sai:", error);
    throw error;
  }
};

// Xóa sạch toàn bộ danh sách câu hỏi sai của người dùng hiện tại
const clearAll = async (): Promise<void> => {
  try {
    await apiRequest<any>({
      url: API_ENDPOINTS.WRONG_QUESTIONS.CLEAR_ALL,
      method: "DELETE",
    });
  } catch (error) {
    console.error("❌ Lỗi khi xóa danh sách câu hỏi sai:", error);
    throw error;
  }
};

// Thêm hàng loạt câu hỏi sai lên database trong lần đồng bộ đầu tiên
const bulkCreate = async (questionIds: string[]): Promise<void> => {
  try {
    await apiRequest<any>({
      url: API_ENDPOINTS.WRONG_QUESTIONS.BULK,
      method: "POST",
      data: { questionIds },
    });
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
