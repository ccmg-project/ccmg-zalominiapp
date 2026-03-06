import React from "react";
import { Box, Text } from "zmp-ui";

interface TImerProps {
  minutes: number;
  seconds: number;
  answered: number;
  total: number;
}

export const TImer: React.FC<TImerProps> = ({
  minutes,
  seconds,
  answered,
  total,
}) => {
  return (
    <Box className="pb-1 flex flex-row items-center justify-between px-2 border-b border-gray-100 mb-2">
      {/* Timer Pills (Left) */}
      <Box className="flex items-start gap-3">
        {/* Minutes */}
        <Box className="flex flex-col items-center gap-1">
          <div className="bg-[#EBF5FF] w-14 h-12 rounded-xl flex items-center justify-center shadow-sm border border-[#D1E9FF]">
            <Text className="text-xl font-bold text-[#006AF5] tracking-tight">
              {minutes}
            </Text>
          </div>
          <Text className="text-[10px] font-bold text-gray-400">PHÚT</Text>
        </Box>

        <Text className="text-xl font-bold text-[#006AF5] pt-2">:</Text>

        {/* Seconds */}
        <Box className="flex flex-col items-center gap-1">
          <div className="bg-[#EBF5FF] w-14 h-12 rounded-xl flex items-center justify-center shadow-sm border border-[#D1E9FF]">
            <Text className="text-xl font-bold text-[#006AF5] tracking-tight">
              {seconds < 10 ? `0${seconds}` : seconds}
            </Text>
          </div>
          <Text className="text-[10px] font-bold text-gray-400">GIÂY</Text>
        </Box>
      </Box>

      {/* Progress Text (Right) */}
      <Box className="flex flex-col items-end">
        <Text className="text-gray-500 text-sm font-medium">Tiến độ</Text>
        <div className="flex items-baseline gap-1">
          <Text className="text-xl font-bold text-gray-900">{answered}</Text>
          <Text className="text-sm font-medium text-gray-400">
            / {total} câu
          </Text>
        </div>
      </Box>
    </Box>
  );
};
