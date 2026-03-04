import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { useNavigate } from "react-router-dom";

interface QuizHeaderProps {
  title?: string;
  onBack?: () => void;
  onSubmit?: () => void;
}

export const QuizHeader: React.FC<QuizHeaderProps> = ({
  title = "Làm bài kiểm tra",
  onBack,
  onSubmit,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <Box
      className="sticky top-0 left-0 right-0 z-[99]"
      style={{
        backgroundColor: "#F4F7F9",
        paddingTop: "calc(var(--zmp-status-bar-height, 40px) + 40px)",
        paddingBottom: "12px",
      }}
    >
      <Box className="flex items-center justify-between px-4">
        {/* Back Button */}
        <div onClick={handleBack} className="cursor-pointer">
          <Icon icon="zi-arrow-left" size={28} style={{ color: "black" }} />
        </div>

        {/* Title */}
        <Text className="text-lg font-bold text-gray-900">{title}</Text>

        {/* Submit Button (Pill with Text) */}
        {onSubmit ? (
          <button
            onClick={onSubmit}
            className="px-4 py-1.5 rounded-full text-white font-bold text-sm shadow-sm active:scale-95 transition-transform"
            style={{
              backgroundColor: "#1A56DB",
              border: "none",
              cursor: "pointer",
            }}
          >
            Nộp bài
          </button>
        ) : (
          <div className="w-[84px]" /> // Spacer to match button width
        )}
      </Box>
    </Box>
  );
};
