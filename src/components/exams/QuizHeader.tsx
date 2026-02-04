import React from "react";
import { Box, Text } from "zmp-ui";
import { IoTimeSharp, IoListSharp } from "react-icons/io5";

interface QuizHeaderProps {
  examName: string;
  timeLeft: number;
  formatTime: string;
  progress: { answered: number; total: number };
  isTimeWarning: boolean;
}

export const QuizHeader: React.FC<QuizHeaderProps> = ({
  examName,
  formatTime,
  progress,
  isTimeWarning,
}) => {
  return (
    <Box
      className="sticky top-0 left-0 right-0 z-[999] pt-10"
      style={{
        background: isTimeWarning
          ? "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)"
          : "#C8D9E6",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* Exam Name */}
      <Box className="px-4 pt-4 pb-3">
        <Text
          className="font-bold text-lg text-center leading-tight"
          style={{ color: isTimeWarning ? "#92400E" : "#1F2937" }}
        >
          {examName}
        </Text>
      </Box>

      {/* Stats Bar */}
      <Box
        className="px-4 py-3 flex justify-between items-center"
        style={{
          backgroundColor: isTimeWarning ? "#FDE68A" : "#B8CEDD",
        }}
      >
        {/* Timer */}
        <Box className="flex items-center gap-2">
          <Box className="w-8 h-8 rounded-full flex items-center justify-center bg-white">
            <IoTimeSharp
              size={20}
              color={isTimeWarning ? "#DC2626" : "#64748B"}
            />
          </Box>
          <Box>
            <Text
              className="text-xs font-medium"
              style={{
                color: isTimeWarning ? "#78350F" : "#374151",
              }}
            >
              Thời gian
            </Text>
            <Text
              className="text-sm font-bold"
              style={{ color: isTimeWarning ? "#DC2626" : "#1F2937" }}
            >
              {formatTime}
            </Text>
          </Box>
        </Box>

        {/* Progress */}
        <Box className="flex items-center gap-2">
          <Box>
            <Text
              className="text-xs font-medium text-right"
              style={{
                color: isTimeWarning ? "#78350F" : "#374151",
              }}
            >
              Tiến độ
            </Text>
            <Text
              className="text-sm font-bold"
              style={{ color: isTimeWarning ? "#92400E" : "#1F2937" }}
            >
              {progress.answered}/{progress.total}
            </Text>
          </Box>
          <Box className="w-8 h-8 rounded-full flex items-center justify-center bg-white">
            <IoListSharp
              size={20}
              color={isTimeWarning ? "#D97706" : "#64748B"}
            />
          </Box>
        </Box>
      </Box>

      {/* Warning Banner */}
      {isTimeWarning && (
        <Box
          className="px-4 py-2 text-center"
          style={{ backgroundColor: "#FEF3C7" }}
        >
          <Text className="text-xs font-semibold text-orange-700">
            ⚠️ Còn ít hơn 1 phút! Hãy nộp bài ngay
          </Text>
        </Box>
      )}
    </Box>
  );
};
