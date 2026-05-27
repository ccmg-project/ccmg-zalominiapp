import { IRawOption } from "@/types/Exam";
import apiClient from "./client";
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

// Dịch vụ API quản lý câu hỏi
// Kết nối với backend để thực hiện các thao tác lấy danh sách câu hỏi trắc nghiệm
export const questionApi = {
  // Lấy danh sách câu hỏi theo số thứ tự của chuyên đề (topicNumber)
  getByTopic: async (
    topicNumber: number,
    limit = 40,
  ): Promise<IQuestionResponse[]> => {
    try {
      const response = await apiClient.get<any>(
        API_ENDPOINTS.QUESTIONS.PRATICE_TOPIC(topicNumber),
        {
          params: {
            limit,
          },
        },
      );
      return response.data?.data || [];
    } catch (error) {
      console.error("❌ Lỗi khi tải câu hỏi theo chuyên đề từ API:", error);
      return [];
    }
  },

  // Lấy chi tiết một câu hỏi theo ID, response bao gồm audioPresignedUrl (nếu có)
  getById: async (id: string): Promise<IQuestionDetailResponse | null> => {
    try {
      const response = await apiClient.get<any>(
        API_ENDPOINTS.QUESTIONS.BY_ID(id),
      );
      return response.data?.data || null;
    } catch (error) {
      console.error("❌ Lỗi khi tải chi tiết câu hỏi từ API:", error);
      return null;
    }
  },
};

