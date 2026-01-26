/**
 * Transition Tokens
 * Animation and transition values
 */

export const transition = {
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
} as const;

/**
 * Icon Sizes
 */
export const icon = {
    small: 20,
    medium: 24,
    large: 28,
    bottomNav: 24,
    drawer: 24,
} as const;

export type Transition = typeof transition;
export type Icon = typeof icon;
