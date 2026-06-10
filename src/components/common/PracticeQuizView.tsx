import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Page, Box } from "zmp-ui";
import {
  QuestionCard,
  AnswerOptions,
  Explanation,
  CustomModal,
  PhoneRequestModal2,
  NavigateActions,
  QuestionReviewSheet,
} from "@/components/common";
import { designSystem } from "@/constants/designSystem";

import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";
import { IQuestion } from "@/types/Exam";
import {
  RiLightbulbLine,
  RiEyeOffLine,
} from "@remixicon/react";
import { useExplanationUnlock } from "@/hooks/useExplanationUnlock";
import AdModal from "./AdModal";
import { checkHasCrossReference } from "@/utils/quizHelpers";
import { PracticeQuestion, PracticeOption } from "@/types/Practice";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { useAudioMode } from "@/hooks/useAudioMode";
import { useAudioSequence } from "@/hooks/useAudioSequence";
import { useBookmarks } from "@/hooks/useBookmarks";

interface PracticeQuizViewProps {
  questions: PracticeQuestion[];
  title: string;
  onAnswerCorrect?: (questionId: string, selectedKey: string) => void;
  onQuit: () => void;
  onFinish: () => void;
  quitTitle?: string;
  quitDesc?: string;
  completeTitle?: string;
  completeAlert?: string;
  finishButtonText?: string;
  continueButtonText?: string;
  rightHeaderContent?:
    | React.ReactNode
    | ((currentQuestion: any) => React.ReactNode);
}

interface PracticeQuizSlideProps {
  question: PracticeQuestion;
  index: number;
  isCurrent: boolean;
  qIsAnswering: boolean;
  qSelectedOption: string | null;
  isExplanationUnlocked: boolean;
  showExplanation: boolean;
  currentAnswerOptions: any[];
  onOptionClick: (key: string) => void;
  onExplanationClick: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

// Component hiển thị slide của từng câu hỏi khi luyện tập, được memo hóa để tối ưu hóa hiệu năng
const PracticeQuizSlide: React.FC<PracticeQuizSlideProps> = React.memo(
  ({
    question,
    index,
    isCurrent,
    qIsAnswering,
    qSelectedOption,
    isExplanationUnlocked,
    showExplanation,
    currentAnswerOptions,
    onOptionClick,
    onExplanationClick,
    isMuted,
    onToggleMute,
  }) => {
    // Ánh xạ câu hỏi sang kiểu IQuestion một lần duy nhất khi dữ liệu thay đổi
    const mappedQuestion = React.useMemo<IQuestion>(() => {
      return {
        id: question.originalQuestionId || question.questionId,
        content: question.content,
        answers: question.options.reduce(
          (acc, opt) => ({ ...acc, [opt.key]: opt.text }),
          {} as any,
        ),
        correctIndex:
          question.options.find((o: PracticeOption) => o.isCorrect)?.key || "",
        explanation: question.explanation || "",
        audioKey: question.audioKey,
        audioPresignedUrl: question.audioPresignedUrl,
      };
    }, [question]);

    const {
      playingState,
      loadingKey,
      isPlayingAll,
      handleTogglePlayItem,
      handleTogglePlayAll,
      stopAll,
    } = useAudioSequence({
      questionId: mappedQuestion.id,
      isActive: isCurrent,
      isMuted,
      hasQuestionAudio: Boolean(mappedQuestion.audioKey),
      options: currentAnswerOptions,
    });

    // Cập nhật UI chọn đáp án trước, trì hoãn dừng audio sang tick sau để không block render của React
    const handleSelectAnswer = React.useCallback(
      (key: string) => {
        onOptionClick(key);
        setTimeout(() => {
          stopAll();
        }, 0);
      },
      [onOptionClick, stopAll],
    );

    return (
      <Box className="h-full overflow-y-auto pb-28 px-4 py-6 no-scrollbar">
        <QuestionCard
          content={question.content}
          questionNumber={index + 1}
          question={mappedQuestion}
          isActive={isCurrent}
          isMuted={isMuted}
          playingState={playingState}
          loadingKey={loadingKey}
          onTogglePlayItem={handleTogglePlayItem}
          isPlayingAll={isPlayingAll}
          onTogglePlayAll={handleTogglePlayAll}
          bottomActions={
            question.explanation && (
              <button
                onClick={onExplanationClick}
                disabled={qIsAnswering}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all shadow-sm active:scale-95 h-[34px] ${
                  !qIsAnswering
                    ? showExplanation && isCurrent
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : isExplanationUnlocked
                        ? "bg-orange-100 text-orange-600 hover:bg-orange-200"
                        : "bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
                }`}
              >
                {showExplanation && isCurrent ? (
                  <RiEyeOffLine size={14} />
                ) : (
                  <RiLightbulbLine size={14} />
                )}
                <span className="text-[12px] font-bold">
                  {t("common.explanation")}
                </span>
              </button>
            )
          }
        />

        {/* Explanation */}
        {!qIsAnswering &&
          showExplanation &&
          isExplanationUnlocked &&
          isCurrent &&
          question.explanation && (
            <Explanation content={question.explanation} />
          )}

        <Box className="mt-2">
          <AnswerOptions
            options={currentAnswerOptions}
            selectedAnswer={qSelectedOption || undefined}
            onSelectAnswer={handleSelectAnswer}
            showResults={!!qSelectedOption}
            disabled={!!qSelectedOption}
            questionId={question.originalQuestionId || question.questionId}
            isActive={isCurrent}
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

const PracticeQuizView: React.FC<PracticeQuizViewProps> = ({
  questions,
  title,
  onAnswerCorrect,
  onQuit,
  onFinish,
  quitTitle,
  quitDesc,
  completeTitle,
  completeAlert,
  finishButtonText,
  continueButtonText,
  rightHeaderContent,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { isMuted, toggleMute } = useAudioMode();
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [answeredStatus, setAnsweredStatus] = useState<Record<string, boolean>>(
    {},
  );
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);

  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const {
    showExplanation,
    setShowExplanation,
    unlockedExplanations,
    showPhoneModal,
    setShowPhoneModal,
    showAdModal,
    setShowAdModal,
    isRequestingPhone,
    adVideoUrl,
    handleExplanationClick,
    handlePhoneRequest,
    handleAdFinished,
  } = useExplanationUnlock();
  const isProcessingRef = React.useRef(false);

  const currentQ = questions[currentIndex];

  // Quản lý trạng thái xem bảng tổng quan và theo dõi câu đã xem
  const [showReview, setShowReview] = useState(false);
  const [viewedIds, setViewedIds] = useState<Record<string, boolean>>({});

  // Quản lý bookmark qua hook dùng chung toàn cục (Jotai)
  const { isBookmarked, toggleBookmark, allBookmarks } = useBookmarks(
    currentQ?.questionId || ""
  );

  // Danh sách ID câu đã đánh dấu để truyền vào QuestionReviewSheet
  const bookmarkedIds = useMemo(
    () => (allBookmarks ? allBookmarks.map((b) => b.questionId) : []),
    [allBookmarks]
  );

  // Memoize danh sách câu hỏi cho bảng xem lại để tránh map lại trên mỗi lượt render
  const mappedQuestionsForReview = useMemo(() => {
    return questions.map((q) => ({
      id: q.questionId,
      content: q.content,
      answers: q.options.reduce(
        (acc, opt) => ({ ...acc, [opt.key]: opt.text }),
        {} as any
      ),
      correctIndex: q.options.find((opt) => opt.isCorrect)?.key || "",
    }));
  }, [questions]);

  // Memoize đáp án đúng của từng câu hỏi để truyền vào QuestionReviewSheet
  const correctAnswers = useMemo(() => {
    return questions.reduce((acc, q) => {
      const correctOpt = q.options.find((opt) => opt.isCorrect);
      if (correctOpt) {
        acc[q.questionId] = correctOpt.key;
      }
      return acc;
    }, {} as Record<string, string>);
  }, [questions]);

  const allAnswerOptions = useMemo(() => {
    return questions.map((q) => {
      if (!q || !q.options) return [];

      const hasCrossReference = checkHasCrossReference(
        q.options.map((opt: PracticeOption) => opt.text),
      );

      let optionsToRender = q.options;
      if (hasCrossReference) {
        optionsToRender = [...q.options].sort((a, b) =>
          a.key.localeCompare(b.key),
        );
      }

      const labels = ["A", "B", "C", "D", "E", "F"];
      return optionsToRender
        .filter((opt: PracticeOption) => opt.text && opt.text.trim() !== "")
        .map((opt: PracticeOption, index: number) => ({
          key: opt.key,
          label: labels[index] || labels[labels.length - 1],
          text: opt.text,
          isCorrect: opt.isCorrect,
          audioKey: opt.audioKey, // Map audioKey cho từng đáp án khi luyện tập
        }));
    });
  }, [questions]);

  // Lưu trữ answeredStatus trong ref để tránh re-create callback handleOptionClick khi answeredStatus thay đổi
  const answeredStatusRef = React.useRef(answeredStatus);
  useEffect(() => {
    answeredStatusRef.current = answeredStatus;
  }, [answeredStatus]);

  // useCallback để React.memo của PracticeQuizSlide hoạt động đúng, tránh re-render toàn bộ slides
  const handleOptionClick = useCallback((key: string) => {
    const qId = currentQ?.questionId;
    if (!qId || answeredStatusRef.current[qId] || isProcessingRef.current) return;
    isProcessingRef.current = true;

    setSelectedAnswers((prev) => ({ ...prev, [qId]: key }));

    setTimeout(() => {
      setAnsweredStatus((prev) => ({ ...prev, [qId]: true }));
      isProcessingRef.current = false;

      const option = currentQ?.options?.find(
        (opt: PracticeOption) => opt.key === key,
      );
      if (option?.isCorrect && onAnswerCorrect) {
        onAnswerCorrect(qId, key);
      }
    }, 50);
  }, [currentQ, onAnswerCorrect]);

  // Bọc bằng useCallback để giữ reference ổn định cho slide con
  const handleExplanationClickInternal = useCallback(() => {
    if (currentQ) {
      handleExplanationClick(currentQ.questionId);
    }
  }, [currentQ, handleExplanationClick]);

  // Callback quay về câu hỏi trước
  const handlePrev = useCallback(() => {
    if (currentIndex > 0 && swiperInstance) {
      swiperInstance.allowTouchMove = true;
      swiperInstance.slidePrev();
    }
  }, [currentIndex, swiperInstance]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      if (swiperInstance) {
        swiperInstance.allowTouchMove = true;
        swiperInstance.slideNext();
      }
    } else {
      setShowCompleteModal(true);
    }
  }, [currentIndex, questions.length, swiperInstance]);

  const handleSlideChange = useCallback((s: SwiperType) => {
    setTimeout(() => {
      setCurrentIndex(s.activeIndex);
      setShowExplanation(false);
    }, 0);
  }, []);

  // Mở/đóng bảng tổng quan câu hỏi
  const handleReview = useCallback(() => setShowReview(true), []);
  const handleReviewClose = useCallback(() => setShowReview(false), []);

  // Nhảy tới câu hỏi cụ thể từ bảng tổng quan
  const handleReviewItemClick = useCallback(
    (index: number) => {
      setShowReview(false);
      setCurrentIndex(index);
      swiperInstance?.slideTo(index);
    },
    [swiperInstance]
  );

  // Toggle bookmark từ bảng tổng quan
  const handleSheetBookmarkToggle = useCallback(
    (index: number) => {
      const q = questions[index];
      if (!q) return;
      toggleBookmark({
        questionId: q.questionId,
        content: q.content,
        options: q.options.map((opt) => ({
          key: opt.key,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
        explanation: q.explanation || "",
        addedAt: Date.now(),
      });
    },
    [questions, toggleBookmark]
  );

  // Toggle bookmark câu hỏi hiện tại từ NavigateActions
  const handleBookmarkToggle = useCallback(() => {
    if (!currentQ) return;
    toggleBookmark({
      questionId: currentQ.questionId,
      content: currentQ.content,
      options: currentQ.options.map((opt) => ({
        key: opt.key,
        text: opt.text,
        isCorrect: opt.isCorrect,
      })),
      explanation: currentQ.explanation || "",
      addedAt: Date.now(),
    });
  }, [currentQ, toggleBookmark]);

  // Cập nhật danh sách câu đã xem để QuestionReviewSheet hiển thị đúng màu
  useEffect(() => {
    if (!questions.length) return;
    setViewedIds((prev) => {
      const next = { ...prev };
      Object.keys(selectedAnswers).forEach((id) => { next[id] = true; });
      const currentId = questions[currentIndex]?.questionId;
      if (currentId) next[currentId] = true;
      return next;
    });
  }, [currentIndex, questions, selectedAnswers]);

  if (!currentQ) return null;

  return (
    <Page
      className="flex flex-col h-screen relative !overflow-hidden"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Fixed Header Container */}
      <Box className="flex-none relative bg-white pt-6">
        <PageHeader
          title={
            <Box className="flex flex-col items-center">
              <Box className="font-bold text-base leading-tight">{title}</Box>
              {questions.length > 0 && (
                <Box className="text-[10px] text-gray-400 font-normal uppercase tracking-wider mt-0.5">
                  {t("quiz.question")} {currentIndex + 1}/{questions.length}
                </Box>
              )}
            </Box>
          }
          showBackIcon
          onBackClick={() => setShowQuitModal(true)}
          backgroundColor={designSystem.colors.background.primary}
          style={{ borderBottom: "none" }}
          right={
            typeof rightHeaderContent === "function"
              ? rightHeaderContent(currentQ)
              : rightHeaderContent
          }
        />

        {/* Slim Progress Bar */}
        {questions.length > 0 && (
          <Box
            className="h-[3px] w-full overflow-hidden"
            style={{ backgroundColor: designSystem.colors.gray[50] }}
          >
            <Box
              className="h-full transition-all duration-300 ease-out"
              style={{
                backgroundColor: designSystem.colors.brand.interactive,
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </Box>
        )}
      </Box>

      {/* Swiper Content */}
      <Box className="flex-1 overflow-hidden">
        <Swiper
          className="h-full"
          onSwiper={setSwiperInstance}
          initialSlide={currentIndex}
          onSlideChange={handleSlideChange}
          spaceBetween={12}
          slidesPerView={1}
          observer={true}
          observeParents={true}
        >
          {questions.map((q, index) => {
            const isCurrent = currentIndex === index;
            const isNear = Math.abs(currentIndex - index) <= 1;

            // Chỉ render PracticeQuizSlide cho các slide liền kề phục vụ việc vuốt, tránh render 40 slide cùng lúc gây chậm
            if (!isNear) {
              return (
                <SwiperSlide key={q.questionId} className="h-full">
                  <Box className="h-full bg-white" />
                </SwiperSlide>
              );
            }

            const currentAnswerOptions = allAnswerOptions[index];
            const qId = q.questionId;
            const qIsAnswering = !answeredStatus[qId];
            const qSelectedOption = selectedAnswers[qId] || null;
            const isExplanationUnlocked = unlockedExplanations.includes(qId);

            return (
              <SwiperSlide key={qId} className="h-full">
                <PracticeQuizSlide
                  question={q}
                  index={index}
                  isCurrent={isCurrent}
                  qIsAnswering={qIsAnswering}
                  qSelectedOption={qSelectedOption}
                  isExplanationUnlocked={isExplanationUnlocked}
                  showExplanation={showExplanation}
                  currentAnswerOptions={currentAnswerOptions}
                  onOptionClick={handleOptionClick}
                  onExplanationClick={handleExplanationClickInternal}
                  isMuted={isCurrent ? isMuted : true}
                  onToggleMute={toggleMute}
                />
              </SwiperSlide>
            );
          })}
        </Swiper>
      </Box>

      {/* Thanh công cụ Footer điều hướng dùng chung */}
      <NavigateActions
        onPrev={handlePrev}
        onNext={handleNext}
        onReview={handleReview}
        onBookmark={handleBookmarkToggle}
        isBookmarked={isBookmarked}
        isFirst={currentIndex === 0}
        isLast={false}
        isMuted={isMuted}
        onToggleMute={toggleMute}
      />

      {/* Bảng xem lại danh sách câu hỏi */}
      <QuestionReviewSheet
        visible={showReview}
        onClose={handleReviewClose}
        questions={mappedQuestionsForReview}
        answers={selectedAnswers}
        correctAnswers={correctAnswers}
        mode="practice"
        currentIndex={currentIndex}
        onSelectQuestion={handleReviewItemClick}
        bookmarkedIds={bookmarkedIds}
        onToggleBookmark={handleSheetBookmarkToggle}
        viewedIds={viewedIds}
      />

      {/* Quit Modal */}
      <CustomModal
        visible={showQuitModal}
        title={quitTitle || t("quiz.quitTitle") || "Thoát luyện tập"}
        message={
          quitDesc ||
          t("quiz.quitConfirm") ||
          "Bạn có chắc chắn muốn thoát phiên luyện tập này?"
        }
        onClose={() => setShowQuitModal(false)}
        actions={[
          { text: t("common.cancel"), onClick: () => setShowQuitModal(false) },
          {
            text: t("common.confirm"),
            highLight: true,
            danger: true,
            onClick: onQuit,
          },
        ]}
      />

      {/* Completion Modal */}
      <CustomModal
        visible={showCompleteModal}
        title={completeTitle || t("quiz.completeTitle") || "Hoàn thành"}
        message={
          completeAlert ||
          t("quiz.completeDesc") ||
          "Chúc mừng bạn đã hoàn thành phiên luyện tập!"
        }
        onClose={onFinish}
        actions={[
          {
            text: t("common.confirm"),
            highLight: true,
            onClick: onFinish,
          },
        ]}
      />

      {/* Ad Modal — shown when user taps lightbulb for the first time on a question */}
      <AdModal
        visible={showAdModal}
        onClose={() => setShowAdModal(false)}
        onAdFinished={() => currentQ && handleAdFinished(currentQ.questionId)}
        videoUrl={adVideoUrl}
      />

      <PhoneRequestModal2
        visible={showPhoneModal}
        onClose={() => setShowPhoneModal(false)}
        onRequest={() => currentQ && handlePhoneRequest(currentQ.questionId)}
        loading={isRequestingPhone}
      />
    </Page>
  );
};

export default PracticeQuizView;
