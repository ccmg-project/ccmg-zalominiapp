import { useState, useEffect } from "react";
import { examApi } from "@/api/examApi";
import { bannerApi } from "@/api/bannerApi";
import { IExam } from "@/types/Exam";
import { t } from "@/i18n";

export const useExamDetail = (
  examId: string | undefined,
  courseId: string,
  currentLang: string,
  isAuthenticated: boolean,
  zaloUserId: string | undefined,
) => {
  const [exam, setExam] = useState<IExam | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasSavedSession, setHasSavedSession] = useState(false);

  const STORAGE_KEY = `exam_session_${zaloUserId || "guest"}_${examId}`;

  useEffect(() => {
    // Check for saved session
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const sessionData = JSON.parse(saved);
        const isFresh = Date.now() - sessionData.lastUpdated < 86400000;
        if (isFresh) {
          setHasSavedSession(true);
        }
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [STORAGE_KEY, examId]);

  useEffect(() => {
    const fetchExamDetail = async () => {
      console.log(`🔄 [useExamDetail] Fetching data for exam: ${examId}`);
      if (!examId) {
        setError(t("quiz.info.errors.missingId"));
        setIsLoading(false);
        return;
      }

      try {
        if (!exam) setIsLoading(true);
        const [examDetailData, historyResponse] = await Promise.all([
          examApi.getDetail(examId, courseId),
          isAuthenticated
            ? examApi.getHistoryByExam(examId)
            : Promise.resolve([]),
          bannerApi.getActiveBanners("HOME"),
        ]);

        if (examDetailData) {
          setExam(examDetailData);

          // Kiểm tra chéo xem session đã lưu có bị lệch câu hỏi do đề thi bị update hay không
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            try {
              const sessionData = JSON.parse(saved);
              const apiQuestionIds = Object.keys(
                examDetailData.questions || {},
              );
              const savedQuestionIds = sessionData.questionIds || [];

              const isMatch =
                savedQuestionIds.length === apiQuestionIds.length &&
                savedQuestionIds.every(
                  (id: string) => examDetailData.questions[id],
                );

              if (!isMatch) {
                console.warn(
                  "⚠️ Phát hiện đề thi được Admin cập nhật mới. Đang xóa session làm dở cũ.",
                );
                localStorage.removeItem(STORAGE_KEY);
                setHasSavedSession(false);
              }
            } catch (e) {
              localStorage.removeItem(STORAGE_KEY);
              setHasSavedSession(false);
            }
          }

          if (historyResponse && historyResponse.length > 0) {
            // Map backend data to HistoryItemProps
            const mappedHistory = historyResponse.map((item: any) => {
              const percentage =
                item.score !== undefined
                  ? item.score
                  : item.percentage ||
                    (item.totalQuestions > 0
                      ? ((item.correctCount || item.correctQuestions || 0) /
                          item.totalQuestions) *
                        100
                      : 0);

              return {
                id: item.id || item._id,
                date: new Date(
                  item.submissionTime ||
                    item.submittedAt ||
                    item.createdAt ||
                    Date.now(),
                ).toLocaleDateString(
                  currentLang === "vi" ? "vi-VN" : "en-US",
                  {},
                ),
                score: item.correctCount || item.correctQuestions || 0,
                totalScore: item.totalQuestions,
                result: percentage >= 70 ? "pass" : "fail",
              };
            });
            setHistoryData(mappedHistory);
          }
        } else {
          setError(t("quiz.info.errors.notFound"));
        }
      } catch (err) {
        console.error("Failed to load exam info:", err);
        setError(t("quiz.info.errors.loadFailed"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamDetail();
  }, [examId, courseId, currentLang, isAuthenticated, STORAGE_KEY]);

  return {
    exam,
    historyData,
    isLoading,
    error,
    hasSavedSession,
    setHasSavedSession,
    STORAGE_KEY,
  };
};
