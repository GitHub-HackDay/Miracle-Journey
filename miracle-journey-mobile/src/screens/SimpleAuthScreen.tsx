import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useAuth } from "../contexts/AuthContext";
import type { OnboardingStackParamList } from "../navigation/OnboardingNavigator";

type SimpleAuthScreenNavigationProp = StackNavigationProp<
  OnboardingStackParamList,
  "SignInChoice"
>;

const SimpleAuthScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const { signInWithGoogle } = useAuth();
  const navigation = useNavigation<SimpleAuthScreenNavigationProp>();

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      console.log("🔐 Starting Google authentication...");

      const result = await signInWithGoogle();
      console.log("🔐 Google auth result:", result);

      if (result.success) {
        console.log(
          "✅ Authentication successful, navigating to BirthDetails..."
        );
        // Navigate to birth details after successful authentication
        navigation.navigate("BirthDetails");
      } else {
        console.log("❌ Authentication failed:", result.error);
        Alert.alert(
          "Authentication Failed",
          result.error || "An unknown error occurred"
        );
      }
    } catch (error) {
      console.error("🚨 Google login error:", error);
      Alert.alert(
        "Authentication Error",
        "Unable to complete authentication. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTemporarySkip = async () => {
    try {
      setLoading(true);
      console.log("⏭️ Skipping authentication temporarily...");

      // Create a temporary mock user and store it
      const mockUser = {
        id: "temp_user",
        email: "temp@example.com",
        name: "Temporary User",
        picture: null,
      };

      await AsyncStorage.setItem("@user", JSON.stringify(mockUser));
      console.log("✅ Temporary user created, navigating to BirthDetails...");

      // Navigate to birth details
      navigation.navigate("BirthDetails");
    } catch (error) {
      console.error("🚨 Temporary skip error:", error);
      Alert.alert("Error", "Unable to skip authentication. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={["#1a1a2e", "#16213e", "#0f3460"]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>✨ Miracle Journey</Text>
            <Text style={styles.subtitle}>
              Discover your cosmic journey through personalized astrology
            </Text>
          </View>

          <View style={styles.illustrationContainer}>
            <Text style={styles.illustration}>🌌</Text>
            <Text style={styles.illustrationText}>
              Your stars are waiting to tell their story
            </Text>
          </View>

          <View style={styles.authContainer}>
            <Text style={styles.authTitle}>Get Started</Text>
            <Text style={styles.authSubtitle}>
              Sign in with Google to unlock your personalized astrology
              experience
            </Text>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#DB4437" size="small" />
              ) : (
                <>
                  <Ionicons
                    name="logo-google"
                    size={24}
                    color="#DB4437"
                    style={styles.googleIcon}
                  />
                  <Text style={styles.googleText}>Continue with Google</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Temporary Skip Button */}
            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleTemporarySkip}
              disabled={loading}
            >
              <Ionicons
                name="arrow-forward-circle"
                size={20}
                color="#9ca3af"
                style={styles.skipIcon}
              />
              <Text style={styles.skipText}>Skip for now (Temporary)</Text>
            </TouchableOpacity>

            <View style={styles.benefitsContainer}>
              <View style={styles.benefit}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.benefitText}>Free to get started</Text>
              </View>
              <View style={styles.benefit}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.benefitText}>Secure & private</Text>
              </View>
              <View style={styles.benefit}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.benefitText}>No spam, ever</Text>
              </View>
            </View>

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By continuing, you agree to our Terms of Service and Privacy
                Policy
              </Text>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
    paddingTop: 60,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: "#b8b8d4",
    textAlign: "center",
    lineHeight: 26,
    paddingHorizontal: 20,
  },
  illustrationContainer: {
    alignItems: "center",
    marginBottom: 60,
  },
  illustration: {
    fontSize: 80,
    marginBottom: 16,
  },
  illustrationText: {
    fontSize: 16,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
  },
  authContainer: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 40,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 12,
  },
  authSubtitle: {
    fontSize: 16,
    color: "#b8b8d4",
    textAlign: "center",
    marginBottom: 40,
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    minHeight: 60,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    marginBottom: 32,
  },
  googleIcon: {
    marginRight: 16,
  },
  googleText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#DB4437",
  },
  benefitsContainer: {
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  benefit: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    justifyContent: "center",
  },
  benefitText: {
    fontSize: 14,
    color: "#b8b8d4",
    marginLeft: 8,
  },
  termsContainer: {
    paddingHorizontal: 20,
  },
  termsText: {
    fontSize: 12,
    color: "#8e8ea9",
    textAlign: "center",
    lineHeight: 18,
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#374151",
    marginBottom: 32,
  },
  skipIcon: {
    marginRight: 12,
  },
  skipText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#9ca3af",
  },
});

export default SimpleAuthScreen;
