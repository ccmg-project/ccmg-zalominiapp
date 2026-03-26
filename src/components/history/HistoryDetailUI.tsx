import React, { useState, useMemo } from "react";
import { Page, Box, Text, Icon, useSnackbar } from "zmp-ui";
import { List, EyeOff, Lightbulb } from "lucide-react";
import CustomButton from "@/components/drawer/CustomButton";
import HistoryHeader from "./HistoryHeader";
import { PhoneRequestModal2 } from "@/components/common";
import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import AdModal from "@/components/common/AdModal";

import { IExamHistoryDetailData, IHistoryDetailOption } from "@/api/examApi";
import { QuestionReviewSheet } from "@/components/common";
import { IQuestion } from "@/types/Exam";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";
import { useAdVideo } from "@/hooks/useAdVideo";

interface HistoryDetailUIProps {
  data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [unlockedExplanations, setUnlockedExplanations] = useState<string[]>([]);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const { hasPhone, requestPhoneNumber } = useZaloUser();
  const { openSnackbar } = useSnackbar();
  const { parseText } = useParseText();
  const { videoUrl: adVideoUrl, refreshAd } = useAdVideo();

  const sortedDetails = useMemo(() => {
    if (!data.questionOrder || data.questionOrder.length === 0) {
      return data.details;
    }
    const orderMap = new Map(
      data.questionOrder.map((id, index) => [id, index]),
    );
    return [...data.details].sort((a, b) => {
      const indexA = orderMap.get(a.questionId) ?? Infinity;
      const indexB = orderMap.get(b.questionId) ?? Infinity;
      return indexA - indexB;
    });
  }, [data.details, data.questionOrder]);

  // Transform data for common QuestionReviewSheet
  const questions: IQuestion[] = sortedDetails.map((q) => ({
    id: q.questionId,
    content: q.content,
    answers: q.options.reduce(
      (acc, opt) => ({ ...acc, [opt.key]: opt.text }),
      {} as any,
    ),
    correctIndex: q.options.find((o) => o.isCorrect)?.key || "",
    explanation: q.explanation,
    displayOrder: q.displayOrder,
  }));

  const answers: Record<string, string> = sortedDetails.reduce(
    (acc, q) => ({
      ...acc,
      [q.questionId]: q.chosenOption || "",
    }),
    {},
  );

  const correctAnswers: Record<string, string> = sortedDetails.reduce(
    (acc, q) => ({
      ...acc,
      [q.questionId]: q.options.find((o) => o.isCorrect)?.key || "",
    }),
    {},
  );

  React.useEffect(() => {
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
  const isExplanationUnlocked = unlockedExplanations.includes(currentQuestionId);

  const handleExplanationClick = () => {
    if (showExplanation) {
      // If already showing, just hide it
      setShowExplanation(false);
    } else {
      // If not showing, verify if they have phone number first
      if (!hasPhone) {
        // Check if user is authenticated before showing modal
        const isAuthenticated = serviceContainer.authService.isAuthenticated();

        if (isAuthenticated) {
          setShowPhoneModal(true);
        } else {
          openSnackbar({
            text: t("support.loginToLinkPhone"),
            type: "warning",
            duration: 3000,
          });
        }
        return;
      }

      // Verify if it's unlocked for this session/question
      if (isExplanationUnlocked) {
        setShowExplanation(true);
      } else {
        // Require advertisement to unlock
        refreshAd(); // Pick a fresh random ad each time
        setShowAdModal(true);
      }
    }
  };

  const handleAdFinished = () => {
    setUnlockedExplanations((prev) => [...prev, currentQuestionId]);
    setShowExplanation(true);
  };

  const handlePhoneRequest = async () => {
    setIsRequesting(true);
    try {
      const success = await requestPhoneNumber();
      if (success) {
        setShowPhoneModal(false);
        // Auto unlock and show explanation after success
        setUnlockedExplanations((prev) => [...prev, currentQuestionId]);
        setShowExplanation(true);
        openSnackbar({
          text: t("support.linkPhoneSuccess"),
          type: "success",
          duration: 3000,
        });
      } else {
        openSnackbar({
          text: t("support.linkPhoneError"),
          type: "warning",
          duration: 3000,
        });
      }
    } catch (error) {
      openSnackbar({
        text: t("support.errorTryAgain"),
        type: "error",
        duration: 3000,
      });
    } finally {
      setIsRequesting(false);
    }
  };

  const getOptionStyles = (option: IHistoryDetailOption) => {
    const isSelected = currentQ.chosenOption === option.key;
    const isCorrect = option.isCorrect;

    // Trường hợp người dùng có chọn đáp án này
    if (isSelected) {
      if (isCorrect) {
        // Chọn ĐÚNG: Nền xanh lá, chữ trắng
        return {
          container: "bg-green-50 border-green-500",
          circle: "bg-green-500 text-white",
          text: "text-green-800",
        };
      } else {
        // Chọn SAI: Nền đỏ, chữ trắng
        return {
          container: "bg-red-50 border-red-500",
          circle: "bg-red-500 text-white",
          text: "text-red-800",
        };
      }
    }

    // Trường hợp người dùng KHÔNG chọn đáp án này nhưng nó là ĐÁP ÁN ĐÚNG
    if (isCorrect) {
      return {
        container: "bg-white border-green-500 border-dashed",
        circle: "bg-green-100 text-green-600",
        text: "text-green-700",
      };
    }

    // Các đáp án còn lại (không chọn và không đúng)
    return {
      container: "bg-white border-gray-200",
      circle: "bg-gray-100 text-gray-400",
      text: "text-gray-400",
    };
  };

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
        <Box className="flex items-center justify-between mt-6 mb-6">
          <Text className="font-bold text-lg">
            {t("history.questionPrefix")} {currentIndex + 1} :
          </Text>
          
          {/* Explanation Toggle Button (Relocated next to question label) */}
          {currentQ.explanation && (
            <button
              onClick={handleExplanationClick}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all shadow-sm ${
                showExplanation
                  ? "bg-orange-500 text-white hover:bg-orange-600"
                  : isExplanationUnlocked 
                    ? "bg-orange-100 text-orange-600 hover:bg-orange-200"
                    : "bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"
              }`}
            >
              {showExplanation ? <EyeOff size={20} /> : <Lightbulb size={20} />}
            </button>
          )}
        </Box>

        <Box className="bg-white rounded-xl p-5 shadow-sm mb-6 border border-gray-100">
          <Text className="font-bold text-base leading-relaxed">
            {parseText(currentQ.content)}
          </Text>
        </Box>

        {currentQ.explanation && showExplanation && isExplanationUnlocked && (
          <Box className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
            <Text className="text-gray-500 text-xs mb-2 font-black uppercase tracking-wider">
              {t("history.explanationTitle")}
            </Text>
            <Text className="text-gray-700 text-sm whitespace-pre-line leading-relaxed italic">
              {parseText(currentQ.explanation || "")}
            </Text>
          </Box>
        )}

        {/* Options */}
        <div className="space-y-4">
          {(() => {
            const optionsToRender = currentQ.displayOrder
              ? (currentQ.displayOrder
                  .map((key) => currentQ.options.find((o) => o.key === key))
                  .filter(Boolean) as IHistoryDetailOption[])
              : currentQ.options;

            return optionsToRender.map((opt, index) => {
              const styles = getOptionStyles(opt);
              const labels = ["A", "B", "C", "D", "E", "F"];
              const displayLabel = labels[index] || opt.key;

              return (
                <div
                  key={opt.key}
                  className={`flex items-center p-3 rounded-xl border-2 transition-all ${styles.container}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold mr-4 ${styles.circle}`}
                  >
                    {displayLabel}
                  </div>
                  <Text className={`font-medium ${styles.text} flex-1`}>
                    {parseText(opt.text)}
                  </Text>
                </div>
              );
            });
          })()}
        </div>
      </Box>

      {/* Bottom Navigation */}
      <Box className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex items-center justify-between gap-3 py-4 z-10"
      >
        <div className="flex-1">
          <CustomButton
            label="Prev"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            iconPosition="start"
            className={`!h-12 !rounded-xl !shadow-sm ${
              currentIndex === 0
                ? "opacity-30"
                : "!bg-[#C8D9E6] !text-[#202244]"
            }`}
            icon={
              <Icon
                icon="zi-arrow-left"
                size={24}
                className="mr-2"
                style={{ color: currentIndex === 0 ? "#9CA3AF" : "#202244" }}
              />
            }
          />
        </div>

        <button
          onClick={() => setSheetVisible(true)}
          className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#C8D9E6] cursor-pointer active:scale-95 shadow-sm"
          title={t("history.reviewAnswers")}
        >
          <List size={22} style={{ color: "#1F2937" }} />
        </button>

        <div className="flex-1">
          <CustomButton
            label="Next"
            onClick={handleNext}
            disabled={currentIndex === sortedDetails.length - 1}
            iconPosition="end"
            className={`!h-12 !rounded-xl !shadow-sm ${
              currentIndex === sortedDetails.length - 1
                ? "opacity-30"
                : "!bg-[#C8D9E6] !text-[#202244]"
            }`}
            icon={
              <Icon
                icon="zi-arrow-right"
                size={24}
                className="ml-2"
                style={{
                  color:
                    currentIndex === sortedDetails.length - 1
                      ? "#9CA3AF"
                      : "#202244",
                }}
              />
            }
          />
        </div>
      </Box>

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
        onRequest={handlePhoneRequest}
        loading={isRequesting}
      />

      <AdModal
        visible={showAdModal}
        onClose={() => setShowAdModal(false)}
        onAdFinished={handleAdFinished}
        videoUrl={adVideoUrl}
      />
    </Page>
  );
};
