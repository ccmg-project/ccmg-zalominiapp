import { TopicItem } from '@/types/TopicItem';

/**
 * Default mock topics cho development
 */
export const DEFAULT_TOPICS: TopicItem[] = [
    { id: '1', number: '01', title: 'Chủ đề cơ số 1', status: 'learning', courseType: 'basic' },
    { id: '2', number: '02', title: 'Chủ đề cơ số 2', status: 'learning', courseType: 'basic' },
    { id: '3', number: '03', title: 'Chủ đề cơ số 3', status: 'completed', courseType: 'basic' },
    { id: '4', number: '04', title: 'Chủ đề cơ số 4', status: 'completed', courseType: 'basic' },
    { id: '5', number: '05', title: 'Chủ đề cơ số 5', status: 'not-started', courseType: 'basic' },
];
