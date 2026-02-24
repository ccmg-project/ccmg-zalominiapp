import React from "react";
import { Box, Sheet, Text } from "zmp-ui";
import CustomButton from "@/components/drawer/CustomButton";
import { IQuestion } from "@/types/Exam";

interface QuestionReviewSheetProps {
  visible: boolean;
  onClose: () => void;
  questions: IQuestion[];
  answers: Record<string, string>;
  onSelectQuestion: (index: number) => void;
}

export const QuestionReviewSheet: React.FC<QuestionReviewSheetProps> = ({
  visible,
  onClose,
  questions,
  answers,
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
        <Box className="flex-1 overflow-y-auto px-6 py-4 pb-32">
          {questions.map((q, index) => {
            const selectedAnswer = answers[q.id];
            return (
              <Box
                key={q.id}
                className="py-1.5 border-b border-gray-100 last:border-0"
              >
                <Box className="flex items-center">
                  <Box className="w-16">
                    <Text className="text-base font-bold text-[#1F2937] tracking-tight truncate">
                      CÂU {index + 1}
                    </Text>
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
                              ? "bg-[#6B7280] text-white shadow-sm"
                              : "bg-[#D1E9FF] text-[#1F2937] active:bg-blue-200"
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
            className="bg-[#D1E9FF]"
          />
        </Box>
      </Box>
    </Sheet>
  );
};
