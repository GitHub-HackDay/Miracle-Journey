import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import NotificationService from "../services/NotificationService";

interface NotificationContextType {
  permissionStatus: string;
  requestPermission: () => Promise<boolean>;
  scheduleHoroscopeReminder: (time: Date) => Promise<void>;
  schedulePlanetaryAlert: (event: string, date: Date) => Promise<void>;
  scheduleConsultationReminder: (consultationDate: Date) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const [permissionStatus, setPermissionStatus] =
    useState<string>("undetermined");

  useEffect(() => {
    checkPermissionStatus();
  }, []);

  const checkPermissionStatus = async () => {
    const { status } = await NotificationService.getPermissions();
    setPermissionStatus(status);
  };

  const requestPermission = async (): Promise<boolean> => {
    const granted = await NotificationService.requestPermission();
    if (granted) {
      setPermissionStatus("granted");
      // Register for push notifications if permission granted
      await NotificationService.registerForPushNotifications();
    } else {
      setPermissionStatus("denied");
    }
    return granted;
  };

  const scheduleHoroscopeReminder = async (time: Date) => {
    await NotificationService.scheduleDailyHoroscopeNotification(time);
  };

  const schedulePlanetaryAlert = async (event: string, date: Date) => {
    await NotificationService.schedulePlanetaryEventNotification(event, date);
  };

  const scheduleConsultationReminder = async (consultationDate: Date) => {
    await NotificationService.scheduleConsultationReminder(consultationDate);
  };

  const value: NotificationContextType = {
    permissionStatus,
    requestPermission,
    scheduleHoroscopeReminder,
    schedulePlanetaryAlert,
    scheduleConsultationReminder,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
};

export default NotificationContext;
