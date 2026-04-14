import React, { useState, useMemo } from "react";
import { Page, Box, useSnackbar } from "zmp-ui";


import HistoryHeader from "./HistoryHeader";
import { PhoneRequestModal2 } from "@/components/common";
import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import AdModal from "@/components/common/AdModal";

import { IExamHistoryDetailData, IHistoryDetailOption } from "@/api/examApi";
import {
  QuestionReviewSheet,
  QuestionCard,
  Explanation,
  AnswerOptions,
  AnswerOptionItem, 
} from "@/components/common";
import { IQuestion } from "@/types/Exam";
import { t } from "@/i18n";
import { useAdVideo } from "@/hooks/useAdVideo";
import { usePageAdRateLimit } from "@/hooks/usePageAdRateLimit";
import { RiListCheck, RiEyeOffLine, RiLightbulbLine, RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";

interface HistoryDetailUIProps {
  data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [unlockedExplanations, setUnlockedExplanations] = useState<string[]>(
    [],
  );
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const { hasPhone, requestPhoneNumber } = useZaloUser();
  const { openSnackbar } = useSnackbar();
  const { videoUrl: adVideoUrl, refreshAd } = useAdVideo();
  // Per-page ad rate limit — resets each time this component mounts
  const { shouldShowAd, recordAdShown, incrementViewCount } = usePageAdRateLimit();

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
  const isExplanationUnlocked =
    unlockedExplanations.includes(currentQuestionId);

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
        // Check rate limit (1h between ads)
        if (shouldShowAd()) {
          refreshAd();
          setShowAdModal(true);
        } else {
          // Track the free view attempt
          incrementViewCount();
          // Rate limited within this page session
          unlockExplanation();
        }
      }
    }
  };

  const unlockExplanation = () => {
    setUnlockedExplanations((prev) => [...prev, currentQuestionId]);
    setShowExplanation(true);
  };

  const handleAdFinished = () => {
    unlockExplanation();
    recordAdShown();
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

  const answerOptions: AnswerOptionItem[] = React.useMemo(() => {
    if (!currentQ) return [];

    const optionsToRender = currentQ.displayOrder
      ? (currentQ.displayOrder
          .map((key) => currentQ.options.find((o) => o.key === key))
          .filter(Boolean) as IHistoryDetailOption[])
      : currentQ.options;

    return optionsToRender.map((opt, index) => {
      const styles = getOptionStyles(opt);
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
                  onClick={handleExplanationClick}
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
      <Box className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex items-center justify-between gap-3 py-4 z-10">
        <div className="flex-1">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="w-full h-12 px-3 rounded-xl flex flex-row items-center justify-center gap-1 shadow-sm active:scale-[0.98] transition-all"
            style={{
              backgroundColor: currentIndex === 0 ? "#E5E7EB" : "#C8D9E6",
              opacity: currentIndex === 0 ? 0.45 : 1,
            }}
          >
            <RiArrowLeftSLine
              size={22}
              color={currentIndex === 0 ? "#9CA3AF" : "#202244"}
            />
            <span
              className="text-sm font-bold"
              style={{ color: currentIndex === 0 ? "#9CA3AF" : "#202244" }}
            >
              Prev
            </span>
          </button>
        </div>

        <button
          onClick={() => setSheetVisible(true)}
          className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#C8D9E6] cursor-pointer active:scale-95 shadow-sm"
          title={t("history.reviewAnswers")}
        >
          <RiListCheck size={22} style={{ color: "#1F2937" }} />
        </button>

        <div className="flex-1">
          <button
            onClick={handleNext}
            disabled={currentIndex === sortedDetails.length - 1}
            className="w-full h-12 px-3 rounded-xl flex flex-row items-center justify-center gap-1 shadow-sm active:scale-[0.98] transition-all"
            style={{
              backgroundColor: currentIndex === sortedDetails.length - 1 ? "#E5E7EB" : "#C8D9E6",
              opacity: currentIndex === sortedDetails.length - 1 ? 0.45 : 1,
            }}
          >
            <span
              className="text-sm font-bold"
              style={{ color: currentIndex === sortedDetails.length - 1 ? "#9CA3AF" : "#202244" }}
            >
              Next
            </span>
            <RiArrowRightSLine
              size={22}
              color={currentIndex === sortedDetails.length - 1 ? "#9CA3AF" : "#202244"}
            />
          </button>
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
