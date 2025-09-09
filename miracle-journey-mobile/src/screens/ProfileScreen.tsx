import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../styles/theme";
import { createShadow } from "../styles/helpers";

type RowVariant = "internal" | "external" | "doc" | "danger";

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();

  const openUrl = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else Alert.alert("Unavailable", "Cannot open this link right now.");
    } catch (e) {
      Alert.alert("Error", "Failed to open link.");
    }
  };

  const openSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (e) {
      Alert.alert("Unavailable", "Unable to open system settings.");
    }
  };

  const QuickActionChip = ({
    icon,
    label,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      style={styles.quickChip}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={16} color={COLORS.text} />
      <Text style={styles.quickChipText}>{label}</Text>
    </TouchableOpacity>
  );

  const CosmicHeader = () => (
    <LinearGradient
      colors={[COLORS.surfaceSecondary, COLORS.card, COLORS.background]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.headerGradient}
    >
      <View style={styles.headerTopRow}>
        <View style={styles.initialPill}>
          <Text style={styles.initialPillText}>MJ</Text>
        </View>
        <Text style={styles.headerTitle}>Settings</Text>
        <Ionicons name="star" size={18} color={COLORS.textTertiary} />
      </View>
      <Text style={styles.headerSubtitle}>
        Shape your journey • Vedic style
      </Text>
      <View style={styles.quickRow}>
        <QuickActionChip
          icon="planet"
          label="Birth Chart"
          onPress={() => navigation.navigate("BirthChart" as never)}
        />
        <QuickActionChip
          icon="notifications"
          label="Notifications"
          onPress={openSettings}
        />
      </View>
    </LinearGradient>
  );

  const Row = ({
    icon,
    title,
    onPress,
    variant = "internal",
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    onPress?: () => void;
    variant?: RowVariant;
  }) => (
    <View style={styles.rowCard}>
      <TouchableOpacity
        style={styles.row}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={styles.rowLeft}>
          <Ionicons
            name={icon}
            size={20}
            color={variant === "danger" ? "#ef4444" : COLORS.text}
          />
          <Text
            style={[
              styles.rowTitle,
              variant === "danger" && { color: "#ef4444" },
            ]}
          >
            {title}
          </Text>
        </View>
        {variant === "internal" && (
          <Ionicons
            name="chevron-forward"
            size={18}
            color={COLORS.textTertiary}
          />
        )}
        {variant === "external" && (
          <Ionicons name="open-outline" size={18} color={COLORS.textTertiary} />
        )}
        {variant === "doc" && (
          <View style={styles.docTag}>
            <Text style={styles.docTagText}>DOC</Text>
          </View>
        )}
        {variant === "danger" && (
          <Ionicons name="close-circle" size={18} color="#ef4444" />
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <CosmicHeader />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.groupLabel}>Your account</Text>
        <Row
          icon="person"
          title="Account details"
          onPress={() => (navigation as any).navigate("AccountDetails")}
        />
        <Row
          icon="create"
          title="My profile"
          onPress={() => navigation.navigate("BirthChart" as never)}
        />
        <Row
          icon="time"
          title="Review history"
          onPress={() =>
            Alert.alert("Coming Soon", "Review history will be available soon.")
          }
        />

        <Text style={[styles.groupLabel, { marginTop: SPACING.lg }]}>
          Guidance & preferences
        </Text>
        <Row
          icon="notifications"
          title="Notifications"
          onPress={openSettings}
        />
        <Row
          icon="heart"
          title="Follow us"
          onPress={() => openUrl("https://instagram.com/")}
          variant="external"
        />
        <Row
          icon="close-circle"
          title="How to cancel subscription"
          onPress={() => openUrl("https://support.apple.com/en-us/HT202039")}
          variant="external"
        />

        <Text style={[styles.groupLabel, { marginTop: SPACING.lg }]}>
          Support & legal
        </Text>
        <Row
          icon="headset"
          title="Contact us"
          onPress={() => openUrl("mailto:support@miraclejourney.app")}
          variant="external"
        />
        <Row
          icon="document-text"
          title="Terms of Service"
          onPress={() => openUrl("https://example.com/terms")}
          variant="doc"
        />
        <Row
          icon="document-text"
          title="Subscriptions Terms"
          onPress={() => openUrl("https://example.com/subscriptions-terms")}
          variant="doc"
        />
        <Row
          icon="lock-closed"
          title="Privacy Policy"
          onPress={() => openUrl("https://example.com/privacy")}
          variant="doc"
        />
        <Row
          icon="document-outline"
          title="Content Rules"
          onPress={() => openUrl("https://example.com/content-rules")}
          variant="doc"
        />
        <Row
          icon="chatbubbles-outline"
          title="Live Chat Rules"
          onPress={() => openUrl("https://example.com/live-chat-rules")}
          variant="doc"
        />

        <View style={styles.footerSpace} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: SPACING.xl },
  headerGradient: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomLeftRadius: BORDER_RADIUS.xl,
    borderBottomRightRadius: BORDER_RADIUS.xl,
    ...createShadow(8, COLORS.primary, 0.2),
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  initialPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSecondary,
  },
  initialPillText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: FONT_SIZES.sm,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "800",
  },
  headerSubtitle: {
    marginTop: SPACING.xs,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  quickRow: { flexDirection: "row", marginTop: SPACING.md },
  quickChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    marginRight: SPACING.sm,
  },
  quickChipText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  groupLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  rowCard: {
    backgroundColor: COLORS.card,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    ...createShadow(3, COLORS.primary, 0.12),
  },
  row: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center" },
  rowTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    marginLeft: SPACING.md,
  },
  docTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceSecondary,
  },
  docTagText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: "700",
  },
  footerSpace: { height: 32 },
});

export default ProfileScreen;
