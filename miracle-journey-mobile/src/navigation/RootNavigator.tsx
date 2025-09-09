import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { createStackNavigator } from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MainTabNavigator from "./MainTabNavigator";
import OnboardingNavigator from "./OnboardingNavigator";
import { COLORS } from "../styles/theme";

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [initialRoute, setInitialRoute] = useState<"Onboarding" | "Main">(
    "Onboarding"
  );

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      // Check if user is already authenticated on device (simple check: stored user or token)
      const storedUser = await AsyncStorage.getItem("@user");
      const birthData = await AsyncStorage.getItem("@birth_data");

      console.log("🔍 RootNavigator: Checking onboarding status...");
      console.log("👤 Stored user:", storedUser ? "Found" : "Not found");
      console.log("🌟 Birth data:", birthData ? "Found" : "Not found");

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        console.log(
          "👤 User type:",
          parsedUser.id === "temp_user" ? "Temporary" : "Google Auth"
        );
      }

      if (storedUser) {
        // user logged in on this device
        if (birthData) {
          console.log(
            "🎯 RootNavigator: User authenticated with birth data → Main"
          );
          setInitialRoute("Main");
          setIsOnboardingComplete(true);
        } else {
          console.log(
            "🎯 RootNavigator: User authenticated but no birth data → Onboarding"
          );
          // logged in but no birth data -> start onboarding but take user directly to BirthDetails
          setInitialRoute("Onboarding");
          setIsOnboardingComplete(false);
          // We rely on the OnboardingNavigator to check stored birth data and route to BirthDetails when needed
        }
      } else {
        const onboardingStatus = await AsyncStorage.getItem(
          "@onboarding_completed"
        );
        console.log(
          "📋 RootNavigator: No user, checking onboarding status:",
          onboardingStatus
        );
        setIsOnboardingComplete(onboardingStatus === "true");
        setInitialRoute(onboardingStatus === "true" ? "Main" : "Onboarding");
      }
    } catch (error) {
      console.error(
        "❌ RootNavigator: Error checking onboarding status:",
        error
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: COLORS.background,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
      <Stack.Screen name="Main" component={MainTabNavigator} />
    </Stack.Navigator>
  );
};

export default RootNavigator;
