import React from 'react';
import { Page, Box } from 'zmp-ui';
import { useNavigate, useLocation } from 'react-router-dom';
import { IExamResult } from '@/types/Exam';
import {
    ExamHeader,
    ScoreCard,
    ResultStatistics,
    AnswerReview,
    ResultActions
} from '@/components/exams';

/**
 * ResultPage Component
 * Displays exam results with score and answer review
 */
const ResultPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const result = location.state?.result as IExamResult;

    // If no result data, redirect back to exams
    if (!result) {
        navigate('/exam');
        return null;
    }

    // Use correctQuestions if available, otherwise fallback to score (with safety)
    const correctCount = typeof result.correctQuestions === 'number' ? result.correctQuestions : Math.min(result.score, result.totalQuestions);

    // Calculate unanswered count
    const unansweredCount = result.answers.filter(a => !a.userAnswer).length;

    // Recalculate percentage based on correct count to ensure accuracy
    const percentage = result.totalQuestions > 0
        ? Math.round((correctCount / result.totalQuestions) * 100)
        : 0;

    const totalQuestions = result.totalQuestions || 0;
    const wrongQuestions = Math.max(0, totalQuestions - correctCount - unansweredCount);
    const isPassed = percentage >= 70; // Assuming 70% is passing grade

    return (
        <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F4F5F6' }}>
            <ExamHeader title="Kết quả bài thi" />

            {/* Content */}
            <Box className="flex-1 overflow-y-auto pb-24 px-4 pt-4 no-scrollbar">
                <ScoreCard
                    percentage={percentage}
                    score={result.score}
                    totalQuestions={result.totalQuestions}
                    isPassed={isPassed}
                />

                <ResultStatistics
                    totalQuestions={totalQuestions}
                    correctAnswers={correctCount}
                    wrongAnswers={wrongQuestions}
                    unansweredAnswers={unansweredCount}
                />

                <AnswerReview answers={result.answers} />
            </Box>

            <ResultActions
                examId={result.examId}
                onBackToList={() => navigate('/exam')}
                onRetry={() => navigate(`/exams/${result.examId}/quiz`)}
            />
        </Page>
    );
};

export default ResultPage;
