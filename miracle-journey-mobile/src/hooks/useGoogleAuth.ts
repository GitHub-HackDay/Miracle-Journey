import { useEffect, useRef } from "react";
import * as Google from "expo-auth-session/providers/google";
import GoogleAuthService from "../services/GoogleAuthService";

export const useGoogleAuth = () => {
  const authPromiseRef = useRef<{
    resolve: (value: { success: boolean; user?: any; error?: string }) => void;
    reject: (error: any) => void;
  } | null>(null);

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_WEB_CLIENT_ID!,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_IOS_CLIENT_ID!,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_ANDROID_CLIENT_ID!,
    scopes: ["openid", "profile", "email"],
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;
      if (authentication && authPromiseRef.current) {
        // Handle the authentication response and wait for backend response
        GoogleAuthService.handleGoogleAuthResponse(authentication)
          .then((result) => {
            if (authPromiseRef.current) {
              authPromiseRef.current.resolve(result);
              authPromiseRef.current = null;
            }
          })
          .catch((error) => {
            if (authPromiseRef.current) {
              authPromiseRef.current.resolve({
                success: false,
                error: error.message || "Authentication failed",
              });
              authPromiseRef.current = null;
            }
          });
      }
    } else if (response?.type === "cancel" && authPromiseRef.current) {
      authPromiseRef.current.resolve({
        success: false,
        error: "Google sign-in was cancelled",
      });
      authPromiseRef.current = null;
    } else if (response?.type === "error" && authPromiseRef.current) {
      authPromiseRef.current.resolve({
        success: false,
        error: "Google sign-in failed",
      });
      authPromiseRef.current = null;
    }
  }, [response]);

  const signInWithGoogle = async () => {
    try {
      // Create a promise that will be resolved when the auth flow completes
      const authPromise = new Promise<{
        success: boolean;
        user?: any;
        error?: string;
      }>((resolve, reject) => {
        authPromiseRef.current = { resolve, reject };
      });

      const result = await promptAsync();
      if (result.type === "success") {
        // Wait for the backend authentication to complete
        return await authPromise;
      } else if (result.type === "cancel") {
        return { success: false, error: "Google sign-in was cancelled" };
      } else {
        return { success: false, error: "Google sign-in failed" };
      }
    } catch (error) {
      console.error("Google sign-in error:", error);
      return { success: false, error: (error as Error).message };
    }
  };

  return {
    signInWithGoogle,
    request,
    response,
  };
};
