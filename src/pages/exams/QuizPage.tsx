import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import { Page, Box, Text, Button, useSnackbar } from "zmp-ui";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuiz } from "@/hooks/useQuiz";
import { QuizHeader, QuizActions, QuizModal, TImer } from "@/components/exams";
import {
  QuestionReviewSheet,
  Loading,
  QuestionCard,
  AnswerOptions,
  AskAIButton,
} from "@/components/common";
import { useBookmarks } from "@/hooks/useBookmarks";
import type { AnswerOptionItem } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";

/**
 * QuizPage Component
 * Displays exam questions and handles quiz-taking flow
 */
const QuizPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const courseId = location.state?.courseId || "";

  const {
    exam,
    questions,
    answers,
    timeLeft,
    isFinished,
    isLoading,
    error,
    selectAnswer,
    submitQuiz,
    progress, // { answered, total }
    resumeSession,
    saveSession,
  } = useQuiz(examId || "", courseId);

  const isResume = location.state?.isResume || false;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const currentQuestion = questions ? questions[currentQuestionIndex] : undefined;

  const { isBookmarked, toggleBookmark } = useBookmarks(currentQuestion?.id || "");

  const { openSnackbar } = useSnackbar();

  const handleBookmarkToggle = () => {
    if (!currentQuestion) return;
    const nextState = toggleBookmark({
      questionId: currentQuestion.id,
      content: currentQuestion.content,
      options: [
        { key: "A", text: (currentQuestion.answers as any).A, isCorrect: currentQuestion.correctIndex === "A" },
        { key: "B", text: (currentQuestion.answers as any).B, isCorrect: currentQuestion.correctIndex === "B" },
        { key: "C", text: (currentQuestion.answers as any).C, isCorrect: currentQuestion.correctIndex === "C" },
        { key: "D", text: (currentQuestion.answers as any).D, isCorrect: currentQuestion.correctIndex === "D" },
      ].filter(opt => opt.text),
      explanation: currentQuestion.explanation || "",
      addedAt: Date.now(),
    });
  };

  // Trạng thái hiển thị các Modal (Nộp bài, hết giờ, thoát...)
  const [modalType, setModalType] = useState<
    "none" | "incomplete" | "early" | "submit" | "timeup" | "exit" | "resume"
  >("none");

  const hasResumedRef = useRef(false);

  // Khôi phục dữ liệu nếu flag isResume = true
  useEffect(() => {
    if (isResume && !isLoading && exam && !hasResumedRef.current) {
      hasResumedRef.current = true;
      const { lastIndex } = resumeSession(); // Flagged questions will be ignored/removed
      if (lastIndex > 0) {
        setCurrentQuestionIndex(lastIndex);
      }
    }
  }, [isResume, isLoading, exam, resumeSession]);

  const prevAnswersRef = useRef(answers);
  const prevIndexRef = useRef(currentQuestionIndex);
  const lastSaveTimeRef = useRef(0);

  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      const now = Date.now();
      const isAnswerChanged = prevAnswersRef.current !== answers;
      const isIndexChanged = prevIndexRef.current !== currentQuestionIndex;
      const isPeriodicSave = now - lastSaveTimeRef.current >= 5000;

      if (isAnswerChanged || isIndexChanged || isPeriodicSave) {
        saveSession(answers, timeLeft, currentQuestionIndex, []); // Pass empty array for flags
        lastSaveTimeRef.current = now;
        prevAnswersRef.current = answers;
        prevIndexRef.current = currentQuestionIndex;
      }
    }
  }, [answers, currentQuestionIndex, saveSession, timeLeft]);

  // Kiểm tra điều kiện & hiển thị Modal nộp bài tương ứng
  const handlePreSubmit = () => {
    if (!exam || !questions || questions.length === 0) return;

    // 1. Còn câu chưa làm (Trống đáp án)
    if (progress.answered < questions.length) {
      setModalType("incomplete");
      return;
    }

    // 2. Còn dư nhiều thời gian (> 50%)
    const totalTime = exam.durationSeconds || 3600;
    if (timeLeft > totalTime * 0.5) {
      setModalType("early");
    } else {
      // 3. Hiển thị xác nhận nộp mặc định
      setModalType("submit");
    }
  };

  const handleSubmit = async () => {
    setModalType("none");
    const result = await submitQuiz();
    if (result) {
      navigate(`/exams/${examId}/result`, {
        state: { result },
        replace: true,
      });
    }
  };

  // Hẹn giờ tự động nộp bài (tránh bị reset khi re-render)
  const autoSubmitTimerRef = useRef<any>(null);

  // Xử lý khi hết giờ làm bài
  useEffect(() => {
    if (timeLeft === 0 && !isFinished && !isLoading && exam) {
      // Hiển thị ngay Modal ép nộp
      setModalType("timeup");

      // Cài đặt đếm lùi 3 giây để tự gọi hàm nộp
      if (!autoSubmitTimerRef.current) {
        autoSubmitTimerRef.current = setTimeout(() => {
          autoSubmitTimerRef.current = null;
          handleSubmit();
        }, 3000);
      }
    }
  }, [timeLeft, isFinished, isLoading, exam]);

  const handleExit = () => {
    setModalType("exit");
  };

  const confirmExit = () => {
    navigate(-1);
  };

  // Format time
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const isLastQuestion = questions
    ? currentQuestionIndex === questions.length - 1
    : false;
  const isFirstQuestion = currentQuestionIndex === 0;

  const currentAnswerOptions: AnswerOptionItem[] = useMemo(() => {
    if (!currentQuestion) return [];
    const order = currentQuestion.displayOrder || ["A", "B", "C", "D"];
    const labels = ["A", "B", "C", "D", "E", "F"];

    return order
      .map((key, index) => ({
        key,
        label: labels[index] || labels[labels.length - 1],
        text: (currentQuestion.answers as any)[key],
      }))
      .filter((opt) => opt.text && opt.text.toString().trim() !== "");
  }, [currentQuestion]);

  // Các hàm điều hướng câu hỏi
  const handleNext = () => {
    if (!isLastQuestion) setCurrentQuestionIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (!isFirstQuestion) setCurrentQuestionIndex((prev) => prev - 1);
  };

  // Đóng gói hàm cho QuestionReviewSheet (tránh re-render khi Timer chạy)
  const handleReviewClose = useCallback(() => setShowReview(false), []);
  const handleSelectQuestion = useCallback(
    (index: number) => setCurrentQuestionIndex(index),
    [],
  );

  // Mở danh sách bảng câu hỏi
  const handleReview = () => {
    setShowReview(true);
  };

  // Trạng thái đang tải dữ liệu
  if (isLoading) {
    return (
      <Page
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Loading />
      </Page>
    );
  }

  // Trạng thái lỗi hoặc câu hỏi rỗng
  if (error || !exam) {
    return (
      <Page
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Box className="text-center px-6">
          <Text
            className="text-lg font-semibold mb-4"
            style={{ color: designSystem.colors.text.error }}
          >
            {error || t("common.notFound")}
          </Text>
          <Button onClick={() => navigate("/exam")} type="highlight">
            {t("quiz.backToList")}
          </Button>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <QuizHeader title={t("quiz.title")} onBack={handleExit} />

      {/* Header cố định gồm Đồng hồ & Thẻ câu hỏi */}
      <Box
        className="flex-none px-4 z-10 shadow-sm relative"
        style={{
          backgroundColor: designSystem.colors.brand.background,
        }}
      >
        {/* Phần hiển thị Tiến độ và Timer */}
        <TImer
          minutes={minutes}
          seconds={seconds}
          answered={progress.answered}
          total={questions.length}
          onSubmit={handlePreSubmit}
        />

        {/* Nội dung câu hỏi */}
        {currentQuestion && (
          <QuestionCard
            content={currentQuestion.content}
            questionNumber={currentQuestionIndex + 1}
            rightContent={<AskAIButton question={currentQuestion} />}
          />
        )}
      </Box>

      {/* Danh sách các đáp án lựa chọn (Cuộn được) */}
      <Box className="flex-1 overflow-y-auto px-4 pb-24 pt-2 no-scrollbar">
        {currentQuestion && (
          <AnswerOptions
            options={currentAnswerOptions}
            selectedAnswer={answers[currentQuestion.id]}
            onSelectAnswer={(key) => selectAnswer(currentQuestion.id, key)}
            disabled={isFinished}
          />
        )}
      </Box>

      {/* Thanh công cụ Footer điều hướng */}
      <QuizActions
        onPrev={handlePrev}
        onNext={handleNext}
        onReview={handleReview}
        onBookmark={handleBookmarkToggle}
        isBookmarked={isBookmarked}
        isFirst={isFirstQuestion}
        isLast={isLastQuestion}
      />

      {/* Bottom Sheet xem lại tổng quan bài thi */}
      <QuestionReviewSheet
        visible={showReview}
        onClose={handleReviewClose}
        questions={questions}
        answers={answers}
        onSelectQuestion={handleSelectQuestion}
      />

      {/* Các loại Pop-up (Nộp bài, Thoát, Hết giờ...) */}
      <QuizModal
        modalType={modalType}
        onClose={() => setModalType("none")}
        onSubmit={handleSubmit}
        onConfirmExit={confirmExit}
      />
    </Page>
  );
};

export default QuizPage;
