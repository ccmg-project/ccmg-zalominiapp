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

    const percentage = Math.round(result.percentage);
    const isPassed = percentage >= 70; // Assuming 70% is passing grade

    return (
        <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F4F5F6' }}>
            <ExamHeader title="Kết quả bài thi" />

            {/* Content */}
            <Box className="flex-1 overflow-y-auto pb-24 px-4 pt-4">
                <ScoreCard
                    percentage={percentage}
                    score={result.score}
                    totalQuestions={result.totalQuestions}
                    isPassed={isPassed}
                />

                <ResultStatistics
                    totalQuestions={result.totalQuestions}
                    correctAnswers={result.score}
                    wrongAnswers={result.totalQuestions - result.score}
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
