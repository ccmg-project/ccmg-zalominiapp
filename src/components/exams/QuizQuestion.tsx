import React, { useMemo } from "react";
import { useSetAtom } from "jotai";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { IQuestion } from "@/types/Exam";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";
import { chatbotStateAtom } from "@/state/chatbotState";
import { RiSparklingLine } from "@remixicon/react";



interface QuestionCardProps {
  question: IQuestion;
  questionNumber: number;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
}) => {
  const { parseText } = useParseText();
  const setChatbotState = useSetAtom(chatbotStateAtom);

  const handleAskAI = () => {
    // Collect answers using displayOrder if available, or fallback to A, B, C, D
    const orderToUse = question.displayOrder || ["A", "B", "C", "D"];
    const allChoices = orderToUse.map((key) => (question.answers as any)[key]);
    const choices = allChoices.filter((val: any) => !!val && val.toString().trim() !== "");

    const aiQueryLines = [question.content];
    orderToUse.forEach((key, idx) => {
      const value = (question.answers as any)[key];
      if (value && value.toString().trim() !== "") {
        const label = String.fromCharCode(65 + idx); // A, B, C, D
        aiQueryLines.push(`${label}. ${value}`);
      }
    });
    const aiQuery = aiQueryLines.join("\n");

    setChatbotState((prev) => ({
      ...prev,
      isOpen: true,
      prefillData: {
        query: aiQuery,
        choices: choices as string[],
        correct_answer: question.correctIndex,
        question_id: question.id,
      },
    }));
  };

  return (
    <Box className="w-full">
      {/* Question Label */}
      <Box className="flex items-start justify-between gap-2 mb-2">
        <Text
          className="text-xl font-bold"
          style={{ color: designSystem.colors.text.primary }}
        >
          {t("quiz.question")} {questionNumber}:
        </Text>
        <Box
          onClick={handleAskAI}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer active:scale-95 transition-all shadow-sm"
          style={{
            backgroundColor: designSystem.colors.brand.primary,
            color: designSystem.colors.text.white,
          }}
        >
          <RiSparklingLine size={14} className="animate-pulse" />
          <Text className="text-[12px] font-bold">Hỏi AI</Text>
        </Box>
      </Box>

      {/* Question Card */}
      <Box
        className="bg-white p-6 mb-4 overflow-y-auto no-scrollbar"
        style={{
          maxHeight: "30vh",
          borderRadius: designSystem.borderRadius.lg,
          boxShadow: designSystem.elevation.md,
        }}
      >
        <Text
          className="text-lg font-semibold leading-relaxed"
          style={{ color: designSystem.colors.text.primary }}
        >
          {parseText(question.content)}
        </Text>
      </Box>
    </Box>
  );
};

interface AnswerOptionsProps {
  question: IQuestion;
  selectedAnswer?: string;
  onSelectAnswer: (questionId: string, option: string) => void;
  isFinished: boolean;
}

export const AnswerOptions: React.FC<AnswerOptionsProps> = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  isFinished,
}) => {
  const { parseText } = useParseText();

  const answerOptions = useMemo(() => {
    // If displayOrder exists, map using it; otherwise fallback to A, B, C, D
    const order = question.displayOrder || ["A", "B", "C", "D"];
    const labels = ["A", "B", "C", "D"];
    
    return order.map((key, index) => ({
      key, // The original key for submission/validation
      label: labels[index] || labels[labels.length - 1], // The A, B, C, D shown to the user
      text: (question.answers as any)[key]
    })).filter((opt) => opt.text && opt.text.toString().trim() !== ""); // chỉ render option có nội dung
  }, [question.answers, question.displayOrder]);

  const handleSelect = (optionKey: string) => {
    if (!isFinished) {
      onSelectAnswer(question.id, optionKey);
    }
  };

  return (
    <Box className="space-y-4 pb-4">
      {answerOptions.map((option) => {
        const isSelected = selectedAnswer === option.key;

        let containerClass =
          "flex items-center p-3 rounded-2xl cursor-pointer transition-all active:scale-98 shadow-sm border";
        let containerStyle: React.CSSProperties = { minHeight: "60px" };
        let circleStyle: React.CSSProperties = {};
        let textStyle: React.CSSProperties = {
          color: designSystem.colors.text.primary,
        };

        if (isSelected) {
          containerStyle = {
            ...containerStyle,
            backgroundColor: designSystem.colors.brand.answer.selectedBg,
            borderColor: designSystem.colors.brand.answer.selectedBorder,
          };
          circleStyle = {
            backgroundColor: designSystem.colors.brand.answer.selectedCircle,
            color: designSystem.colors.text.white,
          };
          textStyle = {
            color: designSystem.colors.brand.answer.selectedText,
          };
        } else {
          containerStyle = {
            ...containerStyle,
            backgroundColor: designSystem.colors.brand.answer.unselectedBg,
            borderColor: designSystem.colors.brand.answer.unselectedBorder,
          };
          circleStyle = {
            backgroundColor: designSystem.colors.brand.answer.unselectedCircle,
            color: designSystem.colors.brand.primary,
          };
        }

        return (
          <div
            key={option.key}
            onClick={() => handleSelect(option.key)}
            className={containerClass}
            style={containerStyle}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold mr-4 flex-shrink-0"
              style={circleStyle}
            >
              {option.label}
            </div>
            <div className="text-base flex-1 font-bold" style={textStyle}>
              {parseText(option.text as string)}
            </div>
          </div>
        );
      })}
    </Box>
  );
};

// Deprecated wrapper for backward compatibility
export const QuizQuestion: React.FC<QuestionCardProps & AnswerOptionsProps> = (
  props,
) => {
  return (
    <Box className="flex-1 w-full">
      <QuestionCard
        question={props.question}
        questionNumber={props.questionNumber}
      />
      <AnswerOptions {...props} />
    </Box>
  );
};
