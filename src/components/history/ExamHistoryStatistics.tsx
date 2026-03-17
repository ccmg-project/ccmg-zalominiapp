import { Box, Text } from "zmp-ui";
import { IExamHistoryStatistics } from "@/types/Exam";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

/**
 * Component to display exam history statistics
 * Shows Total Exams, Average Score, and Pass Rate
 */
export const ExamHistoryStatistics: React.FC<IExamHistoryStatistics> = ({
  totalExams,
  averageScore,
  passRate,
}) => {
  return (
    <Box
      className="rounded-2xl p-6 mb-6 flex justify-between items-center shadow-md exam-stats-card"
      style={{
        background: designSystem.colors.brand.gradients.primary,
        color: designSystem.colors.text.white,
      }}
    >
      {/* Column 1: Total Exams */}
      <Box className="text-center flex-1">
        <Text
          className="font-bold mb-1 block"
          style={{
            fontSize: "24px",
            color: designSystem.colors.text.white,
          }}
        >
          {totalExams}
        </Text>
        <Text
          className="opacity-70 uppercase font-medium tracking-tighter"
          style={{
            fontSize: "10px",
            color: designSystem.colors.text.white,
          }}
        >
          {t("history.total")}
        </Text>
      </Box>

      {/* Divider */}
      <Box className="h-8 w-[1px] bg-white opacity-20" />

      {/* Column 2: Average Score */}
      <Box className="text-center flex-1">
        <Text
          className="font-bold mb-1 block"
          style={{
            fontSize: "24px",
            color: designSystem.colors.text.white,
          }}
        >
          {averageScore}%
        </Text>
        <Text
          className="opacity-70 uppercase font-medium tracking-tighter"
          style={{
            fontSize: "10px",
            color: designSystem.colors.text.white,
          }}
        >
          {t("history.average")}
        </Text>
      </Box>

      {/* Divider */}
      <Box className="h-8 w-[1px] bg-white opacity-20" />

      {/* Column 3: Pass Rate */}
      <Box className="text-center flex-1">
        <Text
          className="font-bold mb-1 block"
          style={{
            fontSize: "24px",
            color: designSystem.colors.text.white,
          }}
        >
          {passRate}%
        </Text>
        <Text
          className="opacity-70 uppercase font-medium tracking-tighter"
          style={{
            fontSize: "10px",
            color: designSystem.colors.text.white,
          }}
        >
          {t("history.passRate")}
        </Text>
      </Box>
    </Box>
  );
};
