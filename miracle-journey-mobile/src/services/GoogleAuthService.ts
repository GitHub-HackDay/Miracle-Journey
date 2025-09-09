import * as SecureStore from "expo-secure-store";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://127.0.0.1:8001/api";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  picture?: string;
  provider: string;
}

interface BackendTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

class DirectGoogleAuthService {
  private static instance: DirectGoogleAuthService;
  private currentUser: User | null = null;
  private backendTokens: BackendTokens | null = null;
  private authStateListeners: ((user: User | null) => void)[] = [];

  static getInstance(): DirectGoogleAuthService {
    if (!DirectGoogleAuthService.instance) {
      DirectGoogleAuthService.instance = new DirectGoogleAuthService();
    }
    return DirectGoogleAuthService.instance;
  }

  // Add auth state listener
  onAuthStateChange(callback: (user: User | null) => void): () => void {
    this.authStateListeners.push(callback);
    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
    };
  }

  // This method should be called from a component that uses the Google auth hook
  async handleGoogleAuthResponse(authentication: any): Promise<{
    success: boolean;
    user?: User;
    error?: string;
  }> {
    try {
      if (!authentication?.accessToken || !authentication?.idToken) {
        return {
          success: false,
          error: "Failed to get authentication tokens",
        };
      }

      // Send Google tokens directly to backend
      const backendResponse = await this.authenticateWithBackend(
        authentication.idToken,
        authentication.accessToken
      );

      if (backendResponse.success) {
        return { success: true, user: backendResponse.user };
      } else {
        return { success: false, error: backendResponse.error };
      }
    } catch (error) {
      console.error("Google auth response error:", error);
      return { success: false, error: (error as Error).message };
    }
  }

  // Authenticate with Django backend using Google tokens directly
  private async authenticateWithBackend(
    idToken: string,
    accessToken: string
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google-login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_token: idToken,
          access_token: accessToken,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        this.backendTokens = {
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          user: data.user,
        };
        this.currentUser = data.user;

        // Store backend tokens securely
        await SecureStore.setItemAsync(
          "backend_tokens",
          JSON.stringify(this.backendTokens)
        );

        // Notify listeners
        this.authStateListeners.forEach((listener) =>
          listener(this.currentUser)
        );

        return { success: true, user: data.user };
      } else {
        const error = await response.json();
        console.error("Backend authentication failed:", error);
        return {
          success: false,
          error: error.detail || "Authentication failed",
        };
      }
    } catch (error) {
      console.error("Backend authentication error:", error);
      return { success: false, error: "Network error" };
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      // Clear backend tokens
      await SecureStore.deleteItemAsync("backend_tokens");
      this.currentUser = null;
      this.backendTokens = null;

      // Notify listeners
      this.authStateListeners.forEach((listener) => listener(null));
    } catch (error) {
      console.error("Sign out error:", error);
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.backendTokens !== null;
  }

  // Get access token for API calls
  getAccessToken(): string | null {
    return this.backendTokens?.accessToken || null;
  }

  // Get stored backend tokens
  async getStoredBackendTokens(): Promise<BackendTokens | null> {
    try {
      const storedTokens = await SecureStore.getItemAsync("backend_tokens");
      if (storedTokens) {
        const tokens = JSON.parse(storedTokens) as BackendTokens;
        this.backendTokens = tokens;
        this.currentUser = tokens.user;
        return tokens;
      }
      return null;
    } catch (error) {
      console.error("Failed to get stored tokens:", error);
      return null;
    }
  }

  // Legacy method for backward compatibility - returns not implemented
  async signInWithGoogle(): Promise<{
    success: boolean;
    user?: User;
    error?: string;
  }> {
    return {
      success: false,
      error: "Use handleGoogleAuthResponse with Google auth hook instead",
    };
  }
}

export default DirectGoogleAuthService.getInstance();
export type { User, BackendTokens };
