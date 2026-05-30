import React from "react";
import { Box, Text } from "zmp-ui";
import { RiTimeLine, RiQuestionLine } from "@remixicon/react";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { IExam } from "@/types/Exam";

interface ExamOverviewProps {
  exam: IExam;
  questionCount: number;
}

export const ExamOverview: React.FC<ExamOverviewProps> = ({
  exam,
  questionCount,
}) => {
  return (
    <Box className="px-4 mb-6">
      <Text.Title
        className="text-xl font-bold mb-4"
        style={{ color: designSystem.colors.text.primary }}
      >
        {exam.name}
      </Text.Title>

      <Box className="space-y-3">
        <Box
          className="rounded-xl p-3 flex items-center gap-3"
          style={{
            backgroundColor: designSystem.colors.brand.info.blue.bg,
          }}
        >
          <Box
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: designSystem.colors.background.primary,
              color: designSystem.colors.brand.info.blue.icon,
            }}
          >
            <RiTimeLine size={16} />
          </Box>
          <Box>
            <Text
              className="text-xs font-medium uppercase"
              style={{ color: designSystem.colors.text.muted }}
            >
              {t("quiz.info.duration")}
            </Text>
            <Text
              className="text-sm font-semibold"
              style={{ color: designSystem.colors.text.primary }}
            >
              {Math.floor(exam.durationSeconds / 60)} {t("quiz.info.minutes")}
            </Text>
          </Box>
        </Box>

        <Box
          className="rounded-xl p-3 flex items-center gap-3"
          style={{
            backgroundColor: designSystem.colors.brand.info.purple.bg,
          }}
        >
          <Box
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: designSystem.colors.background.primary,
              color: designSystem.colors.brand.info.purple.icon,
            }}
          >
            <RiQuestionLine size={16} />
          </Box>
          <Box>
            <Text
              className="text-xs font-medium uppercase"
              style={{ color: designSystem.colors.text.muted }}
            >
              {t("quiz.info.questionCount")}
            </Text>
            <Text
              className="text-sm font-semibold"
              style={{ color: designSystem.colors.text.primary }}
            >
              {questionCount} {t("quiz.info.questions")}
            </Text>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
