import React from 'react';
import { Box, Text } from 'zmp-ui';
import { TopicItem } from '@/types/TopicItem';
import { StatusBadge, StatusType } from '@/components/common';

interface TopicCardProps {
    topic: TopicItem;
    onClick?: (topicId: string) => void;
}

const TopicCard: React.FC<TopicCardProps> = ({ topic, onClick }) => {
    return (
        <Box
            className="flex items-center justify-between p-4 rounded-2xl cursor-pointer active:opacity-80"
            style={{ backgroundColor: '#F8F9FA' }}
            onClick={() => onClick?.(topic.id)}
        >
            {/* Left: Number and Title */}
            <Box className="flex items-center space-x-4">
                <Text
                    className="font-bold text-[18px]"
                    style={{ color: '#BDBDBD', minWidth: '30px' }}
                >
                    {topic.number}
                </Text>
                <Text className="font-medium text-[15px]" style={{ color: '#000000' }}>
                    {topic.title}
                </Text>
            </Box>

            {/* Right: Status Badge */}
            <StatusBadge status={topic.status as StatusType} />
        </Box>
    );
};

export default TopicCard;
