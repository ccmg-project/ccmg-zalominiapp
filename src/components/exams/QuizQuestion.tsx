import React, { useMemo } from "react";
import { Box, Text } from "zmp-ui";
import { IQuestion } from "@/types/Exam";

interface QuestionCardProps {
  question: IQuestion;
  questionNumber: number;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
}) => {
  return (
    <Box className="w-full">
      {/* Question Label */}
      <Text className="text-xl font-bold text-black mb-2">
        Câu hỏi {questionNumber}:
      </Text>

      {/* Question Card */}
      <Box
        className="bg-white rounded-3xl p-6 mb-4 shadow-sm overflow-y-auto"
        style={{ maxHeight: "30vh" }}
      >
        <Text className="text-lg font-semibold text-gray-900 leading-relaxed">
          {question.content}
        </Text>
      </Box>
    </Box>
  );
};

interface AnswerOptionsProps {
  question: IQuestion;
  selectedAnswer?: string;
  onSelectAnswer: (questionId: string, option: string) => void;
  isFinished: boolean;
}

export const AnswerOptions: React.FC<AnswerOptionsProps> = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  isFinished,
}) => {
  const answerOptions = useMemo(() => {
    const options = [
      { key: "A", text: question.answers.A },
      { key: "B", text: question.answers.B },
      { key: "C", text: question.answers.C },
      { key: "D", text: question.answers.D },
    ];
    return options;
  }, [question.answers]);

  const handleSelect = (optionKey: string) => {
    if (!isFinished) {
      onSelectAnswer(question.id, optionKey);
    }
  };

  return (
    <Box className="space-y-4 pb-4">
      {answerOptions.map((option) => {
        const isSelected = selectedAnswer === option.key;
        const isCorrect = option.key === question.correctIndex;

        let containerClass = "bg-white border-2 border-transparent";
        let circleClass = "bg-[#BFDBFE] text-black";
        let textClass = "text-gray-900 font-bold";

        if (isFinished) {
          if (isCorrect) {
            containerClass = "bg-green-100 border-green-500";
            circleClass = "bg-green-500 text-white";
          } else if (isSelected && !isCorrect) {
            containerClass = "bg-red-100 border-red-500";
            circleClass = "bg-red-500 text-white";
          }
        } else {
          if (isSelected) {
            containerClass = "bg-[#CBD5E1] border-transparent";
            circleClass = "bg-[#64748B] text-white";
          } else {
            containerClass = "bg-white border border-[#E5E7EB]";
            circleClass = "bg-[#BFDBFE] text-black";
          }
        }

        return (
          <div
            key={option.key}
            onClick={() => handleSelect(option.key)}
            className={`
              flex items-center p-3 rounded-2xl cursor-pointer transition-all active:scale-98
              ${containerClass}
              shadow-sm
            `}
            style={{ minHeight: "60px" }}
          >
            <div
              className={`
                w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold mr-4 flex-shrink-0
                ${circleClass}
              `}
            >
              {option.key}
            </div>
            <div className={`${textClass} text-base flex-1`}>
              {option.text}
            </div>
          </div>
        );
      })}
    </Box>
  );
};

// Deprecated wrapper for backward compatibility
export const QuizQuestion: React.FC<QuestionCardProps & AnswerOptionsProps> = (props) => {
  return (
    <Box className="flex-1 w-full">
      <QuestionCard question={props.question} questionNumber={props.questionNumber} />
      <AnswerOptions {...props} />
    </Box>
  );
};
