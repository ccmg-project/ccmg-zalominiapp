import React from 'react';
import { Box, Text } from 'zmp-ui';
import { TopicItem } from '@/types/TopicItem';
import { StatusBadge, StatusType } from '@/components/common';

interface TopicCardProps {
    topic: TopicItem;
    index: number; // Thêm prop index
    onClick?: (topicId: string) => void;
}

const TopicCard: React.FC<TopicCardProps> = ({ topic, index, onClick }) => {
    return (
        <Box
            className="flex items-center justify-between p-4 rounded-2xl cursor-pointer active:opacity-80"
            style={{ backgroundColor: '#F8F9FA' }}
            onClick={() => onClick?.(topic.id)}
        >
            <Box className="flex items-center space-x-4">
                {/* Hiển thị số thứ tự tự động (index + 1) */}
                <Text
                    className="font-bold text-[18px]"
                    style={{ color: '#BDBDBD', minWidth: '30px' }}
                >
                    {index + 1}
                </Text>
                
                <Text className="font-medium text-[15px]" style={{ color: '#000000' }}>
                    {topic.topicName}
                </Text>
            </Box>

            <StatusBadge status={topic.status as StatusType} />
        </Box>
    );
};

export default TopicCard;
