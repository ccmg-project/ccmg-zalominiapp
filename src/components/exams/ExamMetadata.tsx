import React from 'react';
import { Box, Text } from 'zmp-ui';
import { Clock, FileText } from 'lucide-react';

interface ExamMetadataProps {
    durationMinutes: number;
    questionCount: number;
}

/**
 * ExamMetadata Component
 * Displays exam metadata: duration and question count
 */
export const ExamMetadata: React.FC<ExamMetadataProps> = ({
    durationMinutes,
    questionCount
}) => {
    return (
        <Box className="space-y-3 mb-6">
            {/* Duration */}
            <Box
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#C7D8E6]"
            >
                <Box className="w-6 h-6 flex items-center justify-center">
                    <Clock size={20} className="text-white" />
                </Box>
                <Text className="text-gray-700 font-medium">
                    Thời gian: {durationMinutes} phút
                </Text>
            </Box>

            {/* Question Count */}
            <Box
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#C7D8E6]"
            >
                <Box className="w-6 h-6 flex items-center justify-center">
                    <FileText size={20} className="text-white" />
                </Box>
                <Text className="text-gray-700 font-medium">
                    Số lượng {questionCount} câu hỏi
                </Text>
            </Box>
        </Box>
    );
};
