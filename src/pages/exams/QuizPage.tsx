import React from 'react';
import { Page, Box, Text, Button } from 'zmp-ui';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQuiz } from '@/hooks/useQuiz';
import { QuizHeader, QuizQuestion, QuizActions } from '@/components/exams';

/**
 * QuizPage Component
 * Displays exam questions and handles quiz-taking flow
 */
const QuizPage: React.FC = () => {
    const { examId } = useParams<{ examId: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const courseId = location.state?.courseId || '';

    const {
        exam,
        answers,
        timeLeft,
        isFinished,
        isLoading,
        error,
        isSubmitting,
        selectAnswer,
        submitQuiz,
        formatTime,
        progress
    } = useQuiz(examId || '', courseId);

    const handleSubmit = async () => {
        const result = await submitQuiz();

        if (result) {
            // Navigate to result page
            navigate(`/exams/${examId}/result`, {
                state: { result }
            });
        }
    };

    // Loading state
    if (isLoading) {
        return (
            <Page className="flex items-center justify-center h-screen bg-white">
                <Box className="text-center">
                    <Text className="text-lg font-semibold text-gray-700">Đang tải đề thi...</Text>
                </Box>
            </Page>
        );
    }

    // Error state
    if (error || !exam) {
        return (
            <Page className="flex items-center justify-center h-screen bg-white">
                <Box className="text-center px-6">
                    <Text className="text-lg font-semibold text-red-600 mb-4">
                        {error || 'Không tìm thấy đề thi'}
                    </Text>
                    <Button onClick={() => navigate('/exam')} type="highlight">
                        Quay lại danh sách đề thi
                    </Button>
                </Box>
            </Page>
        );
    }

    const questions = Object.values(exam.questions || {});
    const isTimeWarning = timeLeft <= 60; // Last minute warning

    return (
        <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F4F5F6' }}>
            <QuizHeader
                examName={exam.name}
                timeLeft={timeLeft}
                formatTime={formatTime}
                progress={progress}
                isTimeWarning={isTimeWarning}
            />

            {/* Questions */}
            <Box className="flex-1 overflow-y-auto pb-24 px-4 pt-4">
                {questions.length === 0 ? (
                    <Box className="text-center py-8">
                        <Text className="text-gray-500">
                            Không có câu hỏi nào. Vui lòng kiểm tra quyền truy cập Firestore.
                        </Text>
                    </Box>
                ) : (
                    questions.map((question, index) => (
                        <QuizQuestion
                            key={question.id}
                            question={question}
                            questionNumber={index + 1}
                            selectedAnswer={answers[question.id]}
                            onSelectAnswer={selectAnswer}
                            isFinished={isFinished}
                        />
                    ))
                )}
            </Box>

            <QuizActions
                progress={progress}
                isSubmitting={isSubmitting}
                isFinished={isFinished}
                onSubmit={handleSubmit}
            />
        </Page>
    );
};

export default QuizPage;
