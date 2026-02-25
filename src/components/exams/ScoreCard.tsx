import React from 'react';
import { Box, Text } from 'zmp-ui';

interface ScoreCardProps {
    percentage: number;
    score: number;
    totalQuestions: number;
    isPassed: boolean;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({
    percentage
}) => {
    return (
        <Box
            className="rounded-2xl p-6 mb-4 text-center bg-blue-50"
        >
            <Text
                className="text-6xl font-bold mb-2 text-blue-600"
            >
                {percentage}%
            </Text>
            <Text className="text-lg font-semibold text-gray-900 mb-1">
                Hoàn thành bài thi
            </Text>
            <Text
                className="text-sm font-medium text-blue-500"
            >
                Cảm ơn bạn đã tham gia kiểm tra!
            </Text>
        </Box>
    );
};
