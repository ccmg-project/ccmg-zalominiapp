/**
 * Theme Index
 * Unified theme export combining all design tokens
 */

import { colors } from './colors';
import { typography } from './typography';
import { spacing, borderRadius, elevation, zIndex } from './spacing';
import { transition, icon } from './components';

/**
 * Complete Design System
 * Backward compatible with old designSystem import
 */
export const theme = {
    colors,
    typography,
    spacing,
    borderRadius,
    elevation,
    zIndex,
    transition,
    icon,
} as const;

// Named exports for granular imports
export { colors } from './colors';
export { typography } from './typography';
export { spacing, borderRadius, elevation, zIndex } from './spacing';
export { transition, icon } from './components';

// Default export
export default theme;

// Backward compatibility - export as designSystem
export const designSystem = theme;

// Type exports
export type Theme = typeof theme;
