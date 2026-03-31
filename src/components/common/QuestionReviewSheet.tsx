import React from "react";
import { Box, Sheet, Text } from "zmp-ui";
import CustomButton from "@/components/drawer/CustomButton";
import { IQuestion } from "@/types/Exam";
import { Bookmark } from "lucide-react";
import { t } from "@/i18n";

interface QuestionReviewSheetProps {
  visible: boolean;
  onClose: () => void;
  questions: IQuestion[];
  answers: Record<string, string>;
  flaggedQuestions?: Set<string>;
  onSelectQuestion: (index: number) => void;
  onToggleFlag?: (id: string) => void;
  // History mode props
  mode?: "quiz" | "history";
  correctAnswers?: Record<string, string>;
  currentIndex?: number;
}

export const QuestionReviewSheet: React.FC<QuestionReviewSheetProps> = React.memo(({
  visible,
  onClose,
  questions,
  answers,
  flaggedQuestions = new Set(),
  onSelectQuestion,
  onToggleFlag,
  mode = "quiz",
  correctAnswers = {},
  currentIndex,
}) => {
  const options = ["A", "B", "C", "D"];

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      mask
      handler
      swipeToClose
      height="85%"
    >
      <Box className="flex flex-col h-full bg-white relative rounded-t-3xl overflow-hidden">
        {/* Content Section */}
        <Box className="flex-1 overflow-y-auto px-6 py-4 pb-32 no-scrollbar">
          {questions.map((q, index) => {
            const selectedAnswer = answers[q.id];
            const correctAnswer = correctAnswers[q.id];
            const isHistory = mode === "history";
            const isUserCorrect = selectedAnswer === correctAnswer;
            const isUnanswered = !selectedAnswer;
            const isCurrent = currentIndex === index;
            const isFlagged = flaggedQuestions.has(q.id);

            let rowStatusClass = "bg-white border-gray-100";

            if (isHistory) {
              if (isUserCorrect) {
                rowStatusClass = "bg-green-50 border-green-100";
              } else if (isUnanswered) {
                rowStatusClass = "bg-orange-50 border-orange-100";
              } else {
                rowStatusClass = "bg-red-50 border-red-100";
              }
            }

            const borderClass =
              isHistory && isCurrent ? "border-blue-400 border-2" : "border-b";

            return (
              <Box
                key={q.id}
                className={`${
                  isHistory ? "py-4" : "py-2.5"
                } last:border-0 rounded-xl mb-1 ${rowStatusClass} ${borderClass}`}
              >
                <Box className="flex items-center px-2 pr-4">
                  {/* Flag Toggle (Quiz Mode Only) */}
                  {mode === "quiz" && (
                    <Box
                      className="mr-3 p-1 rounded-lg active:scale-90 transition-transform cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFlag?.(q.id);
                      }}
                    >
                      <Bookmark
                        size={20}
                        className={`${
                          isFlagged
                            ? "fill-amber-500 text-amber-500"
                            : "text-gray-300"
                        }`}
                      />
                    </Box>
                  )}

                  <Box
                    className="w-16 flex items-center gap-1 flex-shrink-0 cursor-pointer active:opacity-70"
                    onClick={() => {
                      onSelectQuestion(index);
                      onClose();
                    }}
                  >
                    <Text
                      className={`text-base font-bold tracking-tight truncate ${
                        isHistory ? "text-black" : "text-[#1F2937]"
                      }`}
                    >
                      {t("quiz.questionLabel")} {index + 1}
                    </Text>
                    {isHistory && isFlagged && (
                      <Bookmark
                        size={14}
                        className="fill-amber-500 text-amber-500"
                      />
                    )}
                  </Box>

                  <Box className="flex-1 flex justify-between px-2">
                    {options.map((opt) => {
                      const isSelected = selectedAnswer === opt;
                      const isCorrect = correctAnswer === opt;
                      const isHistory = mode === "history";

                      let circleStatusClass = "bg-[#C8D9E6] text-[#1F2937]";

                      if (isHistory) {
                        if (isSelected) {
                          circleStatusClass = isCorrect
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white";
                        } else if (isCorrect) {
                          circleStatusClass = "bg-green-600 text-white";
                        } else {
                          circleStatusClass =
                            "bg-white bg-opacity-50 text-black";
                        }
                      } else if (isSelected) {
                        circleStatusClass = "bg-[#1E3A8A] text-white shadow-sm";
                      }

                      return (
                        <Box
                          key={opt}
                          onClick={() => {
                            onSelectQuestion(index);
                            onClose();
                          }}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${circleStatusClass}`}
                        >
                          <Text className="font-bold text-sm tracking-tighter">
                            {opt}
                          </Text>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* Sticky Footer */}
        <Box
          className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 flex flex-col items-center"
          style={{ paddingBottom: "calc(24px + env(safe-area-inset-bottom))" }}
        >
          <CustomButton
            label={
              mode === "history"
                ? t("common.close")
                : t("quiz.review.backToQuiz")
            }
            onClick={onClose}
            className={
              mode === "history" ? "bg-gray-100 !text-gray-600" : "bg-[#C8D9E6]"
            }
          />
        </Box>
      </Box>
    </Sheet>
  );
});
