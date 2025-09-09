import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationData {
  type: "daily_horoscope" | "planetary_event" | "consultation" | "ai_chat";
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface ScheduledNotification {
  id: string;
  title: string;
  body: string;
  trigger: Notifications.NotificationTriggerInput;
  data?: Record<string, any>;
}

class NotificationService {
  private static instance: NotificationService;
  private expoPushToken: string | null = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Initialize notifications and get push token
  async initialize(): Promise<string | null> {
    try {
      // Web platform handling
      if (Platform.OS === "web") {
        console.log("Web platform - push notifications not available");
        return null;
      }

      // Check if device supports push notifications
      if (!Device.isDevice) {
        console.log("Must use physical device for Push Notifications");
        return null;
      }

      // Request permissions
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Failed to get push token for push notification!");
        return null;
      }

      // Get push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: "1234567890", // Replace with your Expo project ID
      });

      this.expoPushToken = token.data;
      console.log("Push token:", this.expoPushToken);

      // Register token with backend
      await this.registerTokenWithBackend(this.expoPushToken);

      return this.expoPushToken;
    } catch (error) {
      console.error("Notification initialization failed:", error);
      return null;
    }
  }

  // Register push token with Django backend
  private async registerTokenWithBackend(token: string): Promise<void> {
    try {
      const response = await fetch(
        "http://localhost:8000/api/notifications/register-token/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Add authorization header if user is logged in
          },
          body: JSON.stringify({
            token,
            platform: Platform.OS,
            device_info: {
              brand: Device.brand,
              modelName: Device.modelName,
              osVersion: Device.osVersion,
            },
          }),
        }
      );

      if (!response.ok) {
        console.error("Failed to register push token with backend");
      }
    } catch (error) {
      console.error("Error registering push token:", error);
    }
  }

  // Schedule daily horoscope notification
  async scheduleDailyHoroscope(
    hour: number = 8,
    minute: number = 0
  ): Promise<string | null> {
    try {
      // Web platform handling - use browser notifications or skip
      if (Platform.OS === "web") {
        console.log("Web platform - daily horoscope scheduling not available");
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "🌟 Your Daily Horoscope is Ready!",
          body: "Discover what the stars have in store for you today",
          data: { type: "daily_horoscope" },
          sound: "notification-sound.wav",
          categoryIdentifier: "horoscope",
        },
        trigger: {
          hour,
          minute,
          repeats: true,
        } as Notifications.CalendarTriggerInput,
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to schedule daily horoscope:", error);
      return null;
    }
  }

  // Schedule planetary event notification
  async schedulePlanetaryEvent(
    title: string,
    body: string,
    triggerDate: Date,
    eventData?: Record<string, any>
  ): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `🪐 ${title}`,
          body,
          data: {
            type: "planetary_event",
            ...eventData,
          },
          sound: "notification-sound.wav",
          categoryIdentifier: "planetary",
        },
        trigger: {
          date: triggerDate,
        } as Notifications.DateTriggerInput,
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to schedule planetary event notification:", error);
      return null;
    }
  }

  // Schedule consultation reminder
  async scheduleConsultationReminder(
    consultationTime: Date,
    astrologerName: string,
    consultationId: string
  ): Promise<string | null> {
    try {
      // Schedule 15 minutes before
      const reminderTime = new Date(
        consultationTime.getTime() - 15 * 60 * 1000
      );

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "🔮 Consultation Reminder",
          body: `Your session with ${astrologerName} starts in 15 minutes`,
          data: {
            type: "consultation",
            consultationId,
            astrologerName,
          },
          sound: "notification-sound.wav",
          categoryIdentifier: "consultation",
        },
        trigger: {
          date: reminderTime,
        } as Notifications.DateTriggerInput,
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to schedule consultation reminder:", error);
      return null;
    }
  }

  // Send immediate notification (for AI chat responses, etc.)
  async sendImmediateNotification(
    notificationData: NotificationData
  ): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: notificationData.title,
          body: notificationData.body,
          data: notificationData.data,
          sound: "default",
          categoryIdentifier: notificationData.type,
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error("Failed to send immediate notification:", error);
    }
  }

  // Cancel specific notification
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error("Failed to cancel notification:", error);
    }
  }

  // Cancel all notifications
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Failed to cancel all notifications:", error);
    }
  }

  // Get all scheduled notifications
  async getAllScheduledNotifications(): Promise<
    Notifications.NotificationRequest[]
  > {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Failed to get scheduled notifications:", error);
      return [];
    }
  }

  // Handle notification received while app is in foreground
  addNotificationReceivedListener(
    listener: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(listener);
  }

  // Handle notification response (user tapped notification)
  addNotificationResponseReceivedListener(
    listener: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(listener);
  }

  // Get push token
  getPushToken(): string | null {
    return this.expoPushToken;
  }

  // Static wrapper methods for context compatibility
  static async getPermissions(): Promise<{ status: string }> {
    const { status } = await Notifications.getPermissionsAsync();
    return { status };
  }

  static async requestPermission(): Promise<boolean> {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === "granted";
    }

    return true;
  }

  static async registerForPushNotifications(): Promise<string | null> {
    return NotificationService.getInstance().initialize();
  }

  static async scheduleDailyHoroscopeNotification(time: Date): Promise<void> {
    await NotificationService.getInstance().scheduleDailyHoroscope(
      time.getHours(),
      time.getMinutes()
    );
  }

  static async schedulePlanetaryEventNotification(
    event: string,
    date: Date
  ): Promise<void> {
    await NotificationService.getInstance().schedulePlanetaryEvent(
      "Planetary Event",
      event,
      date
    );
  }

  static async scheduleConsultationReminder(
    consultationDate: Date
  ): Promise<void> {
    await NotificationService.getInstance().scheduleConsultationReminder(
      consultationDate,
      "Your Astrologer",
      "consultation-" + Date.now()
    );
  }

  static async initialize(): Promise<void> {
    await NotificationService.getInstance().initialize();
  }

  static async createNotificationCategories(): Promise<void> {
    await NotificationService.getInstance().createNotificationCategories();
  }

  // Update notification preferences
  async updateNotificationPreferences(preferences: {
    dailyHoroscope: boolean;
    planetaryEvents: boolean;
    consultations: boolean;
    aiChat: boolean;
    horoscopeTime?: { hour: number; minute: number };
  }): Promise<void> {
    try {
      // Cancel existing notifications
      await this.cancelAllNotifications();

      // Reschedule based on preferences
      if (preferences.dailyHoroscope) {
        const time = preferences.horoscopeTime || { hour: 8, minute: 0 };
        await this.scheduleDailyHoroscope(time.hour, time.minute);
      }

      // Send preferences to backend
      await fetch("http://localhost:8000/api/notifications/preferences/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Add authorization header
        },
        body: JSON.stringify(preferences),
      });
    } catch (error) {
      console.error("Failed to update notification preferences:", error);
    }
  }

  // Create notification categories (iOS)
  async createNotificationCategories(): Promise<void> {
    // Skip for web platform
    if (Platform.OS === "web") {
      console.log("Web platform - notification categories not available");
      return;
    }

    if (Platform.OS === "ios") {
      await Notifications.setNotificationCategoryAsync("horoscope", [
        {
          identifier: "like",
          buttonTitle: "👍 Like",
          options: { opensAppToForeground: false },
        },
        {
          identifier: "save",
          buttonTitle: "⭐ Save",
          options: { opensAppToForeground: false },
        },
      ]);

      await Notifications.setNotificationCategoryAsync("consultation", [
        {
          identifier: "join",
          buttonTitle: "🔮 Join Now",
          options: { opensAppToForeground: true },
        },
        {
          identifier: "reschedule",
          buttonTitle: "📅 Reschedule",
          options: { opensAppToForeground: true },
        },
      ]);
    }
  }
}

export default NotificationService;
