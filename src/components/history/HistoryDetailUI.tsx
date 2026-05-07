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
import { RiEyeOffLine, RiLightbulbLine } from "@remixicon/react";

interface HistoryDetailUIProps {
  data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sheetVisible, setSheetVisible] = useState(false);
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

  const handleNext = () => {
    if (currentIndex < sortedDetails.length - 1)
      setCurrentIndex(currentIndex + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const currentQuestionId = currentQ.questionId;
  const isExplanationUnlocked =
    unlockedExplanations.includes(currentQuestionId);

  const answerOptions: AnswerOptionItem[] = React.useMemo(() => {
    if (!currentQ) return [];

    const hasCrossReference = checkHasCrossReference(
      currentQ.options.map((opt) => opt.text),
    );

    let optionsToRender = currentQ.displayOrder
      ? (currentQ.displayOrder
          .map((key) => currentQ.options.find((o) => o.key === key))
          .filter(Boolean) as IHistoryDetailOption[])
      : currentQ.options;

    if (hasCrossReference) {
      optionsToRender = [...currentQ.options].sort((a, b) =>
        a.key.localeCompare(b.key),
      );
    }

    return optionsToRender
      .filter((opt) => opt.text && opt.text.trim() !== "")
      .map((opt, index) => {
        const styles = getHistoryOptionStyles(opt, currentQ.chosenOption);
        const labels = ["A", "B", "C", "D", "E", "F"];
        const displayLabel = labels[index] || opt.key;

        return {
          key: opt.key,
          label: displayLabel,
          text: opt.text,
          isCorrect: opt.isCorrect,
          className: `rounded-xl border-2 ${styles.container}`,
          circleClassName: `w-8 h-8 rounded-xl ${styles.circle}`,
          textClassName: `font-medium ${styles.text}`,
        };
      });
  }, [currentQ]);

  return (
    <Page className="bg-slate-50 relative flex flex-col h-screen">
      <HistoryHeader
        title={t("history.detailTitle")}
        showBack={true}
        titleAlign="left"
        titleSize="normal"
      />

      {/* Question Content */}
      <Box className="px-4 pt-4 pb-24 flex-1 overflow-y-auto no-scrollbar">
        <Box className="mt-4">
          <QuestionCard
            content={currentQ.content}
            questionLabel={`${t("history.questionPrefix")} ${currentIndex + 1} :`}
            labelClassName="font-bold text-base"
            question={questions[currentIndex]}
            bottomActions={
              currentQ.explanation ? (
                <button
                  onClick={() => handleExplanationClick(currentQuestionId)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all shadow-sm active:scale-95 h-[34px] ${
                    showExplanation
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : isExplanationUnlocked
                        ? "bg-orange-100 text-orange-600 hover:bg-orange-200"
                        : "bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"
                  }`}
                >
                  {showExplanation ? (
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

        {currentQ.explanation && showExplanation && isExplanationUnlocked && (
          <Explanation
            content={currentQ.explanation}
            title={t("history.explanationTitle")}
          />
        )}

        {/* Options */}
        <Box className="pb-4 mt-2">
          <AnswerOptions options={answerOptions} disabled={true} />
        </Box>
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
