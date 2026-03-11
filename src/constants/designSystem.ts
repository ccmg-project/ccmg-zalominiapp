/**
 * Design System Tokens
 * Centralized design constants for consistent styling across the app
 */

export const designSystem = {
  // Icon Sizes
  icon: {
    bottomNav: 24, // 24x24px for bottom navigation icons
    drawer: 24,
    small: 20,
    medium: 24,
    large: 28,
  },

  // Typography
  typography: {
    bottomNavLabel: {
      fontSize: "11px", // 11.0 from spec
      fontWeightSelected: 600, // w600 when selected
      fontWeightUnselected: 400, // w400 when unselected
    },
    heading: {
      fontSize: "18px",
      fontWeight: 700,
    },
    body: {
      fontSize: "15px",
      fontWeight: 400,
    },
    caption: {
      fontSize: "13px",
      fontWeight: 400,
    },
  },

  // Colors
  colors: {
    // Bottom Navigation
    bottomNav: {
      background: "#FFFFFF",
      selectedIcon: "#2F5D8A",
      unselectedIcon: "#94A3B8",
      selectedLabel: "#2F5D8A",
      unselectedLabel: "#64748B",
      border: "#F1F5F9",
    },

    // Drawer
    drawer: {
      background: "#FFFFFF",
      headerBorder: "#E2E8F0",
      itemBackground: "#FFFFFF",
      itemBackgroundHover: "#F8FAFC",
    },

    // Brand Tokens
    brand: {
      primary: "#202244", // Deep Navy (Title, Primary Text)
      secondary: "#4A708B", // Steel Blue (Caption, Secondary)
      accent: "#C8D9E6", // Sky Blue (Icon BG, Border)
      background: "#EEF5FA", // App Background

      // Component Specific (Premium Vibe)
      card: {
        background: "#FFFFFF",
        numberBg: "#E8F1F8",
        numberText: "#5B8DB8",
        shadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
      },
      answer: {
        unselectedBg: "#FFFFFF",
        unselectedBorder: "#F1F5F9",
        unselectedCircle: "#C8D9E6",
        selectedBg: "#EEF5FA",
        selectedBorder: "#1E3A8A",
        selectedText: "#1E3A8A",
        selectedCircle: "#1E3A8A",
      },
      announcement: {
        background: "#FFF0D6",
        border: "#FFEDD5", // orange-100
        icon: "#EA580C", // orange-600
        text: "#431407", // orange-950
      },
    },

    // General Semantic Colors
    primary: "#006AF5",
    secondary: "#00D68F",
    success: "#00D68F",
    error: "#EF4444",
    warning: "#F59E0B",

    // Grays (Slate Scale)
    gray: {
      50: "#F8FAFC",
      100: "#F1F5F9",
      200: "#E2E8F0",
      300: "#CBD5E1",
      400: "#94A3B8",
      500: "#64748B",
      600: "#475569",
      700: "#334155",
      800: "#1E293B",
      900: "#0F172A",
    },

    // Backgrounds
    background: {
      primary: "#FFFFFF",
      secondary: "#EEF5FA",
      tertiary: "#F8FAFC",
    },

    // Text
    text: {
      primary: "#202244",
      secondary: "#545454",
      tertiary: "#4A708B",
      muted: "#94A3B8",
      white: "#FFFFFF",
    },
  },

  // Spacing
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
  },

  // Elevation (Shadows)
  elevation: {
    none: "none",
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    bottomNav: "0 -2px 10px 0 rgba(0, 0, 0, 0.08)", // Elevation 8.0 equivalent
  },

  // Border Radius
  borderRadius: {
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "20px",
    full: "9999px",
  },

  // Status Colors (for learning progress)
  status: {
    learning: {
      bg: "#E3F2FD",
      text: "#2196F3",
    },
    completed: {
      bg: "#E8F5E9",
      text: "#4CAF50",
    },
    notStarted: {
      bg: "#FFEBEE",
      text: "#F44336",
    },
  },

  // Font Families
  fonts: {
    primary:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Menlo, Monaco, "Courier New", monospace',
  },

  // Transitions
  transition: {
    fast: "150ms",
    normal: "200ms",
    slow: "300ms",
  },

  // Z-index Scale
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
} as const;

// Type exports for TypeScript
export type DesignSystem = typeof designSystem;
export type IconSize = keyof typeof designSystem.icon;
export type ColorKey = keyof typeof designSystem.colors;
