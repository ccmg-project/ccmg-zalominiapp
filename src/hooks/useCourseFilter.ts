import { useMemo } from 'react';
import { TopicItem } from '@/types/TopicItem';

/**
 * Custom hook for filtering courses
 * Follows SRP - Single responsibility: filter logic
 * Follows DIP - Depends on abstraction (TopicItem interface)
 */
export const useCourseFilter = (
    courses: TopicItem[],
    activeTab: 'basic' | 'advanced',
    searchQuery: string
): TopicItem[] => {
    return useMemo(() => {
        return courses.filter((course) => {
            const matchesTab = course.courseType === activeTab;
            const matchesSearch = searchQuery === '' ||
                course.title.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesTab && matchesSearch;
        });
    }, [courses, activeTab, searchQuery]);
};
