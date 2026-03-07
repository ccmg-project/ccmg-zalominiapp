import React from "react";
import { Box, Sheet, Text } from "zmp-ui";
import CustomButton from "@/components/drawer/CustomButton";
import { IQuestion } from "@/types/Exam";
import { Bookmark } from "lucide-react";

interface QuestionReviewSheetProps {
  visible: boolean;
  onClose: () => void;
  questions: IQuestion[];
  answers: Record<string, string>;
  flaggedQuestions: Set<string>;
  onSelectQuestion: (index: number) => void;
}

export const QuestionReviewSheet: React.FC<QuestionReviewSheetProps> = ({
  visible,
  onClose,
  questions,
  answers,
  flaggedQuestions,
  onSelectQuestion,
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
            return (
              <Box
                key={q.id}
                className="py-1.5 border-b border-gray-100 last:border-0"
              >
                <Box className="flex items-center">
                  <Box
                    className="w-20 flex items-center gap-1 flex-shrink-0 cursor-pointer active:opacity-70"
                    onClick={() => {
                      onSelectQuestion(index);
                      onClose();
                    }}
                  >
                    <Text className="text-base font-bold text-[#1F2937] tracking-tight truncate">
                      CÂU {index + 1}
                    </Text>
                    {flaggedQuestions.has(q.id) && (
                      <Bookmark
                        size={14}
                        className="fill-amber-500 text-amber-500"
                      />
                    )}
                  </Box>

                  <Box className="flex-1 flex justify-between px-2">
                    {options.map((opt) => {
                      const isSelected = selectedAnswer === opt;
                      return (
                        <Box
                          key={opt}
                          onClick={() => {
                            onSelectQuestion(index);
                            onClose();
                          }}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#1E3A8A] text-white shadow-sm"
                              : "bg-[#C8D9E6] text-[#1F2937] active:bg-blue-200"
                          }`}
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
            label="QUAY LẠI LÀM BÀI"
            onClick={onClose}
            className="bg-[#C8D9E6]"
          />
        </Box>
      </Box>
    </Sheet>
  );
};
