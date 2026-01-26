/**
 * Typography Tokens
 * Font sizes, weights, and line heights
 */

export const typography = {
    // Font Families
    fonts: {
        primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        mono: 'Menlo, Monaco, "Courier New", monospace'
    },

    // Font Sizes
    fontSize: {
        xs: '11px',
        sm: '13px',
        base: '15px',
        lg: '18px',
        xl: '20px',
        '2xl': '24px',
        '3xl': '30px',
    },

    // Font Weights
    fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
    },

    // Line Heights
    lineHeight: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },

    // Specific Component Typography
    bottomNavLabel: {
        fontSize: '11px',
        fontWeightSelected: 600,
        fontWeightUnselected: 400,
    },

    heading: {
        fontSize: '18px',
        fontWeight: 700,
    },

    body: {
        fontSize: '15px',
        fontWeight: 400,
    },

    caption: {
        fontSize: '13px',
        fontWeight: 400,
    },
} as const;

export type Typography = typeof typography;
