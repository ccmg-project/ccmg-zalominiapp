import React from 'react';
import { Box, Text } from 'zmp-ui';

interface ScoreCardProps {
    percentage: number;
    score: number;
    totalQuestions: number;
    isPassed: boolean;
}

/**
 * ScoreCard Component
 * Displays exam score with visual feedback
 */
export const ScoreCard: React.FC<ScoreCardProps> = ({
    percentage,
    score,
    totalQuestions,
    isPassed
}) => {
    return (
        <Box
            className="rounded-2xl p-6 mb-4 text-center"
            style={{
                backgroundColor: isPassed ? '#DCFCE7' : '#FEE2E2'
            }}
        >
            <Text
                className="text-6xl font-bold mb-2"
                style={{
                    color: isPassed ? '#16A34A' : '#DC2626'
                }}
            >
                {percentage}%
            </Text>
            <Text className="text-lg font-semibold text-gray-900 mb-1">
                {score}/{totalQuestions} câu đúng
            </Text>
            <Text
                className="text-sm font-medium"
                style={{
                    color: isPassed ? '#15803D' : '#B91C1C'
                }}
            >
                {isPassed ? '🎉 Xuất sắc!' : '💪 Cố gắng lần sau!'}
            </Text>
        </Box>
    );
};
