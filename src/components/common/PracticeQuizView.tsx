import React, { useState, useMemo, useCallback } from "react";
import { Page, Box } from "zmp-ui";
import {
  QuestionCard,
  AnswerOptions,
  Explanation,
  CustomModal,
  AnswerOptionItem,
} from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { CustomButton } from "@/components/drawer";
import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";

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
  rightHeaderContent?: React.ReactNode | ((currentQuestion: any) => React.ReactNode);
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
  const isProcessingRef = React.useRef(false);

  const currentQ = questions[currentIndex];

  const answerOptions: AnswerOptionItem[] = useMemo(() => {
    if (!currentQ) return [];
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

      const option = currentQ?.options.find((opt: Option) => opt.key === key);
      if (option?.isCorrect && onAnswerCorrect) {
        onAnswerCorrect(currentQ.questionId, key);
      }
    }, 50);
  };

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswering(true);
    } else {
      setShowCompleteModal(true);
    }
  }, [currentIndex, questions.length]);

  if (!currentQ) return null;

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
          rightContent={
            renderQuestionCardRight && renderQuestionCardRight(currentQ)
          }
        />

        {!isAnswering && currentQ.explanation && (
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
        message={quitDesc || t("quiz.quitConfirm") || "Bạn có chắc chắn muốn thoát phiên luyện tập này?"}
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
        message={completeAlert || t("quiz.completeDesc") || "Chúc mừng bạn đã hoàn thành phiên luyện tập!"}
        onClose={onFinish}
        actions={[
          {
            text: t("common.confirm"),
            highLight: true,
            onClick: onFinish,
          },
        ]}
      />
    </Page>
  );
};

export default PracticeQuizView;
