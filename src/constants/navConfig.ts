import { designSystem } from './designSystem';
import { Icon } from 'zmp-ui';
import React from 'react';

export interface NavItem {
    key: string;
    label: string;
    icon: React.ComponentProps<typeof Icon>['icon'];
}

export const BOTTOM_NAV_ITEMS: NavItem[] = [
    {
        key: 'home',
        label: 'Trang chủ',
        icon: 'zi-home'
    },
    {
        key: 'courses',
        label: 'Bài học',
        icon: 'zi-more-grid'
    },
    {
        key: 'exam',
        label: 'Kiểm tra',
        icon: 'zi-check-circle'
    },
    {
        key: 'history',
        label: 'Tự luận',
        icon: 'zi-clock-1'
    },
    {
        key: 'account',
        label: 'Tài khoản',
        icon: 'zi-user'
    }
];

export const BOTTOM_NAV_STYLES = {
    container: {
        backgroundColor: designSystem.colors.bottomNav.background,
        borderTop: `1px solid ${designSystem.colors.bottomNav.border}`,
        boxShadow: designSystem.elevation.bottomNav,
        paddingBottom: 'env(safe-area-inset-bottom, 16px)',
        paddingTop: '8px',
        zIndex: 50,
    },
    item: {
        fontSize: designSystem.typography.bottomNavLabel.fontSize,
    }
};
