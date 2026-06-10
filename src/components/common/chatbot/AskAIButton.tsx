import React from "react";
import { useSetAtom } from "jotai";
import { Box, Text } from "zmp-ui";

import { chatbotStateAtom } from "@/state/chatbotState";
import { IQuestion } from "@/types/Exam";
import { designSystem } from "@/constants/designSystem";
import {t} from "@/i18n"
import { RiSparklingLine } from "@remixicon/react";


interface AskAIButtonProps {
  question: IQuestion;
}

export const AskAIButton: React.FC<AskAIButtonProps> = ({ question }) => {
  const setChatbotState = useSetAtom(chatbotStateAtom);

  const handleAskAI = () => {
    const orderToUse = question.displayOrder || ["A", "B", "C", "D"];
    const allChoices = orderToUse.map((key) => (question.answers as any)[key]);
    const choices = allChoices.filter(
      (val: any) => !!val && val.toString().trim() !== ""
    );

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
    <Box
      onClick={handleAskAI}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer active:scale-95 transition-all shadow-sm"
      style={{
        backgroundColor: designSystem.colors.brand.primary,
        color: designSystem.colors.text.white,
      }}
    >
      <RiSparklingLine size={14} className="animate-pulse" />
      <Text className="text-[12px] font-bold">{t("common.askAI")}</Text>
    </Box>
  );
};
