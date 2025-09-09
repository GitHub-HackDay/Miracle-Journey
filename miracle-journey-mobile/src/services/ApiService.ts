import AuthService from "./AuthService";

// Production API configuration
const API_BASE_URL = __DEV__
  ? process.env.EXPO_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api"
  : process.env.EXPO_PUBLIC_PRODUCTION_API_URL ||
    "https://api.yourdomain.com/api";

// Request timeout configuration
const REQUEST_TIMEOUT = 30000; // 30 seconds

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface BirthData {
  name: string;
  date_of_birth: string; // ISO date string
  time_of_birth: string; // HH:MM format
  place_of_birth: string;
  latitude: number;
  longitude: number;
}

interface BirthChart {
  id: number;
  birth_data: BirthData;
  chart_data: any;
  created_at: string;
}

interface Horoscope {
  zodiac_sign: string;
  date: string;
  horoscope_text: string;
  predictions: {
    love: string;
    career: string;
    health: string;
    finance: string;
  };
}

interface ChatMessage {
  id?: number;
  message: string;
  response?: string;
  context_type: "birth_chart" | "general" | "horoscope";
  context_id?: number;
  timestamp?: string;
}

class ApiService {
  private static instance: ApiService;

  static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  private async makeAuthenticatedRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const token = await AuthService.getAccessToken();

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, try to refresh
          const refreshedTokens = await AuthService.refreshTokens();
          if (refreshedTokens) {
            // Retry with new token
            return this.makeAuthenticatedRequest(endpoint, options);
          } else {
            // Refresh failed, redirect to login
            await AuthService.signOut();
            return { success: false, error: "Authentication expired" };
          }
        }

        if (response.status === 429) {
          return {
            success: false,
            error: "Too many requests. Please wait before trying again.",
          };
        }

        if (response.status >= 500) {
          return {
            success: false,
            error: "Server error. Please try again later.",
          };
        }

        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.error || errorData.detail || "Request failed",
        };
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          return {
            success: false,
            error: "Request timed out. Please try again.",
          };
        }
        console.error(`API Request failed for ${endpoint}:`, error);
        return { success: false, error: error.message };
      }

      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // User Profile
  async getUserProfile(): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest("/user/profile/");
  }

  async updateUserProfile(profileData: any): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest("/user/profile/", {
      method: "PATCH",
      body: JSON.stringify(profileData),
    });
  }

  // Birth Data & Charts
  async createBirthData(birthData: BirthData): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest("/user/birth-data/", {
      method: "POST",
      body: JSON.stringify(birthData),
    });
  }

  async getBirthChart(birthDataId?: number): Promise<ApiResponse<BirthChart>> {
    const endpoint = birthDataId
      ? `/birth-chart/${birthDataId}/`
      : "/birth-chart/";
    return this.makeAuthenticatedRequest(endpoint);
  }

  async generateBirthChart(
    birthData: BirthData
  ): Promise<ApiResponse<BirthChart>> {
    return this.makeAuthenticatedRequest("/birth-chart/", {
      method: "POST",
      body: JSON.stringify(birthData),
    });
  }

  // Horoscopes
  async getDailyHoroscope(
    zodiacSign?: string,
    date?: string
  ): Promise<ApiResponse<Horoscope>> {
    const params = new URLSearchParams();
    if (zodiacSign) params.append("zodiac_sign", zodiacSign);
    if (date) params.append("date", date);

    const queryString = params.toString();
    const endpoint = `/daily-horoscope/${queryString ? `?${queryString}` : ""}`;
    return this.makeAuthenticatedRequest(endpoint);
  }

  async getWeeklyHoroscope(zodiacSign: string): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest(
      `/weekly-horoscope/?zodiac_sign=${zodiacSign}`
    );
  }

  async getMonthlyHoroscope(zodiacSign: string): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest(
      `/monthly-horoscope/?zodiac_sign=${zodiacSign}`
    );
  }

  async getYearlyHoroscope(zodiacSign: string): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest(
      `/yearly-horoscope/?zodiac_sign=${zodiacSign}`
    );
  }

  // AI Chat
  async sendChatMessage(
    message: ChatMessage
  ): Promise<ApiResponse<ChatMessage>> {
    return this.makeAuthenticatedRequest("/ai-chat/", {
      method: "POST",
      body: JSON.stringify(message),
    });
  }

  async getChatHistory(): Promise<ApiResponse<ChatMessage[]>> {
    return this.makeAuthenticatedRequest("/ai-chat/");
  }

  // Planetary Transits
  async getPlanetaryTransits(date?: string): Promise<ApiResponse<any>> {
    const params = date ? `?date=${date}` : "";
    return this.makeAuthenticatedRequest(`/planetary-transits/${params}`);
  }

  // Moon Phase
  async getMoonPhase(date?: string): Promise<ApiResponse<any>> {
    const params = date ? `?date=${date}` : "";
    return this.makeAuthenticatedRequest(`/moon-phase/${params}`);
  }

  // Compatibility
  async getCompatibility(
    person1BirthData: BirthData,
    person2BirthData: BirthData
  ): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest("/compatibility/", {
      method: "POST",
      body: JSON.stringify({
        person1: person1BirthData,
        person2: person2BirthData,
      }),
    });
  }

  // Vimshottari Dasha
  async getVimshottariDasha(birthDataId: number): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest(`/vimshottari-dasha/${birthDataId}/`);
  }

  // Utility Methods
  async getZodiacSign(
    dateOfBirth: string
  ): Promise<ApiResponse<{ zodiac_sign: string }>> {
    return this.makeAuthenticatedRequest(`/zodiac-sign/?date=${dateOfBirth}`);
  }

  async getCurrentPlanetaryPositions(): Promise<ApiResponse<any>> {
    return this.makeAuthenticatedRequest("/planetary-positions/");
  }
}

export default ApiService.getInstance();
export type { ApiResponse, BirthData, BirthChart, Horoscope, ChatMessage };
