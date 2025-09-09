import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../styles/theme";
import { createShadow } from "../styles/helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthService, { AccountUser, Credentials } from "../services/AuthService";

const Row = ({ label, value }: { label: string; value?: string | null }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value} numberOfLines={1}>
      {value ?? "—"}
    </Text>
  </View>
);

const AccountDetailsScreen: React.FC = () => {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      // Attempt auto-login with a dev temp user if no token stored
      const stored = await AsyncStorage.getItem("mj_auth_tokens");
      let token: string | null = null;
      if (stored) {
        try {
          const t = JSON.parse(stored);
          token = t.access ?? null;
        } catch {}
      }
      if (!token) {
        try {
          const creds: Credentials = {
            username: "ramya",
            password: "TempPass!123",
          };
          const tokens = await AuthService.login(creds);
          token = tokens.access;
          await AsyncStorage.setItem("mj_auth_tokens", JSON.stringify(tokens));
        } catch (e) {
          // If login fails, try to create the temp user via signup
          try {
            await AuthService.signup(
              "ramya",
              "TempPass!123",
              "ramyajayaraman10@gmail.com"
            );
            const tokens = await AuthService.login({
              username: "ramya",
              password: "TempPass!123",
            });
            token = tokens.access;
            await AsyncStorage.setItem(
              "mj_auth_tokens",
              JSON.stringify(tokens)
            );
          } catch {
            token = null;
          }
        }
      }

      if (token) {
        try {
          const me = await AuthService.me(token);
          if (mounted) {
            setAccessToken(token);
            setUser(me);
          }
        } catch {}
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const onSignOut = async () => {
    Alert.alert(
      "Sign out?",
      "You'll need to sign in again to access your journey.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("mj_auth_tokens");
            setUser(null);
            setAccessToken(null);
            Alert.alert("Signed out", "You're signed out of Miracle Journey.");
          },
        },
      ]
    );
  };

  const onDelete = async () => {
    Alert.alert(
      "Delete account?",
      "This will permanently remove your account data. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (accessToken) {
              await AuthService.deleteAccount(accessToken);
              await AsyncStorage.removeItem("mj_auth_tokens");
              setUser(null);
              setAccessToken(null);
            }
            Alert.alert("Account deleted", "We're sorry to see you go.");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Row label="Email" value={user?.email ?? "Not signed in"} />
        <View style={styles.separator} />
        <Row label="Username" value={user?.username ?? "—"} />
        <View style={styles.separator} />
        <Row label="User ID" value={user ? String(user.id) : "—"} />
      </View>

      <TouchableOpacity onPress={onDelete} style={styles.deleteLink}>
        <Text style={styles.deleteText}>DELETE ACCOUNT</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onSignOut}
        activeOpacity={0.9}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryButtonText}>SIGN OUT</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    ...createShadow(3, COLORS.primary, 0.1),
  },
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { color: COLORS.textSecondary, fontSize: FONT_SIZES.sm },
  value: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    marginLeft: SPACING.md,
    flexShrink: 1,
    textAlign: "right",
  },
  separator: { height: 1, backgroundColor: COLORS.border, opacity: 0.5 },
  deleteLink: { alignItems: "center", marginTop: SPACING.lg },
  deleteText: { color: "#ef4444", fontSize: FONT_SIZES.sm, letterSpacing: 0.5 },
  primaryButton: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: "center",
    ...createShadow(6, COLORS.primary, 0.18),
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: FONT_SIZES.md,
    letterSpacing: 0.5,
  },
});

export default AccountDetailsScreen;
