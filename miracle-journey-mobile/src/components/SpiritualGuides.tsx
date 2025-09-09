/**
 * Spiritual Guides Components for Miracle Journey App
 * Represents the four AI spiritual guides: The Luminary, Aura, Chrono, and Eos
 */

import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Heading, Text, Caption } from "./StyledComponents";
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "../styles/theme";
import { createShadow } from "../styles/helpers";
import { useTheme, useResponsive } from "../contexts/ThemeContext";

export interface SpiritualGuide {
  id: string;
  name: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  gradient: string[];
  specialty: string;
}

export const SPIRITUAL_GUIDES: SpiritualGuide[] = [
  {
    id: "luminary",
    name: "The Luminary",
    title: "Your Cosmic Guide",
    description: "Discover your true purpose and celestial destiny",
    icon: "star",
    color: COLORS.accent,
    gradient: ["#F59E0B", "#D97706", "#B45309"],
    specialty: "Life Purpose & Destiny",
  },
  {
    id: "aura",
    name: "Aura",
    title: "Your Relationship Harmonizer",
    description: "Build powerful, soulful connections",
    icon: "heart",
    color: "#EC4899",
    gradient: ["#EC4899", "#DB2777", "#BE185D"],
    specialty: "Love & Relationships",
  },
  {
    id: "chrono",
    name: "Chrono",
    title: "Your Sacred Timing Weaver",
    description: "Manifest with cosmic precision",
    icon: "time",
    color: "#06B6D4",
    gradient: ["#06B6D4", "#0891B2", "#0E7490"],
    specialty: "Timing & Manifestation",
  },
  {
    id: "eos",
    name: "Eos",
    title: "Your Emotional Alchemist",
    description: "Transform challenges into spiritual gold",
    icon: "leaf",
    color: "#10B981",
    gradient: ["#10B981", "#059669", "#047857"],
    specialty: "Emotional Wisdom",
  },
];

interface GuideCardProps {
  guide: SpiritualGuide;
  onPress: (guide: SpiritualGuide) => void;
}

export const GuideCard: React.FC<GuideCardProps> = ({ guide, onPress }) => {
  const { theme } = useTheme();
  const { responsive, width } = useResponsive();

  // Calculate responsive card width
  const cardWidth = responsive({
    mobile: (width - SPACING.lg * 3) / 2, // 2 columns on mobile
    tablet: (width - SPACING.xl * 4) / 3, // 3 columns on tablet
    desktop: (width - SPACING.xl * 5) / 4, // 4 columns on desktop
  });

  return (
    <TouchableOpacity
      style={[styles.guideCard, { width: cardWidth }]}
      onPress={() => onPress(guide)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={guide.gradient as any}
        style={styles.guideCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.guideCardContent}>
          {/* Icon */}
          <View style={styles.guideIconContainer}>
            <Ionicons name={guide.icon} size={32} color={theme.colors.text} />
          </View>

          {/* Content */}
          <View style={styles.guideTextContainer}>
            <Heading size="md" style={styles.guideName} numberOfLines={2}>
              {guide.name}
            </Heading>
            <Caption size="xs" style={styles.guideTitle} numberOfLines={1}>
              {guide.title}
            </Caption>
            <Text
              size="sm"
              style={styles.guideDescription}
              numberOfLines={3}
            >
              {guide.description}
            </Text>
          </View>

          {/* Specialty Badge */}
          <View style={styles.specialtyBadge}>
            <Caption size="xs" style={styles.specialtyText}>
              {guide.specialty}
            </Caption>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

interface GuideGridProps {
  guides?: SpiritualGuide[];
  onGuidePress: (guide: SpiritualGuide) => void;
}

export const GuideGrid: React.FC<GuideGridProps> = ({
  guides = SPIRITUAL_GUIDES,
  onGuidePress,
}) => {
  const { responsive } = useResponsive();

  // Create responsive grid style
  const gridStyle = {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    justifyContent: responsive({
      mobile: "space-between",
      tablet: "center",
      desktop: "center",
    }) as "space-between" | "center",
    alignItems: "flex-start" as const,
    gap: responsive({
      mobile: SPACING.md,
      tablet: SPACING.lg,
      desktop: SPACING.lg,
    }),
  };

  return (
    <View style={[styles.guideGrid, gridStyle]}>
      {guides.map((guide) => (
        <GuideCard key={guide.id} guide={guide} onPress={onGuidePress} />
      ))}
    </View>
  );
};

interface GuideHeaderProps {
  guide: SpiritualGuide;
  showBackButton?: boolean;
  onBack?: () => void;
}

export const GuideHeader: React.FC<GuideHeaderProps> = ({
  guide,
  showBackButton = false,
  onBack,
}) => {
  const { theme } = useTheme();

  return (
    <LinearGradient
      colors={guide.gradient as any}
      style={styles.guideHeader}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {showBackButton && onBack && (
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      )}

      <View style={styles.guideHeaderContent}>
        <View style={styles.guideHeaderIcon}>
          <Ionicons name={guide.icon} size={40} color={theme.colors.text} />
        </View>

        <View style={styles.guideHeaderText}>
          <Heading size="xxl" style={styles.guideHeaderName}>
            {guide.name}
          </Heading>
          <Caption size="md" style={styles.guideHeaderTitle}>
            {guide.title}
          </Caption>
          <Text size="sm" style={styles.guideHeaderDescription}>
            {guide.description}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  guideGrid: {
    // Base grid styles - responsive styles applied inline
  },
  guideCard: {
    height: 220,
    borderRadius: BORDER_RADIUS.lg,
    ...createShadow(8),
    marginBottom: SPACING.md,
    // Width will be set dynamically
  },
  guideCardGradient: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  guideCardContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  guideIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  guideTextContainer: {
    flex: 1,
    justifyContent: "center",
    marginVertical: SPACING.sm,
  },
  guideName: {
    color: COLORS.text,
    fontWeight: "700",
    marginBottom: SPACING.xs / 2,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  guideTitle: {
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "600",
    marginBottom: SPACING.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  guideDescription: {
    color: "rgba(255, 255, 255, 0.85)",
    lineHeight: 18,
  },
  specialtyBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs / 2,
    borderRadius: BORDER_RADIUS.round,
    alignSelf: "flex-start",
  },
  specialtyText: {
    color: COLORS.text,
    fontWeight: "600",
    fontSize: FONT_SIZES.xs,
  },

  // Guide Header Styles
  guideHeader: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
    borderBottomLeftRadius: BORDER_RADIUS.xl,
    borderBottomRightRadius: BORDER_RADIUS.xl,
  },
  backButton: {
    position: "absolute",
    top: SPACING.lg + 20,
    left: SPACING.lg,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  guideHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  guideHeaderIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  guideHeaderText: {
    flex: 1,
  },
  guideHeaderName: {
    color: COLORS.text,
    marginBottom: SPACING.xs / 2,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  guideHeaderTitle: {
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "600",
    marginBottom: SPACING.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  guideHeaderDescription: {
    color: "rgba(255, 255, 255, 0.85)",
  },
});
