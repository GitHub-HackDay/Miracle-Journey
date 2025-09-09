import React from "react";
import { View, StyleSheet, Linking, TouchableOpacity } from "react-native";
import { Text, Button } from "../../components/StyledComponents";
import { OnboardingCarousel } from "../../components/OnboardingCarousel";
import { COLORS, SPACING, FONT_SIZES } from "../../styles/theme";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import type { OnboardingStackParamList } from "../../navigation/onboarding/OnboardingNavigator";

type WelcomeScreenNavigationProp = StackNavigationProp<
  OnboardingStackParamList,
  keyof OnboardingStackParamList
>;

const WelcomeScreen = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();

  const handleTermsPress = () => {
    Linking.openURL("https://miraclejourney.app/terms");
  };

  const handlePrivacyPress = () => {
    Linking.openURL("https://miraclejourney.app/privacy");
  };

  return (
    <View style={styles.container}>
      <View style={styles.carouselContainer}>
        <OnboardingCarousel />
      </View>

      <View style={styles.bottomContainer}>
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerText}>
            By creating account you are accepting the{" "}
            <Text style={styles.linkText} onPress={handleTermsPress}>
              Terms & Conditions
            </Text>{" "}
            and{" "}
            <Text style={styles.linkText} onPress={handlePrivacyPress}>
              Privacy Policy
            </Text>
          </Text>
        </View>

        <Button
          title="Get Started"
          variant="primary"
          onPress={() => {
            // Try navigating within the current navigator first
            const parent = (navigation as any).getParent
              ? (navigation as any).getParent()
              : null;
            try {
              navigation.navigate("SignInChoice" as any);
            } catch (e) {
              // If that fails or isn't handled, navigate via the root onboarding stack
              if (parent)
                parent.navigate("Onboarding", {
                  screen: "SignInChoice",
                } as any);
            }
          }}
          style={styles.button}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  carouselContainer: {
    flex: 1,
  },
  bottomContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.md,
  },
  disclaimerContainer: {
    marginBottom: SPACING.lg,
    alignItems: "center",
  },
  disclaimerText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
    textAlign: "center",
    lineHeight: 18,
  },
  linkText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    textDecorationLine: "underline",
    fontWeight: "600",
  },
  button: {
    width: "100%",
  },
});

export default WelcomeScreen;
