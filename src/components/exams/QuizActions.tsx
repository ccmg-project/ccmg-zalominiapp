import React, { useState } from 'react';
import { Box, Button, Text } from 'zmp-ui';

interface QuizActionsProps {
    progress: { answered: number; total: number };
    isSubmitting: boolean;
    isFinished: boolean;
    onSubmit: () => Promise<void>;
}

/**
 * QuizActions Component
 * Submit button with confirmation dialog
 */
export const QuizActions: React.FC<QuizActionsProps> = ({
    progress,
    isSubmitting,
    isFinished,
    onSubmit
}) => {
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);

    const handleSubmitClick = () => {
        if (progress.answered < progress.total) {
            setShowConfirmDialog(true);
        } else {
            handleConfirm();
        }
    };

    const handleConfirm = async () => {
        setShowConfirmDialog(false);
        await onSubmit();
    };

    if (isFinished) {
        return null;
    }

    return (
        <>
            {/* Submit Button */}
            <Box
                className="fixed bottom-0 left-0 right-0 p-4 border-t bg-white"
                style={{ paddingBottom: '80px' }}
            >
                <Button
                    fullWidth
                    onClick={handleSubmitClick}
                    disabled={isSubmitting}
                    style={{
                        backgroundColor: isSubmitting ? '#9CA3AF' : '#3B82F6',
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                        padding: '12px',
                        borderRadius: '12px'
                    }}
                >
                    {isSubmitting ? 'Đang nộp bài...' : 'Nộp bài'}
                </Button>
            </Box>

            {/* Confirmation Dialog */}
            {showConfirmDialog && (
                <Box
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] px-4"
                    onClick={() => setShowConfirmDialog(false)}
                >
                    <Box
                        className="bg-white rounded-2xl p-6 max-w-sm w-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Text className="text-lg font-bold text-gray-900 mb-2">
                            Xác nhận nộp bài
                        </Text>
                        <Text className="text-sm text-gray-600 mb-4">
                            Bạn đã trả lời {progress.answered}/{progress.total} câu hỏi.
                            {progress.answered < progress.total && (
                                <span className="text-orange-600 font-medium">
                                    {' '}Còn {progress.total - progress.answered} câu chưa làm.
                                </span>
                            )}
                            {' '}Bạn có chắc chắn muốn nộp bài?
                        </Text>

                        <Box className="flex gap-3">
                            <Button
                                fullWidth
                                onClick={() => setShowConfirmDialog(false)}
                                style={{
                                    backgroundColor: '#F3F4F6',
                                    color: '#374151',
                                    fontWeight: 'bold',
                                    padding: '10px',
                                    borderRadius: '8px'
                                }}
                            >
                                Hủy
                            </Button>
                            <Button
                                fullWidth
                                onClick={handleConfirm}
                                style={{
                                    backgroundColor: '#3B82F6',
                                    color: '#FFFFFF',
                                    fontWeight: 'bold',
                                    padding: '10px',
                                    borderRadius: '8px'
                                }}
                            >
                                Nộp bài
                            </Button>
                        </Box>
                    </Box>
                </Box>
            )}
        </>
    );
};
