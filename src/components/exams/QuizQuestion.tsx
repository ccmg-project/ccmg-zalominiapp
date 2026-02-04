import React from 'react';
import { Box, Text } from 'zmp-ui';

interface QuizQuestionProps {
    question: {
        id: string;
        content: string;
        options: string[];
    };
    questionNumber: number;
    selectedAnswer?: string;
    onSelectAnswer: (questionId: string, option: string) => void;
    isFinished: boolean;
}

/**
 * QuizQuestion Component
 * Displays a single question with multiple choice options
 */
export const QuizQuestion: React.FC<QuizQuestionProps> = ({
    question,
    questionNumber,
    selectedAnswer,
    onSelectAnswer,
    isFinished
}) => {
    return (
        <Box className="bg-white rounded-xl p-4 mb-4">
            {/* Question Number and Content */}
            <Box className="mb-4">
                <Text className="text-xs font-semibold text-blue-600 mb-2">
                    Câu {questionNumber}
                </Text>
                <Text className="text-sm font-medium text-gray-900">
                    {question.content}
                </Text>
            </Box>

            {/* Options */}
            <Box className="space-y-2">
                {question.options.map((option, index) => {
                    const isSelected = selectedAnswer === option;
                    const optionLabel = String.fromCharCode(65 + index); // A, B, C, D

                    return (
                        <Box
                            key={index}
                            className="rounded-lg p-3 cursor-pointer transition-all"
                            style={{
                                backgroundColor: isSelected ? '#DBEAFE' : '#F9FAFB',
                                borderWidth: '2px',
                                borderStyle: 'solid',
                                borderColor: isSelected ? '#3B82F6' : '#E5E7EB',
                                opacity: isFinished ? 0.6 : 1,
                                pointerEvents: isFinished ? 'none' : 'auto'
                            }}
                            onClick={() => !isFinished && onSelectAnswer(question.id, option)}
                        >
                            <Box className="flex items-center gap-3">
                                {/* Option Label */}
                                <Box
                                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                                    style={{
                                        backgroundColor: isSelected ? '#3B82F6' : '#E5E7EB',
                                        color: isSelected ? '#FFFFFF' : '#6B7280'
                                    }}
                                >
                                    {optionLabel}
                                </Box>

                                {/* Option Text */}
                                <Text
                                    className="text-sm flex-1"
                                    style={{
                                        color: isSelected ? '#1E40AF' : '#374151',
                                        fontWeight: isSelected ? 600 : 400
                                    }}
                                >
                                    {option}
                                </Text>

                                {/* Checkmark if selected */}
                                {isSelected && (
                                    <Text className="text-blue-600 text-lg">✓</Text>
                                )}
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
};
