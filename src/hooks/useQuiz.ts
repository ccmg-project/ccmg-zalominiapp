import { useState, useEffect, useCallback } from "react";
import { useAtom } from "jotai";
import { examApi } from "@/api/examApi";
import { IExam, IExamResult, IQuestion } from "@/types/Exam";
import { useAuth } from "@/contexts";
import { completedExamIdsAtom } from "@/state/userState";
import { storage, STORAGE_KEYS } from "@/utils/storage";

/**
 * Hook quản lý trạng thái và logic làm bài thi
 * Tuân thủ SRP (Đơn trách nhiệm) & DIP (Nghịch đảo phụ thuộc)
 * Có tích hợp dữ liệu User & lưu trữ LocalStorage
 */
export const useQuiz = (
  examId: string,
  courseId: string = "course1",
  isResume: boolean = false,
) => {
  const { user } = useAuth();
  const [, setCompletedIds] = useAtom(completedExamIdsAtom);
  const [exam, setExam] = useState<IExam | null>(null);
  const [questions, setQuestions] = useState<IQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);

  const [endTime, setEndTime] = useState<number | null>(null);

  // Key tĩnh để lưu trữ bộ nhớ đệm
  const STORAGE_KEY = `${STORAGE_KEYS.EXAM_SESSION_PREFIX}${user?.id || "guest"}_${examId}`;

  const [hasSavedSession, setHasSavedSession] = useState(false);
  const [isResumed, setIsResumed] = useState(false);

  const saveSession = useCallback(
    (
      currentAnswers: Record<string, string>,
      currentTime: number,
      lastQuestionIndex?: number,
      flaggedQuestionIds?: string[],
    ) => {
      if (isFinished || isLoading || !exam || (hasSavedSession && !isResumed))
        return;

      if (examId === "custom") {
        const userAnswersList = questions.map((q) => ({
          questionId: q.id,
          chosenOption: currentAnswers[q.id] || "",
          displayOrder: q.displayOrder,
        }));
        setTimeout(() => {
          try {
            const localData = localStorage.getItem("CURRENT_CUSTOM_EXAM");
            if (localData) {
              const parsed = JSON.parse(localData);
              parsed.userAnswers = userAnswersList;
              localStorage.setItem("CURRENT_CUSTOM_EXAM", JSON.stringify(parsed));
            }
          } catch (e) {
            console.error("Failed to save custom quiz session:", e);
          }
        }, 10);
        return;
      }

      const sessionData = {
        answers: currentAnswers,
        timeLeft: currentTime,
        questionIds: questions.map((q) => q.id),
        displayOrders: questions.reduce(
          (acc, q) => {
            if (q.displayOrder) {
              acc[q.id] = q.displayOrder;
            }
            return acc;
          },
          {} as Record<string, string[]>,
        ),
        lastQuestionIndex: lastQuestionIndex ?? 0,
        flaggedQuestions: flaggedQuestionIds || [],
        lastUpdated: Date.now(),
      };

      // Đẩy việc ghi storage sang luồng riêng qua setTimeout để không chặn UI Thread làm giật màn hình
      setTimeout(() => {
        try {
          storage.setItem(STORAGE_KEY, sessionData);
        } catch (e) {
          console.error("Failed to save quiz session:", e);
        }
      }, 10);
    },
    [
      STORAGE_KEY,
      isFinished,
      isLoading,
      exam,
      questions,
      hasSavedSession,
      isResumed,
    ],
  );

  /**
   * Xóa phiên làm bài lưu tạm
   */
  const clearSavedSession = useCallback(() => {
    storage.removeItem(STORAGE_KEY);
    setHasSavedSession(false);
    setIsResumed(true); // Allow fresh auto-saving
  }, [STORAGE_KEY]);

  const resumeSession = useCallback((): {
    lastIndex: number;
    flaggedQuestions: string[];
  } => {
    try {
      const sessionData = storage.getItem<any>(STORAGE_KEY);
      if (!sessionData || !exam) return { lastIndex: 0, flaggedQuestions: [] };

      // Khôi phục thứ tự chọn và thứ tự đáp án ABCD
      const idToQuestion = new Map(
        Object.values(exam.questions).map((q) => [q.id, { ...q }]),
      );
      const restoredQuestions = sessionData.questionIds
        .map((id: string) => {
          const q = idToQuestion.get(id);
          if (q) {
            if (sessionData.displayOrders && sessionData.displayOrders[id]) {
              q.displayOrder = sessionData.displayOrders[id];
            }
            return q;
          }
          return null;
        })
        .filter(Boolean) as IQuestion[];

      if (
        restoredQuestions.length > 0 &&
        restoredQuestions.length === Object.keys(exam.questions || {}).length
      ) {
        setQuestions(restoredQuestions);
        // Đồng bộ ngược lại vào Exam để lúc nộp bài dùng đúng thứ tự cũ
        setExam((prev) => {
          if (!prev) return prev;
          const newQuestions = { ...prev.questions };
          restoredQuestions.forEach((q) => {
            newQuestions[q.id] = q;
          });
          return { ...prev, questions: newQuestions };
        });
      } else if (restoredQuestions.length > 0) {
        console.warn(
          "⚠️ Phát hiện sai lệch câu hỏi giữa LocalStorage và Backend (do đề thi mới cập nhật). Đang làm mới...",
        );
        storage.removeItem(STORAGE_KEY);
        return { lastIndex: 0, flaggedQuestions: [] };
      }

      setAnswers(sessionData.answers || {});
      setTimeLeft(sessionData.timeLeft || exam.durationSeconds);

      // Khớp lại đồng hồ với thời gian làm dở
      const newEndTime = Date.now() + sessionData.timeLeft * 1000;
      setEndTime(newEndTime);
      setIsResumed(true);

      return {
        lastIndex: sessionData.lastQuestionIndex ?? 0,
        flaggedQuestions: sessionData.flaggedQuestions || [],
      };
    } catch (e) {
      console.error("Failed to resume session:", e);
      return { lastIndex: 0, flaggedQuestions: [] };
    }
  }, [STORAGE_KEY, exam]);

  /**
   * Load dữ liệu đề thi ban đầu
   */
  useEffect(() => {
    const loadExam = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log("📚 Loading exam:", examId, "from course:", courseId);

        if (examId === "custom") {
          const localData = localStorage.getItem("CURRENT_CUSTOM_EXAM");
          if (!localData) {
            setError("Không tìm thấy đề thi tự luyện lưu trữ.");
            setIsLoading(false);
            return;
          }
          const parsed = JSON.parse(localData);
          const questionsRecord: Record<string, IQuestion> = {};
          parsed.questions.forEach((q: IQuestion) => {
            questionsRecord[q.id] = q;
          });
          const customExamData: IExam = {
            id: parsed.id,
            name: parsed.name,
            courseId: "custom-exam",
            questions: questionsRecord,
            durationSeconds: 120 * 60, // 120 phút đổi thành giây
          };
          setExam(customExamData);
          setQuestions(parsed.questions);

          // Khôi phục đáp án đã làm dở từ localAnswers
          const initialAnswers: Record<string, string> = {};
          if (parsed.userAnswers && Array.isArray(parsed.userAnswers)) {
            parsed.userAnswers.forEach((ans: any) => {
              if (ans.questionId && ans.chosenOption) {
                initialAnswers[ans.questionId] = ans.chosenOption;
              }
            });
          }
          setAnswers(initialAnswers);

          // Tính toán thời gian đếm ngược dựa trên startedAt
          const elapsedMs = Date.now() - new Date(parsed.startedAt).getTime();
          const durationMs = 120 * 60 * 1000;
          const remainingMs = Math.max(0, durationMs - elapsedMs);
          const remainingSec = Math.ceil(remainingMs / 1000);

          setStartTime(new Date(parsed.startedAt));
          setTimeLeft(remainingSec);
          setEndTime(Date.now() + remainingMs);
          setIsResumed(true);
          setIsLoading(false);
          return;
        }

        const data = await examApi.getDetail(examId, courseId);

        if (data) {
          setExam(data);

          // Kiểm tra xem có bài làm dở không
          const sessionData = storage.getItem<any>(STORAGE_KEY);
          let restored = false;
          if (sessionData) {
            try {
              const isFresh = Date.now() - sessionData.lastUpdated < 86400000;
              if (isFresh) {
                setHasSavedSession(true);
                if (isResume) {
                  // Khôi phục thứ tự chọn và thứ tự đáp án ABCD ngay tại đây để tránh nháy màn hình
                  const idToQuestion = new Map(
                    Object.values(data.questions || {}).map((q) => [
                      q.id,
                      { ...q },
                    ]),
                  );
                  const restoredQuestions = sessionData.questionIds
                    .map((id: string) => {
                      const q = idToQuestion.get(id);
                      if (q) {
                        if (
                          sessionData.displayOrders &&
                          sessionData.displayOrders[id]
                        ) {
                          q.displayOrder = sessionData.displayOrders[id];
                        }
                        return q;
                      }
                      return null;
                    })
                    .filter(Boolean) as IQuestion[];

                  if (
                    restoredQuestions.length > 0 &&
                    restoredQuestions.length ===
                      Object.keys(data.questions || {}).length
                  ) {
                    setQuestions(restoredQuestions);
                    setAnswers(sessionData.answers || {});
                    setTimeLeft(sessionData.timeLeft || data.durationSeconds);

                    // Khớp lại đồng hồ với thời gian làm dở
                    const newEndTime = Date.now() + sessionData.timeLeft * 1000;
                    setEndTime(newEndTime);
                    setIsResumed(true);
                    restored = true;
                  } else {
                    console.warn(
                      "⚠️ Phát hiện sai lệch số lượng câu hỏi (do đề thi mới cập nhật). Tự động xóa phiên làm dở cũ.",
                    );
                    storage.removeItem(STORAGE_KEY);
                    setHasSavedSession(false);
                    setIsResumed(true);
                  }
                } else {
                  setIsResumed(false);
                }
              } else {
                storage.removeItem(STORAGE_KEY);
                setIsResumed(true);
              }
            } catch (e) {
              storage.removeItem(STORAGE_KEY);
              setIsResumed(true);
            }
          } else {
            setIsResumed(true);
          }

          if (!restored) {
            // Khởi tạo thứ tự ngẫu nhiên ban đầu (chỉ khi không restore)
            const originalQuestions = Object.values(data.questions || {});
            setQuestions(
              [...originalQuestions].sort(() => Math.random() - 0.5),
            );

            const durationMs = (data.durationSeconds || 3600) * 1000;
            setEndTime(Date.now() + durationMs);
            setTimeLeft(data.durationSeconds || 3600);
          }
        } else {
          setError("Không tìm thấy đề thi");
        }
      } catch (err: any) {
        console.error("❌ Error loading exam:", err);
        setError(err.message || "Không thể tải đề thi");
      } finally {
        setIsLoading(false);
      }
    };

    loadExam();
  }, [examId, courseId, STORAGE_KEY, isResume]);

  /**
   * Chọn một đáp án cho câu hỏi
   */
  const selectAnswer = useCallback(
    (questionId: string, option: string) => {
      if (isFinished) {
        console.warn("⚠️ Cannot change answers after submission");
        return;
      }

      setAnswers((prev) => {
        const newAnswers = {
          ...prev,
          [questionId]: option,
        };
        return newAnswers;
      });
    },
    [isFinished],
  );

  /**
   * Xử lý luồng nộp bài cho Backend
   */
  const submitQuiz = useCallback(async (): Promise<IExamResult | null> => {
    if (isFinished || !exam || isSubmitting) {
      console.warn("⚠️ Quiz already submitted or in progress");
      return null;
    }

    if (!user?.id) {
      console.error("❌ User not authenticated");
      setError("Bạn cần đăng nhập để nộp bài");
      return null;
    }

    try {
      setIsSubmitting(true);
      setIsFinished(true);

      const timeTakenSeconds = exam.durationSeconds - timeLeft;
      const totalQuestions = questions.length;

      // Form dữ liệu nộp bài chuẩn API (SubmitExamDto)
      const userAnswers = questions.map((q) => ({
        questionId: q.id,
        chosenOption: answers[q.id] || "", // Gửi chuỗi rỗng nếu chưa chọn
        displayOrder: q.displayOrder,
      }));

      const questionOrder = questions.map((q) => q.id);

      let result;
      if (examId === "custom") {
        const localData = localStorage.getItem("CURRENT_CUSTOM_EXAM");
        const parsed = localData ? JSON.parse(localData) : { category: "CO_SO" };
        result = await examApi.submitCustomExam({
          category: parsed.category,
          timeTakenSeconds,
          questionOrder,
          userAnswers,
          startedAt: startTime?.toISOString() || new Date().toISOString(),
        });
        localStorage.removeItem("CURRENT_CUSTOM_EXAM");
      } else {
        result = await examApi.submit(
          {
            examId,
            userAnswers,
            correctCount: 0, // Backend tự chấm lại từ Database nên Client gửi mặc định là 0 để qua DTO validation
            totalQuestions, // Tổng số câu hỏi thực tế trong phiên thi
            timeTakenSeconds,
            questionOrder,
            startedAt: startTime?.toISOString(),
            submittedAt: new Date().toISOString(),
          },
          user.id,
          courseId,
        );

        // Chỉ xoá LocalStorage nếu nộp mạng nhận báo thành công
        clearSavedSession();
      }

      // Cân đối lại cấu trúc để show chi tiết lời giải ra UI
      const allQuestions = Object.values(exam.questions || {});
      const answeredMap = new Map(
        (result.answers || []).map((a) => [a.questionId, a]),
      );

      result.answers = allQuestions.map((q) => {
        const serverResult = answeredMap.get(q.id);
        if (serverResult) {
          return { ...serverResult, explanation: q.explanation };
        }
        return {
          questionId: q.id,
          questionContent: q.content,
          userAnswer: "",
          correctAnswer: q.correctIndex,
          isCorrect: false,
          explanation: q.explanation,
        };
      });

      result.totalQuestions = allQuestions.length;
      result.timeSpent = timeTakenSeconds;

      setCompletedIds((prev) => new Set([...prev, examId]));

      return result;
    } catch (err: any) {
      console.error("❌ Error submitting quiz:", err);
      setError(err.message || "Không thể nộp bài");
      setIsFinished(false);
      setIsSubmitting(false);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isFinished,
    exam,
    isSubmitting,
    user,
    answers,
    timeLeft,
    examId,
    courseId,
    questions,
    setCompletedIds,
    clearSavedSession,
  ]);

  /**
   * Đếm ngược bằng mốc Date.now() để chống trôi giây/lag thiết bị
   */
  useEffect(() => {
    if (!endTime || isFinished || !exam) return;

    const timer = setInterval(() => {
      const now = Date.now();
      const secondsLeft = Math.ceil((endTime - now) / 1000);

      if (secondsLeft <= 0) {
        setTimeLeft(0);
        console.log("⏰ Time expired");
        clearInterval(timer);
      } else {
        setTimeLeft(secondsLeft);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, isFinished, exam]);

  /**
   * Hiển thị chuẩn phút:giây (MM:SS)
   */
  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  /**
   * Tính tiến độ (số câu đã chọn / tổng câu)
   */
  const getProgress = (): { answered: number; total: number } => {
    const total = exam ? Object.keys(exam.questions || {}).length : 0;
    const answered = Object.keys(answers).length;
    return { answered, total };
  };

  return {
    exam,
    questions,
    answers,
    timeLeft,
    isFinished,
    isLoading,
    error,
    isSubmitting,
    selectAnswer,
    submitQuiz,
    formatTime: formatTime(timeLeft),
    progress: getProgress(),
    hasSavedSession,
    resumeSession,
    clearSavedSession,
    saveSession,
  };
};
