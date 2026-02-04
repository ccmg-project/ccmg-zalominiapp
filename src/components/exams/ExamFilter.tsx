import React from 'react';
import { Box } from 'zmp-ui';

interface ExamFilterProps {
    sortBy: 'all' | 'latest';
    onSortChange: (sort: 'all' | 'latest') => void;
}

/**
 * ExamFilter Component
 * Filter and sort controls for exam list
 */
export const ExamFilter: React.FC<ExamFilterProps> = ({
    sortBy,
    onSortChange
}) => {
    return (
        <Box className="flex justify-between items-center mb-3">
            <Box className="text-sm font-semibold text-gray-900">
                Tất cả đề kiểm tra
            </Box>

            <Box className="flex gap-2">
                <button
                    onClick={() => onSortChange('all')}
                    className="text-xs px-2 py-1"
                    style={{
                        color: sortBy === 'all' ? '#007AFF' : '#8E8E93',
                        fontWeight: sortBy === 'all' ? 600 : 400
                    }}
                >
                    Tất cả
                </button>

                <Box style={{ color: '#8E8E93' }}>•</Box>

                <button
                    onClick={() => onSortChange('latest')}
                    className="text-xs px-2 py-1"
                    style={{
                        color: sortBy === 'latest' ? '#007AFF' : '#8E8E93',
                        fontWeight: sortBy === 'latest' ? 600 : 400
                    }}
                >
                    Sắp xếp: Mới nhất
                </button>
            </Box>
        </Box>
    );
};
