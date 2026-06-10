import { useAudioSequence } from "@/hooks/useAudioSequence";
import { checkHasCrossReference } from "@/utils/quizHelpers";
import React, { memo, useCallback } from "react";
import { Box } from "zmp-ui";
import QuestionCard from "./QuestionCard";
import AnswerOptions from "./AnswerOptions";
import { IQuestion } from "@/types/Exam";


interface QuizQuestionSlideProps {
  question: IQuestion;
  index: number;
  isActive: boolean;
  selectedAnswer?: string;
  onSelectAnswer: (questionId: string, optionKey: string) => void;
  isFinished: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
}

// Component hiển thị slide của từng câu hỏi, được memo hóa để tránh render lại khi các câu hỏi khác thay đổi đáp án
export const QuizQuestionSlide: React.FC<QuizQuestionSlideProps> = memo(
  ({
    question,
    index,
    isActive,
    selectedAnswer,
    onSelectAnswer,
    isFinished,
    isMuted,
  }) => {
    // Chỉ tính toán lại các option khi dữ liệu câu hỏi thay đổi
    const answerOptions = React.useMemo(() => {
      if (!question) return [];

      const hasCrossReference = checkHasCrossReference(
        Object.values(question.answers as any),
      );

      let order = question.displayOrder || ["A", "B", "C", "D"];
      if (hasCrossReference) {
        order = Object.keys(question.answers as any).sort();
      }

      const labels = ["A", "B", "C", "D", "E", "F"];
      return order
        .filter((key) => {
          const text = (question.answers as any)[key];
          return text && text.toString().trim() !== "";
        })
        .map((key, idx) => ({
          key,
          label: labels[idx] || labels[labels.length - 1],
          text: (question.answers as any)[key],
          audioKey: question.optionAudioKeys?.[key],
        }));
    }, [question]);

    const {
      playingState,
      loadingKey,
      isPlayingAll,
      handleTogglePlayItem,
      handleTogglePlayAll,
      stopAll,
    } = useAudioSequence({
      questionId: question.id,
      isActive,
      isMuted,
      hasQuestionAudio: Boolean(question.audioKey),
      options: answerOptions,
    });

    // Callback chọn đáp án được tối ưu hóa để tránh re-render AnswerOptions liên tục
    const handleSelectAnswer = useCallback(
      (key: string) => {
        stopAll();
        onSelectAnswer(question.id, key);
      },
      [question.id, onSelectAnswer, stopAll],
    );

    return (
      <Box className="h-full overflow-y-auto pb-28 no-scrollbar">
        {/* Nội dung câu hỏi */}
        <Box className="px-4 pt-2">
          <QuestionCard
            content={question.content}
            questionNumber={index + 1}
            question={question}
            isActive={isActive}
            isMuted={isMuted}
            playingState={playingState}
            loadingKey={loadingKey}
            onTogglePlayItem={handleTogglePlayItem}
            isPlayingAll={isPlayingAll}
            onTogglePlayAll={handleTogglePlayAll}
          />
        </Box>

        {/* Danh sách đáp án */}
        <Box className="px-4 pt-2">
          <AnswerOptions
            options={answerOptions}
            selectedAnswer={selectedAnswer}
            onSelectAnswer={handleSelectAnswer}
            disabled={isFinished}
            questionId={question.id}
            isActive={isActive}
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