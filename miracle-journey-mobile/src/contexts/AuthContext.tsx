import React, {
  createContext,
  useContext,
  ReactNode,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import GoogleAuthService, { User } from "../services/GoogleAuthService";
import { useGoogleAuth } from "../hooks/useGoogleAuth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  createAccount: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (
    email: string
  ) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
  token: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { signInWithGoogle: googleSignIn } = useGoogleAuth();

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = GoogleAuthService.onAuthStateChange(
      async (user: User | null) => {
        console.log(
          "🔔 AuthContext: Auth state changed:",
          user ? "User logged in" : "User logged out"
        );
        setUser(user);
        setLoading(false);

        // Store user data in AsyncStorage for navigation persistence
        if (user) {
          try {
            await AsyncStorage.setItem("@user", JSON.stringify(user));
            console.log("✅ AuthContext: User data stored successfully");
          } catch (error) {
            console.error("❌ AuthContext: Failed to store user data:", error);
          }
        } else {
          try {
            await AsyncStorage.removeItem("@user");
            console.log("🗑️ AuthContext: User data removed from storage");
          } catch (error) {
            console.error("❌ AuthContext: Failed to remove user data:", error);
          }
        }
      }
    );

    // Check for stored tokens on app start
    const checkStoredAuth = async () => {
      try {
        // First check for Google auth tokens
        const tokens = await GoogleAuthService.getStoredBackendTokens();
        if (tokens) {
          setUser(tokens.user);
          return;
        }

        // Then check for temporary user
        const tempUser = await AsyncStorage.getItem("@user");
        if (tempUser) {
          const user = JSON.parse(tempUser);
          console.log("📱 AuthContext: Found temporary user:", user);
          setUser(user);
        }
      } catch (error) {
        console.error("Failed to check stored auth:", error);
      } finally {
        setLoading(false);
      }
    };

    checkStoredAuth();

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await googleSignIn();
      return result;
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    // For now, return not implemented - you can add email/password auth later
    return {
      success: false,
      error: "Email authentication not implemented yet",
    };
  };

  const createAccount = async (
    email: string,
    password: string,
    displayName?: string
  ) => {
    // For now, return not implemented - you can add email/password auth later
    return { success: false, error: "Account creation not implemented yet" };
  };

  const resetPassword = async (email: string) => {
    // For now, return not implemented - you can add password reset later
    return { success: false, error: "Password reset not implemented yet" };
  };

  const signOut = async () => {
    setLoading(true);
    try {
      // Sign out from Google if it's a Google user
      if (user && user.id !== "temp_user") {
        await GoogleAuthService.signOut();
      }

      setUser(null);

      // Clear all user data from AsyncStorage
      try {
        await AsyncStorage.removeItem("@user");
        await AsyncStorage.removeItem("@birth_data");
        console.log("🗑️ AuthContext: All user data cleared");
      } catch (error) {
        console.error("Failed to clear user data:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signInWithGoogle,
    signInWithEmail,
    createAccount,
    resetPassword,
    signOut,
    isAuthenticated: user !== null, // Either Google auth or temporary user
    token:
      GoogleAuthService.getAccessToken() ||
      (user?.id === "temp_user" ? "temp_token" : null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
