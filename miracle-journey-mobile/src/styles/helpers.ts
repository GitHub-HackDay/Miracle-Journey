/**
 * Cross-platform Style Helpers
 * Utilities for consistent styling across iOS and Android
 */

import { Platform, StyleSheet, TextStyle, ViewStyle } from "react-native";
import { COLORS, ELEVATIONS } from "./theme";

/**
 * Creates cross-platform shadow styles
 * @param elevation - Shadow elevation (0-16)
 * @param shadowColor - Shadow color (defaults to black)
 * @param shadowOpacity - Shadow opacity (iOS only)
 * @param shadowRadius - Shadow blur radius (iOS only)
 * @param shadowOffset - Shadow offset (iOS only)
 */
export function createShadow(
  elevation: number = 2,
  shadowColor: string = "#000",
  shadowOpacity: number = 0.2,
  shadowRadius?: number,
  shadowOffset?: { height: number; width: number }
): ViewStyle {
  return Platform.select({
    ios: {
      shadowColor,
      shadowOpacity,
      shadowRadius: shadowRadius ?? elevation * 0.5,
      shadowOffset: shadowOffset ?? { height: elevation * 0.5, width: 0 },
    },
    android: {
      elevation,
    },
  }) as ViewStyle;
}

/**
 * Creates button styles with platform-specific adjustments
 */
export function createButtonStyles(
  backgroundColor: string = COLORS.primary,
  textColor: string = COLORS.text
) {
  return StyleSheet.create({
    button: {
      backgroundColor,
      borderRadius: 8,
      paddingHorizontal: 16,
      justifyContent: "center" as const,
      alignItems: "center" as const,
      ...createShadow(2),
      ...Platform.select({
        ios: {
          paddingVertical: 14,
        },
        android: {
          paddingVertical: 12,
        },
      }),
    },
    buttonText: {
      color: textColor,
      fontWeight: "600" as const,
      textAlign: "center" as const,
      ...Platform.select({
        ios: {
          fontSize: 16,
        },
        android: {
          fontSize: 14,
        },
      }),
    },
  });
}

/**
 * Creates input field styles with platform-specific adjustments
 */
export function createInputStyles(
  backgroundColor: string = COLORS.card,
  textColor: string = COLORS.text,
  borderColor: string = COLORS.border
) {
  return StyleSheet.create({
    input: {
      backgroundColor,
      color: textColor,
      borderWidth: 1,
      borderColor,
      borderRadius: 8,
      paddingHorizontal: 16,
      fontSize: 16,
      ...Platform.select({
        ios: {
          paddingVertical: 14,
          height: 48,
        },
        android: {
          paddingVertical: 12,
          height: 44,
        },
      }),
    },
    inputFocused: {
      borderColor: COLORS.primary,
      ...createShadow(1, COLORS.primary, 0.3),
    },
  });
}

/**
 * Creates card styles with consistent shadow and border radius
 */
export function createCardStyles(
  backgroundColor: string = COLORS.card,
  elevation: number = 2
) {
  return StyleSheet.create({
    card: {
      backgroundColor,
      borderRadius: 12,
      padding: 16,
      ...createShadow(elevation),
    },
    cardHeader: {
      flexDirection: "row" as const,
      alignItems: "center" as const,
      marginBottom: 12,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: "600" as const,
      color: COLORS.text,
    },
    cardContent: {
      flex: 1,
    },
  });
}

/**
 * Creates header styles with platform-specific safe area handling
 */
export function createHeaderStyles() {
  return StyleSheet.create({
    header: {
      backgroundColor: COLORS.background,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
      ...Platform.select({
        ios: {
          paddingTop: 44, // Status bar height
          height: 88,
        },
        android: {
          paddingTop: 24, // Status bar height
          height: 68,
        },
      }),
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: "600" as const,
      color: COLORS.text,
      textAlign: "center" as const,
    },
  });
}

/**
 * Creates modal styles with platform-specific behavior
 */
export function createModalStyles() {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: COLORS.overlay,
      justifyContent: "center" as const,
      alignItems: "center" as const,
    },
    modalContent: {
      backgroundColor: COLORS.background,
      borderRadius: 16,
      padding: 24,
      margin: 20,
      maxHeight: "80%",
      width: "90%",
      ...createShadow(8),
    },
    modalHeader: {
      flexDirection: "row" as const,
      justifyContent: "space-between" as const,
      alignItems: "center" as const,
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "600" as const,
      color: COLORS.text,
    },
  });
}

/**
 * Platform-specific text styles
 */
export function createTextStyles(): { [key: string]: TextStyle } {
  const baseStyles = {
    color: COLORS.text,
    ...Platform.select({
      ios: {
        fontFamily: "System",
      },
      android: {
        fontFamily: "Roboto",
      },
    }),
  };

  return StyleSheet.create({
    h1: {
      ...baseStyles,
      fontSize: 32,
      fontWeight: "700" as const,
      lineHeight: 40,
    },
    h2: {
      ...baseStyles,
      fontSize: 28,
      fontWeight: "700" as const,
      lineHeight: 36,
    },
    h3: {
      ...baseStyles,
      fontSize: 24,
      fontWeight: "600" as const,
      lineHeight: 32,
    },
    h4: {
      ...baseStyles,
      fontSize: 20,
      fontWeight: "600" as const,
      lineHeight: 28,
    },
    body: {
      ...baseStyles,
      fontSize: 16,
      fontWeight: "400" as const,
      lineHeight: 24,
    },
    bodyLarge: {
      ...baseStyles,
      fontSize: 18,
      fontWeight: "400" as const,
      lineHeight: 28,
    },
    bodySmall: {
      ...baseStyles,
      fontSize: 14,
      fontWeight: "400" as const,
      lineHeight: 20,
    },
    caption: {
      ...baseStyles,
      fontSize: 12,
      fontWeight: "400" as const,
      lineHeight: 16,
      color: COLORS.textSecondary,
    },
  });
}

/**
 * Responsive helper to get different values based on screen size
 */
export function responsive<T>(mobile: T, tablet?: T, desktop?: T) {
  return {
    mobile,
    tablet: tablet ?? mobile,
    desktop: desktop ?? tablet ?? mobile,
  };
}

/**
 * Helper to create consistent spacing
 */
export function spacing(...values: number[]): ViewStyle {
  if (values.length === 1) {
    return {
      margin: values[0],
    };
  }
  if (values.length === 2) {
    return {
      marginVertical: values[0],
      marginHorizontal: values[1],
    };
  }
  if (values.length === 4) {
    return {
      marginTop: values[0],
      marginRight: values[1],
      marginBottom: values[2],
      marginLeft: values[3],
    };
  }
  return {};
}

/**
 * Helper to create consistent padding
 */
export function padding(...values: number[]): ViewStyle {
  if (values.length === 1) {
    return {
      padding: values[0],
    };
  }
  if (values.length === 2) {
    return {
      paddingVertical: values[0],
      paddingHorizontal: values[1],
    };
  }
  if (values.length === 4) {
    return {
      paddingTop: values[0],
      paddingRight: values[1],
      paddingBottom: values[2],
      paddingLeft: values[3],
    };
  }
  return {};
}

/**
 * Creates consistent list item styles
 */
export function createListItemStyles() {
  return StyleSheet.create({
    listItem: {
      flexDirection: "row" as const,
      alignItems: "center" as const,
      padding: 16,
      backgroundColor: COLORS.card,
      borderRadius: 8,
      marginBottom: 8,
    },
    listItemContent: {
      flex: 1,
      marginLeft: 12,
    },
    listItemTitle: {
      fontSize: 16,
      fontWeight: "600" as const,
      color: COLORS.text,
      marginBottom: 4,
    },
    listItemSubtitle: {
      fontSize: 14,
      color: COLORS.textSecondary,
    },
    listItemAction: {
      marginLeft: 12,
    },
  });
}
