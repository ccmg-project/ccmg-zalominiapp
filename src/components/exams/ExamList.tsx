import React from 'react';
import { Box, Text } from 'zmp-ui';
import { IExamListItem } from '@/types/Exam';
import { ExamCard } from './ExamCard';

interface ExamListProps {
    exams: IExamListItem[];
    onExamClick: (examId: string, courseId: string) => void;
    onExamHover?: (examId: string, courseId: string) => void;
}

/**
 * ExamList Component
 * Displays list of exam cards
 */
export const ExamList: React.FC<ExamListProps> = ({
    exams,
    onExamClick,
    onExamHover
}) => {
    if (exams.length === 0) {
        return (
            <Box className="text-center py-12">
                <Text className="text-gray-500">Chưa có đề thi nào</Text>
            </Box>
        );
    }

    return (
        <Box className="space-y-3">
            {exams.map((exam, index) => (
                <ExamCard
                    key={exam.id}
                    exam={exam}
                    index={index}
                    onClick={() => onExamClick(exam.id, exam.courseId)}
                    onMouseEnter={() => onExamHover && onExamHover(exam.id, exam.courseId)}
                />
            ))}
        </Box>
    );
};
