import React from 'react';
import { Box, Text } from 'zmp-ui';

interface ExamStatisticsProps {
    totalExams: number;
    completedExams: number;
}

/**
 * ExamStatistics Component
 * Displays exam statistics card
 */
export const ExamStatistics: React.FC<ExamStatisticsProps> = ({
    totalExams,
    completedExams
}) => {
    return (
        <Box
            className="rounded-2xl p-4 mb-4 flex justify-around items-center"
            style={{ backgroundColor: '#B8D4E6' }}
        >
            <Box className="text-center flex-1">
                <Box className="text-sm font-medium text-gray-700 mb-1">
                    Tổng số đề
                </Box>
                <Box className="text-3xl font-bold text-gray-900">
                    {totalExams}
                </Box>
            </Box>

            <Box
                className="h-12"
                style={{
                    width: '1px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)'
                }}
            />

            <Box className="text-center flex-1">
                <Box className="text-sm font-medium text-gray-700 mb-1">
                    Đã hoàn thành
                </Box>
                <Box className="text-3xl font-bold text-gray-900">
                    {completedExams}
                </Box>
            </Box>
        </Box>
    );
};
