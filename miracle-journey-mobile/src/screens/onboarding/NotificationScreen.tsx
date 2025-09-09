import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Switch,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Text, Button } from "../../components/StyledComponents";
import { COLORS, SPACING, FONT_SIZES } from "../../styles/theme";
import * as Notifications from "expo-notifications";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useOnboardingStore } from "../../contexts/OnboardingStore";
import AsyncStorage from "@react-native-async-storage/async-storage";

type OnboardingStackParamList = {
  Preferences: undefined;
  Main: { screen: string };
};

type NotificationScreenNavigationProp = StackNavigationProp<
  OnboardingStackParamList,
  "Main"
>;

const NotificationScreen = () => {
  const navigation = useNavigation<NotificationScreenNavigationProp>();
  const { setNotifTime } = useOnboardingStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    checkNotificationPermission();
  }, []);

  const checkNotificationPermission = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setNotificationsEnabled(status === "granted");
  };

  const toggleNotifications = async () => {
    if (!notificationsEnabled) {
      const { status } = await Notifications.requestPermissionsAsync();
      setNotificationsEnabled(status === "granted");
    } else {
      setNotificationsEnabled(false);
    }
  };

  const handleContinue = async () => {
    try {
      await AsyncStorage.setItem("@onboarding_completed", "true");
      navigation.replace("Main", { screen: "Home" });
    } catch (error) {
      console.error("Error completing onboarding:", error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>🔔</Text>
        </View>

        <Text style={styles.title}>Enable Notifications</Text>
        <Text style={styles.subtitle}>
          Get daily insights, horoscope updates, and personalized guidance
        </Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingTitle}>Daily Notifications</Text>
            <Text style={styles.settingDescription}>
              {notificationsEnabled ? "Enabled" : "Disabled"}
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.background}
          />
        </View>

        {notificationsEnabled && (
          <View style={styles.timePickerContainer}>
            <Text style={styles.timeLabel}>Preferred Time</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => {
                // For now, just set a default time
                const defaultTime = new Date();
                defaultTime.setHours(8, 0, 0, 0); // 8:00 AM
                setTime(defaultTime);
                setNotifTime(defaultTime.toISOString());
              }}
            >
              <Text style={styles.timeText}>
                {time.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
              <Text style={styles.timeHint}>
                Tap to set time (8:00 AM default)
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleContinue}
          variant="primary"
          style={styles.button}
        />
        <TouchableOpacity style={styles.skipButton} onPress={handleContinue}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    paddingTop: SPACING.xxl,
    alignItems: "center",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(124, 77, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  emoji: {
    fontSize: 36,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: "center",
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    lineHeight: 24,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.lg,
    width: "100%",
    marginBottom: SPACING.lg,
  },
  settingTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.xxs,
  },
  settingDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  timePickerContainer: {
    width: "100%",
    marginBottom: SPACING.xl,
  },
  timeLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    paddingLeft: SPACING.xs,
  },
  timeButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.lg,
  },
  timeText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    fontWeight: "600",
  },
  timeHint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "center",
  },
  button: {
    width: "100%",
    marginBottom: 16,
  },
  skipButton: {
    padding: SPACING.sm,
  },
  skipText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
});

export default NotificationScreen;
