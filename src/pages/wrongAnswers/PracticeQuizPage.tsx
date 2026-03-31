import React, { useState, useEffect, useMemo } from "react";
import { Page, Box, Text, useSnackbar } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import {
  wrongQuestionsService,
  WrongQuestion,
} from "@/services/wrongQuestionsService";
import { designSystem } from "@/constants/designSystem";
import { useAuth } from "@/contexts";
import { CustomButton } from "@/components/drawer";
import PageHeader from "@/components/common/PageHeader";
import { 
  QuestionCard, 
  AnswerOptions, 
  Explanation,
  CustomModal,
  AnswerOptionItem 
} from "@/components/common";
import { t } from "@/i18n";

const PracticeQuizPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { user } = useAuth();

  const [questions, setQuestions] = useState<WrongQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showQuitModal, setShowQuitModal] = useState(false);

  // State for the CURRENT question being answered
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(true);

  // Initialize data
  useEffect(() => {
    const data = wrongQuestionsService.getAll(user?.id);
    if (data.length === 0) {
      openSnackbar({
        text: t("wrongQuestions.practice.emptyAlert"),
        type: "info",
      });
      navigate(-1);
    } else {
      setQuestions(data);
    }
  }, [navigate, user, openSnackbar]);

  const currentQ = questions[currentIndex];

  const answerOptions: AnswerOptionItem[] = useMemo(() => {
    if (!currentQ) return [];
    const labels = ["A", "B", "C", "D", "E", "F"];
    return currentQ.options.map((opt, index) => ({
      key: opt.key,
      label: labels[index] || labels[labels.length - 1],
      text: opt.text,
      isCorrect: opt.isCorrect,
    }));
  }, [currentQ]);

  const handleOptionClick = (key: string) => {
    if (!isAnswering) return; // Prevent changing answer after it's checked

    setSelectedOption(key);
    setIsAnswering(false);

    // Check if correct
    const option = currentQ?.options.find((opt) => opt.key === key);
    if (option?.isCorrect) {
      // Remove from bank if correct
      wrongQuestionsService.remove(currentQ.questionId, user?.id);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswering(true);
    } else {
      openSnackbar({
        text: t("wrongQuestions.practice.completeAlert"),
        type: "success",
      });
      navigate("/wrong-questions");
    }
  };

  const handleQuit = () => {
    setShowQuitModal(true);
  };

  if (!currentQ) return null;

  return (
    <Page
      className="flex flex-col h-screen relative pb-20"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Fixed Header Container (Matches EssayDetailPage) */}
      <Box className="flex-none relative bg-white pt-6">
        <PageHeader
          title={
            <Box className="flex flex-col items-center">
              <Box className="font-bold text-base leading-tight">
                {t("wrongQuestions.practice.title")}
              </Box>
              {questions.length > 0 && (
                <Box className="text-[10px] text-gray-400 font-normal uppercase tracking-wider mt-0.5">
                  {t("quiz.questionLabel")} {currentIndex + 1}/{questions.length}
                </Box>
              )}
            </Box>
          }
          showBackIcon
          onBackClick={handleQuit}
          backgroundColor={designSystem.colors.background.primary}
          style={{ borderBottom: "none" }}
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
      <Box className="flex-1 overflow-y-auto px-4 py-6">
        <QuestionCard
          content={currentQ.content}
          questionNumber={currentIndex + 1}
          rightContent={
            <Box className="inline-block px-3 py-1 rounded-full bg-blue-50">
              <Text className="text-xs font-medium text-blue-600 truncate max-w-[150px]">
                {t("wrongQuestions.practice.fromExam")} {currentQ.examName}
              </Text>
            </Box>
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
            currentIndex < questions.length - 1 ? t("wrongQuestions.practice.continue") : t("wrongQuestions.practice.finish")
          }
          onClick={handleNext}
          className="w-full !rounded-xl !h-12 !text-base"
        />
      </Box>

      {/* Quit Confirmation Modal */}
      <CustomModal
        visible={showQuitModal}
        title={t("wrongQuestions.practice.quitTitle")}
        message={t("wrongQuestions.practice.quitDesc")}
        onClose={() => setShowQuitModal(false)}
        actions={[
          {
            text: t("common.cancel"),
            close: true,
          },
          {
            text: t("wrongQuestions.practice.quitConfirm"),
            danger: true,
            onClick: () => navigate(-1),
          },
        ]}
      />
    </Page>
  );
};

export default PracticeQuizPage;
