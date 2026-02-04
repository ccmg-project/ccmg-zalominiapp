import React from 'react';
import { Box, Text } from 'zmp-ui';

interface ResultStatisticsProps {
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
}

/**
 * ResultStatistics Component
 * Displays statistics breakdown for exam results
 */
export const ResultStatistics: React.FC<ResultStatisticsProps> = ({
    totalQuestions,
    correctAnswers,
    wrongAnswers
}) => {
    return (
        <Box className="bg-white rounded-xl p-4 mb-4">
            <Text className="font-bold text-base text-gray-900 mb-3">Thống kê</Text>
            <Box className="space-y-2">
                <Box className="flex justify-between items-center">
                    <Text className="text-sm text-gray-600">Tổng số câu</Text>
                    <Text className="text-sm font-semibold text-gray-900">
                        {totalQuestions}
                    </Text>
                </Box>
                <Box className="flex justify-between items-center">
                    <Text className="text-sm text-gray-600">Câu đúng</Text>
                    <Text className="text-sm font-semibold text-green-600">
                        {correctAnswers}
                    </Text>
                </Box>
                <Box className="flex justify-between items-center">
                    <Text className="text-sm text-gray-600">Câu sai</Text>
                    <Text className="text-sm font-semibold text-red-600">
                        {wrongAnswers}
                    </Text>
                </Box>
            </Box>
        </Box>
    );
};
