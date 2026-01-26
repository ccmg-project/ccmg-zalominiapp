import { MenuItem } from '@/types/MenuItem';

/**
 * Navigation menu items configuration
 * Centralized configuration cho NavigationDrawer
 */
export const NAVIGATION_MENU_ITEMS: MenuItem[] = [
    {
        icon: 'zi-home',
        title: 'Trang chủ',
        path: '/'
    },
    {
        icon: 'zi-bookmark',
        title: 'Flashcard',
        path: '/flashcard'
    },
    {
        icon: 'zi-note',
        title: 'Từ điển BĐS',
        path: '/dictionary'
    },
    {
        icon: 'zi-clock-1',
        title: 'Lịch sử làm bài',
        path: '/history'
    }
];
