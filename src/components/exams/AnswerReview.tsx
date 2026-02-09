import React from 'react';
import { Box, Text } from 'zmp-ui';
import { AnswerCard } from './AnswerCard';

interface AnswerReviewProps {
    answers: Array<{
        questionId: string;
        questionContent: string;
        userAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
    }>;
}

/**
 * AnswerReview Component
 * Displays list of all answers with review
 */
export const AnswerReview: React.FC<AnswerReviewProps> = ({ answers }) => {
    return (
        <Box className="mb-4">
            <Text className="font-bold text-base text-gray-900 mb-3 px-1">
                Chi tiết câu trả lời
            </Text>

            {answers && answers.length > 0 ? (
                answers.map((answer, index) => (
                    <AnswerCard key={answer.questionId} answer={answer} index={index} />
                ))
            ) : (
                <Text className="text-gray-500 text-sm px-1">Chưa có dữ liệu câu trả lời chi tiết.</Text>
            )}
        </Box>
    );
};
