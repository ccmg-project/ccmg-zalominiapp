import React from "react";
import { Box } from "zmp-ui";
import { QuestionCard, AnswerOptions, Explanation } from "@/components/common";
import { t } from "@/i18n";
import { IQuestion } from "@/types/Exam";
import { PracticeQuestion, PracticeOption } from "@/types/Practice";
import { RiLightbulbLine, RiEyeOffLine } from "@remixicon/react";
import { useAudioSequence } from "@/hooks/useAudioSequence";

export interface PracticeQuizSlideProps {
  question: PracticeQuestion;
  index: number;
  isCurrent: boolean;
  qIsAnswering: boolean;
  qSelectedOption: string | null;
  isExplanationUnlocked: boolean;
  showExplanation: boolean;
  currentAnswerOptions: any[];
  onOptionClick: (key: string) => void;
  onExplanationClick: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

// Component hiển thị slide của từng câu hỏi khi luyện tập, được tách ra để tối ưu hóa hiệu năng
export const PracticeQuizSlide: React.FC<PracticeQuizSlideProps> = React.memo(
  ({
    question,
    index,
    isCurrent,
    qIsAnswering,
    qSelectedOption,
    isExplanationUnlocked,
    showExplanation,
    currentAnswerOptions,
    onOptionClick,
    onExplanationClick,
    isMuted,
    onToggleMute,
  }) => {
    // Ánh xạ câu hỏi sang kiểu IQuestion một lần duy nhất khi dữ liệu thay đổi
    const mappedQuestion = React.useMemo<IQuestion>(() => {
      return {
        id: question.originalQuestionId || question.questionId,
        content: question.content,
        answers: question.options.reduce(
          (acc, opt) => ({ ...acc, [opt.key]: opt.text }),
          {} as any,
        ),
        correctIndex:
          question.options.find((o: PracticeOption) => o.isCorrect)?.key || "",
        explanation: question.explanation || "",
        audioKey: question.audioKey,
        audioPresignedUrl: question.audioPresignedUrl,
      };
    }, [question]);

    const {
      playingState,
      loadingKey,
      isPlayingAll,
      handleTogglePlayItem,
      handleTogglePlayAll,
      stopAll,
    } = useAudioSequence({
      questionId: mappedQuestion.id,
      isActive: isCurrent,
      isMuted,
      hasQuestionAudio: Boolean(mappedQuestion.audioKey),
      options: currentAnswerOptions,
    });

    // Cập nhật UI chọn đáp án trước, trì hoãn dừng audio sang tick sau để không block render của React
    const handleSelectAnswer = React.useCallback(
      (key: string) => {
        onOptionClick(key);
        setTimeout(() => {
          stopAll();
        }, 0);
      },
      [onOptionClick, stopAll],
    );

    return (
      <Box className="h-full overflow-y-auto pb-28 px-4 py-6 no-scrollbar">
        <QuestionCard
          content={question.content}
          questionNumber={index + 1}
          question={mappedQuestion}
          isActive={isCurrent}
          isMuted={isMuted}
          playingState={playingState}
          loadingKey={loadingKey}
          onTogglePlayItem={handleTogglePlayItem}
          isPlayingAll={isPlayingAll}
          onTogglePlayAll={handleTogglePlayAll}
          bottomActions={
            question.explanation && (
              <button
                onClick={onExplanationClick}
                disabled={qIsAnswering}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all shadow-sm active:scale-95 h-[34px] ${
                  !qIsAnswering
                    ? showExplanation && isCurrent
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : isExplanationUnlocked
                        ? "bg-orange-100 text-orange-600 hover:bg-orange-200"
                        : "bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
                }`}
              >
                {showExplanation && isCurrent ? (
                  <RiEyeOffLine size={14} />
                ) : (
                  <RiLightbulbLine size={14} />
                )}
                <span className="text-[12px] font-bold">
                  {t("common.explanation")}
                </span>
              </button>
            )
          }
        />

        {/* Explanation */}
        {!qIsAnswering &&
          showExplanation &&
          isExplanationUnlocked &&
          isCurrent &&
          question.explanation && (
            <Explanation content={question.explanation} />
          )}

        <Box className="mt-2">
          <AnswerOptions
            options={currentAnswerOptions}
            selectedAnswer={qSelectedOption || undefined}
            onSelectAnswer={handleSelectAnswer}
            showResults={!!qSelectedOption}
            disabled={!!qSelectedOption}
            questionId={question.originalQuestionId || question.questionId}
            isActive={isCurrent}
            isMuted={isMuted}
            playingKey={playingState === "question" ? null : playingState}
            loadingKey={loadingKey === "question" ? null : loadingKey}
            onTogglePlayOptionAudio={handleTogglePlayItem}
          />
        </Box>
      </Box>
    );
  },
);
