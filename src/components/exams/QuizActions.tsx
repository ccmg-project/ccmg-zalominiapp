import React from "react";
import { Box, Icon, Text } from "zmp-ui";

interface QuizActionsProps {
  onPrev: () => void;
  onNext: () => void;
  onReview?: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export const QuizActions: React.FC<QuizActionsProps> = ({
  onPrev,
  onNext,
  onReview,
  isFirst,
  isLast,
}) => {
  return (
    <Box
      className="fixed bottom-0 left-0 right-0 py-3 px-4 bg-[#F4F7F9] flex items-center justify-between gap-2"
      style={{
        paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
        boxShadow: "0 -2px 8px rgba(0,0,0,0.05)",
        zIndex: 100,
      }}
    >
      {/* Previous Button */}
      <div
        onClick={() => !isFirst && onPrev()}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
          isFirst
            ? "opacity-30 cursor-not-allowed bg-gray-200"
            : "bg-[#BFDBFE] cursor-pointer active:scale-95"
        }`}
      >
        <Icon icon="zi-arrow-left" size={20} style={{ color: "#1E3A8A" }} />
      </div>

      {/* Review Button */}
      <div
        onClick={onReview}
        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-full bg-[#BFDBFE] cursor-pointer active:scale-95"
      >
        <Icon icon="zi-list-1" size={18} style={{ color: "black" }} />
        <Text className="font-bold text-sm text-gray-900">Xem lại</Text>
      </div>

      {/* Next Button */}
      <div
        onClick={() => !isLast && onNext()}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
          isLast
            ? "opacity-30 cursor-not-allowed bg-gray-200"
            : "bg-[#BFDBFE] cursor-pointer active:scale-95"
        }`}
      >
        <Icon icon="zi-arrow-right" size={20} style={{ color: "#1E3A8A" }} />
      </div>
    </Box>
  );
};
