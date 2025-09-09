import React, { useEffect, useState } from "react";
import {
  createStackNavigator,
  StackScreenProps,
} from "@react-navigation/stack";
import { useTheme } from "../contexts/ThemeContext";
import WelcomeScreen from "../screens/onboarding/WelcomeScreen";
import SimpleAuthScreen from "../screens/SimpleAuthScreen";
import BirthChartScreen from "../screens/BirthChartScreen";
import PreferencesScreen from "../screens/onboarding/PreferencesScreen";
import NotificationScreen from "../screens/onboarding/NotificationScreen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { COLORS } from "../styles/theme";
import { BirthChart, BirthData } from "../services/AstrologyService";

export type OnboardingStackParamList = {
  Welcome: undefined;
  SignInChoice: undefined;
  BirthDetails: undefined;
  BirthChartResult: { birthChart: BirthChart; birthData: BirthData };
  Preferences: undefined;
  NotifTime: undefined;
  VedicIntro: undefined;
};

const Stack = createStackNavigator<OnboardingStackParamList>();

const OnboardingNavigator: React.FC<{
  onFinished?: (
    birthData?: BirthData | null,
    birthChart?: BirthChart | null
  ) => void;
}> = ({ onFinished }) => {
  const { theme } = useTheme();
  const [birthData, setBirthData] = useState<BirthData | null>(null);
  const [birthChart, setBirthChart] = useState<BirthChart | null>(null);
  const [initialRouteName, setInitialRouteName] = useState<string>("Welcome");

  useEffect(() => {
    const decideStart = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("@user");
        const storedBirth = await AsyncStorage.getItem("@birth_data");
        if (storedUser && !storedBirth) setInitialRouteName("BirthDetails");
        else setInitialRouteName("Welcome");
      } catch (e) {
        setInitialRouteName("Welcome");
      }
    };
    decideStart();
  }, []);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName as any}
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SignInChoice"
        component={SimpleAuthScreen}
        options={{ title: "Sign In", headerShown: false }}
      />

      <Stack.Screen
        name="BirthDetails"
        options={{ title: "Your Birth Details", headerShown: false }}
      >
        {(
          props: StackScreenProps<OnboardingStackParamList, "BirthDetails">
        ) => (
          <BirthChartScreen
            {...props}
            onSuccess={(data, chart) => {
              setBirthData(data);
              setBirthChart(chart);
              try {
                AsyncStorage.setItem("@birth_data", JSON.stringify(data));
              } catch (e) {
                // ignore
              }
              props.navigation.navigate("BirthChartResult", {
                birthData: data,
                birthChart: chart,
              });
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="BirthChartResult"
        options={{ title: "Your Birth Chart", headerShown: false }}
      >
        {(
          props: StackScreenProps<OnboardingStackParamList, "BirthChartResult">
        ) => <BirthChartScreen {...props} />}
      </Stack.Screen>

      <Stack.Screen
        name="Preferences"
        component={PreferencesScreen}
        options={{ title: "Preferences", headerShown: false }}
      />

      <Stack.Screen
        name="NotifTime"
        component={NotificationScreen}
        options={{ title: "Notification Time", headerShown: false }}
      />

      <Stack.Screen
        name="VedicIntro"
        component={WelcomeScreen}
        options={{ title: "Vedic Astrology", headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default OnboardingNavigator;
