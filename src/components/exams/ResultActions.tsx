import React from 'react';
import { Box, Button } from 'zmp-ui';

interface ResultActionsProps {
    examId: string;
    onBackToList: () => void;
    onRetry: () => void;
}

/**
 * ResultActions Component
 * Bottom action buttons for result page
 */
export const ResultActions: React.FC<ResultActionsProps> = ({
    onBackToList,
    onRetry
}) => {
    return (
        <Box
            className="fixed bottom-[14px] left-0 right-0 p-4 border-t bg-white"
            style={{ paddingBottom: '80px' }}
        >
            <Box className="flex gap-3">
                <Button
                    fullWidth
                    onClick={onBackToList}
                    style={{
                        backgroundColor: '#F3F4F6',
                        color: '#374151',
                        fontWeight: 'bold',
                        padding: '12px',
                        borderRadius: '12px'
                    }}
                >
                    Danh sách đề thi
                </Button>
                <Button
                    fullWidth
                    onClick={onRetry}
                    style={{
                        backgroundColor: '#3B82F6',
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                        padding: '12px',
                        borderRadius: '12px'
                    }}
                >
                    Làm lại
                </Button>
            </Box>
        </Box>
    );
};
