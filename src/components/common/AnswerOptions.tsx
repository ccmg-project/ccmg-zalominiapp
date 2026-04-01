import React from "react";
import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { useParseText } from "@/hooks/useParseText";

export interface AnswerOptionItem {
  key: string;       // The unique key for the option (e.g. "A", "B")
  label: string;     // The display label (e.g. "A", "B")
  text: string;      // The option text
  isCorrect?: boolean; // Whether the option is correct
  className?: string; // Custom container Tailwind classes
  circleClassName?: string; // Custom circle Tailwind classes
  textClassName?: string; // Custom text Tailwind classes
}

export interface AnswerOptionsProps {
  options: AnswerOptionItem[];
  selectedAnswer?: string;
  onSelectAnswer?: (optionKey: string) => void;
  disabled?: boolean;
  showResults?: boolean; // If true, evaluates color based on isCorrect
}

const AnswerOptions: React.FC<AnswerOptionsProps> = ({
  options,
  selectedAnswer,
  onSelectAnswer,
  disabled = false,
  showResults = false,
}) => {
  const { parseText } = useParseText();

  const handleSelect = (optionKey: string) => {
    if (!disabled && onSelectAnswer) {
      onSelectAnswer(optionKey);
    }
  };

  return (
    <Box className="space-y-4 pb-4 mt-2 w-full">
      {options.map((opt) => {
        const isSelected = selectedAnswer === opt.key;

        // Default Unselected style
        let bgColor: string = designSystem.colors.brand.answer.unselectedBg;
        let borderColor: string = designSystem.colors.brand.answer.unselectedBorder;
        let textColor: string = designSystem.colors.text.primary;
        let iconText: string = opt.label;
        let iconBgColor: string = designSystem.colors.brand.answer.unselectedCircle;
        let iconTextColor: string = designSystem.colors.brand.primary;

        if (showResults) {
          if (opt.isCorrect) {
            // Correct answer always highlights green
            bgColor = "#F0FDF4";      // green-50
            borderColor = "#22C55E";  // green-500
            textColor = "#15803D";    // green-700
            iconBgColor = "#22C55E";
            iconTextColor = "white";
            iconText = "✓";
          } else if (isSelected && !opt.isCorrect) {
            // User selected this wrong answer
            bgColor = "#FEF2F2";      // red-50
            borderColor = "#EF4444";  // red-500
            textColor = "#B91C1C";    // red-700
            iconBgColor = "#EF4444";
            iconTextColor = "white";
            iconText = "✕";
          }
        } else if (isSelected) {
          // Standard selection style when results are hidden
          bgColor = designSystem.colors.brand.answer.selectedBg;
          borderColor = designSystem.colors.brand.answer.selectedBorder;
          textColor = designSystem.colors.brand.answer.selectedText;
          iconBgColor = designSystem.colors.brand.answer.selectedCircle;
          iconTextColor = "white";
        }

        const hasCustomStyles = !!(opt.className || opt.circleClassName || opt.textClassName);

        const appliedContainerStyle = hasCustomStyles
          ? { minHeight: "60px" }
          : { backgroundColor: bgColor, borderColor: borderColor, minHeight: "60px" };

        const appliedCircleStyle = hasCustomStyles
          ? {}
          : { backgroundColor: iconBgColor, color: iconTextColor };

        const appliedTextStyle = hasCustomStyles
          ? {}
          : { color: textColor };

        const defaultContainerClasses = `w-full text-left outline-none focus:outline-none flex flex-row items-center p-3 rounded-2xl shadow-sm border ${
          disabled ? "cursor-default opacity-90" : "cursor-pointer"
        }`;

        const containerClasses = hasCustomStyles
          ? `w-full text-left outline-none focus:outline-none flex flex-row items-center p-3 ${opt.className || ""}`
          : defaultContainerClasses;

        const defaultCircleClasses = "w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold mr-4 flex-shrink-0 transition-colors";
        const circleClasses = hasCustomStyles
          ? `flex items-center justify-center mr-4 flex-shrink-0 transition-colors ${opt.circleClassName || ""}`
          : defaultCircleClasses;

        const defaultTextClasses = "text-base flex-1 font-semibold";
        const textClasses = hasCustomStyles
          ? `flex-1 ${opt.textClassName || ""}`
          : defaultTextClasses;

        return (
          <button
            key={opt.key}
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.preventDefault();
              handleSelect(opt.key);
            }}
            className={containerClasses}
            style={appliedContainerStyle}
          >
            <Box
              className={circleClasses}
              style={appliedCircleStyle}
            >
              {iconText}
            </Box>
            <Box
              className={textClasses}
              style={appliedTextStyle}
            >
              {parseText(opt.text)}
            </Box>
          </button>
        );
      })}
    </Box>
  );
};

export default AnswerOptions;
