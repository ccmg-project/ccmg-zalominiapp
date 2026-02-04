import React, { useMemo } from "react";
import { Box, Text } from "zmp-ui";
import { IQuestion } from "@/types/Exam";

interface QuizQuestionProps {
  question: IQuestion;
  questionNumber: number;
  selectedAnswer?: string;
  onSelectAnswer: (questionId: string, option: string) => void;
  isFinished: boolean;
}

export const QuizQuestion: React.FC<QuizQuestionProps> = ({
  question,
  questionNumber,
  selectedAnswer,
  onSelectAnswer,
  isFinished,
}) => {
  // Generate answer options with shuffling
  const answerOptions = useMemo(() => {
    const options = [
      { key: "A", text: question.answers.A },
      { key: "B", text: question.answers.B },
      { key: "C", text: question.answers.C },
      { key: "D", text: question.answers.D },
    ];

    // Shuffle to randomize order
    return options.sort(() => Math.random() - 0.5);
  }, [question.answers]);

  const handleSelect = (optionKey: string) => {
    if (!isFinished) {
      onSelectAnswer(question.id, optionKey);
    }
  };

  const getOptionStyle = (optionKey: string) => {
    if (!isFinished) {
      return selectedAnswer === optionKey ? "selected" : "default";
    }

    // After submission, show correct/incorrect
    if (optionKey === question.correctIndex) {
      return "correct";
    }
    if (
      selectedAnswer === optionKey &&
      selectedAnswer !== question.correctIndex
    ) {
      return "incorrect";
    }
    return "default";
  };

  return (
    <Box
      className="mb-4 bg-white rounded-2xl p-5 shadow-sm"
      style={{ border: "1px solid #E5E7EB" }}
    >
      {/* Question Header */}
      <Box className="mb-4 flex items-start gap-3">
        <Box
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
          style={{
            backgroundColor: "#C8D9E6",
            color: "#1F2937",
          }}
        >
          {questionNumber}
        </Box>
        <Box className="flex-1">
          <Text className="text-base font-medium text-gray-900 leading-relaxed">
            {question.content}
          </Text>
        </Box>
      </Box>

      {/* Answer Options */}
      <Box className="space-y-3">
        {answerOptions.map((option) => {
          const style = getOptionStyle(option.key);
          const isSelected = selectedAnswer === option.key;
          const isCorrect = option.key === question.correctIndex;
          const isIncorrect = isFinished && isSelected && !isCorrect;

          let bgColor = "#FFFFFF";
          let borderColor = "#E5E7EB";
          let textColor = "#374151";
          let labelBg = "#F3F4F6";
          let labelColor = "#6B7280";

          if (style === "selected") {
            bgColor = "#F0F4F8";
            borderColor = "#C8D9E6";
            textColor = "#1F2937";
            labelBg = "#C8D9E6";
            labelColor = "#1F2937";
          } else if (style === "correct") {
            bgColor = "#F0FDF4";
            borderColor = "#10B981";
            textColor = "#065F46";
            labelBg = "#10B981";
            labelColor = "#FFFFFF";
          } else if (style === "incorrect") {
            bgColor = "#FEF2F2";
            borderColor = "#EF4444";
            textColor = "#991B1B";
            labelBg = "#EF4444";
            labelColor = "#FFFFFF";
          }

          return (
            <Box
              key={option.key}
              onClick={() => handleSelect(option.key)}
              className={`
                p-4 rounded-xl border-2 transition-all duration-200
                ${isFinished ? "cursor-default" : "cursor-pointer hover:shadow-md active:scale-[0.98]"}
              `}
              style={{
                backgroundColor: bgColor,
                borderColor: borderColor,
              }}
            >
              <Box className="flex items-start gap-3">
                {/* Option Label */}
                <Box
                  className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center font-bold text-sm"
                  style={{
                    backgroundColor: labelBg,
                    color: labelColor,
                  }}
                >
                  {option.key}
                </Box>

                {/* Option Text */}
                <Text
                  className="flex-1 text-sm leading-relaxed"
                  style={{ color: textColor }}
                >
                  {option.text}
                </Text>

                {/* Status Icon */}
                {isFinished && (
                  <Box className="flex-shrink-0">
                    {isCorrect && <Text className="text-lg">✓</Text>}
                    {isIncorrect && <Text className="text-lg">✗</Text>}
                  </Box>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Explanation (shown after submission) */}
      {isFinished && question.explanation && (
        <Box
          className="mt-4 p-4 rounded-xl"
          style={{
            backgroundColor: "#F0F9FF",
            border: "1px solid #BAE6FD",
          }}
        >
          <Box className="flex items-start gap-2 mb-2">
            <Text className="text-base">💡</Text>
            <Text className="text-sm font-semibold text-blue-900">
              Giải thích:
            </Text>
          </Box>
          <Text className="text-sm text-blue-800 leading-relaxed pl-7">
            {question.explanation}
          </Text>
        </Box>
      )}
    </Box>
  );
};
