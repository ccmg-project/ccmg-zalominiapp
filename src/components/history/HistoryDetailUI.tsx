import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Page, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";

import HistoryHeader from "./HistoryHeader";
import { PhoneRequestModal2 } from "@/components/common";
import AdModal from "@/components/common/modals/AdModal";
import { useExplanationUnlock } from "@/hooks/useExplanationUnlock";
import { useHistoryQuizData } from "@/hooks/useHistoryQuizData";
import { useAudioMode } from "@/hooks/useAudioMode";
import { useAudioSequence } from "@/hooks/useAudioSequence";
import { getHistoryOptionStyles } from "@/utils/historyUtils";
import { checkHasCrossReference } from "@/utils/quizHelpers";
import { useSwiperNavigation } from "@/hooks/useSwiperNavigation";

import { IExamHistoryDetailData, IHistoryDetailOption } from "@/api/examApi";
import {
  QuestionReviewSheet,
  QuestionCard,
  Explanation,
  AnswerOptions,
  NavigateActions,
} from "@/components/common";
import { t } from "@/i18n";

// swiper
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { RiEyeOffLine, RiLightbulbLine, RiListCheck } from "@remixicon/react";

interface HistoryQuestionSlideProps {
  q: IExamHistoryDetailData["details"][0];
  index: number;
  question: any;
  isCurrent: boolean;
  isMuted: boolean;
  isUnlocked: boolean;
  showExplanation: boolean;
  handleExplanationClick: (questionId: string) => void;
  answerOptions: any[];
  onToggleMute: () => void;
}

// Component hiển thị chi tiết từng slide câu hỏi lịch sử
const HistoryQuestionSlide: React.FC<HistoryQuestionSlideProps> = React.memo(({
  q,
  index,
  question,
  isCurrent,
  isMuted,
  isUnlocked,
  showExplanation,
  handleExplanationClick,
  answerOptions,
}) => {
  const {
    playingState,
    loadingKey,
    isPlayingAll,
    handleTogglePlayItem,
    handleTogglePlayAll,
  } = useAudioSequence({
    questionId: q.questionId,
    isActive: isCurrent,
    isMuted,
    hasQuestionAudio: Boolean(question?.audioKey),
    options: answerOptions,
  });

  return (
    <Box className="h-full overflow-y-auto pb-24 px-4 pt-4 no-scrollbar">
      <Box className="mt-4">
        <QuestionCard
          content={q.content}
          questionLabel={`${t("history.questionPrefix")} ${index + 1} :`}
          labelClassName="font-bold text-base"
          question={question}
          isActive={isCurrent}
          isMuted={isMuted}
          playingState={playingState}
          loadingKey={loadingKey}
          onTogglePlayItem={handleTogglePlayItem}
          isPlayingAll={isPlayingAll}
          onTogglePlayAll={handleTogglePlayAll}
          bottomActions={
            q.explanation ? (
              <button
                onClick={() => handleExplanationClick(q.questionId)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all shadow-sm active:scale-95 h-[34px] ${
                  showExplanation && isCurrent
                    ? "bg-orange-500 text-white hover:bg-orange-600"
                    : isUnlocked
                      ? "bg-orange-100 text-orange-600 hover:bg-orange-200"
                      : "bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"
                }`}
              >
                {showExplanation && isCurrent ? (
                  <RiEyeOffLine size={14} />
                ) : (
                  <RiLightbulbLine size={14} />
                )}
                <span className="text-[12px] font-bold">
                  Giải thích
                </span>
              </button>
            ) : undefined
          }
        />
      </Box>

      {q.explanation &&
        showExplanation &&
        isUnlocked &&
        isCurrent && (
          <Explanation
            content={q.explanation}
            title={t("history.explanationTitle")}
          />
        )}

      {/* Options */}
      <Box className="pb-4 mt-2">
        <AnswerOptions
          options={answerOptions}
          disabled={true}
          questionId={q.questionId}
          isActive={isCurrent}
          isMuted={isMuted}
          playingKey={playingState === "question" ? null : playingState}
          loadingKey={loadingKey === "question" ? null : loadingKey}
          onTogglePlayOptionAudio={handleTogglePlayItem}
        />
      </Box>
    </Box>
  );
});

interface HistoryDetailUIProps {
  data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
  const navigate = useNavigate();
  const [sheetVisible, setSheetVisible] = useState(false);

  // Khởi tạo hook mute audio
  const { isMuted, toggleMute } = useAudioMode();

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

  const { sortedDetails, questions, answers, correctAnswers } =
    useHistoryQuizData(data);

  const {
    currentIndex,
    setCurrentIndex,
    swiperInstance,
    setSwiperInstance,
    handlePrev,
    handleNext,
    handleSlideChange,
    handleJumpTo,
  } = useSwiperNavigation(sortedDetails.length);

  useEffect(() => {
    setShowExplanation(false);
  }, [currentIndex, setShowExplanation]);

  if (sortedDetails.length === 0) {
    return (
      <Page className="bg-slate-50 relative flex flex-col h-screen">
        <HistoryHeader
          title={t("history.detailTitle")}
          showBack={true}
          titleAlign="left"
          titleSize="normal"
        />
        <Box className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Box className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-6">
            <RiListCheck size={40} className="text-slate-400" />
          </Box>
          <Text className="text-lg font-bold text-slate-800 mb-2">
            {t("history.emptyDetailTitle")}
          </Text>
          <Text className="text-sm text-slate-500 max-w-[280px] leading-relaxed mb-6">
            {t("history.emptyDetailDesc", { score: data.score || 0 })}
          </Text>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-sm"
          >
            {t("history.backToHistory")}
          </button>
        </Box>
      </Page>
    );
  }

  const currentQ = sortedDetails[currentIndex];
  const currentQuestionId = currentQ?.questionId || "";



  // Tối ưu hiệu năng: tính toán sẵn answer options cho toàn bộ các slide
  const allAnswerOptions = useMemo(() => {
    return sortedDetails.map((q) => {
      const hasCrossReference = checkHasCrossReference(
        q.options.map((opt) => opt.text),
      );

      let optionsToRender = q.displayOrder
        ? (q.displayOrder
            .map((key) => q.options.find((o) => o.key === key))
            .filter(Boolean) as IHistoryDetailOption[])
        : q.options;

      if (hasCrossReference) {
        optionsToRender = [...q.options].sort((a, b) =>
          a.key.localeCompare(b.key),
        );
      }

      return optionsToRender
        .filter((opt) => opt.text && opt.text.trim() !== "")
        .map((opt, index) => {
          const styles = getHistoryOptionStyles(opt, q.chosenOption);
          const labels = ["A", "B", "C", "D", "E", "F"];
          const displayLabel = labels[index] || opt.key;

          return {
            key: opt.key,
            label: displayLabel,
            text: opt.text,
            isCorrect: opt.isCorrect,
            audioKey: opt.audioKey, // S3 key của audio đáp án
            className: `rounded-xl border-2 ${styles.container}`,
            circleClassName: `w-8 h-8 rounded-xl ${styles.circle}`,
            textClassName: `font-medium ${styles.text}`,
          };
        });
    });
  }, [sortedDetails]);



  const showVersionWarning =
    data.totalQuestions && sortedDetails.length < data.totalQuestions;

  return (
    <Page className="bg-slate-50 relative flex flex-col h-screen">
      <HistoryHeader
        title={t("history.detailTitle")}
        showBack={true}
        titleAlign="left"
        titleSize="normal"
      />

      {showVersionWarning && (
        <Box className="bg-amber-50 border-b border-amber-100 px-4 py-2 flex items-center gap-2 shrink-0">
          <span className="text-[12px] font-medium text-amber-800 leading-tight">
            {t("history.versionWarning", {
              answered: sortedDetails.length,
              total: data.totalQuestions,
            })}
          </span>
        </Box>
      )}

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
          {sortedDetails.map((q, index) => {
            const qId = q.questionId;
            const isUnlocked = unlockedExplanations.includes(qId);
            const isCurrent = currentIndex === index;
            const isNear = Math.abs(currentIndex - index) <= 1;

            // Chỉ render slide cho các slide liền kề phục vụ việc vuốt, tránh render 40 slide cùng lúc gây chậm
            if (!isNear) {
              return (
                <SwiperSlide key={qId} className="h-full">
                  <Box className="h-full bg-white" />
                </SwiperSlide>
              );
            }

            return (
              <SwiperSlide key={qId} className="h-full">
                <HistoryQuestionSlide
                  q={q}
                  index={index}
                  question={questions[index]}
                  isCurrent={isCurrent}
                  isMuted={isCurrent ? isMuted : true}
                  isUnlocked={isUnlocked}
                  showExplanation={showExplanation}
                  handleExplanationClick={handleExplanationClick}
                  answerOptions={allAnswerOptions[index]}
                  onToggleMute={toggleMute}
                />
              </SwiperSlide>
            );
          })}
        </Swiper>
      </Box>

      {/* Bottom Navigation */}
      <NavigateActions
        onPrev={handlePrev}
        onNext={handleNext}
        onReview={() => setSheetVisible(true)}
        isFirst={currentIndex === 0}
        isLast={currentIndex === sortedDetails.length - 1}
        hideBookmark={true}
        isMuted={isMuted}
        onToggleMute={toggleMute}
      />

      {/* Unified Bottom Sheet for Answers Review */}
      <QuestionReviewSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        questions={questions}
        answers={answers}
        correctAnswers={correctAnswers}
        currentIndex={currentIndex}
        onSelectQuestion={(index) => {
          handleJumpTo(index);
          setSheetVisible(false);
        }}
        mode="history"
      />

      <PhoneRequestModal2
        visible={showPhoneModal}
        onClose={() => setShowPhoneModal(false)}
        onRequest={() => handlePhoneRequest(currentQuestionId)}
        loading={isRequestingPhone}
      />

      <AdModal
        visible={showAdModal}
        onClose={() => setShowAdModal(false)}
        onAdFinished={() => handleAdFinished(currentQuestionId)}
        videoUrl={adVideoUrl}
      />
    </Page>
  );
};
