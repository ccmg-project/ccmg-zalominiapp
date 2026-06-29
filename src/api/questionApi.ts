import { IRawOption } from "@/types/Exam";
import { apiRequest } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export interface IQuestionResponse {
  _id: string;
  content: string;
  options: IRawOption[];
  category: string;
  explanation?: string;
  topicNumber?: number;
}

// Kiểu dữ liệu trả về khi lấy chi tiết một câu hỏi, bao gồm presigned URL của audio
export interface IQuestionDetailResponse extends IQuestionResponse {
  audioKey?: string;
  audioPresignedUrl?: string;
  options: (IRawOption & { audioKey?: string; audioPresignedUrl?: string })[];
}

export const questionApi = {
  // Lấy danh sách câu hỏi trắc nghiệm theo số thứ tự của chuyên đề
  getByTopic: async (
    topicNumber: number,
    limit = 40,
  ): Promise<IQuestionResponse[]> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.QUESTIONS.PRATICE_TOPIC(topicNumber),
        method: "GET",
        params: { limit },
      });
      return responseData?.data || [];
    } catch (error) {
      console.error("❌ Lỗi khi tải câu hỏi theo chuyên đề từ API:", error);
      return [];
    }
  },

  // Lấy chi tiết một câu hỏi theo ID, response bao gồm audioPresignedUrl nếu có
  getById: async (id: string): Promise<IQuestionDetailResponse | null> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.QUESTIONS.BY_ID(id),
        method: "GET",
      });
      return responseData?.data || null;
    } catch (error) {
      console.error("❌ Lỗi khi tải chi tiết câu hỏi từ API:", error);
      return null;
    }
  },
};
