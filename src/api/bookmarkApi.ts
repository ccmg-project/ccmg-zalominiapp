import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { IHistoryDetailOption } from "@/api/examApi";
import { resolveQuestionData } from "@/utils/quizHelpers";

/**
 * Interface đại diện cho thông tin câu hỏi được lưu (Bookmark)
 */
export interface BookmarkQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation?: string;
  addedAt?: number;
  audioKey?: string;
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
    const response = await apiClient.get<any>(API_ENDPOINTS.BOOKMARKS.BASE, {
      params: { page, limit },
      cache: false,
    } as any);

    const responseData = response.data;
    const rawQuestions = Array.isArray(responseData?.data)
      ? responseData.data
      : Array.isArray(responseData?.data?.data)
        ? responseData.data.data
        : [];
            
    // Dùng resolveQuestionData để giải ngôn ngữ từ translations thay vì đọc trực tiếp field root
    const data: BookmarkQuestion[] = rawQuestions.map((q: any) => {
      const resolved = resolveQuestionData(q);
      return {
        questionId: String(q._id || q.id),
        content: resolved.content,
        options: resolved.options,
        explanation: resolved.explanation || "",
        addedAt: q.createdAt ? new Date(q.createdAt).getTime() : Date.now(),
        audioKey: resolved.audioKey,
        audioPresignedUrl: resolved.audioPresignedUrl,
      };
    });

    const total =
      responseData?.meta?.total ??
      responseData?.data?.pagination?.total ??
      data.length;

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
    if (isCurrentlyBookmarked) {
      await apiClient.delete(API_ENDPOINTS.BOOKMARKS.BASE, {
        data: { ids: [questionId] },
      });
    } else {
      await apiClient.post(API_ENDPOINTS.BOOKMARKS.BULK, {
        ids: [questionId],
      });
    }
    return !isCurrentlyBookmarked;
  } catch (error) {
    console.error("❌ Lỗi khi toggle bookmark:", error);
    throw error;
  }
};

/**
 * Xóa toàn bộ danh sách câu hỏi đã lưu của user.
 */
const clearAll = async (): Promise<void> => {
  try {
    await apiClient.delete(API_ENDPOINTS.BOOKMARKS.CLEAR_ALL);
  } catch (error) {
    console.error("❌ Lỗi khi xóa sạch danh sách bookmark:", error);
    throw error;
  }
};

/**
 * Thêm hàng loạt câu hỏi đã lưu (dùng khi di chuyển từ local storage lên DB).
 */
const bulkCreate = async (questionIds: string[]): Promise<void> => {
  try {
    await apiClient.post(API_ENDPOINTS.BOOKMARKS.BULK, { ids: questionIds });
  } catch (error) {
    console.error("❌ Lỗi khi lưu hàng loạt câu hỏi bookmark:", error);
    throw error;
  }
};

export const bookmarkApi = {
  getAll,
  toggle,
  clearAll,
  bulkCreate,
};
