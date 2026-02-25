import React from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuiz } from "@/hooks/useQuiz";
import {
  QuizHeader,
  QuestionCard,
  AnswerOptions,
  QuizActions,
  QuestionReviewSheet,
} from "@/components/exams";

/**
 * QuizPage Component
 * Displays exam questions and handles quiz-taking flow
 */
const QuizPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const courseId = location.state?.courseId || "";

  const {
    exam,
    answers,
    timeLeft,
    isFinished,
    isLoading,
    error,
    selectAnswer,
    submitQuiz,
    progress, // { answered, total }
  } = useQuiz(examId || "", courseId);

  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [showReview, setShowReview] = React.useState(false);

  const handleSubmit = async () => {
    const result = await submitQuiz();
    if (result) {
      navigate(`/exams/${examId}/result`, {
        state: { result },
      });
    }
  };

  // Calculate timer parts
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Loading state
  if (isLoading) {
    return (
      <Page className="flex items-center justify-center h-screen bg-[#F4F7F9]">
        <Box className="text-center">
          <Text className="text-lg font-semibold text-gray-700">
            Đang tải đề thi...
          </Text>
        </Box>
      </Page>
    );
  }

  // Error state
  if (error || !exam) {
    return (
      <Page className="flex items-center justify-center h-screen bg-[#F4F7F9]">
        <Box className="text-center px-6">
          <Text className="text-lg font-semibold text-red-600 mb-4">
            {error || "Không tìm thấy đề thi"}
          </Text>
          <Button onClick={() => navigate("/exam")} type="highlight">
            Quay lại danh sách đề thi
          </Button>
        </Box>
      </Page>
    );
  }

  const questions = Object.values(exam.questions || {});
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  // Handler for navigation
  const handleNext = () => {
    if (!isLastQuestion) setCurrentQuestionIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (!isFirstQuestion) setCurrentQuestionIndex((prev) => prev - 1);
  };

  // Handler for Review button (show list or overview - keeping it simple for now, maybe just log or toast)
  // For now "Xem lại câu trả lời" might mean "Show Overview"
  // Since I don't have an overview design, I'll make it loop back to start or something,
  // OR actually, the user probably wants to see a grid.
  // Given the image, it's just a button. I'll make it simple for now.
  // Handler for Review button (show list or overview)
  const handleReview = () => {
    setShowReview(true);
  };

  return (
    <Page className="relative flex flex-col h-screen bg-[#F4F7F9]">
      <QuizHeader title="Làm bài kiểm tra" onSubmit={handleSubmit} />

      {/* Fixed Content: Timer, Progress, Question Text */}
      <Box className="flex-none px-4 pt-4 bg-[#F4F7F9] z-10 shadow-sm relative">
        {/* Progress & Timer Section */}
        <Box className="pb-1 flex flex-row items-center justify-between px-2 border-b border-gray-100 mb-2">
          {/* Timer Pills (Left) */}
          <Box className="flex items-start gap-3">
            {/* Minutes */}
            <Box className="flex flex-col items-center gap-1">
              <div className="bg-[#EBF5FF] w-14 h-12 rounded-xl flex items-center justify-center shadow-sm border border-[#D1E9FF]">
                <Text className="text-xl font-bold text-[#006AF5] tracking-tight">
                  {minutes}
                </Text>
              </div>
              <Text className="text-[10px] font-bold text-gray-400">PHÚT</Text>
            </Box>

            <Text className="text-xl font-bold text-[#006AF5] pt-2">:</Text>

            {/* Seconds */}
            <Box className="flex flex-col items-center gap-1">
              <div className="bg-[#EBF5FF] w-14 h-12 rounded-xl flex items-center justify-center shadow-sm border border-[#D1E9FF]">
                <Text className="text-xl font-bold text-[#006AF5] tracking-tight">
                  {seconds < 10 ? `0${seconds}` : seconds}
                </Text>
              </div>
              <Text className="text-[10px] font-bold text-gray-400">GIÂY</Text>
            </Box>
          </Box>

          {/* Progress Text (Right) */}
          <Box className="flex flex-col items-end">
            <Text className="text-gray-500 text-sm font-medium">Tiến độ</Text>
            <div className="flex items-baseline gap-1">
              <Text className="text-xl font-bold text-gray-900">
                {progress.answered}
              </Text>
              <Text className="text-sm font-medium text-gray-400">
                / {questions.length} câu
              </Text>
            </div>
          </Box>
        </Box>

        {/* Fixed Question Card */}
        {currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentQuestionIndex + 1}
          />
        )}
      </Box>

      {/* Scrollable Answer Options */}
      <Box className="flex-1 overflow-y-auto px-4 pb-24 pt-2 no-scrollbar">
        {currentQuestion && (
          <AnswerOptions
            question={currentQuestion}
            selectedAnswer={answers[currentQuestion.id]}
            onSelectAnswer={selectAnswer}
            isFinished={isFinished}
          />
        )}
      </Box>

      {/* Footer Actions */}
      <QuizActions
        onPrev={handlePrev}
        onNext={handleNext}
        onReview={handleReview}
        isFirst={isFirstQuestion}
        isLast={isLastQuestion}
      />

      {/* Review Sheet Modal */}
      <QuestionReviewSheet
        visible={showReview}
        onClose={() => setShowReview(false)}
        questions={questions}
        answers={answers}
        onSelectQuestion={(index) => setCurrentQuestionIndex(index)}
      />
    </Page>
  );
};

export default QuizPage;
