import React from 'react';
import { Box, Text, Icon } from 'zmp-ui';
import { useNavigate } from 'react-router-dom';

interface ExamHeaderProps {
    title: string;
    showBack?: boolean;
    onBack?: () => void;
}

/**
 * ExamHeader Component
 * Simple header for exam pages, optionally with a back button
 */
export const ExamHeader: React.FC<ExamHeaderProps> = ({ title, showBack, onBack }) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            navigate(-1);
        }
    };

    return (
        <Box className="sticky top-0 left-0 right-0 bg-white z-[999] flex items-center justify-center px-4 py-3 border-b border-gray-200 pt-16">
            {showBack && (
                <Box
                    className="absolute left-4 cursor-pointer p-2 -ml-2"
                    onClick={handleBack}
                >
                    <Icon icon="zi-arrow-left" className="text-2xl text-gray-800" />
                </Box>
            )}
            <Text className="font-bold text-xl text-center truncate px-8">
                {title}
            </Text>
        </Box>
    );
};
