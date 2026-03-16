import { useState, useEffect, useCallback } from "react";
import { useAtom } from "jotai";
import { examApi } from "@/api/examApi";
import { IExam, IExamResult, IQuestion } from "@/types/Exam";
import { useAuth } from "@/contexts";
import { completedExamIdsAtom } from "@/state/userState";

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

          // Shuffle questions on load
          const originalQuestions = Object.values(data.questions || {});
          setQuestions([...originalQuestions].sort(() => Math.random() - 0.5));

          // Calculate end time based on current time + duration
          // Note: In a real app, strict start time should come from server
          // Calculate end time based on duration (durationSeconds)
          const durationMs = (data.durationSeconds || 3600) * 1000;
          const calculatedEndTime = Date.now() + durationMs;

          setEndTime(calculatedEndTime);
          setTimeLeft(data.durationSeconds || 3600);

          console.log("✅ Exam loaded:", data.name);
          console.log(
            "   - Questions:",
            Object.keys(data.questions || {}).length,
          );
          console.log("   - Duration:", data.durationSeconds, "seconds");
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
  }, [examId, courseId]);

  /**
   * Select an answer for a question
   */
  const selectAnswer = useCallback(
    (questionId: string, option: string) => {
      if (isFinished) {
        console.warn("⚠️ Cannot change answers after submission");
        return;
      }

      setAnswers((prev) => ({
        ...prev,
        [questionId]: option,
      }));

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

    // Use user.id instead of user.uid (based on AuthContext interface)
    if (!user?.id) {
      console.error("❌ User not authenticated");
      setError("Bạn cần đăng nhập để nộp bài");
      return null;
    }

    try {
      setIsSubmitting(true);
      setIsFinished(true);

      const timeTaken = exam.durationSeconds - timeLeft;

      console.log("📤 Submitting quiz...");
      console.log("   - Exam ID:", examId);
      console.log("   - User ID:", user.id);
      console.log("   - Answers:", Object.keys(answers).length);
      console.log("   - Time taken:", timeTaken, "seconds");

      // Bundle displayOrder to the submission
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

      // Merge all exam questions into result.answers so unanswered questions
      // are shown in ResultPage (backend only returns answered questions).
      const allQuestions = Object.values(exam.questions || {});
      const answeredMap = new Map(
        (result.answers || []).map((a) => [a.questionId, a]),
      );

      result.answers = allQuestions.map((q) => {
        const serverResult = answeredMap.get(q.id);

        if (serverResult) {
          // Trường hợp đã trả lời: Kết hợp data từ Server + Giải thích từ local
          return {
            ...serverResult,
            explanation: q.explanation, // Ép lấy giải thích từ dữ liệu đề thi ban đầu
          };
        }

        // Trường hợp chưa trả lời (Unanswered / skipped)
        return {
          questionId: q.id,
          questionContent: q.content,
          userAnswer: "",
          correctAnswer: q.correctIndex, // Lưu ý: Nên đảm bảo đây là Text nếu UI cần hiển thị Text
          isCorrect: false,
          explanation: q.explanation,
        };
      });

      // Also ensure totalQuestions matches all questions, not just answered ones
      result.totalQuestions = allQuestions.length;

      // Inject elapsed time (backend doesn't return this)
      result.timeSpent = timeTaken;

      // Mark exam as completed in global state IMMEDIATELY → ExamPage updates reactively
      setCompletedIds((prev) => new Set([...prev, examId]));

      console.log("✅ Quiz submitted successfully");
      console.log("   - Score:", result.score, "/", result.totalQuestions);

      return result;
    } catch (err: any) {
      console.error("❌ Error submitting quiz:", err);
      setError(err.message || "Không thể nộp bài");
      setIsFinished(false); // Allow retry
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
        // Time's up - Hook only sets state, UI decides when to auto-submit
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
  };
};
