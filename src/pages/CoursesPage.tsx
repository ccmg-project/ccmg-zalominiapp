import { useState } from "react";
import { Page, Box } from "zmp-ui";
import { BottomNav } from "@/components/navigation";
import { TabSwitch, Tab, EmptyState } from "@/components/common";
import { TopicCard } from "@/components/topic";
import { CourseHeader } from "@/components/sections";
import { MOCK_COURSES } from "@/constants/courseData";
import { useCourseFilter } from "@/hooks/useCourseFilter";

const COURSE_TABS: Tab[] = [
    { key: 'basic', label: 'Cơ sở' },
    { key: 'advanced', label: 'Chuyên Môn' }
];

/**
 * CoursesPage Component
 * Refactored to follow SOLID principles:
 * - SRP: Delegates responsibilities to specialized components
 * - OCP: Uses composable components that can be extended
 * - DIP: Depends on abstractions (hooks, interfaces)
 */
const CoursesPage = () => {
    const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');
    const [searchQuery, setSearchQuery] = useState('');

    // Use custom hook for filtering (SRP - separate concern)
    const filteredCourses = useCourseFilter(MOCK_COURSES, activeTab, searchQuery);

    const handleCourseClick = (id: string) => {
        console.log('Course clicked:', id);
        // TODO: Navigate to course detail page
    };

    return (
        <Page className="bg-white relative flex flex-col h-screen">
            {/* Header with animated search */}
            <CourseHeader
                title="Chủ Đề Của Tôi"
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
            />

            {/* Scrollable Content Area */}
            <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar px-4 pt-4">
                {/* Tabs Interface */}
                <TabSwitch
                    tabs={COURSE_TABS}
                    activeTab={activeTab}
                    onChange={(key) => setActiveTab(key as 'basic' | 'advanced')}
                />

                {/* Course List */}
                <Box className="space-y-3">
                    {filteredCourses.length > 0 ? (
                        filteredCourses.map((course) => (
                            <TopicCard
                                key={course.id}
                                topic={course}
                                onClick={handleCourseClick}
                            />
                        ))
                    ) : (
                        <EmptyState message="Không tìm thấy khóa học nào" />
                    )}
                </Box>
            </Box>

            {/* Bottom Navigation */}
            <BottomNav />
        </Page>
    );
};

export default CoursesPage;
