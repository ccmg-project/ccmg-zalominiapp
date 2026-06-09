import React from "react";
import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { useParseText } from "@/hooks/useParseText";
import {
  RiVolumeUpLine,
  RiStopCircleLine,
  RiLoader4Line,
} from "@remixicon/react";

export interface AnswerOptionItem {
  key: string; // Key duy nhất của đáp án (ví dụ: "A", "B")
  label: string; // Nhãn hiển thị của đáp án (ví dụ: "A", "B")
  text: string; // Nội dung đáp án
  isCorrect?: boolean; // Đáp án có chính xác hay không
  className?: string; // Tùy biến CSS class của container
  circleClassName?: string; // Tùy biến CSS class của hình tròn nhãn
  textClassName?: string; // Tùy biến CSS class của text
  audioKey?: string; // Khóa file âm thanh trên S3
}

export interface AnswerOptionsProps {
  options: AnswerOptionItem[];
  selectedAnswer?: string;
  onSelectAnswer?: (optionKey: string) => void;
  disabled?: boolean;
  showResults?: boolean; // Hiển thị màu sắc kết quả đúng/sai hay không
  questionId?: string; // ID của câu hỏi
  isActive?: boolean; // Slide câu hỏi này có đang active hay không
  isMuted?: boolean; // Trạng thái tắt âm lượng
  playingKey?: string | null; // Khóa của đáp án đang phát nhạc
  loadingKey?: string | null; // Khóa của đáp án đang tải nhạc
  onTogglePlayOptionAudio?: (key: string, label: string) => void; // Callback kích hoạt phát/dừng audio
}

// Component hiển thị danh sách đáp án lựa chọn
const AnswerOptions: React.FC<AnswerOptionsProps> = React.memo(
  ({
    options,
    selectedAnswer,
    onSelectAnswer,
    disabled = false,
    showResults = false,
    isMuted = false,
    playingKey = null,
    loadingKey = null,
    onTogglePlayOptionAudio,
  }) => {
    const { parseText } = useParseText();

    // Xử lý khi người dùng chọn đáp án
    const handleSelect = (optionKey: string) => {
      if (!disabled && onSelectAnswer) {
        onSelectAnswer(optionKey);
      }
    };

    return (
      <Box className="space-y-4 pb-4 mt-2 w-full">
        {options.map((opt) => {
          const isSelected = selectedAnswer === opt.key;

          // Thiết lập màu sắc và kiểu dáng dựa trên trạng thái chọn hoặc kết quả đúng/sai
          let bgColor: string = designSystem.colors.brand.answer.unselectedBg;
          let borderColor: string =
            designSystem.colors.brand.answer.unselectedBorder;
          let textColor: string = designSystem.colors.text.primary;
          let iconText: string = opt.label;
          let iconBgColor: string =
            designSystem.colors.brand.answer.unselectedCircle;
          let iconTextColor: string = designSystem.colors.brand.primary;

          if (showResults) {
            if (opt.isCorrect) {
              bgColor = "#F0FDF4"; // màu xanh lá nhạt
              borderColor = "#22C55E";
              textColor = "#15803D";
              iconBgColor = "#22C55E";
              iconTextColor = "white";
              iconText = "✓";
            } else if (isSelected && !opt.isCorrect) {
              bgColor = "#FEF2F2"; // màu đỏ nhạt
              borderColor = "#EF4444";
              textColor = "#B91C1C";
              iconBgColor = "#EF4444";
              iconTextColor = "white";
              iconText = "✕";
            }
          } else if (isSelected) {
            bgColor = designSystem.colors.brand.answer.selectedBg;
            borderColor = designSystem.colors.brand.answer.selectedBorder;
            textColor = designSystem.colors.brand.answer.selectedText;
            iconBgColor = designSystem.colors.brand.answer.selectedCircle;
            iconTextColor = "white";
          }

          const hasCustomStyles = !!(
            opt.className ||
            opt.circleClassName ||
            opt.textClassName
          );

          const appliedContainerStyle = hasCustomStyles
            ? { minHeight: "60px" }
            : {
                backgroundColor: bgColor,
                borderColor: borderColor,
                minHeight: "60px",
              };

          const appliedCircleStyle = hasCustomStyles
            ? {}
            : { backgroundColor: iconBgColor, color: iconTextColor };

          const appliedTextStyle = hasCustomStyles ? {} : { color: textColor };

          const defaultContainerClasses = `w-full text-left outline-none focus:outline-none flex flex-row items-center p-3 rounded-2xl shadow-sm border relative transition-all duration-200 ease-in-out ${
            disabled ? "cursor-default opacity-90" : "cursor-pointer"
          } ${opt.audioKey && onTogglePlayOptionAudio ? "pr-12" : ""}`;

          const containerClasses = hasCustomStyles
            ? `w-full text-left outline-none focus:outline-none flex flex-row items-center p-3 relative transition-all duration-200 ease-in-out ${opt.className || ""} ${opt.audioKey && onTogglePlayOptionAudio ? "pr-12" : ""}`
            : defaultContainerClasses;

          const defaultCircleClasses =
            "w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold mr-4 flex-shrink-0 transition-all duration-200 ease-in-out";
          const circleClasses = hasCustomStyles
            ? `flex items-center justify-center mr-4 flex-shrink-0 transition-all duration-200 ease-in-out ${opt.circleClassName || ""}`
            : defaultCircleClasses;

          const defaultTextClasses = "text-base flex-1 font-semibold";
          const textClasses = hasCustomStyles
            ? `flex-1 ${opt.textClassName || ""}`
            : defaultTextClasses;

          return (
            <button
              key={opt.key}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleSelect(opt.key);
              }}
              className={containerClasses}
              style={appliedContainerStyle}
            >
              <Box className={circleClasses} style={appliedCircleStyle}>
                {iconText}
              </Box>
              <Box className={textClasses} style={appliedTextStyle}>
                {parseText(opt.text)}
              </Box>

              {opt.audioKey && onTogglePlayOptionAudio && (
                <Box
                  onClick={
                    !isMuted
                      ? (e) => {
                          e.stopPropagation();
                          onTogglePlayOptionAudio(opt.key, opt.label);
                        }
                      : undefined
                  }
                  className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                    !isMuted
                      ? `border active:scale-90 shadow-sm ${
                          playingKey === opt.key
                            ? "bg-amber-100 text-amber-600 border-amber-200"
                            : "bg-blue-50 text-blue-500 border-blue-100"
                        } ${loadingKey === opt.key ? "opacity-60" : ""}`
                      : "invisible transition-none"
                  }`}
                >
                  {!isMuted && (
                    <>
                      {loadingKey === opt.key ? (
                        <RiLoader4Line size={16} className="animate-spin" />
                      ) : playingKey === opt.key ? (
                        <RiStopCircleLine size={16} className="animate-pulse" />
                      ) : (
                        <RiVolumeUpLine size={16} />
                      )}
                    </>
                  )}
                </Box>
              )}
            </button>
          );
        })}
      </Box>
    );
  },
);

export default AnswerOptions;
