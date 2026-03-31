import { useState, useEffect, useCallback } from "react";
import { useAtom } from "jotai";
import { examApi } from "@/api/examApi";
import { IExam, IExamResult, IQuestion } from "@/types/Exam";
import { useAuth } from "@/contexts";
import { completedExamIdsAtom } from "@/state/userState";
import { wrongQuestionsService } from "@/services/wrongQuestionsService";

/**
 * Custom hook for managing quiz/exam state and logic
 * Follows SRP - Single responsibility: quiz state management
 * Follows DIP - Depends on abstraction (examApi)
 * Now integrated with Firebase and user authentication
 */
export const useQuiz = (examId: string, courseId: string = "course1") => {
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

  // Persistence constants
  const STORAGE_KEY = `exam_session_${user?.id || "guest"}_${examId}`;

  const [hasSavedSession, setHasSavedSession] = useState(false);
  const [isResumed, setIsResumed] = useState(false);


  const saveSession = useCallback(
    (currentAnswers: Record<string, string>, currentTime: number, lastQuestionIndex?: number) => {
      if (isFinished || isLoading || !exam || (hasSavedSession && !isResumed))
        return;

      const sessionData = {
        answers: currentAnswers,
        timeLeft: currentTime,
        questionIds: questions.map((q) => q.id),
        lastQuestionIndex: lastQuestionIndex ?? 0,
        lastUpdated: Date.now(),
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
      } catch (e) {
        console.error("Failed to save quiz session:", e);
      }
    },
    [STORAGE_KEY, isFinished, isLoading, exam, questions, hasSavedSession, isResumed],
  );

  /**
   * Clear saved session
   */
  const clearSavedSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHasSavedSession(false);
    setIsResumed(true); // Allow fresh auto-saving
  }, [STORAGE_KEY]);

  
  const resumeSession = useCallback((): number => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved || !exam) return 0;

      const sessionData = JSON.parse(saved);

      // Restore questions order
      const idToQuestion = new Map(
        Object.values(exam.questions).map((q) => [q.id, q]),
      );
      const restoredQuestions = sessionData.questionIds
        .map((id: string) => idToQuestion.get(id))
        .filter(Boolean) as IQuestion[];

      if (restoredQuestions.length > 0) {
        setQuestions(restoredQuestions);
      }

      setAnswers(sessionData.answers || {});
      setTimeLeft(sessionData.timeLeft || exam.durationSeconds);

      // Force update endTime to match resumed timeLeft
      const newEndTime = Date.now() + sessionData.timeLeft * 1000;
      setEndTime(newEndTime);
      setIsResumed(true);

      return sessionData.lastQuestionIndex ?? 0;
    } catch (e) {
      console.error("Failed to resume session:", e);
      return 0;
    }
  }, [STORAGE_KEY, exam]);

  /**
   * Data loading effect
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

          // Check for saved session
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            try {
              const sessionData = JSON.parse(saved);
              const isFresh = Date.now() - sessionData.lastUpdated < 86400000;
              if (isFresh) {
                setHasSavedSession(true);
                setIsResumed(false);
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

          // Initial setup (may be overridden by resumeSession later)
          const originalQuestions = Object.values(data.questions || {});
          setQuestions([...originalQuestions].sort(() => Math.random() - 0.5));

          const durationMs = (data.durationSeconds || 3600) * 1000;
          setEndTime(Date.now() + durationMs);
          setTimeLeft(data.durationSeconds || 3600);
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
  }, [examId, courseId, STORAGE_KEY]);

  /**
   * Auto-save effect
   */
  useEffect(() => {
    if (Object.keys(answers).length > 0 || (timeLeft > 0 && timeLeft < (exam?.durationSeconds || 0))) {
      saveSession(answers, timeLeft);
    }
  }, [answers, timeLeft, saveSession, exam?.durationSeconds]);

  /**
   * Select an answer for a question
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

      console.log("✏️ Answer selected:", questionId, "→", option);
    },
    [isFinished],
  );

  /**
   * Submit the quiz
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

      // Extract order for submission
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

      // Clear session ONLY on successful submission
      clearSavedSession();

      // UI processing results...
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
            examId: exam.id,
            examName: exam.name,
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
   * Countdown timer using Date.now() delta to prevent drift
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
   * Format time in MM:SS format
   */
  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  /**
   * Get progress (answered questions / total questions)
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
