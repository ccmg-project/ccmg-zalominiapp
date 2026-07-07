import React, { useState, useCallback, useEffect, useRef } from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { useQuiz } from "@/hooks/useQuiz";
import { QuizHeader, QuizModal, TImer } from "@/components/exams";
import {
  QuestionReviewSheet,
  Loading,
  NavigateActions,
  QuizQuestionSlide,
} from "@/components/common";
import { useBookmarks } from "@/hooks/useBookmarks";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useAuth } from "@/contexts";
import { useAudioMode } from "@/hooks/useAudioMode";
import { useSwiperNavigation } from "@/hooks/useSwiperNavigation";
import { storage, STORAGE_KEYS } from "@/utils/storage";

/**
 * QuizPage Component
 * Displays exam questions with horizontal swipe navigation (Swiper)
 */
const QuizPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const courseId = location.state?.courseId || "";

  const isResume = location.state?.isResume || false;
  // Lấy category từ state hoặc từ search params của URL để tránh mất dữ liệu khi F5 trang
  const queryParams = new URLSearchParams(location.search);
  const category = location.state?.category || queryParams.get("category") || undefined;
  const { user } = useAuth();
  const { isMuted, toggleMute } = useAudioMode();
  const [showLoadingOverlay, setShowLoadingOverlay] = useState(false);

  const {
    exam,
    questions,
    answers,
    timeLeft,
    isFinished,
    isLoading,
    isSubmitting,
    error,
    selectAnswer,
    submitQuiz,
    progress,
    saveSession,
  } = useQuiz(examId || "", courseId, isResume, category);

  const {
    currentIndex: currentQuestionIndex,
    swiperInstance,
    setSwiperInstance,
    handlePrev,
    handleNext,
    handleSlideChange,
    handleJumpTo,
    isFirst: isFirstQuestion,
    isLast: isLastQuestion,
  } = useSwiperNavigation(questions ? questions.length : 0, undefined, () => {
    if (isResume) {
      try {
        if (examId === "custom") {
          const activeCategory = category || "CO_SO";
          const storageKey = `${STORAGE_KEYS.CURRENT_CUSTOM_EXAM}_${activeCategory}`;
          const sessionData = storage.getItem<any>(storageKey);
          if (sessionData) {
            return sessionData.lastQuestionIndex ?? 0;
          }
        } else {
          const STORAGE_KEY = `exam_session_${user?.id || "guest"}_${examId}`;
          const sessionData = storage.getItem<any>(STORAGE_KEY);
          if (sessionData) {
            return sessionData.lastQuestionIndex ?? 0;
          }
        }
      } catch (e) {
        console.error("Failed to read lastIndex synchronously:", e);
      }
    }
    return 0;
  });

  const [showReview, setShowReview] = useState(false);
  const [viewedIds, setViewedIds] = useState<Record<string, boolean>>({});

  // Cập nhật danh sách câu hỏi đã xem
  useEffect(() => {
    if (!questions || questions.length === 0) return;
    const currentId = questions[currentQuestionIndex]?.id;
    if (currentId) {
      setViewedIds((prev) =>
        prev[currentId] ? prev : { ...prev, [currentId]: true },
      );
    }
  }, [currentQuestionIndex, questions]);

  const currentQuestion = questions
    ? questions[currentQuestionIndex]
    : undefined;

  const { isBookmarked, toggleBookmark, allBookmarks } = useBookmarks(
    currentQuestion?.id || "",
  );

  // Lấy danh sách ID các câu đã đánh dấu để truyền vào sheet
  const bookmarkedIds = React.useMemo(() => {
    return allBookmarks ? allBookmarks.map((b: any) => b.questionId) : [];
  }, [allBookmarks]);

  // Hàm dùng chung để toggle bookmark của câu hỏi theo index
  const handleToggleBookmarkByIndex = React.useCallback(
    (index: number) => {
      if (!questions) return;
      const q = questions[index];
      if (!q) return;
      toggleBookmark({
        questionId: q.id,
        content: q.content,
        options: [
          {
            key: "A",
            text: (q.answers as any).A,
            isCorrect: q.correctIndex === "A",
          },
          {
            key: "B",
            text: (q.answers as any).B,
            isCorrect: q.correctIndex === "B",
          },
          {
            key: "C",
            text: (q.answers as any).C,
            isCorrect: q.correctIndex === "C",
          },
          {
            key: "D",
            text: (q.answers as any).D,
            isCorrect: q.correctIndex === "D",
          },
        ].filter((opt) => opt.text),
        explanation: q.explanation || "",
        addedAt: Date.now(),
      });
    },
    [questions, toggleBookmark],
  );

  // Toggle bookmark từ bên trong sheet
  const handleSheetBookmarkToggle = handleToggleBookmarkByIndex;

  // Lưu bookmark câu hỏi hiện tại với useCallback để tránh re-render NavigateActions
  const handleBookmarkToggle = React.useCallback(() => {
    handleToggleBookmarkByIndex(currentQuestionIndex);
  }, [currentQuestionIndex, handleToggleBookmarkByIndex]);

  // Trạng thái các Modal
  const [modalType, setModalType] = useState<
    "none" | "incomplete" | "early" | "submit" | "timeup" | "exit" | "resume"
  >("none");

  // Khôi phục slide nếu có bài làm dở khi Swiper sẵn sàng
  useEffect(() => {
    if (isResume && !isLoading && exam && swiperInstance) {
      swiperInstance.slideTo(currentQuestionIndex, 0); // 0ms = no animation khi restore
    }
  }, [isResume, isLoading, exam, swiperInstance, currentQuestionIndex]);

  // Auto-save session khi thay đổi câu trả lời hoặc index
  const prevAnswersRef = useRef(answers);
  const prevIndexRef = useRef(currentQuestionIndex);
  const lastSaveTimeRef = useRef(0);

  useEffect(() => {
    // Chỉ auto-save khi đề thi đã load xong, không yêu cầu bắt buộc phải có đáp án
    if (exam && !isLoading) {
      const now = Date.now();
      const isAnswerChanged = prevAnswersRef.current !== answers;
      const isIndexChanged = prevIndexRef.current !== currentQuestionIndex;
      const isPeriodicSave = now - lastSaveTimeRef.current >= 5000;

      if (isAnswerChanged || isIndexChanged || isPeriodicSave) {
        saveSession(answers, timeLeft, currentQuestionIndex, []);
        lastSaveTimeRef.current = now;
        prevAnswersRef.current = answers;
        prevIndexRef.current = currentQuestionIndex;
      }
    }
  }, [answers, currentQuestionIndex, saveSession, timeLeft, exam, isLoading]);

  // Kiểm tra điều kiện và hiển thị modal nộp bài
  const handlePreSubmit = () => {
    if (!exam || !questions || questions.length === 0) return;
    if (progress.answered < questions.length) {
      setModalType("incomplete");
      return;
    }
    const totalTime = exam.durationSeconds || 3600;
    if (timeLeft > totalTime * 0.5) {
      setModalType("early");
    } else {
      setModalType("submit");
    }
  };

  const handleSubmit = async () => {
    // Ẩn modal cảnh báo ngay lập tức, lúc này isSubmitting sẽ đổi sang true và hiển thị modal submitting
    setModalType("none");

    const result = await submitQuiz();
    if (result) {
      // Giữ hiển thị loading overlay để tránh giật màn hình khi điều hướng sang trang kết quả
      setShowLoadingOverlay(true);

      // Xóa cache danh sách câu hỏi sai để cập nhật số lượng mới nhất
      try {
        const { invalidateCacheByPattern } = await import("@/api/client");
        const { API_ENDPOINTS } = await import("@/api/endpoints");
        invalidateCacheByPattern(API_ENDPOINTS.WRONG_QUESTIONS.BASE);
      } catch (e) {
        console.error("Lỗi khi xóa cache câu hỏi sai:", e);
      }
      navigate(`/exams/${examId}/result`, {
        state: { result },
        replace: true,
      });
    }
  };
 
  // Hiển thị modal thông báo hết giờ khi timeLeft về 0
  useEffect(() => {
    if (timeLeft === 0 && !isFinished && !isLoading && exam) {
      setModalType("timeup");
    }
  }, [timeLeft, isFinished, isLoading, exam]);

  // Lưu lại timeLeft hiện tại vào storage trước khi thoát để đảm bảo ResumeExamCard hiển thị đúng
  const handleExit = () => {
    saveSession(answers, timeLeft, currentQuestionIndex, []);
    navigate(-1);
  };

  // Format thời gian
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Khi QuestionReviewSheet chọn câu → jump thẳng tới slide
  const handleSelectQuestion = useCallback(
    (index: number) => {
      handleJumpTo(index);
      setShowReview(false);
    },
    [handleJumpTo],
  );

  const handleReviewClose = useCallback(() => setShowReview(false), []);
  const handleReview = () => setShowReview(true);

  // Loading state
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

  // Error state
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
      className="relative flex flex-col h-screen !overflow-hidden"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Header điều hướng + nút thoát */}
      <QuizHeader title={t("quiz.title")} onBack={handleExit} />

      {/* Thanh thể hiện tỷ lệ % số câu ĐÃ TRẢ LỜI */}
      {questions && questions.length > 0 && (
        <Box
          className="h-[3px] w-full relative z-20"
          style={{ backgroundColor: designSystem.colors.gray[100] }}
        >
          <Box
            className="h-full transition-all duration-300 ease-out"
            style={{
              backgroundColor:
                designSystem.colors.brand.interactive ||
                designSystem.colors.brand.primary,
              width: `${(progress.answered / questions.length) * 100}%`,
            }}
          />
        </Box>
      )}

      {/* Header cố định gồm Đồng hồ & Thẻ câu hỏi */}
      <Box
        className="flex-none px-4 z-10 shadow-sm"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <TImer
          minutes={minutes}
          seconds={seconds}
          answered={progress.answered}
          total={questions.length}
          onSubmit={handlePreSubmit}
        />
      </Box>

      {/* Swiper: mỗi slide = QuestionCard + AnswerOptions cuộn dọc */}
      <Box className="flex-1 overflow-hidden">
        <Swiper
          className="h-full"
          onSwiper={setSwiperInstance}
          initialSlide={currentQuestionIndex}
          onSlideChange={handleSlideChange}
          spaceBetween={12}
          slidesPerView={1}
          observer={true}
          observeParents={true}
        >
          {questions.map((q, index) => {
            const isActive = index === currentQuestionIndex;
            const isNear = Math.abs(currentQuestionIndex - index) <= 1;

            // Chỉ render slide cho các slide liền kề phục vụ việc vuốt, tránh render 40 slide cùng lúc gây chậm
            if (!isNear) {
              return (
                <SwiperSlide key={q.id} className="h-full">
                  <Box className="h-full bg-white" />
                </SwiperSlide>
              );
            }

            return (
              <SwiperSlide key={q.id} className="h-full">
                <QuizQuestionSlide
                  question={q}
                  index={index}
                  isActive={isActive}
                  selectedAnswer={answers[q.id]}
                  onSelectAnswer={selectAnswer}
                  isFinished={isFinished}
                  isMuted={isActive ? isMuted : true}
                  onToggleMute={toggleMute}
                />
              </SwiperSlide>
            );
          })}
        </Swiper>
      </Box>

      {/* Thanh công cụ Footer điều hướng */}
      <NavigateActions
        onPrev={handlePrev}
        onNext={handleNext}
        onReview={handleReview}
        onBookmark={handleBookmarkToggle}
        isBookmarked={isBookmarked}
        isFirst={isFirstQuestion}
        isLast={isLastQuestion}
        isMuted={isMuted}
        onToggleMute={toggleMute}
      />

      {/* Bottom Sheet xem lại tổng quan bài thi */}
      <QuestionReviewSheet
        visible={showReview}
        onClose={handleReviewClose}
        questions={questions}
        answers={answers}
        onSelectQuestion={handleSelectQuestion}
        bookmarkedIds={bookmarkedIds}
        onToggleBookmark={handleSheetBookmarkToggle}
        currentIndex={currentQuestionIndex}
        viewedIds={viewedIds}
      />

      {/* Các loại Pop-up (Nộp bài, Thoát, Hết giờ...) */}
      <QuizModal
        modalType={modalType}
        onClose={() => setModalType("none")}
        onSubmit={handleSubmit}
        onConfirmExit={handleExit}
        isSubmitting={isSubmitting || showLoadingOverlay}
      />
    </Page>
  );
};

export default QuizPage;
