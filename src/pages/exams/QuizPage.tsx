import React from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuiz } from "@/hooks/useQuiz";
import useElementHeight from "@/hooks/useElementHeight";
import {
  QuizHeader,
  QuestionCard,
  AnswerOptions,
  QuizActions,
  QuestionReviewSheet,
  QuizModal,
  TImer,
} from "@/components/exams";
import { Loading } from "@/components/common";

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
  const [flaggedQuestions, setFlaggedQuestions] = React.useState<Set<string>>(
    new Set(),
  );
  const [headerRef, headerHeight] = useElementHeight();

  // Modal State
  const [modalType, setModalType] = React.useState<
    "none" | "incomplete" | "early" | "timeup" | "exit"
  >("none");

  // Validate and show appropriate submission modal
  const handlePreSubmit = () => {
    if (!exam) return;
    // 1. Check for incomplete questions
    if (progress.answered < questions.length) {
      setModalType("incomplete");
      return;
    }

    // 2. Check for extra time (e.g., > 50% left)
    const totalTime = exam.durationSeconds;
    if (timeLeft > totalTime / 2) {
      setModalType("early");
      return;
    }

    // 3. Otherwise, just submit
    handleSubmit();
  };

  const handleSubmit = async () => {
    setModalType("none");
    const result = await submitQuiz();
    if (result) {
      navigate(`/exams/${examId}/result`, {
        state: { result },
      });
    }
  };

  // Track auto-submit timer with a ref to prevent cleanup by re-renders
  const autoSubmitTimerRef = React.useRef<any>(null);

  // Watch for time up
  React.useEffect(() => {
    if (timeLeft === 0 && !isFinished && !isLoading && exam) {
      // Show modal immediately
      setModalType("timeup");

      // Only set timer once (if not already pending)
      if (!autoSubmitTimerRef.current) {
        autoSubmitTimerRef.current = setTimeout(() => {
          autoSubmitTimerRef.current = null;
          handleSubmit();
        }, 3000);
      }
    }
  }, [timeLeft, isFinished, isLoading, exam]);

  const handleExit = () => {
    setModalType("exit");
  };

  const confirmExit = () => {
    navigate(-1);
  };

  // Calculate timer parts
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Loading state
  if (isLoading) {
    return (
      <Page className="flex items-center justify-center h-screen bg-[#F4F7F9]">
        <Loading />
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

  const toggleFlag = () => {
    if (!currentQuestion) return;
    const newFlags = new Set(flaggedQuestions);
    if (newFlags.has(currentQuestion.id)) {
      newFlags.delete(currentQuestion.id);
    } else {
      newFlags.add(currentQuestion.id);
    }
    setFlaggedQuestions(newFlags);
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
      <div ref={headerRef}>
        <QuizHeader title="Làm bài kiểm tra" onBack={handleExit} />
      </div>

      {/* Fixed Content: Timer, Progress, Question Text */}
      <Box
        className="flex-none px-4 bg-[#F4F7F9] z-10 shadow-sm relative"
        style={{ paddingTop: `${headerHeight}px` }}
      >
        {/* Progress & Timer Section */}
        <TImer
          minutes={minutes}
          seconds={seconds}
          answered={progress.answered}
          total={questions.length}
          onSubmit={handlePreSubmit}
        />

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
        onFlag={toggleFlag}
        isFlagged={
          currentQuestion ? flaggedQuestions.has(currentQuestion.id) : false
        }
        isFirst={isFirstQuestion}
        isLast={isLastQuestion}
      />

      {/* Review Sheet Modal */}
      <QuestionReviewSheet
        visible={showReview}
        onClose={() => setShowReview(false)}
        questions={questions}
        answers={answers}
        flaggedQuestions={flaggedQuestions}
        onSelectQuestion={(index) => setCurrentQuestionIndex(index)}
      />

      {/* Scoped Submission / Exit Modals */}
      <QuizModal
        modalType={modalType}
        onClose={() => setModalType("none")}
        onSubmit={handleSubmit}
        onConfirmExit={confirmExit}
      />
    </Page>
  );
};

export default QuizPage;
