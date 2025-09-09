/**
 * Common Flex Layout Styles
 * Reusable flexbox patterns for consistent layouts
 */

import { StyleSheet, ViewStyle } from "react-native";

export const flexStyles = StyleSheet.create({
  // Container Styles
  flex1: {
    flex: 1,
  },
  flexGrow: {
    flexGrow: 1,
  },
  flexShrink: {
    flexShrink: 1,
  },
  flexNone: {
    flex: 0,
  },

  // Direction Styles
  row: {
    flexDirection: "row",
  },
  column: {
    flexDirection: "column",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  columnReverse: {
    flexDirection: "column-reverse",
  },

  // Justify Content Styles
  justifyStart: {
    justifyContent: "flex-start",
  },
  justifyEnd: {
    justifyContent: "flex-end",
  },
  justifyCenter: {
    justifyContent: "center",
  },
  justifyBetween: {
    justifyContent: "space-between",
  },
  justifyAround: {
    justifyContent: "space-around",
  },
  justifyEvenly: {
    justifyContent: "space-evenly",
  },

  // Align Items Styles
  alignStart: {
    alignItems: "flex-start",
  },
  alignEnd: {
    alignItems: "flex-end",
  },
  alignCenter: {
    alignItems: "center",
  },
  alignStretch: {
    alignItems: "stretch",
  },
  alignBaseline: {
    alignItems: "baseline",
  },

  // Align Self Styles
  selfStart: {
    alignSelf: "flex-start",
  },
  selfEnd: {
    alignSelf: "flex-end",
  },
  selfCenter: {
    alignSelf: "center",
  },
  selfStretch: {
    alignSelf: "stretch",
  },
  selfBaseline: {
    alignSelf: "baseline",
  },

  // Wrap Styles
  wrap: {
    flexWrap: "wrap",
  },
  nowrap: {
    flexWrap: "nowrap",
  },
  wrapReverse: {
    flexWrap: "wrap-reverse",
  },

  // Common Combinations
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  rowCentered: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowAround: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  rowStart: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  rowEnd: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  columnCentered: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  columnBetween: {
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
  },
  columnStart: {
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  columnEnd: {
    flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: "center",
  },
});

// Position Styles
export const positionStyles = StyleSheet.create({
  relative: {
    position: "relative",
  },
  absolute: {
    position: "absolute",
  },
  absoluteFill: {
    ...StyleSheet.absoluteFillObject,
  },

  // Common absolute positions
  topLeft: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  topRight: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  bottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
  },
  bottomRight: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  topCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  bottomCenter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  centerLeft: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    justifyContent: "center",
  },
  centerRight: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    justifyContent: "center",
  },
});

// Common Layout Patterns
export const layoutStyles = StyleSheet.create({
  // Container patterns
  container: {
    flex: 1,
  },
  safeContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },

  // Card layouts
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardBody: {
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 12,
  },

  // List layouts
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  listItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  listItemAction: {
    marginLeft: 12,
  },

  // Grid layouts
  grid2: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridItem2: {
    width: "48%",
  },
  grid3: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridItem3: {
    width: "31%",
  },

  // Form layouts
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  formLabel: {
    marginBottom: 8,
  },
  formInput: {
    flex: 1,
  },
  formActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 24,
  },

  // Header layouts
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flex: 1,
    alignItems: "flex-start",
  },
  headerCenter: {
    flex: 2,
    alignItems: "center",
  },
  headerRight: {
    flex: 1,
    alignItems: "flex-end",
  },

  // Tab layouts
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#f8f9fa",
  },
  tabItem: {
    flex: 1,
    padding: 16,
    alignItems: "center",
  },

  // Modal layouts
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 24,
    margin: 20,
    maxHeight: "80%",
  },
});

// Spacing utilities (can be used with array syntax)
export const spacingStyles = StyleSheet.create({
  // Margins
  m0: { margin: 0 },
  m1: { margin: 4 },
  m2: { margin: 8 },
  m3: { margin: 12 },
  m4: { margin: 16 },
  m5: { margin: 20 },
  m6: { margin: 24 },
  m8: { margin: 32 },
  m10: { margin: 40 },
  m12: { margin: 48 },

  // Padding
  p0: { padding: 0 },
  p1: { padding: 4 },
  p2: { padding: 8 },
  p3: { padding: 12 },
  p4: { padding: 16 },
  p5: { padding: 20 },
  p6: { padding: 24 },
  p8: { padding: 32 },
  p10: { padding: 40 },
  p12: { padding: 48 },

  // Horizontal margins
  mx0: { marginHorizontal: 0 },
  mx1: { marginHorizontal: 4 },
  mx2: { marginHorizontal: 8 },
  mx3: { marginHorizontal: 12 },
  mx4: { marginHorizontal: 16 },
  mx5: { marginHorizontal: 20 },
  mx6: { marginHorizontal: 24 },

  // Vertical margins
  my0: { marginVertical: 0 },
  my1: { marginVertical: 4 },
  my2: { marginVertical: 8 },
  my3: { marginVertical: 12 },
  my4: { marginVertical: 16 },
  my5: { marginVertical: 20 },
  my6: { marginVertical: 24 },

  // Horizontal padding
  px0: { paddingHorizontal: 0 },
  px1: { paddingHorizontal: 4 },
  px2: { paddingHorizontal: 8 },
  px3: { paddingHorizontal: 12 },
  px4: { paddingHorizontal: 16 },
  px5: { paddingHorizontal: 20 },
  px6: { paddingHorizontal: 24 },

  // Vertical padding
  py0: { paddingVertical: 0 },
  py1: { paddingVertical: 4 },
  py2: { paddingVertical: 8 },
  py3: { paddingVertical: 12 },
  py4: { paddingVertical: 16 },
  py5: { paddingVertical: 20 },
  py6: { paddingVertical: 24 },
});

// Text alignment utilities
export const textStyles = StyleSheet.create({
  textLeft: { textAlign: "left" },
  textCenter: { textAlign: "center" },
  textRight: { textAlign: "right" },
  textJustify: { textAlign: "justify" },
});

// Helper function to combine multiple style arrays
export function combineStyles(
  ...styles: (ViewStyle | ViewStyle[] | undefined | false)[]
): ViewStyle[] {
  return styles.filter(Boolean).flat() as ViewStyle[];
}
