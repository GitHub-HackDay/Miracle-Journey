import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import { useNotifications } from "../contexts/NotificationContext";
import { useTheme, useResponsive } from "../contexts/ThemeContext";
import {
  Heading,
  Text,
  Caption,
  Card,
  Button,
  Container,
  IconButton,
} from "../components/StyledComponents";
import { GuideGrid, SpiritualGuide } from "../components/SpiritualGuides";
import { flexStyles } from "../styles/common";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../styles/theme";
import { createShadow } from "../styles/helpers";

const HomeScreen: React.FC = () => {
  // Mock user for development
  const mockUser = { name: "Guest User" };
  const { permissionStatus, requestPermission } = useNotifications();
  const { theme } = useTheme();
  const responsiveUtils = useResponsive();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Memoize styles for performance
  const styles = useMemo(
    () => createStyles(theme, responsiveUtils.responsive),
    [theme, responsiveUtils.responsive]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleNotificationSetup = async () => {
    if (permissionStatus === "undetermined" || permissionStatus === "denied") {
      const granted = await requestPermission();
      if (granted) {
        Alert.alert(
          "Notifications Enabled",
          "You'll now receive daily horoscopes and planetary updates!"
        );
      } else {
        Alert.alert(
          "Permissions Needed",
          "Please enable notifications in Settings to receive your daily horoscope."
        );
      }
    }
  };

  const handleGuidePress = (guide: SpiritualGuide) => {
    Alert.alert(
      `Connect with ${guide.name}`,
      `You're about to start a session with ${
        guide.name
      }, ${guide.title.toLowerCase()}. This guide specializes in ${guide.specialty.toLowerCase()}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Connect",
          onPress: () => {
            // TODO: Navigate to chat screen with selected guide
            console.log(`Starting session with ${guide.name}`);
          },
        },
      ]
    );
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={theme.colors.gradientPrimary}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          style={
            Platform.OS === "web" ? { maxHeight: "100vh" as any } : undefined
          }
        >
          {/* Main Content Container */}
          <View style={styles.contentContainer}>
            {/* Welcome Section */}
            <View style={styles.welcomeSection}>
              <Heading size="xxxl" style={styles.greeting}>
                Welcome to Your Spiritual Journey
              </Heading>
              <Caption size="lg" style={styles.subtitle}>
                {getGreeting()}, {mockUser?.name?.split(" ")[0] || "Starseeker"}
              </Caption>
              <Text size="md" style={styles.welcomeDescription}>
                Unlock your inner wisdom with personalized AI guides powered by
                Vedic astrology
              </Text>
            </View>

            {/* Notification Setup Card */}
            {(permissionStatus === "undetermined" ||
              permissionStatus === "denied") && (
              <Card variant="elevated" style={styles.notificationCard}>
                <View style={[flexStyles.rowStart, styles.cardHeader]}>
                  <Ionicons
                    name="notifications-outline"
                    size={24}
                    color={theme.colors.primary}
                  />
                  <Heading size="lg" style={styles.cardTitle}>
                    Enable Cosmic Notifications
                  </Heading>
                </View>
                <Text style={styles.cardDescription}>
                  Receive daily insights, planetary updates, and guidance from
                  your spiritual guides
                </Text>
                <Button
                  title="Enable Guidance"
                  rightIcon="chevron-forward"
                  onPress={handleNotificationSetup}
                  style={styles.enableButton}
                />
              </Card>
            )}

            {/* Spiritual Guides Section */}
            <View style={styles.section}>
              <Heading size="xl" style={styles.sectionTitle}>
                Your Spiritual Team
              </Heading>
              <Text size="md" style={styles.sectionDescription}>
                Choose a guide to receive personalized wisdom tailored to your
                cosmic blueprint
              </Text>

              <GuideGrid onGuidePress={handleGuidePress} />
            </View>

            {/* Today's Cosmic Energy */}
            <View style={styles.section}>
              <Heading size="xl" style={styles.sectionTitle}>
                Today's Cosmic Energy
              </Heading>

              <Card variant="elevated" style={styles.cosmicCard}>
                <LinearGradient
                  colors={theme.colors.gradientMystic}
                  style={styles.cosmicCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.cosmicCardContent}>
                    <View
                      style={[
                        flexStyles.rowStart,
                        { marginBottom: SPACING.sm },
                      ]}
                    >
                      <Ionicons
                        name="planet"
                        size={28}
                        color={theme.colors.text}
                      />
                      <Heading size="lg" style={styles.cosmicCardTitle}>
                        Cosmic Alignment
                      </Heading>
                    </View>
                    <Text style={styles.cosmicCardText}>
                      The planets are aligned for transformation and growth.
                      Your guides are ready to help you navigate this powerful
                      energy.
                    </Text>
                    <TouchableOpacity style={styles.cosmicCardAction}>
                      <Caption style={styles.cosmicCardActionText}>
                        View Full Reading
                      </Caption>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={theme.colors.accent}
                      />
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </Card>
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
              <Heading size="xl" style={styles.sectionTitle}>
                Spiritual Tools
              </Heading>

              <View style={styles.actionsGrid}>
                <ActionButton
                  icon="calendar"
                  label="Birth Chart"
                  description="Your cosmic blueprint"
                  onPress={() => {}}
                  styles={styles}
                />
                <ActionButton
                  icon="moon"
                  label="Daily Horoscope"
                  description="Today's guidance"
                  onPress={() => {}}
                  styles={styles}
                />
                <ActionButton
                  icon="compass"
                  label="Life Path"
                  description="Your spiritual journey"
                  onPress={() => {}}
                  styles={styles}
                />
                <ActionButton
                  icon="flower"
                  label="Meditation"
                  description="Inner peace practice"
                  onPress={() => {}}
                  styles={styles}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

// Reusable ActionButton component

interface ActionButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description?: string;
  onPress: () => void;
  styles: any;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  label,
  description,
  onPress,
  styles,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <Ionicons name={icon} size={32} color={theme.colors.primary} />
      <Caption style={styles.actionLabel}>{label}</Caption>
      {description && (
        <Caption size="xs" style={styles.actionDescription}>
          {description}
        </Caption>
      )}
    </TouchableOpacity>
  );
};

// Dynamic styles function following best practices
const createStyles = (theme: any, responsive: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    gradient: {
      flex: 1,
    },
    scrollContent: {
      padding: responsive({
        mobile: SPACING.md,
        tablet: SPACING.lg,
        desktop: SPACING.xl,
      }),
      paddingBottom: SPACING.xl,
      minHeight: "100%",
    },
    contentContainer: {
      width: "100%",
      maxWidth: responsive({
        mobile: "100%",
        tablet: 800,
        desktop: 1000,
      }),
      alignSelf: "center",
    },
    welcomeSection: {
      marginBottom: SPACING.xl,
      alignItems: "center",
      textAlign: "center",
    },
    greeting: {
      marginBottom: SPACING.sm,
      textAlign: "center",
    },
    subtitle: {
      marginBottom: SPACING.sm,
      textAlign: "center",
    },
    welcomeDescription: {
      textAlign: "center",
      paddingHorizontal: SPACING.lg,
      lineHeight: 22,
    },
    notificationCard: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: theme.colors.borderSecondary,
      marginBottom: SPACING.xl,
    },
    cardHeader: {
      marginBottom: SPACING.sm,
    },
    cardTitle: {
      marginLeft: SPACING.sm,
      marginBottom: 0,
    },
    cardDescription: {
      marginBottom: SPACING.md,
      lineHeight: 20,
    },
    enableButton: {
      alignSelf: "flex-start",
    },
    section: {
      marginBottom: SPACING.xl,
    },
    sectionTitle: {
      marginBottom: SPACING.md,
    },
    sectionDescription: {
      marginBottom: SPACING.lg,
      color: theme.colors.textSecondary,
      textAlign: "center",
      paddingHorizontal: SPACING.lg,
      lineHeight: 22,
    },
    cosmicCard: {
      marginBottom: SPACING.md,
      padding: 0,
      overflow: "hidden",
    },
    cosmicCardGradient: {
      padding: SPACING.lg,
      borderRadius: BORDER_RADIUS.md,
    },
    cosmicCardContent: {
      // Content styling handled by gradient container
    },
    cosmicCardTitle: {
      color: theme.colors.text,
      marginLeft: SPACING.sm,
    },
    cosmicCardText: {
      color: "rgba(255, 255, 255, 0.9)",
      lineHeight: 20,
      marginBottom: SPACING.md,
    },
    cosmicCardAction: {
      flexDirection: "row",
      alignItems: "center",
    },
    cosmicCardActionText: {
      color: theme.colors.accent,
      fontWeight: "600",
      marginRight: SPACING.xs,
    },
    actionsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: responsive({
        mobile: "space-between",
        tablet: "center",
        desktop: "center",
      }),
      gap: responsive({
        mobile: SPACING.sm,
        tablet: SPACING.md,
        desktop: SPACING.lg,
      }),
    },
    actionButton: {
      width: responsive({
        mobile: "48%",
        tablet: "30%",
        desktop: "22%",
      }) as any,
      backgroundColor: theme.colors.cardSecondary,
      borderRadius: 12,
      padding: responsive({
        mobile: SPACING.md,
        tablet: SPACING.lg,
        desktop: SPACING.lg,
      }),
      alignItems: "center",
      marginBottom: SPACING.sm,
      ...createShadow(2),
    },
    actionLabel: {
      marginTop: SPACING.sm,
      textAlign: "center",
    },
    actionDescription: {
      marginTop: SPACING.xs / 2,
      textAlign: "center",
      color: theme.colors.textTertiary,
    },
  });

export default HomeScreen;
