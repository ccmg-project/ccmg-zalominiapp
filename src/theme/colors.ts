/**
 * Color Tokens
 * All color values used in the application
 */

export const colors = {
    // Primary Colors
    primary: '#006AF5',
    secondary: '#00D68F',

    // Status Colors
    success: '#00D68F',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#006AF5',

    // Gray Scale
    gray: {
        50: '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
    },

    // Background Colors
    background: {
        primary: '#FFFFFF',
        secondary: '#F8FAFC',
        tertiary: '#F1F5F9',
    },

    // Bottom Navigation
    bottomNav: {
        background: '#FFFFFF',
        selectedIcon: '#006AF5',
        unselectedIcon: '#94A3B8',
        selectedLabel: '#006AF5',
        unselectedLabel: '#64748B',
        border: '#F1F5F9',
    },

    // Drawer
    drawer: {
        background: '#FFFFFF',
        headerBorder: '#E2E8F0',
        itemBackground: '#FFFFFF',
        itemBackgroundHover: '#F8FAFC',
    },

    // Status (Learning Progress)
    status: {
        learning: {
            bg: '#E3F2FD',
            text: '#2196F3'
        },
        completed: {
            bg: '#E8F5E9',
            text: '#4CAF50'
        },
        notStarted: {
            bg: '#FFEBEE',
            text: '#F44336'
        }
    },
} as const;

export type Colors = typeof colors;
