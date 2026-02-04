import React from 'react';
import { Box, Text } from 'zmp-ui';

interface ExamHeaderProps {
    title: string;
}

/**
 * ExamHeader Component
 * Simple header for exam pages
 */
export const ExamHeader: React.FC<ExamHeaderProps> = ({ title }) => {
    return (
        <Box className="sticky top-0 left-0 right-0 bg-white z-[999] flex items-center justify-center px-4 py-3 border-b border-gray-200 pt-16">
            <Text className="font-bold text-xl text-center">
                {title}
            </Text>
        </Box>
    );
};
