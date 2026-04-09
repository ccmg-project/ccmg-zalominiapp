import React, { useState, useMemo, useCallback } from "react";
import { Page, Box } from "zmp-ui";
import {
  QuestionCard,
  AnswerOptions,
  Explanation,
  CustomModal,
  AnswerOptionItem,
} from "@/components/common";
import AdModal from "@/components/common/AdModal";

import { designSystem } from "@/constants/designSystem";
import { CustomButton } from "@/components/drawer";
import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";
import { useAdVideo } from "@/hooks/useAdVideo";
import { usePageAdRateLimit } from "@/hooks/usePageAdRateLimit";
import { IQuestion } from "@/types/Exam";
import { RiLightbulbLine, RiEyeOffLine } from "@remixicon/react";

interface Option {
  key: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  questionId: string;
  content: string;
  options: Option[];
  explanation?: string;
}

interface PracticeQuizViewProps {
  questions: Question[];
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
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(true);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  // Explanation toggle state
  const [showExplanation, setShowExplanation] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [unlockedExplanations, setUnlockedExplanations] = useState<string[]>(
    [],
  );
  // Per-page ad rate limit — resets each time this component mounts
  const { shouldShowAd, recordAdShown, incrementViewCount } = usePageAdRateLimit();
  const { videoUrl: adVideoUrl, refreshAd } = useAdVideo();
  const isProcessingRef = React.useRef(false);

  const currentQ = questions[currentIndex];
  const isExplanationUnlocked = unlockedExplanations.includes(
    currentQ?.questionId || "",
  );

  const answerOptions: AnswerOptionItem[] = useMemo(() => {
    if (!currentQ || !currentQ.options) return [];
    const labels = ["A", "B", "C", "D", "E", "F"];
    return currentQ.options.map((opt: Option, index: number) => ({
      key: opt.key,
      label: labels[index] || labels[labels.length - 1],
      text: opt.text,
      isCorrect: opt.isCorrect,
    }));
  }, [currentQ]);

  const handleOptionClick = (key: string) => {
    if (!isAnswering || isProcessingRef.current) return;
    isProcessingRef.current = true;

    setSelectedOption(key);

    setTimeout(() => {
      setIsAnswering(false);
      isProcessingRef.current = false;

      const option = currentQ?.options?.find((opt: Option) => opt.key === key);
      if (option?.isCorrect && onAnswerCorrect) {
        onAnswerCorrect(currentQ.questionId, key);
      }
    }, 50);
  };

  const unlockExplanation = () => {
    if (currentQ) {
      setUnlockedExplanations((prev) => [...prev, currentQ.questionId]);
      setShowExplanation(true);
    }
  };

  const handleAdFinished = () => {
    unlockExplanation();
    recordAdShown();
  };

  const handleExplanationClick = () => {
    if (showExplanation) {
      setShowExplanation(false);
    } else {
      if (isExplanationUnlocked) {
        setShowExplanation(true);
      } else {
        if (shouldShowAd()) {
          refreshAd();
          setShowAdModal(true);
        } else {
          // Track the free view attempt
          incrementViewCount();
          unlockExplanation();
        }
      }
    }
  };

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswering(true);
      setShowExplanation(false);
    } else {
      setShowCompleteModal(true);
    }
  }, [currentIndex, questions.length]);

  if (!currentQ) return null;

  const mappedQuestion: IQuestion = {
    id: currentQ.questionId,
    content: currentQ.content,
    answers: currentQ.options.reduce(
      (acc, opt) => ({ ...acc, [opt.key]: opt.text }),
      {} as any,
    ),
    correctIndex:
      currentQ.options.find((o: Option) => o.isCorrect)?.key || "",
    explanation: currentQ.explanation || "",
  };

  return (
    <Page
      className="flex flex-col h-screen relative pb-20"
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

      {/* Main Content */}
      <Box className="flex-1 overflow-y-auto px-4 py-6 no-scrollbar">
        <QuestionCard
          content={currentQ.content}
          questionNumber={currentIndex + 1}
          question={mappedQuestion}
          rightContent={
            <Box className="flex items-center gap-2">
              {renderQuestionCardRight && renderQuestionCardRight(currentQ)}
            </Box>
          }
          bottomActions={
            currentQ.explanation && (
              <button
                onClick={handleExplanationClick}
                disabled={isAnswering}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all shadow-sm active:scale-95 h-[34px] ${
                  !isAnswering
                    ? showExplanation
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : isExplanationUnlocked
                        ? "bg-orange-100 text-orange-600 hover:bg-orange-200"
                        : "bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
                }`}
              >
                {showExplanation ? (
                  <RiEyeOffLine size={14} />
                ) : (
                  <RiLightbulbLine size={14} />
                )}
                <span className="text-[12px] font-bold">{t("common.explanation")}</span>
              </button>
            )
          }
        />

        {/* Explanation — only shows when toggled on AND unlocked via ad */}
        {!isAnswering &&
          showExplanation &&
          isExplanationUnlocked &&
          currentQ.explanation && (
            <Explanation content={currentQ.explanation} />
          )}

        <Box className="mt-2">
          <AnswerOptions
            options={answerOptions}
            selectedAnswer={selectedOption || undefined}
            onSelectAnswer={handleOptionClick}
            showResults={!isAnswering}
            disabled={!isAnswering}
          />
        </Box>
      </Box>

      {/* Footer Next Button */}
      <Box
        className="fixed bottom-0 left-0 right-0 p-4"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          borderTop: `1px solid ${designSystem.colors.gray[200]}`,
          boxShadow: "0 -4px 12px rgba(0,0,0,0.05)",
          paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
        }}
      >
        <CustomButton
          label={
            currentIndex < questions.length - 1
              ? continueButtonText || t("common.continue")
              : finishButtonText || t("common.finish")
          }
          onClick={handleNext}
          disabled={isAnswering}
          className="w-full !rounded-xl !h-12 !text-base"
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
        onAdFinished={handleAdFinished}
        videoUrl={adVideoUrl}
      />
    </Page>
  );
};

export default PracticeQuizView;
