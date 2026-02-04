import React from 'react';
import { Box, Text } from 'zmp-ui';

interface AnswerCardProps {
    answer: {
        questionId: string;
        questionContent: string;
        userAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
    };
    index: number;
}

/**
 * AnswerCard Component
 * Displays a single answer review card
 */
export const AnswerCard: React.FC<AnswerCardProps> = ({ answer, index }) => {
    return (
        <Box className="bg-white rounded-xl p-4 mb-3">
            {/* Question */}
            <Box className="flex items-start mb-3">
                <Box
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mr-2"
                    style={{
                        backgroundColor: answer.isCorrect ? '#DCFCE7' : '#FEE2E2'
                    }}
                >
                    <Text
                        className="text-sm font-bold"
                        style={{
                            color: answer.isCorrect ? '#16A34A' : '#DC2626'
                        }}
                    >
                        {answer.isCorrect ? '✓' : '✗'}
                    </Text>
                </Box>
                <Box className="flex-1">
                    <Text className="text-xs font-semibold text-blue-600 mb-1">
                        Câu {index + 1}
                    </Text>
                    <Text className="text-sm font-medium text-gray-900">
                        {answer.questionContent}
                    </Text>
                </Box>
            </Box>

            {/* User Answer */}
            <Box
                className="p-3 rounded-lg mb-2"
                style={{
                    backgroundColor: answer.isCorrect ? '#F0FDF4' : '#FEF2F2',
                    borderLeft: `3px solid ${answer.isCorrect ? '#16A34A' : '#DC2626'}`
                }}
            >
                <Text className="text-xs text-gray-600 mb-1">Câu trả lời của bạn:</Text>
                <Text
                    className="text-sm font-medium"
                    style={{
                        color: answer.isCorrect ? '#15803D' : '#B91C1C'
                    }}
                >
                    {answer.userAnswer || 'Chưa trả lời'}
                </Text>
            </Box>

            {/* Correct Answer (if wrong) */}
            {!answer.isCorrect && (
                <Box
                    className="p-3 rounded-lg"
                    style={{
                        backgroundColor: '#F0FDF4',
                        borderLeft: '3px solid #16A34A'
                    }}
                >
                    <Text className="text-xs text-gray-600 mb-1">Đáp án đúng:</Text>
                    <Text className="text-sm font-medium text-green-700">
                        {answer.correctAnswer}
                    </Text>
                </Box>
            )}
        </Box>
    );
};
