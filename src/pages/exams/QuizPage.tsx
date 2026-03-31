import React from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuiz } from "@/hooks/useQuiz";
import {
  QuizHeader,
  QuizActions,
  QuizModal,
  TImer,
} from "@/components/exams";
import { 
  QuestionReviewSheet, 
  Loading,
  QuestionCard,
  AnswerOptions
} from "@/components/common";
import type { AnswerOptionItem } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";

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
    questions,
    answers,
    timeLeft,
    isFinished,
    isLoading,
    error,
    selectAnswer,
    submitQuiz,
    progress, // { answered, total }
    resumeSession,
    saveSession,
  } = useQuiz(examId || "", courseId);

  const isResume = location.state?.isResume || false;

  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [showReview, setShowReview] = React.useState(false);
  const [flaggedQuestions, setFlaggedQuestions] = React.useState<Set<string>>(
    new Set(),
  );

  // Modal State
  const [modalType, setModalType] = React.useState<
    "none" | "incomplete" | "early" | "submit" | "timeup" | "exit" | "resume"
  >("none");

  // Auto-resume if flag is passed from ExamInfoPage
  React.useEffect(() => {
    if (isResume && !isLoading && exam) {
      const lastIndex = resumeSession();
      if (lastIndex > 0) {
        setCurrentQuestionIndex(lastIndex);
      }
    }
  }, [isResume, isLoading, exam, resumeSession]);

  React.useEffect(() => {
    if (Object.keys(answers).length > 0) {
      saveSession(answers, timeLeft, currentQuestionIndex);
    }
  }, [answers, currentQuestionIndex, saveSession, timeLeft]);

  // Validate and show appropriate submission modal
  const handlePreSubmit = () => {
    if (!exam || !questions || questions.length === 0) return;

    // 1. Check for incomplete questions
    if (progress.answered < questions.length) {
      setModalType("incomplete");
      return;
    }

    // 2. Check for extra time (e.g., > 50% left)
    const totalTime = exam.durationSeconds || 3600;
    if (timeLeft > totalTime * 0.5) {
      setModalType("early");
    } else {
      // 3. Show standard confirmation modal
      setModalType("submit");
    }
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

  const currentQuestion = questions ? questions[currentQuestionIndex] : undefined;
  const isLastQuestion = questions ? currentQuestionIndex === questions.length - 1 : false;
  const isFirstQuestion = currentQuestionIndex === 0;

  const currentAnswerOptions: AnswerOptionItem[] = React.useMemo(() => {
    if (!currentQuestion) return [];
    const order = currentQuestion.displayOrder || ["A", "B", "C", "D"];
    const labels = ["A", "B", "C", "D", "E", "F"];
    
    return order.map((key, index) => ({
      key,
      label: labels[index] || labels[labels.length - 1],
      text: (currentQuestion.answers as any)[key]
    })).filter((opt) => opt.text && opt.text.toString().trim() !== "");
  }, [currentQuestion]);

  // Loading state
  if (isLoading) {
    return (
      <Page
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Loading />
      </Page>
    );
  }

  // Error state
  if (error || !exam) {
    return (
      <Page
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Box className="text-center px-6">
          <Text
            className="text-lg font-semibold mb-4"
            style={{ color: designSystem.colors.text.error }}
          >
            {error || t("common.notFound")}
          </Text>
          <Button onClick={() => navigate("/exam")} type="highlight">
            {t("quiz.backToList")}
          </Button>
        </Box>
      </Page>
    );
  }

  // Handler for navigation
  const handleNext = () => {
    if (!isLastQuestion) setCurrentQuestionIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (!isFirstQuestion) setCurrentQuestionIndex((prev) => prev - 1);
  };

  const toggleFlag = (id?: string) => {
    const targetId = id || currentQuestion?.id;
    if (!targetId) return;

    setFlaggedQuestions((prev) => {
      const newFlags = new Set(prev);
      if (newFlags.has(targetId)) {
        newFlags.delete(targetId);
      } else {
        newFlags.add(targetId);
      }
      return newFlags;
    });
  };

  // Handler for Review button (show list or overview)
  const handleReview = () => {
    setShowReview(true);
  };

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <QuizHeader title={t("quiz.title")} onBack={handleExit} />

      {/* Fixed Content: Timer, Progress, Question Text */}
      <Box
        className="flex-none px-4 z-10 shadow-sm relative"
        style={{
          backgroundColor: designSystem.colors.brand.background,
        }}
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
            content={currentQuestion.content}
            questionNumber={currentQuestionIndex + 1}
          />
        )}
      </Box>

      {/* Scrollable Answer Options */}
      <Box className="flex-1 overflow-y-auto px-4 pb-24 pt-2 no-scrollbar">
        {currentQuestion && (
          <AnswerOptions
            options={currentAnswerOptions}
            selectedAnswer={answers[currentQuestion.id]}
            onSelectAnswer={(key) => selectAnswer(currentQuestion.id, key)}
            disabled={isFinished}
          />
        )}
      </Box>

      {/* Footer Actions */}
      <QuizActions
        onPrev={handlePrev}
        onNext={handleNext}
        onReview={handleReview}
        onFlag={() => toggleFlag()}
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
        onToggleFlag={toggleFlag}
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
