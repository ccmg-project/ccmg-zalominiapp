import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { IHistoryDetailOption } from "@/api/examApi";
import { resolveQuestionData } from "@/utils/quizHelpers";

// Interface đại diện cho thông tin câu hỏi được lưu (Bookmark)
export interface BookmarkQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation?: string;
  addedAt?: number;
  audioKey?: string;
  audioPresignedUrl?: string;
}

// Lấy danh sách toàn bộ câu hỏi đã lưu (Bookmark) từ server
const getAll = async (
  page = 1,
  limit = 100,
): Promise<{ data: BookmarkQuestion[]; total: number }> => {
  try {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.BOOKMARKS.BASE,
      method: "GET",
      params: { page, limit },
      cache: false,
    } as any);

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

// Lưu hoặc Hủy lưu câu hỏi thông qua nút chuyển đổi (Toggle)
const toggle = async (
  questionId: string,
  isCurrentlyBookmarked: boolean,
): Promise<boolean> => {
  try {
    if (isCurrentlyBookmarked) {
      await apiRequest<any>({
        url: API_ENDPOINTS.BOOKMARKS.BASE,
        method: "DELETE",
        data: { ids: [questionId] },
      });
    } else {
      await apiRequest<any>({
        url: API_ENDPOINTS.BOOKMARKS.BULK,
        method: "POST",
        data: { ids: [questionId] },
      });
    }
    return !isCurrentlyBookmarked;
  } catch (error) {
    console.error("❌ Lỗi khi toggle bookmark:", error);
    throw error;
  }
};

// Xóa toàn bộ danh sách câu hỏi đã lưu của user
const clearAll = async (): Promise<void> => {
  try {
    await apiRequest<any>({
      url: API_ENDPOINTS.BOOKMARKS.CLEAR_ALL,
      method: "DELETE",
    });
  } catch (error) {
    console.error("❌ Lỗi khi xóa sạch danh sách bookmark:", error);
    throw error;
  }
};

// Thêm hàng loạt câu hỏi đã lưu (dùng khi di chuyển từ local storage lên DB)
const bulkCreate = async (questionIds: string[]): Promise<void> => {
  try {
    await apiRequest<any>({
      url: API_ENDPOINTS.BOOKMARKS.BULK,
      method: "POST",
      data: { ids: questionIds },
    });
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
