import React from "react";
import { Box, Text } from "zmp-ui";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

const formatTime = (seconds?: number) => {
  if (!seconds) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

interface ResultStatProps {
  correctCount: number;
  wrongCount: number;
  timeSpent?: number;
}

export const ResultStat: React.FC<ResultStatProps> = ({
  correctCount,
  wrongCount,
  timeSpent,
}) => {
  return (
    <Box className="flex gap-3 px-4 mb-6">
      {/* Đúng */}
      <Box
        className="flex-1 flex flex-col items-center py-4 rounded-2xl"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          boxShadow: designSystem.elevation.sm,
        }}
      >
        <Text
          className="font-medium mb-1"
          style={{
            fontSize: designSystem.typography.bodyXs.fontSize,
            color: designSystem.colors.text.muted,
          }}
        >
          {t("quiz.result.stats.correct")}
        </Text>
        <Text
          className="text-2xl font-bold"
          style={{ color: designSystem.colors.text.success }}
        >
          {correctCount}
        </Text>
      </Box>

      {/* Sai */}
      <Box
        className="flex-1 flex flex-col items-center py-4 rounded-2xl"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          boxShadow: designSystem.elevation.sm,
        }}
      >
        <Text
          className="font-medium mb-1"
          style={{
            fontSize: designSystem.typography.bodyXs.fontSize,
            color: designSystem.colors.text.muted,
          }}
        >
          {t("quiz.result.stats.wrong")}
        </Text>
        <Text
          className="text-2xl font-bold"
          style={{ color: designSystem.colors.text.error }}
        >
          {wrongCount}
        </Text>
      </Box>

      {/* Thời gian */}
      <Box
        className="flex-1 flex flex-col items-center py-4 rounded-2xl"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          boxShadow: designSystem.elevation.sm,
        }}
      >
        <Text
          className="font-medium mb-1"
          style={{
            fontSize: designSystem.typography.bodyXs.fontSize,
            color: designSystem.colors.text.muted,
          }}
        >
          {t("quiz.result.stats.time")}
        </Text>
        <Text
          className="text-xl font-bold"
          style={{ color: designSystem.colors.text.primary }}
        >
          {formatTime(timeSpent)}
        </Text>
      </Box>
    </Box>
  );
};
