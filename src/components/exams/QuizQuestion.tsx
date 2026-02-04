import React, { useMemo } from 'react';
import { Box, Text } from 'zmp-ui';
import { IQuestion } from '@/types/Exam';

interface QuizQuestionProps {
    question: IQuestion;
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
    // Generate answer options with shuffling
    const answerOptions = useMemo(() => {
        const options = [
            { key: 'A', text: question.answers.A },
            { key: 'B', text: question.answers.B },
            { key: 'C', text: question.answers.C },
            { key: 'D', text: question.answers.D }
        ];

        // Shuffle to randomize order
        return options.sort(() => Math.random() - 0.5);
    }, [question.answers]);

    const handleSelect = (optionKey: string) => {
        if (!isFinished) {
            onSelectAnswer(question.id, optionKey);
        }
    };

    const getOptionStyle = (optionKey: string) => {
        if (!isFinished) {
            return selectedAnswer === optionKey ? 'selected' : 'default';
        }

        // After submission, show correct/incorrect
        if (optionKey === question.correctIndex) {
            return 'correct';
        }
        if (selectedAnswer === optionKey && selectedAnswer !== question.correctIndex) {
            return 'incorrect';
        }
        return 'default';
    };

    return (
        <Box className="mb-4 bg-white rounded-lg p-4 shadow-sm">
            {/* Question Number & Content */}
            <Box className="mb-3">
                <Text className="font-semibold text-gray-700 mb-2">
                    Câu {questionNumber}
                </Text>
                <Text className="text-gray-900">{question.content}</Text>
            </Box>

            {/* Answer Options */}
            <Box className="space-y-2">
                {answerOptions.map((option) => {
                    const style = getOptionStyle(option.key);
                    const isSelected = selectedAnswer === option.key;
                    const isCorrect = option.key === question.correctIndex;
                    const isIncorrect = isFinished && isSelected && !isCorrect;

                    return (
                        <Box
                            key={option.key}
                            onClick={() => handleSelect(option.key)}
                            className={`
                                p-3 rounded-lg border-2 cursor-pointer transition-all
                                ${style === 'selected' ? 'border-blue-500 bg-blue-50' : ''}
                                ${style === 'correct' ? 'border-green-500 bg-green-50' : ''}
                                ${style === 'incorrect' ? 'border-red-500 bg-red-50' : ''}
                                ${style === 'default' ? 'border-gray-200 hover:border-gray-300' : ''}
                                ${isFinished ? 'cursor-default' : ''}
                            `}
                        >
                            <Box className="flex items-start">
                                <Text className={`
                                    font-semibold mr-2 min-w-[24px]
                                    ${isCorrect && isFinished ? 'text-green-600' : ''}
                                    ${isIncorrect ? 'text-red-600' : ''}
                                    ${isSelected && !isFinished ? 'text-blue-600' : 'text-gray-600'}
                                `}>
                                    {option.key}.
                                </Text>
                                <Text className={`
                                    flex-1
                                    ${isCorrect && isFinished ? 'text-green-700' : ''}
                                    ${isIncorrect ? 'text-red-700' : ''}
                                    ${isSelected && !isFinished ? 'text-blue-700' : 'text-gray-700'}
                                `}>
                                    {option.text}
                                </Text>
                            </Box>
                        </Box>
                    );
                })}
            </Box>

            {/* Explanation (shown after submission) */}
            {isFinished && question.explanation && (
                <Box className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <Text className="text-sm font-semibold text-gray-700 mb-1">Giải thích:</Text>
                    <Text className="text-sm text-gray-600">{question.explanation}</Text>
                </Box>
            )}
        </Box>
    );
};
