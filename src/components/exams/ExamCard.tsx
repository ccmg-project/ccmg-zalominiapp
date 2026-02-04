import React from 'react';
import { Box, Text } from 'zmp-ui';
import { IExamListItem } from '@/types/Exam';

interface ExamCardProps {
    exam: IExamListItem;
    index: number;
    onClick: () => void;
}

/**
 * ExamCard Component
 * Individual exam card display
 */
export const ExamCard: React.FC<ExamCardProps> = ({
    exam,
    index,
    onClick
}) => {
    return (
        <Box
            className="rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all active:scale-98"
            style={{ backgroundColor: '#FFFFFF' }}
            onClick={onClick}
        >
            {/* Exam Number */}
            <Box
                className="flex-shrink-0 flex items-center justify-center rounded-lg"
                style={{
                    width: '48px',
                    height: '48px',
                    backgroundColor: '#E8F1F8',
                    color: '#5B8DB8',
                    fontSize: '18px',
                    fontWeight: 'bold'
                }}
            >
                {String(index + 1).padStart(2, '0')}
            </Box>

            {/* Exam Info */}
            <Box className="flex-1">
                <Box className="text-sm font-semibold text-gray-900 mb-1">
                    {exam.name}
                </Box>
                <Box className="text-xs text-gray-500">
                    {exam.questionCount} câu hỏi • {exam.durationMinutes} phút
                </Box>
            </Box>

            {/* Status Badge */}
            <Box
                className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium"
                style={{
                    backgroundColor: exam.isCompleted ? '#B8D4E6' : '#6B7280',
                    color: exam.isCompleted ? '#1E3A5F' : '#FFFFFF'
                }}
            >
                {exam.isCompleted ? 'Đã làm' : 'Chưa làm'}
            </Box>
        </Box>
    );
};
