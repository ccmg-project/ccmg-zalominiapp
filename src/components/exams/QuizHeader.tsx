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
        paddingTop: "calc(var(--zmp-status-bar-height, 40px) + 30px)",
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

        {/* Submit Button (Checkmark) */}
        {onSubmit ? (
          <div
            onClick={onSubmit}
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center cursor-pointer shadow-sm"
          >
            <Icon icon="zi-check" size={20} style={{ color: "#3B82F6" }} />
            {/* Visual approximation of the circle check in screenshot */}
          </div>
        ) : (
          <div className="w-8" /> // Spacer
        )}
      </Box>
    </Box>
  );
};
