import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { atom, useAtom } from "jotai";
import { wrongQuestionsApi, WrongQuestion } from "@/api/wrongQuestionsApi";
import { invalidateCacheByPattern } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { useAuth } from "@/contexts";
import { storage } from "@/utils/storage";

/**
 * Shape tương thích với PracticeQuizView.
 * questionId ở đây là _id của bản ghi WrongQuestion (để dùng khi submit retry).
 */
export interface WrongQuestionForPractice {
  questionId: string;
  originalQuestionId: string; // ID câu hỏi gốc để fetch audio
  content: string;
  options: { key: string; text: string; isCorrect: boolean; audioKey?: string }[];
  explanation?: string;
  audioKey?: string; // S3 audio key cho câu hỏi chính
}

// --- Định nghĩa các Jotai Atoms dùng chung toàn cục ---
const wrongQuestionsRawDataAtom = atom<WrongQuestion[]>([]);
const wrongQuestionsTotalAtom = atom<number>(0);
const wrongQuestionsIsLoadingAtom = atom<boolean>(true);
// Đã gỡ bỏ wrongQuestionsIsFirstLoadAtom vì state được theo dõi qua ref cục bộ để tránh lỗi đồng bộ

/**
 * Chuyển đổi WrongQuestion từ API sang shape mà PracticeQuizView kỳ vọng.
 * questionId = wq._id để khi trả lời đúng, có thể gọi submitRetry với đúng ID bản ghi.
 */
const mapForPractice = (wq: WrongQuestion): WrongQuestionForPractice | null => {
  const snapshot = wq.questionSnapshot;
  if (!snapshot) return null;

  // Lấy ID câu hỏi gốc dạng string (do wq.questionId đã được backend populate thành object)
  const origQuestionId = wq.questionId && typeof wq.questionId === "object"
    ? (wq.questionId as any)._id || ""
    : wq.questionId;

  return {
    questionId: wq._id, // Dùng _id để submit retry đúng bản ghi
    originalQuestionId: origQuestionId, // ID câu hỏi gốc trên DB
    content: snapshot.content,
    options: snapshot.options.map((opt) => ({
      key: opt.key,
      text: opt.text,
      isCorrect: opt.isCorrect,
      audioKey: opt.audioKey, // Bản chụp đáp án trên DB có thể có audioKey
    })),
    explanation: snapshot.explanation || "",
    audioKey: snapshot.audioKey, // Bản chụp câu hỏi trên DB có thể có audioKey
  };
};

/**
 * Hook quản lý danh sách câu hỏi sai từ API.
 * - Tự động fetch khi mount.
 * - Cung cấp hàm submitRetry: gọi khi user trả lời đúng trong luyện tập.
 * - clearAll đang pending backend, tạm thời không khả dụng.
 */
export const useWrongQuestions = () => {
  const { user } = useAuth();
  const [rawData, setRawData] = useAtom(wrongQuestionsRawDataAtom);
  const [total, setTotal] = useAtom(wrongQuestionsTotalAtom);
  const [isLoading, setIsLoading] = useAtom(wrongQuestionsIsLoadingAtom);
  const [error, setError] = useState<string | null>(null);

  // Ref để theo dõi việc fetch trong chu trình mount hiện tại, tránh gọi API 2 lần (ví dụ trong React StrictMode)
  const hasFetchedRef = useRef(false);

  // Danh sách câu hỏi đã transform sang shape PracticeQuizView cần
  const questions: WrongQuestionForPractice[] = rawData
    .map(mapForPractice)
    .filter(Boolean) as WrongQuestionForPractice[];

  /**
   * Fetch danh sách câu hỏi sai từ API.
   * Xóa cache trước khi gọi để đảm bảo luôn lấy dữ liệu mới nhất.
   */
  const fetchQuestions = useCallback(
    async () => {
      invalidateCacheByPattern(API_ENDPOINTS.WRONG_QUESTIONS.BASE);
      setIsLoading(true);
      setError(null);
      try {
        // di chuyển data cũ (migration) từ browser localStorage lên database
        const storageKey = `wrong_questions_${user?.id || "default"}`;
        const rawLocalData = window.localStorage.getItem(storageKey);
        if (rawLocalData) {
          try {
            const localQuestions = JSON.parse(rawLocalData);
            if (Array.isArray(localQuestions) && localQuestions.length > 0) {
              const questionIds = localQuestions
                .map((q: any) => q.questionId)
                .filter(Boolean);

              if (questionIds.length > 0) {
                console.log(
                "[MIGRATION] Phát hiện dữ liệu cũ, đang đẩy lên DB...",
                  questionIds,
                );
                await wrongQuestionsApi.bulkCreate(questionIds);
                console.log("[MIGRATION] Đẩy lên DB thành công!");
              }
              // Xóa dữ liệu localStorage cũ sau khi đẩy lên server thành công
              window.localStorage.removeItem(storageKey);
            }
          } catch (e) {
            console.error("[MIGRATION] Lỗi phân tích cú pháp dữ liệu cũ:", e);
          }
        }
      } catch (migrationError) {
        console.error("[MIGRATION] Thất bại:", migrationError);
      }

      try {
        const { data, total: apiTotal } = await wrongQuestionsApi.getAll();
        setRawData(data);
        setTotal(apiTotal);
      } catch {
        setError("Không thể tải danh sách câu hỏi sai.");
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id, setRawData, setTotal, setIsLoading],
  );

  const location = useLocation();

  useEffect(() => {
    // Đảm bảo chỉ fetch 1 lần duy nhất trong quá trình mount (kể cả StrictMode), bỏ qua các re-run do dependency thay đổi
    if (hasFetchedRef.current) return;

    if (location.pathname === "/wrong-questions") {
      hasFetchedRef.current = true;
      fetchQuestions();
    } else if (location.pathname === "/wrong-questions/practice") {
      hasFetchedRef.current = true;
      // Chỉ tải khi chưa có dữ liệu trong cache để tránh tải lại trùng lặp khi bắt đầu luyện tập
      if (rawData.length === 0) {
        fetchQuestions();
      }
    }
  }, [location.pathname, fetchQuestions, rawData.length]);

  /**
   * Gọi khi user trả lời đúng một câu trong luyện tập.
   * @param recordId - _id của bản ghi WrongQuestion (đã được map vào questionId)
   * @param chosenOption - đáp án user chọn (A | B | C | D)
   */
  const submitRetry = useCallback(
    async (recordId: string, chosenOption: string) => {
      try {
        const result = await wrongQuestionsApi.submitRetry(
          recordId,
          chosenOption,
        );
        if (result.success) {
          // Xóa khỏi danh sách local ngay lập tức để UI cập nhật nhanh
          setRawData((prev) => prev.filter((q) => q._id !== recordId));
          setTotal((prev) => Math.max(0, prev - 1));
        }
        return result;
      } catch {
        return { success: false, message: "Lỗi khi gửi câu trả lời." };
      }
    },
    [setRawData, setTotal],
  );

  /**
   * Gọi API xóa toàn bộ danh sách câu hỏi sai của user.
   */
  const clearAll = useCallback(async () => {
    try {
      await wrongQuestionsApi.clearAll();
      setRawData([]);
      setTotal(0);
    } catch (err) {
      console.error("Failed to clear all wrong questions", err);
    }
  }, [setRawData, setTotal]);

  return {
    questions,
    rawData,
    isLoading,
    error,
    total,
    submitRetry,
    clearAll,
    refetch: () => fetchQuestions(),
    isClearAllAvailable: true,
  };
};
