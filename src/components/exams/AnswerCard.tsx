import React, { useState } from 'react';
import { Box, Text } from 'zmp-ui';
import { Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';

interface AnswerCardProps {
    answer: {
        questionId: string;
        questionContent: string;
        userAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
        explanation?: string;
    };
    index: number;
}

/**
 * AnswerCard Component
 * Displays a single answer review card
 */
export const AnswerCard: React.FC<AnswerCardProps> = ({ answer, index }) => {
    const [showExplanation, setShowExplanation] = useState(false);

    return (
        <Box className="bg-white rounded-xl p-4 mb-3">
            {/* Question */}
            <Box className="flex items-start mb-3">
                <Box
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mr-2 bg-gray-100"
                >
                    <Text
                        className="text-sm font-bold text-gray-600"
                    >
                        {index + 1}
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

            {/* Conditional Rendering based on answer status */}
            {!answer.userAnswer ? (
                /* Case: Unanswered */
                <Box
                    className="p-3 rounded-lg bg-gray-100 border-l-3 border-gray-400 mb-2"
                >
                    <Text className="text-xs text-gray-600 mb-1">Đáp án đúng (Bạn chưa trả lời):</Text>
                    <Text
                        className="text-sm font-bold text-gray-800"
                    >
                        {answer.correctAnswer}
                    </Text>
                </Box>
            ) : answer.isCorrect ? (
                /* Case: Correct Answer */
                <Box
                    className="p-3 rounded-lg bg-green-50 border-l-3 border-green-500 mb-2"
                >
                    <Text className="text-xs text-green-700 mb-1">Câu trả lời của bạn (Chính xác):</Text>
                    <Text
                        className="text-sm font-bold text-green-800"
                    >
                        {answer.userAnswer}
                    </Text>
                </Box>
            ) : (
                /* Case: Wrong Answer */
                <>
                    <Box
                        className="p-3 rounded-lg bg-red-50 border-l-3 border-red-500 mb-2"
                    >
                        <Text className="text-xs text-red-700 mb-1">Câu trả lời của bạn (Sai):</Text>
                        <Text
                            className="text-sm font-medium text-red-800"
                        >
                            {answer.userAnswer}
                        </Text>
                    </Box>

                    <Box
                        className="p-3 rounded-lg bg-blue-50 border-l-3 border-blue-500 mb-2"
                    >
                        <Text className="text-xs text-blue-700 mb-1">Đáp án đúng:</Text>
                        <Text
                            className="text-sm font-bold text-blue-800"
                        >
                            {answer.correctAnswer}
                        </Text>
                    </Box>
                </>
            )}

            {/* Explanation Section */}
            {answer.explanation && (
                <Box className="mt-2">
                    <Box
                        className="flex items-center justify-between p-2 bg-orange-50 rounded-lg cursor-pointer transition-colors active:bg-orange-100"
                        onClick={() => setShowExplanation(!showExplanation)}
                    >
                        <Box className="flex items-center text-orange-600">
                            <Lightbulb size={16} className="mr-2" />
                            <Text className="text-xs font-bold uppercase tracking-wider">Xem giải thích</Text>
                        </Box>
                        {showExplanation ? <ChevronUp size={16} className="text-orange-400" /> : <ChevronDown size={16} className="text-orange-400" />}
                    </Box>

                    {showExplanation && (
                        <Box className="mt-2 p-3 bg-white border border-orange-100 rounded-lg animate-in fade-in slide-in-from-top-1 duration-200">
                            <Text className="text-xs text-gray-700 leading-relaxed whitespace-pre-line italic">
                                {answer.explanation}
                            </Text>
                        </Box>
                    )}
                </Box>
            )}
        </Box>
    );
};
