import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Page, Box } from "zmp-ui";
import {
  QuestionCard,
  AnswerOptions,
  Explanation,
  CustomModal,
  PhoneRequestModal2,
} from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { CustomButton } from "@/components/drawer";

import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";
import { IQuestion } from "@/types/Exam";
import {
  RiLightbulbLine,
  RiEyeOffLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
} from "@remixicon/react";
import { useExplanationUnlock } from "@/hooks/useExplanationUnlock";
import AdModal from "./AdModal";
import { checkHasCrossReference } from "@/utils/quizHelpers";
import { PracticeQuestion, PracticeOption } from "@/types/Practice";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { useAudioMode } from "@/hooks/useAudioMode";
import { useAudioSequence } from "@/hooks/useAudioSequence";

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
  renderQuestionCardRight?: (currentQuestion: any) => React.ReactNode;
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
  renderQuestionCardRight?: (currentQuestion: any) => React.ReactNode;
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
    renderQuestionCardRight,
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

    const handleSelectAnswer = React.useCallback(
      (key: string) => {
        stopAll();
        onOptionClick(key);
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
          rightContent={
            <Box className="flex items-center gap-2">
              {renderQuestionCardRight && renderQuestionCardRight(question)}
            </Box>
          }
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
            showResults={!qIsAnswering}
            disabled={!qIsAnswering}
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
  renderQuestionCardRight,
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
  const isAnswering = currentQ ? !answeredStatus[currentQ.questionId] : true;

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

  const handleOptionClick = (key: string) => {
    const qId = currentQ?.questionId;
    console.log("🎯 handleOptionClick:", {
      qId,
      key,
      isAnswering,
      isProcessing: isProcessingRef.current,
    });
    if (!qId || !isAnswering || isProcessingRef.current) return;
    isProcessingRef.current = true;

    setSelectedAnswers((prev) => ({ ...prev, [qId]: key }));

    setTimeout(() => {
      setAnsweredStatus((prev) => {
        console.log("💾 Cập nhật answeredStatus cho:", qId);
        return { ...prev, [qId]: true };
      });
      isProcessingRef.current = false;

      const option = currentQ?.options?.find(
        (opt: PracticeOption) => opt.key === key,
      );
      if (option?.isCorrect && onAnswerCorrect) {
        onAnswerCorrect(qId, key);
      }
    }, 50);
  };

  const handleExplanationClickInternal = () => {
    if (currentQ) {
      handleExplanationClick(currentQ.questionId);
    }
  };

  const handleNext = useCallback(() => {
    console.log("➡️ handleNext click:", {
      currentIndex,
      swiperActiveIndex: swiperInstance?.activeIndex,
      hasSwiper: !!swiperInstance,
    });
    if (currentIndex < questions.length - 1) {
      if (swiperInstance) {
        // Mở khóa tạm thời allowTouchMove trước khi slide để tránh webview Zalo bị freeze
        swiperInstance.allowTouchMove = true;
        swiperInstance.slideNext();
      } else {
        console.warn("⚠️ SwiperInstance is null!");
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

  // Cập nhật allowTouchMove trực tiếp thông qua API của Swiper instance để tránh lỗi re-mount của React Swiper
  useEffect(() => {
    if (swiperInstance) {
      console.log("🔄 Cấu hình swiper.allowTouchMove =", !isAnswering);
      swiperInstance.allowTouchMove = !isAnswering;
    }
  }, [swiperInstance, isAnswering]);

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
            const currentAnswerOptions = allAnswerOptions[index];
            const qId = q.questionId;
            const qIsAnswering = !answeredStatus[qId];
            const qSelectedOption = selectedAnswers[qId] || null;
            const isExplanationUnlocked = unlockedExplanations.includes(qId);
            const isCurrent = currentIndex === index;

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
                  renderQuestionCardRight={renderQuestionCardRight}
                  isMuted={isCurrent ? isMuted : true}
                  onToggleMute={toggleMute}
                />
              </SwiperSlide>
            );
          })}
        </Swiper>
      </Box>

      {/* Footer Next Button */}
      <Box
        className="fixed bottom-0 left-0 right-0 p-4 z-50 flex items-center gap-3"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          borderTop: `1px solid ${designSystem.colors.gray[200]}`,
          boxShadow: "0 -4px 12px rgba(0,0,0,0.05)",
          paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
          zIndex: 99,
        }}
      >
        <button
          onClick={toggleMute}
          className="flex items-center justify-center w-11 h-11 rounded-xl transition-transform active:scale-90 border shrink-0"
          style={{
            backgroundColor: isMuted
              ? "#FEE2E2"
              : designSystem.colors.brand.accent,
            borderColor: isMuted ? "#FCA5A5" : "transparent",
            color: isMuted ? "#EF4444" : designSystem.colors.brand.primary,
          }}
        >
          {isMuted ? (
            <RiVolumeMuteLine size={20} />
          ) : (
            <RiVolumeUpLine size={20} />
          )}
        </button>
        <CustomButton
          label={
            currentIndex < questions.length - 1
              ? continueButtonText || t("common.continue")
              : finishButtonText || t("common.finish")
          }
          onClick={handleNext}
          disabled={isAnswering}
          className="flex-1 !rounded-xl !h-11 !text-base"
        />
      </Box>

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
