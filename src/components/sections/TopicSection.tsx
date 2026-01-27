import React, { useState } from 'react';
import { Box } from 'zmp-ui';
import { TopicItem } from '@/types/TopicItem';
import { DEFAULT_TOPICS } from '@/constants/topicData';
import { SectionHeader, TabSwitch, Tab } from '@/components/common';
import { TopicCard } from '../topic';

interface TopicSectionProps {
    topics?: TopicItem[];
    onViewAll?: () => void;
    onTopicClick?: (topicId: string) => void;
}

const TOPIC_TABS: Tab[] = [
    { key: 'basic', label: 'Cơ sở' },
    { key: 'advanced', label: 'Chuyên Môn' }
];

const TopicSection: React.FC<TopicSectionProps> = ({
    topics = DEFAULT_TOPICS,
    onViewAll,
    onTopicClick
}) => {
    const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');

    // Filter topics based on active tab
    const filteredTopics = topics.filter(topic => topic.courseType === activeTab);

    return (
        <Box className="mt-6 px-4 pb-10">
            {/* Header */}
            <SectionHeader
                title="Chủ Đề Của Tôi"
                actionText="Xem Thêm"
                onActionClick={onViewAll}
            />

            {/* Tabs Interface */}
            <TabSwitch
                tabs={TOPIC_TABS}
                activeTab={activeTab}
                onChange={(key) => setActiveTab(key as 'basic' | 'advanced')}
            />

            {/* Topic List */}
            <Box className="space-y-3">
                {filteredTopics.map((topic) => (
                    <TopicCard
                        key={topic.id}
                        topic={topic}
                        onClick={onTopicClick}
                    />
                ))}
            </Box>
        </Box>
    );
};

export default TopicSection;
