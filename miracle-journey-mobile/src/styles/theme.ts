/**
 * Centralized Theme Constants for Miracle Journey App
 * Following React Native styling best practices
 */

// Color Palette - Miracle Journey spiritual theme
export const COLORS = {
  // Primary Colors - Deep cosmic purple
  primary: "#6B46C1", // Deep purple for spiritual wisdom
  primaryDark: "#553C9A",
  primaryLight: "#8B5CF6",

  // Secondary Colors - Mystical indigo
  secondary: "#4338CA", // Indigo for cosmic connection
  secondaryDark: "#3730A3",
  secondaryLight: "#6366F1",

  // Accent Colors
  accent: "#F59E0B", // Warm gold for enlightenment
  accentDark: "#D97706",
  accentLight: "#FBBF24",

  // Background Colors - Deep cosmic night
  background: "#0F0A1A", // Almost black for deep space feeling
  backgroundSecondary: "#1A0F2E", // Dark purple undertone
  backgroundTertiary: "#2D1B4E", // Medium dark purple
  card: "#1F1532", // Slightly lighter than background
  cardSecondary: "rgba(139, 92, 246, 0.08)", // Subtle purple glow

  // Surface Colors
  surface: "#1E1B4B", // Dark surface color
  surfaceSecondary: "rgba(107, 70, 193, 0.12)", // Primary color with low opacity
  surfaceTertiary: "#2A1F42", // Purple-tinted surface

  // Text Colors
  text: "#F8FAFC", // Near white for primary text
  textSecondary: "#CBD5E1", // Light gray for secondary text
  textTertiary: "#9CA3AF", // Lighter text color
  textInverse: "#0F0A1A", // Dark text for light backgrounds

  // Border Colors
  border: "#312E81", // Border color
  borderSecondary: "rgba(107, 70, 193, 0.3)", // Primary color border

  // Status Colors
  success: "#10B981", // Emerald green
  successDark: "#059669",
  error: "#EF4444", // Red
  errorDark: "#DC2626",
  warning: "#F59E0B", // Amber (matching accent)
  warningDark: "#D97706",
  disabled: "#4B5563", // Gray for disabled state
  info: "#3B82F6", // Blue
  infoDark: "#2563EB",

  // Transparency variations
  overlay: "rgba(15, 10, 26, 0.8)", // Dark overlay with background tint
  overlayLight: "rgba(15, 10, 26, 0.6)",
  overlayDark: "rgba(15, 10, 26, 0.9)",

  // Gradients (as tuples for LinearGradient)
  gradientPrimary: ["#6B46C1", "#4338CA"] as const,
  gradientSecondary: ["#6B46C1", "#4338CA"] as const,
  gradientAccent: ["#F59E0B", "#D97706"] as const,
  gradientMystic: ["#4C1D95", "#7C3AED", "#A855F7"] as const, // New mystical gradient
};

// Spacing System (in pixels)
export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Typography Scale
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  xxxxl: 36,
};

export const FONT_WEIGHTS = {
  light: "300" as const,
  normal: "400" as const,
  medium: "500" as const,
  semiBold: "600" as const,
  bold: "700" as const,
  extraBold: "800" as const,
};

export const LINE_HEIGHTS = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
  xxl: 36,
  xxxl: 42,
};

// Border Radius
export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 50,
  circle: 9999,
};

// Shadow Elevations
export const ELEVATIONS = {
  none: 0,
  low: 2,
  medium: 4,
  high: 8,
  highest: 16,
};

// Component Sizes
export const SIZES = {
  button: {
    small: {
      height: 32,
      paddingHorizontal: 12,
      fontSize: FONT_SIZES.sm,
    },
    medium: {
      height: 44,
      paddingHorizontal: 16,
      fontSize: FONT_SIZES.md,
    },
    large: {
      height: 52,
      paddingHorizontal: 24,
      fontSize: FONT_SIZES.lg,
    },
  },
  input: {
    height: 44,
    paddingHorizontal: 16,
    fontSize: FONT_SIZES.md,
  },
  tabBar: {
    height: 60,
    paddingVertical: 5,
  },
};

// Animation Durations
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
};

// Opacity Values
export const OPACITY = {
  disabled: 0.3,
  inactive: 0.5,
  overlay: 0.8,
  subtle: 0.1,
  medium: 0.2,
  high: 0.4,
};

// Layout Constants
export const LAYOUT = {
  headerHeight: 44,
  tabBarHeight: 49,
  bottomSafeArea: 34, // iOS bottom safe area
  containerPadding: SPACING.md,
  sectionSpacing: SPACING.xl,
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  largeDesktop: 1440,
};

// Container max widths for responsive design
export const CONTAINER_WIDTHS = {
  mobile: "100%",
  tablet: 768,
  desktop: 1024,
  largeDesktop: 1200,
};

// Layout Constants with responsive values
export const RESPONSIVE_LAYOUT = {
  // Container padding based on screen size
  containerPadding: {
    mobile: SPACING.md,
    tablet: SPACING.lg,
    desktop: SPACING.xl,
    largeDesktop: SPACING.xxl,
  },
  // Content max width for readability
  contentMaxWidth: {
    mobile: "100%",
    tablet: 700,
    desktop: 900,
    largeDesktop: 1000,
  },
  // Grid gaps
  gridGap: {
    mobile: SPACING.md,
    tablet: SPACING.lg,
    desktop: SPACING.xl,
  },
  // Card widths in grid
  cardWidth: {
    mobile: "48%", // 2 columns on mobile
    tablet: "31%", // 3 columns on tablet
    desktop: "23%", // 4 columns on desktop
  },
};

// Default Theme Object
export const theme = {
  colors: COLORS,
  spacing: SPACING,
  typography: {
    sizes: FONT_SIZES,
    weights: FONT_WEIGHTS,
    lineHeights: LINE_HEIGHTS,
  },
  borderRadius: BORDER_RADIUS,
  elevations: ELEVATIONS,
  sizes: SIZES,
  animation: ANIMATION,
  opacity: OPACITY,
  layout: LAYOUT,
  breakpoints: BREAKPOINTS,
  containerWidths: CONTAINER_WIDTHS,
  responsiveLayout: RESPONSIVE_LAYOUT,
};

export type Theme = typeof theme;
