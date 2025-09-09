/**
 * ResponsiveContainer Component
 * A container component that provides responsive layout with proper centering
 */

import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { useResponsive } from "../contexts/ThemeContext";
import { SPACING } from "../styles/theme";

interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "full";
  padding?: boolean;
  center?: boolean;
  style?: any;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  maxWidth = "lg",
  padding = true,
  center = true,
  style,
}) => {
  const { responsive, width } = useResponsive();

  const maxWidthValue = responsive({
    mobile: maxWidth === "full" ? "100%" : width,
    tablet:
      maxWidth === "sm"
        ? 600
        : maxWidth === "md"
        ? 800
        : maxWidth === "lg"
        ? 1000
        : maxWidth === "xl"
        ? 1200
        : "100%",
    desktop:
      maxWidth === "sm"
        ? 600
        : maxWidth === "md"
        ? 800
        : maxWidth === "lg"
        ? 1000
        : maxWidth === "xl"
        ? 1200
        : "100%",
  });

  const containerPadding = padding
    ? responsive({
        mobile: SPACING.md,
        tablet: SPACING.lg,
        desktop: SPACING.xl,
      })
    : 0;

  const containerStyle = [
    styles.container,
    {
      maxWidth: maxWidthValue,
      paddingHorizontal: containerPadding,
      alignSelf: center ? "center" : "stretch",
    },
    Platform.OS === "web" && {
      minHeight: "100vh" as any,
      overflow: "hidden",
    },
    style,
  ];

  return <View style={containerStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
  },
  webContainer: {},
});

export default ResponsiveContainer;
