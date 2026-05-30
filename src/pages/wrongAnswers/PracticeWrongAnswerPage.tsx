import React, { useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Loading } from "@/components/common";
import { PracticeQuizView } from "@/components/common";
import { useWrongQuestions } from "@/hooks/useWrongQuestions";
import { wrongQuestionsApi } from "@/api/wrongQuestionsApi";
import { invalidateCacheByPattern } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { t } from "@/i18n";

/**
 * Trang luyện tập lại các câu hỏi sai.
 * Câu trả lời đúng được tích lũy trong session.
 * Chỉ gọi API đánh dấu SOLVED khi user hoàn thành hoặc thoát ra.
 */
const PracticeWrongAnswerPage: React.FC = () => {
  const navigate = useNavigate();
  const { questions, isLoading } = useWrongQuestions();

  /**
   * Danh sách các câu đã trả lời đúng trong phiên này.
   * Dùng ref để tránh re-render và đảm bảo cleanup luôn có dữ liệu mới nhất.
   */
  const pendingSolvedRef = useRef<{ recordId: string; chosenOption: string }[]>([]);

  /**
   * Gửi tất cả câu đã làm đúng lên server để đánh dấu SOLVED.
   * Fire-and-forget: không block navigation.
   */

  // Gửi tất cả câu đã làm đúng lên server để đánh dấu SOLVED.
  const flushPendingSolved = useCallback(async () => {
    const pending = pendingSolvedRef.current;
    if (pending.length === 0) return;

    // Reset ngay để tránh gửi nhiều lần
    pendingSolvedRef.current = [];

    try {
      await Promise.all(
        pending.map(({ recordId, chosenOption }) =>
          wrongQuestionsApi.submitRetry(recordId, chosenOption).catch((err) => {
            console.error("Lỗi khi gửi câu trả lời đúng cho bản ghi:", recordId, err);
          })
        )
      );
    } catch (err) {
      console.error("Lỗi hệ thống khi flush pending solved:", err);
    }
  }, []);

  /**
   * Cleanup khi component unmount (ví dụ: navigate bằng back gesture).
   * Đảm bảo câu đúng vẫn được ghi nhận dù user thoát bằng cách nào.
   */
  useEffect(() => {
    return () => {
      // Fire-and-forget trong unmount cleanup vì không thể chặn được vòng đời React
      const pending = pendingSolvedRef.current;
      if (pending.length > 0) {
        pendingSolvedRef.current = [];
        pending.forEach(({ recordId, chosenOption }) => {
          wrongQuestionsApi.submitRetry(recordId, chosenOption).catch(() => {});
        });
      }
    };
  }, []);

  if (isLoading) return <Loading />;

  if (questions.length === 0) {
    alert(t("wrongQuestions.practice.emptyAlert"));
    navigate("/wrong-questions");
    return null;
  }

  /**
   * Ghi nhận câu trả lời đúng vào danh sách chờ.
   * KHÔNG gọi API ngay — sẽ gọi batch khi session kết thúc.
   */
  const handleAnswerCorrect = (questionId: string, selectedKey: string) => {
    pendingSolvedRef.current.push({ recordId: questionId, chosenOption: selectedKey });
  };

  /**
   * Gọi API đánh dấu SOLVED, xóa cache rồi mới navigate.
   * Xóa cache để WrongQuestionsPage fetch lại số câu mới nhất.
   */
  const handleFinish = async () => {
    await flushPendingSolved();
    invalidateCacheByPattern(API_ENDPOINTS.WRONG_QUESTIONS.BASE);
    navigate("/wrong-questions", { replace: true });
  };

  /**
   * Thoát giữa chừng: ghi nhận câu đúng, xóa cache rồi navigate.
   */
  const handleQuit = async () => {
    await flushPendingSolved();
    invalidateCacheByPattern(API_ENDPOINTS.WRONG_QUESTIONS.BASE);
    navigate("/wrong-questions", { replace: true });
  };

  return (
    <PracticeQuizView
      questions={questions}
      title={t("wrongQuestions.practice.title")}
      onAnswerCorrect={handleAnswerCorrect}
      onQuit={handleQuit}
      onFinish={handleFinish}
      quitTitle={t("common.quitTitle")}
      quitDesc={t("common.quitDesc")}
      completeTitle={t("common.completeTitle")}
      completeAlert={t("common.completeAlert")}
      continueButtonText={t("common.continue")}
      finishButtonText={t("common.finish")}
    />
  );
};

export default PracticeWrongAnswerPage;
