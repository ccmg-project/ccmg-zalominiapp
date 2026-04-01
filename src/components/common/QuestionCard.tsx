import React from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";

export interface QuestionCardProps {
  content: string;
  questionNumber?: number;
  questionLabel?: string;
  labelClassName?: string;
  rightContent?: React.ReactNode;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  content,
  questionNumber,
  questionLabel,
  labelClassName,
  rightContent,
}) => {
  const { parseText } = useParseText();

  return (
    <Box className="w-full">
      {/* Header containing Question Label & Source Info */}
      <Box className="flex items-center justify-between mb-2">
        <Text
          className={labelClassName || "text-lg font-bold"}
          style={{ color: designSystem.colors.text.primary }}
        >
          {questionLabel || `${t("quiz.question")} ${questionNumber}:`}
        </Text>
        <Box className="flex items-center gap-2">
          {rightContent && <Box>{rightContent}</Box>}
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
          className="text-base font-semibold leading-relaxed"
          style={{ color: designSystem.colors.text.primary }}
        >
          {parseText(content || "")}
        </Text>
      </Box>
    </Box>
  );
};

export default QuestionCard;