import { useState, useEffect, useCallback } from "react";
import { useAtom } from "jotai";
import { examApi } from "@/api/examApi";
import { IExam, IExamResult, IQuestion } from "@/types/Exam";
import { useAuth } from "@/contexts";
import { completedExamIdsAtom } from "@/state/userState";
import { wrongQuestionsService } from "@/services/wrongQuestionsService";

/**
 * Hook quản lý trạng thái và logic làm bài thi
 * Tuân thủ SRP (Đơn trách nhiệm) & DIP (Nghịch đảo phụ thuộc)
 * Có tích hợp dữ liệu User & lưu trữ LocalStorage
 */
export const useQuiz = (examId: string, courseId: string = "course1", isResume: boolean = false) => {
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

  const [endTime, setEndTime] = useState<number | null>(null);

  // Key tĩnh để lưu trữ bộ nhớ đệm
  const STORAGE_KEY = `exam_session_${user?.id || "guest"}_${examId}`;

  const [hasSavedSession, setHasSavedSession] = useState(false);
  const [isResumed, setIsResumed] = useState(false);


  const saveSession = useCallback(
    (currentAnswers: Record<string, string>, currentTime: number, lastQuestionIndex?: number, flaggedQuestionIds?: string[]) => {
      if (isFinished || isLoading || !exam || (hasSavedSession && !isResumed))
        return;

      const sessionData = {
        answers: currentAnswers,
        timeLeft: currentTime,
        questionIds: questions.map((q) => q.id),
        displayOrders: questions.reduce((acc, q) => {
          if (q.displayOrder) {
            acc[q.id] = q.displayOrder;
          }
          return acc;
        }, {} as Record<string, string[]>),
        lastQuestionIndex: lastQuestionIndex ?? 0,
        flaggedQuestions: flaggedQuestionIds || [],
        lastUpdated: Date.now(),
      };

      // Đẩy việc ghi LocalStorage sang luồng riêng qua setTimeout để không chặn UI Thread làm giật màn hình
      setTimeout(() => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
        } catch (e) {
          console.error("Failed to save quiz session:", e);
        }
      }, 10);
    },
    [STORAGE_KEY, isFinished, isLoading, exam, questions, hasSavedSession, isResumed],
  );

  /**
   * Xóa phiên làm bài lưu tạm
   */
  const clearSavedSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHasSavedSession(false);
    setIsResumed(true); // Allow fresh auto-saving
  }, [STORAGE_KEY]);

  
  const resumeSession = useCallback((): { lastIndex: number; flaggedQuestions: string[] } => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved || !exam) return { lastIndex: 0, flaggedQuestions: [] };

      const sessionData = JSON.parse(saved);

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

      if (restoredQuestions.length > 0) {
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

        const data = await examApi.getDetail(examId, courseId);

        if (data) {
          setExam(data);

          // Kiểm tra xem có bài làm dở không
          const saved = localStorage.getItem(STORAGE_KEY);
          let restored = false;
          if (saved) {
            try {
              const sessionData = JSON.parse(saved);
              const isFresh = Date.now() - sessionData.lastUpdated < 86400000;
              if (isFresh) {
                setHasSavedSession(true);
                if (isResume) {
                  // Khôi phục thứ tự chọn và thứ tự đáp án ABCD ngay tại đây để tránh nháy màn hình
                  const idToQuestion = new Map(
                    Object.values(data.questions || {}).map((q) => [q.id, { ...q }]),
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

                  if (restoredQuestions.length > 0) {
                    setQuestions(restoredQuestions);
                  }
                  setAnswers(sessionData.answers || {});
                  setTimeLeft(sessionData.timeLeft || data.durationSeconds);

                  // Khớp lại đồng hồ với thời gian làm dở
                  const newEndTime = Date.now() + sessionData.timeLeft * 1000;
                  setEndTime(newEndTime);
                  setIsResumed(true);
                  restored = true;
                } else {
                  setIsResumed(false);
                }
              } else {
                localStorage.removeItem(STORAGE_KEY);
                setIsResumed(true);
              }
            } catch (e) {
              localStorage.removeItem(STORAGE_KEY);
              setIsResumed(true);
            }
          } else {
            setIsResumed(true);
          }

          if (!restored) {
            // Khởi tạo thứ tự ngẫu nhiên ban đầu (chỉ khi không restore)
            const originalQuestions = Object.values(data.questions || {});
            setQuestions([...originalQuestions].sort(() => Math.random() - 0.5));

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

      const timeTaken = exam.durationSeconds - timeLeft;

      // Form dữ liệu nộp bài chuẩn API
      const formattedAnswers = Object.entries(answers).map(([qId, option]) => {
        const q = exam.questions[qId];
        return {
          questionId: qId,
          chosenOption: option,
          displayOrder: q?.displayOrder,
        };
      });

      const questionOrder = questions.map((q) => q.id);

      const result = await examApi.submit(
        {
          examId,
          answers: formattedAnswers,
          timeTaken,
          questionOrder,
        },
        user.id,
        courseId,
      );

      // Chỉ xoá LocalStorage nếu nộp mạng nhận báo thành công
      clearSavedSession();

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
      result.timeSpent = timeTaken;

      setCompletedIds((prev) => new Set([...prev, examId]));

      // ─── LƯU CÂU SAI VÀO NGÂN HÀNG LỌC BỎ CÂU SKIP ───
      const wrongBankItems = result.answers
        .filter((a) => !a.isCorrect && a.userAnswer) // Bỏ qua câu đúng và câu skip (userAnswer = "")
        .map((a) => {
          const q = exam.questions[a.questionId];
          return {
            questionId: a.questionId,
            content: q.content,
            options: [
              { key: "A", text: q.answers.A, isCorrect: q.correctIndex === "A" },
              { key: "B", text: q.answers.B, isCorrect: q.correctIndex === "B" },
              { key: "C", text: q.answers.C, isCorrect: q.correctIndex === "C" },
              { key: "D", text: q.answers.D, isCorrect: q.correctIndex === "D" },
            ].filter((opt) => opt.text), // Filter out empty options if any
            explanation: q.explanation || "",
            addedAt: Date.now(),
          };
        });

      if (wrongBankItems.length > 0) {
        wrongQuestionsService.addBatch(wrongBankItems, user?.id);
      }
      // ────────────────────────────────────────────────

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
