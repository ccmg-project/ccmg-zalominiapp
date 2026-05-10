import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { IHistoryDetailOption } from "@/api/examApi";

/**
 * Interface đại diện cho thông tin câu hỏi được lưu (Bookmark)
 */
export interface BookmarkQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation?: string;
  addedAt?: number;
}

/**
 * Lấy danh sách toàn bộ câu hỏi đã lưu (Bookmark) từ server.
 * Mặc định limit = 100 để tải đủ câu hỏi phục vụ luyện tập.
 */
const getAll = async (
  page = 1,
  limit = 100,
): Promise<{ data: BookmarkQuestion[]; total: number }> => {
  try {
    const response = await apiClient.get<any>(API_ENDPOINTS.QUESTIONS.BOOKMARKED, {
      params: { page, limit },
      cache: false, // Bỏ qua bộ đệm cache để luôn lấy dữ liệu mới nhất sau mutation
    } as any);

    const responseData = response.data;
    const rawQuestions = Array.isArray(responseData?.data?.data)
      ? responseData.data.data
      : Array.isArray(responseData?.data)
      ? responseData.data
      : [];

    const data: BookmarkQuestion[] = rawQuestions.map((q: any) => ({
      questionId: String(q._id || q.id),
      content: q.content,
      options: q.options || [],
      explanation: q.explanation || "",
      addedAt: q.createdAt ? new Date(q.createdAt).getTime() : Date.now(),
    }));

    // Lấy tổng số lượng thực tế từ metadata hoặc độ dài mảng
    const total = responseData?.data?.pagination?.total ?? data.length;

    return { data, total };
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách bookmark:", error);
    return { data: [], total: 0 };
  }
};

/**
 * Lưu hoặc Hủy lưu câu hỏi thông qua nút chuyển đổi (Toggle)
 * @param questionId - ID của câu hỏi cần xử lý
 * @param isCurrentlyBookmarked - Trạng thái lưu hiện tại
 */
const toggle = async (
  questionId: string,
  isCurrentlyBookmarked: boolean,
): Promise<boolean> => {
  try {
    const url = API_ENDPOINTS.QUESTIONS.BOOKMARK_TOGGLE(questionId);
    if (isCurrentlyBookmarked) {
      await apiClient.delete(url);
    } else {
      await apiClient.post(url);
    }
    return !isCurrentlyBookmarked;
  } catch (error) {
    console.error("❌ Lỗi khi toggle bookmark:", error);
    throw error;
  }
};

/**
 * Xóa toàn bộ danh sách câu hỏi đã lưu
 * Thực hiện xóa song song và bắt lỗi độc lập cho từng phần tử để chống đổ sập tiến trình.
 */
const clearAll = async (questions: BookmarkQuestion[]): Promise<void> => {
  try {
    await Promise.all(
      questions.map(async (q) => {
        try {
          await apiClient.delete(
            API_ENDPOINTS.QUESTIONS.BOOKMARK_TOGGLE(q.questionId),
          );
        } catch (e) {
          console.warn(`⚠️ Failed to delete bookmark for question ${q.questionId}:`, e);
        }
      }),
    );
  } catch (error) {
    console.error("❌ Lỗi khi xóa sạch danh sách bookmark:", error);
    throw error;
  }
};

export const bookmarkApi = {
  getAll,
  toggle,
  clearAll,
};

