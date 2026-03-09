import React from "react";
import { Box, Text } from "zmp-ui";
import { IExamHistory } from "@/types/Exam";
import { t, getCurrentLanguage } from "@/i18n";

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
      className="bg-white rounded-xl p-4 mb-3 flex flex-row justify-between items-center shadow-sm active:opacity-70"
      onClick={() => onClick(item)}
    >
      <Box className="flex-1 mr-4">
        <Text className="font-bold text-base line-clamp-1 mb-1">
          {examName}
        </Text>
        <Text className="text-xs text-gray-500">{formattedDate}</Text>
      </Box>

      <Box className="flex flex-col items-end">
        <Text
          className={`font-bold text-lg ${result?.percentage >= 70 ? "text-green-500" : "text-red-500"}`}
        >
          {result?.percentage}%
        </Text>
        <Text className="text-xs text-gray-400">
          {result?.correctQuestions}/{result?.totalQuestions}{" "}
          {t("common.question")}
        </Text>
      </Box>
    </Box>
  );
};

export default HistoryItem;
