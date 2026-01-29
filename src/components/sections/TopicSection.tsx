import React, { useState, useEffect, useMemo } from 'react';
import { Box, Spinner, Text } from 'zmp-ui';
import { TopicItem } from '@/types/TopicItem';
import { SectionHeader, TabSwitch, Tab } from '@/components/common';
import { TopicCard } from '../topic';
import { CourseService } from '@/services/courseService';

interface TopicSectionProps {
    onViewAll?: () => void;
    onTopicClick?: (topicId: string) => void;
}

// Dữ liệu "mồi" để Tabs hiện lên ngay lập tức
const INITIAL_TABS: Tab[] = [
    { key: 't4ASuree2HKs1P9WX3Vj', label: 'Cơ sở' },
    { key: 'FryRwT6o8pZn9iIRidK2', label: 'Chuyên môn' }
];

const TopicSection: React.FC<TopicSectionProps> = ({
    onViewAll,
    onTopicClick
}) => {
    const [dynamicTabs, setDynamicTabs] = useState<Tab[]>(INITIAL_TABS);
    const [activeTab, setActiveTab] = useState<string>(INITIAL_TABS[0].key);
    const [topics, setTopics] = useState<TopicItem[]>([]);
    const [loadingTopics, setLoadingTopics] = useState<boolean>(false);

    const courseService = useMemo(() => new CourseService(), []);

    // 1. Đồng bộ danh sách Khóa học (Tabs)
    useEffect(() => {
        const fetchTabs = async () => {
            try {
                const courses = await courseService.getAllCourse();
                const tabs: Tab[] = courses
                    .sort((a, b) => ((a.createdAt as any)?.seconds || 0) - ((b.createdAt as any)?.seconds || 0))
                    .map(course => ({
                        key: course.id,
                        label: course.courseName
                    }));

                if (tabs.length > 0) setDynamicTabs(tabs);
            } catch (error) {
                console.error("Lỗi đồng bộ danh mục:", error);
            }
        };
        fetchTabs();
    }, [courseService]);

    // 2. Fetch Topics dựa trên activeTab (ID khóa học)
    // Vì Topic là sub-collection: courses/{courseId}/topics
    useEffect(() => {
        const fetchTopics = async () => {
            if (!activeTab) return;
            setLoadingTopics(true);
            try {
                // Bạn cần thêm hàm này vào CourseService (xem hướng dẫn ở dưới)
                const data = await courseService.getTopicsByCourse(activeTab);
                setTopics(data);
            } catch (error) {
                console.error("Lỗi tải topics:", error);
            } finally {
                setLoadingTopics(false);
            }
        };
        fetchTopics();
    }, [activeTab, courseService]);

    return (
        <Box className="mt-6 px-4 pb-10">
            <SectionHeader
                title="Chủ Đề Của Tôi"
                actionText="Xem Thêm"
                onActionClick={onViewAll}
            />

            <Box className="mt-2">
                <TabSwitch
                    tabs={dynamicTabs}
                    activeTab={activeTab}
                    onChange={(id) => setActiveTab(id)}
                />
            </Box>

            <Box className="space-y-3 mt-4">
                {loadingTopics ? (
                    <Box className="text-center py-10 flex flex-col items-center">
                        <div style={{ transform: 'scale(0.8)' }}>
                            <Spinner />
                        </div>
                        <Text size="xxSmall" className="mt-2 text-gray-400">Đang tải chủ đề...</Text>
                    </Box>
                ) : topics.length > 0 ? (
                    topics.map((topic, index) => (
                        <TopicCard
                            key={topic.id}
                            topic={topic}
                            index={index}
                            onClick={onTopicClick}
                        />
                    ))
                ) : (
                    <Box className="text-center py-10">
                        <Text className="text-gray-400">Không tìm thấy bài học phù hợp</Text>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default TopicSection;