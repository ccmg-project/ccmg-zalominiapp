import React from "react";
import { Box, Text } from "zmp-ui";
import { IExamHistory } from "@/types/Exam";
import { t, getCurrentLanguage } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

interface HistoryItemProps {
  item: IExamHistory;
  onClick: (item: IExamHistory) => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({ item, onClick }) => {
  const { examName, result, createdAt } = item;
  const currentLang = getCurrentLanguage();

  // Format date: DD/MM/YYYY HH:mm
  const formattedDate = new Date(createdAt).toLocaleString(
    currentLang === "vi" ? "vi-VN" : "en-US",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  return (
    <Box
      className="bg-white rounded-xl p-4 mb-3 flex flex-row justify-between items-center active:opacity-70"
      style={{
        boxShadow: designSystem.colors.brand.card.shadow,
        backgroundColor: designSystem.colors.background.primary,
        borderRadius: designSystem.borderRadius.md,
      }}
      onClick={() => onClick(item)}
    >
      <Box className="flex-1 mr-4">
        <Text
          className="font-bold mb-1 line-clamp-1"
          style={{ fontSize: designSystem.typography.body.fontSize }}
        >
          {examName}
        </Text>
        <Text
          style={{
            fontSize: designSystem.typography.bodyXs.fontSize,
            color: designSystem.colors.gray[500],
          }}
        >
          {formattedDate}
        </Text>
      </Box>

      <Box className="flex flex-col items-end">
        <Text
          className="font-bold"
          style={{
            fontSize: designSystem.typography.heading.fontSize,
            color:
              result?.percentage >= 70
                ? designSystem.colors.text.success
                : designSystem.colors.text.error,
          }}
        >
          {result?.percentage}%
        </Text>
        <Text
          style={{
            fontSize: designSystem.typography.bodyXs.fontSize,
            color: designSystem.colors.gray[400],
          }}
        >
          {result?.correctQuestions}/{result?.totalQuestions}{" "}
          {t("common.question")}
        </Text>
      </Box>
    </Box>
  );
};

export default HistoryItem;
