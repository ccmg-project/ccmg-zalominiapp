import React, { useMemo } from 'react';
import { Box, Text } from 'zmp-ui';
import { Trophy, Star, Target, MessageCircle } from 'lucide-react';
import { FEEDBACK_MESSAGES } from '@/constants/feedbackMessages';

interface ScoreCardProps {
    percentage: number;
    score: number;
    totalQuestions: number;
    isPassed: boolean;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({
    percentage
}) => {
    const feedback = useMemo(() => {
        let messages: string[] = [];
        let color = "";
        let bgColor = "";
        let icon = null;

        if (percentage >= 90) {
            messages = FEEDBACK_MESSAGES.EXCELLENT;
            color = "text-yellow-600";
            bgColor = "bg-yellow-50";
            icon = <Trophy className="text-yellow-500 mb-2" size={40} />;
        } else if (percentage >= 70) {
            messages = FEEDBACK_MESSAGES.GOOD;
            color = "text-green-600";
            bgColor = "bg-green-50";
            icon = <Star className="text-green-500 mb-2" size={40} />;
        } else if (percentage >= 50) {
            messages = FEEDBACK_MESSAGES.AVERAGE;
            color = "text-blue-600";
            bgColor = "bg-blue-50";
            icon = <Target className="text-blue-500 mb-2" size={40} />;
        } else {
            messages = FEEDBACK_MESSAGES.POOR;
            color = "text-orange-600";
            bgColor = "bg-orange-50";
            icon = <MessageCircle className="text-orange-500 mb-2" size={40} />;
        }

        // Randomly pick a message from the available array
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];

        return { message: randomMessage, color, bgColor, icon };
    }, [percentage]);

    return (
        <Box
            className={`rounded-2xl p-6 mb-4 text-center flex flex-col items-center shadow-sm border border-transparent ${feedback.bgColor}`}
        >
            <Text
                className={`text-6xl font-black mb-2 ${feedback.color}`}
            >
                {percentage}%
            </Text>
            <Text className="text-lg font-bold text-gray-900 mb-2">
                Kết quả bài thi
            </Text>
            <Box className="px-4">
                <Text
                    className={`text-sm font-semibold leading-relaxed ${feedback.color}`}
                >
                    {feedback.message}
                </Text>
            </Box>
        </Box>
    );
};
