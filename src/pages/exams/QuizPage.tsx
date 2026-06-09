import React, { useState, useCallback, useEffect, useRef } from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { useQuiz } from "@/hooks/useQuiz";
import { IQuestion } from "@/types/Exam";
import { QuizHeader, QuizModal, TImer } from "@/components/exams";
import {
  QuestionReviewSheet,
  Loading,
  QuestionCard,
  AnswerOptions,
  NavigateActions,
} from "@/components/common";
import { useBookmarks } from "@/hooks/useBookmarks";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { checkHasCrossReference } from "@/utils/quizHelpers";
import { useAuth } from "@/contexts";
import { useAudioMode } from "@/hooks/useAudioMode";
import { useAudioSequence } from "@/hooks/useAudioSequence";

interface QuizQuestionSlideProps {
  question: IQuestion;
  index: number;
  isActive: boolean;
  selectedAnswer?: string;
  onSelectAnswer: (questionId: string, optionKey: string) => void;
  isFinished: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
}

// Component hiển thị slide của từng câu hỏi, được memo hóa để tránh render lại khi các câu hỏi khác thay đổi đáp án
const QuizQuestionSlide: React.FC<QuizQuestionSlideProps> = React.memo(
  ({
    question,
    index,
    isActive,
    selectedAnswer,
    onSelectAnswer,
    isFinished,
    isMuted,
    onToggleMute,
  }) => {
    // Chỉ tính toán lại các option khi dữ liệu câu hỏi thay đổi
    const answerOptions = React.useMemo(() => {
      if (!question) return [];

      const hasCrossReference = checkHasCrossReference(
        Object.values(question.answers as any),
      );

      let order = question.displayOrder || ["A", "B", "C", "D"];
      if (hasCrossReference) {
        order = Object.keys(question.answers as any).sort();
      }

      const labels = ["A", "B", "C", "D", "E", "F"];
      return order
        .filter((key) => {
          const text = (question.answers as any)[key];
          return text && text.toString().trim() !== "";
        })
        .map((key, idx) => ({
          key,
          label: labels[idx] || labels[labels.length - 1],
          text: (question.answers as any)[key],
          audioKey: question.optionAudioKeys?.[key],
        }));
    }, [question]);

    // Callback chọn đáp án được tối ưu hóa để tránh re-render AnswerOptions liên tục
    const handleSelectAnswer = React.useCallback(
      (key: string) => {
        onSelectAnswer(question.id, key);
      },
      [question.id, onSelectAnswer],
    );

    const {
      playingState,
      loadingKey,
      isPlayingAll,
      handleTogglePlayItem,
      handleTogglePlayAll,
    } = useAudioSequence({
      questionId: question.id,
      isActive,
      isMuted,
      hasQuestionAudio: Boolean(question.audioKey),
      options: answerOptions,
    });

    return (
      <Box className="h-full overflow-y-auto pb-28 no-scrollbar">
        {/* Nội dung câu hỏi */}
        <Box className="px-4 pt-2">
          <QuestionCard
            content={question.content}
            questionNumber={index + 1}
            question={question}
            isActive={isActive}
            isMuted={isMuted}
            onToggleMute={onToggleMute}
            playingState={playingState}
            loadingKey={loadingKey}
            onTogglePlayItem={handleTogglePlayItem}
            isPlayingAll={isPlayingAll}
            onTogglePlayAll={handleTogglePlayAll}
          />
        </Box>

        {/* Danh sách đáp án */}
        <Box className="px-4 pt-2">
          <AnswerOptions
            options={answerOptions}
            selectedAnswer={selectedAnswer}
            onSelectAnswer={handleSelectAnswer}
            disabled={isFinished}
            questionId={question.id}
            isActive={isActive}
            isMuted={isMuted}
            playingKey={playingState === "question" ? null : playingState}
            loadingKey={loadingKey === "question" ? null : loadingKey}
            onTogglePlayOptionAudio={handleTogglePlayItem}
          />
        </Box>
      </Box>
    );
  },
);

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
  const { user } = useAuth();
  const { isMuted, toggleMute } = useAudioMode();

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
    progress,
    saveSession,
  } = useQuiz(examId || "", courseId, isResume);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() => {
    if (isResume) {
      try {
        const STORAGE_KEY = `exam_session_${user?.id || "guest"}_${examId}`;
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const sessionData = JSON.parse(saved);
          return sessionData.lastQuestionIndex ?? 0;
        }
      } catch (e) {
        console.error("Failed to read lastIndex synchronously:", e);
      }
    }
    return 0;
  });
  const [showReview, setShowReview] = useState(false);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [viewedIds, setViewedIds] = useState<Record<string, boolean>>({});

  // Cập nhật danh sách câu hỏi đã xem (Prudential style)
  useEffect(() => {
    if (questions && questions.length > 0) {
      setViewedIds((prev) => {
        const next = { ...prev };
        // 1. Tự động đánh dấu tất cả các câu đã có đáp án là đã xem
        Object.keys(answers).forEach((id) => {
          next[id] = true;
        });
        // 2. Đánh dấu câu hiện tại là đã xem
        const currentId = questions[currentQuestionIndex]?.id;
        if (currentId && !next[currentId]) {
          next[currentId] = true;
        }
        return next;
      });
    }
  }, [currentQuestionIndex, questions, answers]);

  const currentQuestion = questions
    ? questions[currentQuestionIndex]
    : undefined;

  const { isBookmarked, toggleBookmark, allBookmarks } = useBookmarks(
    currentQuestion?.id || "",
  );

  // Lấy danh sách ID các câu đã đánh dấu để truyền vào sheet (Memoize để tránh re-render)
  const bookmarkedIds = React.useMemo(() => {
    return allBookmarks ? allBookmarks.map((b: any) => b.questionId) : [];
  }, [allBookmarks]);

  // Toggle bookmark từ bên trong sheet (Memoize để tránh truyền hàm mới gây re-render)
  const handleSheetBookmarkToggle = React.useCallback(
    (index: number) => {
      if (!questions) return;
      const q = questions[index];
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

  // Lưu bookmark câu hỏi hiện tại
  const handleBookmarkToggle = () => {
    if (!currentQuestion) return;
    toggleBookmark({
      questionId: currentQuestion.id,
      content: currentQuestion.content,
      options: [
        {
          key: "A",
          text: (currentQuestion.answers as any).A,
          isCorrect: currentQuestion.correctIndex === "A",
        },
        {
          key: "B",
          text: (currentQuestion.answers as any).B,
          isCorrect: currentQuestion.correctIndex === "B",
        },
        {
          key: "C",
          text: (currentQuestion.answers as any).C,
          isCorrect: currentQuestion.correctIndex === "C",
        },
        {
          key: "D",
          text: (currentQuestion.answers as any).D,
          isCorrect: currentQuestion.correctIndex === "D",
        },
      ].filter((opt) => opt.text),
      explanation: currentQuestion.explanation || "",
      addedAt: Date.now(),
    });
  };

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
    setModalType("none");
    const result = await submitQuiz();
    if (result) {
      navigate(`/exams/${examId}/result`, {
        state: { result },
        replace: true,
      });
    }
  };

  // Hẹn giờ tự động nộp khi hết giờ
  const autoSubmitTimerRef = useRef<any>(null);

  useEffect(() => {
    if (timeLeft === 0 && !isFinished && !isLoading && exam) {
      setModalType("timeup");
      if (!autoSubmitTimerRef.current) {
        autoSubmitTimerRef.current = setTimeout(() => {
          autoSubmitTimerRef.current = null;
          handleSubmit();
        }, 3000);
      }
    }
  }, [timeLeft, isFinished, isLoading, exam]);

  const handleExit = () => setModalType("exit");
  const confirmExit = () => navigate(-1);

  // Format thời gian
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const isLastQuestion = questions
    ? currentQuestionIndex === questions.length - 1
    : false;
  const isFirstQuestion = currentQuestionIndex === 0;

  // Điều hướng câu hỏi qua Swiper
  const handleNext = () => {
    if (!isLastQuestion) swiperInstance?.slideNext();
  };

  const handlePrev = () => {
    if (!isFirstQuestion) swiperInstance?.slidePrev();
  };

  // Khi Swiper chuyển slide → đồng bộ state (trì hoãn re-render để tránh lag animation)
  const handleSlideChange = (s: SwiperType) => {
    setTimeout(() => {
      setCurrentQuestionIndex(s.activeIndex);
    }, 0);
  };

  // Khi QuestionReviewSheet chọn câu → jump thẳng tới slide
  const handleSelectQuestion = useCallback(
    (index: number) => {
      setCurrentQuestionIndex(index);
      swiperInstance?.slideTo(index);
    },
    [swiperInstance],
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
          {questions.map((q, index) => (
            <SwiperSlide key={q.id} className="h-full">
              <QuizQuestionSlide
                question={q}
                index={index}
                isActive={index === currentQuestionIndex}
                selectedAnswer={answers[q.id]}
                onSelectAnswer={selectAnswer}
                isFinished={isFinished}
                isMuted={index === currentQuestionIndex ? isMuted : true}
                onToggleMute={toggleMute}
              />
            </SwiperSlide>
          ))}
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
        onConfirmExit={confirmExit}
      />
    </Page>
  );
};

export default QuizPage;
