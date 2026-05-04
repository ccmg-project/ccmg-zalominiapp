import { useState, useEffect, useCallback } from "react";
import { wrongQuestionsApi, WrongQuestion } from "@/api/wrongQuestionsApi";

/**
 * Shape tương thích với PracticeQuizView.
 * questionId ở đây là _id của bản ghi WrongQuestion (để dùng khi submit retry).
 */
export interface WrongQuestionForPractice {
  questionId: string;
  content: string;
  options: { key: string; text: string; isCorrect: boolean }[];
  explanation?: string;
}

/**
 * Chuyển đổi WrongQuestion từ API sang shape mà PracticeQuizView kỳ vọng.
 * questionId = wq._id để khi trả lời đúng, có thể gọi submitRetry với đúng ID bản ghi.
 */
const mapForPractice = (wq: WrongQuestion): WrongQuestionForPractice | null => {
  const snapshot = wq.questionSnapshot;
  if (!snapshot) return null;

  return {
    questionId: wq._id, // Dùng _id để submit retry đúng bản ghi
    content: snapshot.content,
    options: snapshot.options.map((opt) => ({
      key: opt.key,
      text: opt.text,
      isCorrect: opt.isCorrect,
    })),
    explanation: snapshot.explanation || "",
  };
};

/**
 * Hook quản lý danh sách câu hỏi sai từ API.
 * - Tự động fetch khi mount.
 * - Cung cấp hàm submitRetry: gọi khi user trả lời đúng trong luyện tập.
 * - clearAll đang pending backend, tạm thời không khả dụng.
 */
export const useWrongQuestions = () => {
  const [rawData, setRawData] = useState<WrongQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Danh sách câu hỏi đã transform sang shape PracticeQuizView cần
  const questions: WrongQuestionForPractice[] = rawData
    .map(mapForPractice)
    .filter(Boolean) as WrongQuestionForPractice[];

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, total: apiTotal } = await wrongQuestionsApi.getAll();
      setRawData(data);
      setTotal(apiTotal);
    } catch {
      setError("Không thể tải danh sách câu hỏi sai.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  /**
   * Gọi khi user trả lời đúng một câu trong luyện tập.
   * @param recordId - _id của bản ghi WrongQuestion (đã được map vào questionId)
   * @param chosenOption - đáp án user chọn (A | B | C | D)
   */
  const submitRetry = useCallback(
    async (recordId: string, chosenOption: string) => {
      try {
        const result = await wrongQuestionsApi.submitRetry(recordId, chosenOption);
        if (result.success) {
          // Xóa khỏi danh sách local ngay lập tức để UI cập nhật nhanh
          setRawData((prev) => prev.filter((q) => q._id !== recordId));
        }
        return result;
      } catch {
        return { success: false, message: "Lỗi khi gửi câu trả lời." };
      }
    },
    [],
  );

  /**
   * TODO: Kích hoạt khi backend bổ sung endpoint DELETE /v1/wrong-questions
   */
  const clearAll = useCallback(async () => {
    await wrongQuestionsApi.clearAll();
    // setRawData([]); // Bỏ comment khi API sẵn sàng
  }, []);

  return {
    questions,
    rawData,
    isLoading,
    error,
    total,
    submitRetry,
    clearAll,
    refetch: fetchQuestions,
    isClearAllAvailable: false, // TODO: Đổi true khi backend xong
  };
};
