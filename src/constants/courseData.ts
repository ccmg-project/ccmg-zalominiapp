import { TopicItem } from '@/types/TopicItem';

/**
 * Mock courses data for Courses page
 */
export const MOCK_COURSES: TopicItem[] = [
    { id: '1', number: '01', title: 'Chủ đề cơ số 1', status: 'learning', courseType: 'basic' },
    { id: '2', number: '02', title: 'Chủ đề cơ số 2', status: 'learning', courseType: 'basic' },
    { id: '3', number: '03', title: 'Chủ đề cơ số 3', status: 'completed', courseType: 'basic' },
    { id: '4', number: '04', title: 'Chủ đề cơ số 4', status: 'completed', courseType: 'basic' },
    { id: '5', number: '05', title: 'Chủ đề cơ số 5', status: 'not-started', courseType: 'basic' },
    { id: '6', number: '06', title: 'Chủ đề cơ số 6', status: 'not-started', courseType: 'basic' },
    { id: '7', number: '07', title: 'Chủ đề cơ số 7', status: 'not-started', courseType: 'basic' },
    { id: '8', number: '08', title: 'Chủ đề cơ số 8', status: 'not-started', courseType: 'basic' },

    // Advanced courses
    { id: '9', number: '01', title: 'Chủ đề chuyên môn 1', status: 'learning', courseType: 'advanced' },
    { id: '10', number: '02', title: 'Chủ đề chuyên môn 2', status: 'completed', courseType: 'advanced' },
    { id: '11', number: '03', title: 'Chủ đề chuyên môn 3', status: 'not-started', courseType: 'advanced' },
    { id: '12', number: '04', title: 'Chủ đề chuyên môn 4', status: 'not-started', courseType: 'advanced' },
];
