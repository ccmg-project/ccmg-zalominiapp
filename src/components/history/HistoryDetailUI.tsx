import React, { useState, useEffect } from "react";
import { Page, Box } from "zmp-ui";

import HistoryHeader from "./HistoryHeader";
import { PhoneRequestModal2 } from "@/components/common";
import AdModal from "@/components/common/AdModal";
import { useExplanationUnlock } from "@/hooks/useExplanationUnlock";
import { useHistoryQuizData } from "@/hooks/useHistoryQuizData";
import { getHistoryOptionStyles } from "@/utils/historyUtils";
import { checkHasCrossReference } from "@/utils/quizHelpers";

import { IExamHistoryDetailData, IHistoryDetailOption } from "@/api/examApi";
import {
  QuestionReviewSheet,
  QuestionCard,
  Explanation,
  AnswerOptions,
  AnswerOptionItem,
  NavigateActions,
} from "@/components/common";
import { t } from "@/i18n";

// swiper 
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { RiEyeOffLine, RiLightbulbLine } from "@remixicon/react";

interface HistoryDetailUIProps {
  data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);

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

  useEffect(() => {
    setShowExplanation(false);
  }, [currentIndex]);

  const currentQ = sortedDetails[currentIndex];
  const currentQuestionId = currentQ?.questionId || "";

  const handleNext = () => swiperInstance?.slideNext();
  const handlePrev = () => swiperInstance?.slidePrev();

  // Tối ưu hiệu năng: tính toán sẵn answer options cho toàn bộ các slide
  const allAnswerOptions = React.useMemo(() => {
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

  return (
    <Page className="bg-slate-50 relative flex flex-col h-screen">
      <HistoryHeader
        title={t("history.detailTitle")}
        showBack={true}
        titleAlign="left"
        titleSize="normal"
      />

      {/* Swiper Content */}
      <Box className="flex-1 overflow-hidden">
        <Swiper
          className="h-full"
          onSwiper={setSwiperInstance}
          initialSlide={currentIndex}
          onSlideChange={(s) => {
            // Defer React re-render ra khỏi luồng animation của Swiper để chống khựng
            setTimeout(() => {
              setCurrentIndex(s.activeIndex);
            }, 0);
          }}
          spaceBetween={12}
          slidesPerView={1}
          observer={true}
          observeParents={true}
        >
          {sortedDetails.map((q, index) => {
            const qId = q.questionId;
            const isUnlocked = unlockedExplanations.includes(qId);
            const isCurrent = currentIndex === index; // Optimize Explanation display

            return (
              <SwiperSlide key={qId} className="h-full">
                <Box className="h-full overflow-y-auto pb-24 px-4 pt-4 no-scrollbar">
                  <Box className="mt-4">
                    <QuestionCard
                      content={q.content}
                      questionLabel={`${t("history.questionPrefix")} ${index + 1} :`}
                      labelClassName="font-bold text-base"
                      question={questions[index]}
                      isActive={isCurrent}
                      bottomActions={
                        q.explanation ? (
                          <button
                            onClick={() => handleExplanationClick(qId)}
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
                            <span className="text-[12px] font-bold">Giải thích</span>
                          </button>
                        ) : undefined
                      }
                    />
                  </Box>

                  {q.explanation && showExplanation && isUnlocked && isCurrent && (
                    <Explanation
                      content={q.explanation}
                      title={t("history.explanationTitle")}
                    />
                  )}

                  {/* Options */}
                  <Box className="pb-4 mt-2">
                    <AnswerOptions
                      options={allAnswerOptions[index]}
                      disabled={true}
                      questionId={qId}
                      isActive={isCurrent}
                    />
                  </Box>
                </Box>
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
          setCurrentIndex(index);
          swiperInstance?.slideTo(index);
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
