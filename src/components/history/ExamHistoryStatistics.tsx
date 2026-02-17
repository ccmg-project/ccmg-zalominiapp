import React from 'react';
import { Box, Text } from 'zmp-ui';
import { IExamHistoryStatistics } from '@/types/Exam';

/**
 * Component to display exam history statistics
 * Shows Total Exams, Average Score, and Pass Rate
 */
export const ExamHistoryStatistics: React.FC<IExamHistoryStatistics> = ({
    totalExams,
    averageScore,
    passRate
}) => {
    return (
        <Box
            className="rounded-2xl p-6 mb-6 flex justify-between items-center shadow-md exam-stats-card"
            style={{
                background: 'linear-gradient(135deg, #1A56DB 0%, #1E429F 100%)', // Professional dark blue gradient
                color: 'white'
            }}
        >
            {/* Column 1: Total Exams */}
            <Box className="text-center flex-1">
                <Text className="text-2xl font-bold mb-1 block text-white">
                    {totalExams}
                </Text>
                <Text className="text-[10px] opacity-70 uppercase font-medium tracking-tighter text-white">
                    Tổng bài
                </Text>
            </Box>

            {/* Divider */}
            <Box className="h-8 w-[1px] bg-white opacity-20" />

            {/* Column 2: Average Score */}
            <Box className="text-center flex-1">
                <Text className="text-2xl font-bold mb-1 block text-white">
                    {averageScore}%
                </Text>
                <Text className="text-[10px] opacity-70 uppercase font-medium tracking-tighter text-white">
                    Điểm TB
                </Text>
            </Box>

            {/* Divider */}
            <Box className="h-8 w-[1px] bg-white opacity-20" />

            {/* Column 3: Pass Rate */}
            <Box className="text-center flex-1">
                <Text className="text-2xl font-bold mb-1 block text-white">
                    {passRate}%
                </Text>
                <Text className="text-[10px] opacity-70 uppercase font-medium tracking-tighter text-white">
                    Tỉ lệ đạt
                </Text>
            </Box>
        </Box>
    );
};