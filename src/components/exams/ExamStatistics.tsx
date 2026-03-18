import React from "react";
import { Box } from "zmp-ui";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

interface ExamStatisticsProps {
  totalExams: number;
  completedExams: number;
}

/**
 * ExamStatistics Component
 * Displays exam statistics card
 */
export const ExamStatistics: React.FC<ExamStatisticsProps> = ({
  totalExams,
  completedExams,
}) => {
  return (
    <Box
      id="tour-exam-stats"
      className="rounded-2xl p-4 mb-4 flex justify-around items-center"
      style={{ backgroundColor: designSystem.colors.brand.accent }}
    >
      <Box className="text-center flex-1">
        <Box
          className="text-sm font-medium mb-1"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {t("exams.statistics.total")}
        </Box>
        <Box
          className="text-3xl font-bold"
          style={{ color: designSystem.colors.text.primary }}
        >
          {totalExams}
        </Box>
      </Box>

      <Box
        className="h-12"
        style={{
          width: "1px",
          backgroundColor: designSystem.colors.gray[400],
        }}
      />

      <Box className="text-center flex-1">
        <Box
          className="text-sm font-medium mb-1"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {t("exams.statistics.completed")}
        </Box>
        <Box
          className="text-3xl font-bold"
          style={{ color: designSystem.colors.text.primary }}
        >
          {completedExams}
        </Box>
      </Box>
    </Box>
  );
};
