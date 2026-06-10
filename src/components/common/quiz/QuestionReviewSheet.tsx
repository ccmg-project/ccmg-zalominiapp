import React from "react";
import { Box, Sheet, Text } from "zmp-ui";
import CustomButton from "@/components/common/ui/CustomButton";
import { IQuestion } from "@/types/Exam";
import { t } from "@/i18n";
// import { checkHasCrossReference } from "@/utils/quizHelpers";
import { RiBookmarkFill, RiBookmarkLine } from "@remixicon/react";

interface QuestionReviewSheetProps {
  visible: boolean;
  onClose: () => void;
  questions: IQuestion[];
  answers: Record<string, string>;
  onSelectQuestion: (index: number) => void;
  // History mode props
  mode?: "quiz" | "history" | "practice";
  correctAnswers?: Record<string, string>;
  currentIndex?: number;
  bookmarkedIds?: string[];
  onToggleBookmark?: (qIndex: number) => void;
  viewedIds?: Record<string, boolean>;
}

export const QuestionReviewSheet: React.FC<QuestionReviewSheetProps> =
  React.memo(
    ({
      visible,
      onClose,
      questions,
      answers,
      onSelectQuestion,
      mode = "quiz",
      correctAnswers = {},
      currentIndex,
      bookmarkedIds = [],
      onToggleBookmark,
      viewedIds = {},
    }) => {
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
            {/* Title & Legend Header */}
            <Box className="px-6 pt-5 pb-3 border-b border-gray-100 bg-white">
              <Text className="text-lg font-bold text-gray-800">
                {mode === "history"
                  ? t("quiz.review.titleHistory")
                  : t("quiz.review.titleQuiz")}
              </Text>
              {mode === "history" ? (
                <Box className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 text-[11px] font-semibold mt-3 whitespace-nowrap">
                  <Box className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-green-200 bg-green-50 text-green-700 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    {t("quiz.review.correct")}
                  </Box>
                  <Box className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-red-200 bg-red-50 text-red-600 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    {t("quiz.review.incorrect")}
                  </Box>
                  <Box className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-orange-200 bg-orange-50 text-orange-700 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    {t("quiz.review.unanswered")}
                  </Box>
                </Box>
              ) : (
                <Box className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 text-[11px] font-semibold mt-3 whitespace-nowrap">
                  <Box className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-gray-200 bg-white text-gray-500 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full border border-gray-300 bg-white" />
                    {t("quiz.review.unviewed")}
                  </Box>
                  <Box className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-green-200 bg-green-50 text-green-700 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    {t("quiz.review.answered")}
                  </Box>
                  <Box className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-red-200 bg-red-50 text-red-600 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    {t("quiz.review.viewedUnanswered")}
                  </Box>
                </Box>
              )}
            </Box>

            {/* Content Section */}
            <Box className="flex-1 overflow-y-auto px-6 py-4 pb-32 no-scrollbar">
              {questions.map((q, index) => {
                const rawSelectedAnswer = answers[q.id];
                const rawCorrectAnswer = correctAnswers[q.id];

                // Check cross reference
                const hasCrossReference = Object.values(q.answers || {}).some(
                  (text: any) =>
                    typeof text === "string" &&
                    /([A-F]\s*(và|,|&|\+)\s*[A-F]|đều đúng|đều sai|cả [234]|tất cả|phương án trên)/i.test(
                      text,
                    ),
                );

                let order = q.displayOrder || ["A", "B", "C", "D"];
                if (hasCrossReference) {
                  order = Object.keys(q.answers || {}).sort();
                }

                const labelsMap = ["A", "B", "C", "D", "E", "F"];

                // Tính số lượng đáp án hợp lệ (không trống)
                const validAnswerCount = Object.values(q.answers || {}).filter(
                  (t) => t && t.toString().trim() !== "",
                ).length;
                const options = labelsMap.slice(0, validAnswerCount || 4);

                // Hàm chuyển từ original key sang display label
                const getLabel = (key: string | undefined) => {
                  if (!key) return undefined;
                  if (mode === "history") return key;
                  const position = order.indexOf(key);
                  return position !== -1 ? labelsMap[position] : key;
                };

                const selectedAnswer = getLabel(rawSelectedAnswer);
                const correctAnswer = getLabel(rawCorrectAnswer);

                const isHistory = mode === "history";
                const isCurrent = currentIndex === index;
                const isUserCorrect = selectedAnswer === correctAnswer;
                const isUnanswered = !selectedAnswer;

                let rowStatusClass =
                  "bg-white border border-gray-100 text-gray-700";

                if (isHistory) {
                  if (isUserCorrect) {
                    rowStatusClass =
                      "bg-green-50 border border-green-200 text-green-700";
                  } else if (isUnanswered) {
                    rowStatusClass =
                      "bg-orange-50 border border-orange-200 text-orange-700";
                  } else {
                    rowStatusClass =
                      "bg-red-50 border border-red-200 text-red-700";
                  }
                } else {
                  // Quiz mode (Trạng thái câu hỏi)
                  if (!isUnanswered) {
                    rowStatusClass =
                      "bg-green-50 border border-green-200 text-green-700";
                  } else if (viewedIds[q.id]) {
                    rowStatusClass =
                      "bg-red-50 border border-red-200 text-red-600";
                  } else {
                    rowStatusClass =
                      "bg-white border border-gray-200 text-gray-700";
                  }
                }

                const borderClass = isCurrent ? "border-2" : "";

                const isBookmarked = bookmarkedIds.includes(q.id);

                return (
                  <Box
                    key={q.id}
                    onClick={() => {
                      onSelectQuestion(index);
                      onClose();
                    }}
                    className={`${
                      isHistory ? "py-4" : "py-2.5"
                    } rounded-xl mb-1.5 transition-all cursor-pointer active:opacity-80 ${rowStatusClass} ${borderClass}`}
                  >
                    <Box className="flex items-center px-2">
                      {onToggleBookmark && (
                        <Box
                          className="pr-2 cursor-pointer active:opacity-70"
                          onClick={(e) => {
                            e.stopPropagation(); // Chặn sự kiện click nổi bọt lên dòng để tránh nhảy câu
                            onToggleBookmark(index);
                          }}
                        >
                          {isBookmarked ? (
                            <RiBookmarkFill className="w-5 h-5 text-yellow-500" />
                          ) : (
                            <RiBookmarkLine className="w-5 h-5 text-gray-300" />
                          )}
                        </Box>
                      )}
                      <Box className="w-16 flex items-center gap-1 flex-shrink-0">
                        <Text
                          className={`text-base font-bold tracking-tight truncate ${
                            isHistory ? "text-black" : "text-[#1F2937]"
                          }`}
                        >
                          {t("quiz.questionLabel")} {index + 1}
                        </Text>
                      </Box>

                      <Box
                        className={`flex-1 flex justify-center ${options.length > 4 ? "gap-x-2" : "gap-x-6"} px-2`}
                      >
                        {options.map((opt) => {
                          const isSelected = selectedAnswer === opt;
                          const isCorrect = correctAnswer === opt;
                          const isHistory = mode === "history";
                          const isPractice = mode === "practice";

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
                          } else if (isPractice) {
                            // Trong chế độ luyện tập, chỉ hiển thị đáp án đúng/sai khi câu hỏi đã được làm
                            if (!isUnanswered) {
                              if (isSelected) {
                                circleStatusClass = isCorrect
                                  ? "bg-green-500 text-white"
                                  : "bg-red-500 text-white";
                              } else if (isCorrect) {
                                circleStatusClass = "bg-green-600 text-white";
                              } else {
                                circleStatusClass =
                                  "bg-white bg-opacity-50 text-[#1F2937]";
                              }
                            } else if (isSelected) {
                              circleStatusClass =
                                "bg-[#1E3A8A] text-white shadow-sm";
                            }
                          } else if (isSelected) {
                            circleStatusClass =
                              "bg-[#1E3A8A] text-white shadow-sm";
                          }

                          return (
                            <Box
                              key={opt}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${circleStatusClass}`}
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
              style={{
                paddingBottom: "calc(24px + env(safe-area-inset-bottom))",
              }}
            >
              <CustomButton
                label={
                  mode === "history"
                    ? t("common.close")
                    : t("quiz.review.backToQuiz")
                }
                onClick={onClose}
                className={
                  mode === "history"
                    ? "bg-gray-100 !text-gray-600"
                    : "bg-[#C8D9E6]"
                }
              />
            </Box>
          </Box>
        </Sheet>
      );
    },
  );
