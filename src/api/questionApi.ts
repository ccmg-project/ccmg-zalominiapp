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

/**
 * Dịch vụ API quản lý câu hỏi
 * Kết nối với backend để thực hiện các thao tác lấy danh sách câu hỏi trắc nghiệm
 */
export const questionApi = {
  /**
   * Lấy danh sách câu hỏi theo số thứ tự của chuyên đề (topicNumber)
   * @param topicNumber Số thứ tự chuyên đề (1-16)
   * @param limit Số lượng câu hỏi tối đa muốn lấy (mặc định 100)
   */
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
};
