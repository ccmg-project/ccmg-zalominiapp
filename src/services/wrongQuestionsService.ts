import { IHistoryDetailOption } from "@/api/examApi";

export interface WrongQuestion {
  questionId: string;
  examId: string;
  examName: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation: string;
  addedAt: number;
}

const getStorageKey = (userId: string = "default") => `wrong_questions_${userId}`;

export const wrongQuestionsService = {
  /**
   * Lấy toàn bộ danh sách câu hỏi sai từ localStorage
   */
  getAll: (userId: string = "default"): WrongQuestion[] => {
    try {
      const data = localStorage.getItem(getStorageKey(userId));
      console.log(data);
      
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error("Lỗi khi đọc wrong questions:", err);
      return [];
    }
  },

  /**
   * Lấy số lượng câu hỏi sai
   */
  getCount: (userId: string = "default"): number => {
    return wrongQuestionsService.getAll(userId).length;
  },

  /**
   * Thêm một danh sách câu sai mới vào kho. 
   * Tránh thêm trùng lặp (ghi đè nếu đã tồn tại)
   */
  addBatch: (newQuestions: WrongQuestion[], userId: string = "default"): void => {
    if (newQuestions.length === 0) return;

    try {
      const current = wrongQuestionsService.getAll(userId);
      const questionMap = new Map<string, WrongQuestion>();

      // Đưa danh sách hiện tại vào Map
      current.forEach((q) => questionMap.set(q.questionId, q));

      // Thêm hoặc cập nhật câu mới
      newQuestions.forEach((q) => questionMap.set(q.questionId, q));

      // Lưu lại
      const merged = Array.from(questionMap.values());
      // Sắp xếp giảm dần theo thời gian e.g. mới nhất lên đầu
      merged.sort((a, b) => b.addedAt - a.addedAt);

      localStorage.setItem(getStorageKey(userId), JSON.stringify(merged));
    } catch (err) {
      console.error("Lỗi khi lưu wrong questions:", err);
    }
  },

  /**
   * Xóa một câu khỏi kho (khi đã ôn tập đúng)
   */
  remove: (questionId: string, userId: string = "default"): void => {
    try {
      const current = wrongQuestionsService.getAll(userId);
      const filtered = current.filter((q) => q.questionId !== questionId);
      localStorage.setItem(getStorageKey(userId), JSON.stringify(filtered));
    } catch (err) {
      console.error("Lỗi khi xóa wrong question:", err);
    }
  },

  /**
   * Xóa toàn bộ kho câu sai
   */
  clearAll: (userId: string = "default"): void => {
    try {
      localStorage.removeItem(getStorageKey(userId));
    } catch (err) {
      console.error("Lỗi khi clear wrong questions:", err);
    }
  },
};
