import React from 'react';
import { Box, Text } from 'zmp-ui';

interface QuizHeaderProps {
    examName: string;
    timeLeft: number;
    formatTime: string;
    progress: { answered: number; total: number };
    isTimeWarning: boolean;
}

/**
 * QuizHeader Component
 * Displays timer and progress for quiz
 */
export const QuizHeader: React.FC<QuizHeaderProps> = ({
    examName,
    formatTime,
    progress,
    isTimeWarning
}) => {
    return (
        <Box
            className="sticky top-0 left-0 right-0 z-[999] px-4 py-3 border-b pt-16"
            style={{
                backgroundColor: isTimeWarning ? '#FEF3C7' : '#FFFFFF',
                borderColor: isTimeWarning ? '#F59E0B' : '#E5E7EB'
            }}
        >
            {/* Exam Name */}
            <Text className="font-bold text-base text-gray-900 mb-2 text-center">
                {examName}
            </Text>

            {/* Timer and Progress */}
            <Box className="flex justify-between items-center">
                {/* Timer */}
                <Box className="flex items-center gap-2">
                    <Text className="text-sm text-gray-600">⏱️</Text>
                    <Text
                        className="text-sm font-semibold"
                        style={{
                            color: isTimeWarning ? '#DC2626' : '#374151'
                        }}
                    >
                        {formatTime}
                    </Text>
                </Box>

                {/* Progress */}
                <Box className="flex items-center gap-2">
                    <Text className="text-sm text-gray-600">📝</Text>
                    <Text className="text-sm font-semibold text-gray-900">
                        {progress.answered}/{progress.total}
                    </Text>
                </Box>
            </Box>

            {/* Warning message if time is running out */}
            {isTimeWarning && (
                <Text className="text-xs text-orange-600 mt-2 text-center">
                    ⚠️ Còn ít hơn 1 phút!
                </Text>
            )}
        </Box>
    );
};
