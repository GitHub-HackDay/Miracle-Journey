/**
 * Responsive Utilities for Miracle Journey App
 * Handles responsive design patterns across web, tablet, and mobile
 */

import { Dimensions, Platform, StyleSheet } from "react-native";
import { BREAKPOINTS, CONTAINER_WIDTHS, RESPONSIVE_LAYOUT } from "./theme";

// Get current screen dimensions
export const getScreenDimensions = () => {
  const { width, height } = Dimensions.get("window");
  return { width, height };
};

// Determine current breakpoint
export const getCurrentBreakpoint = () => {
  const { width } = getScreenDimensions();

  if (width >= BREAKPOINTS.largeDesktop) return "largeDesktop";
  if (width >= BREAKPOINTS.desktop) return "desktop";
  if (width >= BREAKPOINTS.tablet) return "tablet";
  return "mobile";
};

// Check if current platform is web
export const isWeb = () => Platform.OS === "web";

// Responsive value function
export const responsive = <T>(values: {
  mobile?: T;
  tablet?: T;
  desktop?: T;
  largeDesktop?: T;
}): T => {
  const breakpoint = getCurrentBreakpoint();

  // Return the most specific value available
  if (values[breakpoint] !== undefined) return values[breakpoint]!;

  // Fallback logic
  switch (breakpoint) {
    case "largeDesktop":
      return values.desktop ?? values.tablet ?? values.mobile!;
    case "desktop":
      return values.tablet ?? values.mobile!;
    case "tablet":
      return values.mobile!;
    default:
      return values.mobile!;
  }
};

// Get responsive container width
export const getContainerWidth = () => {
  const breakpoint = getCurrentBreakpoint();
  return CONTAINER_WIDTHS[breakpoint];
};

// Get responsive padding
export const getResponsivePadding = () => {
  const breakpoint = getCurrentBreakpoint();
  return RESPONSIVE_LAYOUT.containerPadding[breakpoint];
};

// Get responsive content max width
export const getContentMaxWidth = () => {
  const breakpoint = getCurrentBreakpoint();
  return RESPONSIVE_LAYOUT.contentMaxWidth[breakpoint];
};

// Get responsive grid gap
export const getGridGap = () => {
  const breakpoint = getCurrentBreakpoint();
  const gridGaps = RESPONSIVE_LAYOUT.gridGap as any;
  return gridGaps[breakpoint] || gridGaps.mobile;
};

// Calculate responsive card width for grid layouts
export const getCardWidth = (columns: number = 2) => {
  const { width } = getScreenDimensions();
  const padding = getResponsivePadding();
  const gap = getGridGap();

  const availableWidth = width - padding * 2;
  const totalGapWidth = gap * (columns - 1);
  const cardWidth = (availableWidth - totalGapWidth) / columns;

  return Math.floor(cardWidth);
};

// Responsive grid columns based on screen size
export const getGridColumns = (itemMinWidth: number = 280) => {
  const { width } = getScreenDimensions();
  const padding = getResponsivePadding();
  const gap = getGridGap();

  const availableWidth = width - padding * 2;
  const columns = Math.floor((availableWidth + gap) / (itemMinWidth + gap));

  return Math.max(1, columns);
};

// Create responsive styles object
export const createResponsiveStyles = () => {
  const breakpoint = getCurrentBreakpoint();
  const containerWidth = getContainerWidth();
  const contentMaxWidth = getContentMaxWidth();
  const padding = getResponsivePadding();

  return StyleSheet.create({
    // Main container styles
    responsiveContainer: {
      flex: 1,
      width: "100%",
      maxWidth: typeof containerWidth === "number" ? containerWidth : undefined,
      alignSelf: "center",
    },

    // Content wrapper with max width for readability
    responsiveContent: {
      width: "100%",
      maxWidth:
        typeof contentMaxWidth === "number" ? contentMaxWidth : undefined,
      alignSelf: "center",
      paddingHorizontal: padding,
    },

    // Responsive grid container
    responsiveGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: responsive({
        mobile: "space-between",
        tablet: "flex-start",
        desktop: "flex-start",
      }) as any,
      gap: getGridGap(),
    },

    // Responsive card in grid
    responsiveCard: {
      width: responsive({
        mobile: "48%",
        tablet: "31%",
        desktop: "23%",
      }) as any,
      marginBottom: getGridGap(),
    },

    // Responsive text alignment
    responsiveTextCenter: {
      textAlign: responsive({
        mobile: "center",
        tablet: "center",
        desktop: "center",
      }) as any,
    },

    // Responsive margins
    responsiveMargin: {
      marginHorizontal: responsive({
        mobile: 0,
        tablet: 16,
        desktop: 32,
      }),
    },

    // Web-specific container
    webContainer: {
      ...(isWeb() && {
        maxWidth: "100vw" as any,
        overflowX: "hidden" as any,
      }),
    },

    // Web-specific scroll view
    webScrollView: {
      ...(isWeb() && {
        maxHeight: "100vh" as any,
        overflowY: "auto" as any,
      }),
    },
  });
};

// Hook for responsive utilities (if using React hooks)
export const useResponsive = () => {
  const screenDimensions = getScreenDimensions();
  const breakpoint = getCurrentBreakpoint();
  const styles = createResponsiveStyles();

  return {
    screenDimensions,
    breakpoint,
    isWeb: isWeb(),
    responsive,
    getContainerWidth,
    getResponsivePadding,
    getContentMaxWidth,
    getGridGap,
    getCardWidth,
    getGridColumns,
    styles,
  };
};

// Media query-like utility for web
export const mediaQuery = (breakpoint: keyof typeof BREAKPOINTS) => {
  if (!isWeb()) return {};

  const minWidth = BREAKPOINTS[breakpoint];
  return {
    [`@media (min-width: ${minWidth}px)`]: {
      // This would work with react-native-web
    },
  };
};

export default {
  responsive,
  getCurrentBreakpoint,
  getScreenDimensions,
  isWeb,
  getContainerWidth,
  getResponsivePadding,
  getContentMaxWidth,
  getGridGap,
  getCardWidth,
  getGridColumns,
  createResponsiveStyles,
  useResponsive,
  mediaQuery,
};
