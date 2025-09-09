/**
 * Spiritual AI Agent Orchestration Service
 * React Native service to interact with the backend AI orchestration system
 * Based on IBM's AI Agent Orchestration best practices
 */

import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Configuration
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

// Types for AI Agent Orchestration
export type AgentType =
  | "astrology"
  | "numerology"
  | "tarot"
  | "spiritual_coach";

export type OrchestrationStrategy =
  | "adaptive"
  | "sequential"
  | "parallel"
  | "collaborative";

export interface UserContext {
  user_id: string;
  session_id?: string;
  birth_date?: string;
  birth_time?: string;
  birth_location?: string;
  name?: string;
  question_history?: Array<any>;
  agent_insights?: Record<string, any>;
  preferences?: Record<string, any>;
  created_at?: string;
}

export interface SpiritualConsultationRequest {
  query: string;
  user_id: string;
  session_id?: string;
  user_context?: Partial<UserContext>;
  requested_agents?: AgentType[];
  strategy?: OrchestrationStrategy;
}

export interface AgentResponse {
  agent_type: AgentType;
  task_id: string;
  response: string;
  confidence: number;
  insights: Record<string, any>;
  recommendations: string[];
  related_agents: AgentType[];
  execution_time: number;
  timestamp: string;
}

export interface OrchestrationResponse {
  success: boolean;
  data?: {
    orchestrated_response: string;
    individual_responses: AgentResponse[];
    synthesis_confidence: number;
    combined_insights: Record<string, any>;
    recommendations: string[];
    session_id: string;
    timestamp: string;
  };
  session_id?: string;
  error?: string;
  message?: string;
}

export interface AgentInfo {
  name: string;
  description: string;
  specialties: string[];
  related_agents: string[];
}

export interface SystemInfo {
  agents: Record<AgentType, AgentInfo>;
  orchestration_strategies: Array<{
    name: OrchestrationStrategy;
    description: string;
  }>;
}

class SpiritualOrchestrationService {
  private baseUrl: string;
  private sessionId: string | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
    this.initializeSession();
  }

  private async initializeSession() {
    try {
      this.sessionId = await AsyncStorage.getItem("spiritual_session_id");
      if (!this.sessionId) {
        this.sessionId = this.generateSessionId();
        await AsyncStorage.setItem("spiritual_session_id", this.sessionId);
      }
    } catch (error) {
      console.warn("Could not initialize session:", error);
      this.sessionId = this.generateSessionId();
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async generateUserId(): Promise<string> {
    try {
      let userId = await AsyncStorage.getItem("spiritual_user_id");
      if (!userId) {
        userId = `user_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`;
        await AsyncStorage.setItem("spiritual_user_id", userId);
      }
      return userId;
    } catch (error) {
      console.warn("Could not generate user ID:", error);
      return `temp_user_${Date.now()}`;
    }
  }

  /**
   * Get comprehensive spiritual consultation using AI agent orchestration
   */
  async getSpiritualConsultation(
    query: string,
    options: {
      userContext?: Partial<UserContext>;
      requestedAgents?: AgentType[];
      strategy?: OrchestrationStrategy;
    } = {}
  ): Promise<OrchestrationResponse> {
    try {
      const userId = await this.generateUserId();

      const requestData: SpiritualConsultationRequest = {
        query,
        user_id: userId,
        session_id: this.sessionId || undefined,
        user_context: options.userContext,
        requested_agents: options.requestedAgents,
        strategy: options.strategy || "adaptive",
      };

      const response = await fetch(`${this.baseUrl}/ai-agents/consultation/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result: OrchestrationResponse = await response.json();

      // Update session ID if provided
      if (result.session_id) {
        this.sessionId = result.session_id;
        if (this.sessionId) {
          await AsyncStorage.setItem("spiritual_session_id", this.sessionId);
        }
      }

      return result;
    } catch (error) {
      console.error("Spiritual consultation error:", error);
      return {
        success: false,
        error: "Failed to get spiritual consultation",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Query a specific AI agent directly
   */
  async querySingleAgent(
    agentType: AgentType,
    query: string,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    try {
      const userId = await this.generateUserId();

      const requestData = {
        agent_type: agentType,
        query,
        user_id: userId,
        session_id: this.sessionId || undefined,
        user_context: userContext,
      };

      const response = await fetch(`${this.baseUrl}/ai-agents/single/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result: OrchestrationResponse = await response.json();

      if (result.session_id) {
        this.sessionId = result.session_id;
        await AsyncStorage.setItem("spiritual_session_id", result.session_id);
      }

      return result;
    } catch (error) {
      console.error("Single agent query error:", error);
      return {
        success: false,
        error: "Failed to query agent",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Get user's consultation context and history
   */
  async getUserContext(): Promise<{
    success: boolean;
    data?: UserContext;
    error?: string;
  }> {
    try {
      const userId = await this.generateUserId();
      const url = new URL(`${this.baseUrl}/ai-agents/context/`);
      url.searchParams.append("user_id", userId);
      if (this.sessionId) {
        url.searchParams.append("session_id", this.sessionId);
      }

      const response = await fetch(url.toString());
      return await response.json();
    } catch (error) {
      console.error("Get user context error:", error);
      return {
        success: false,
        error: "Failed to get user context",
      };
    }
  }

  /**
   * Update user's consultation context
   */
  async updateUserContext(
    contextUpdates: Partial<UserContext>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const userId = await this.generateUserId();

      const requestData = {
        user_id: userId,
        session_id: this.sessionId,
        ...contextUpdates,
      };

      const response = await fetch(
        `${this.baseUrl}/ai-agents/context/update/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestData),
        }
      );

      const result = await response.json();

      if (result.session_id) {
        this.sessionId = result.session_id;
        await AsyncStorage.setItem("spiritual_session_id", result.session_id);
      }

      return result;
    } catch (error) {
      console.error("Update user context error:", error);
      return {
        success: false,
        error: "Failed to update user context",
      };
    }
  }

  /**
   * Get list of available agents and orchestration strategies
   */
  async getSystemInfo(): Promise<{
    success: boolean;
    data?: SystemInfo;
    error?: string;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai-agents/list/`);
      return await response.json();
    } catch (error) {
      console.error("Get system info error:", error);
      return {
        success: false,
        error: "Failed to get system information",
      };
    }
  }

  /**
   * Check system health status
   */
  async checkHealth(): Promise<{
    success: boolean;
    data?: any;
    error?: string;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai-agents/health/`);
      return await response.json();
    } catch (error) {
      console.error("Health check error:", error);
      return {
        success: false,
        error: "Failed to check system health",
      };
    }
  }

  /**
   * Specialized methods for each agent type
   */
  async getAstrologyReading(
    query: string,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.querySingleAgent("astrology", query, userContext);
  }

  async getNumerologyReading(
    query: string,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.querySingleAgent("numerology", query, userContext);
  }

  async getTarotReading(
    query: string,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.querySingleAgent("tarot", query, userContext);
  }

  async getSpiritualCoaching(
    query: string,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.querySingleAgent("spiritual_coach", query, userContext);
  }

  /**
   * Collaborative consultation methods
   */
  async getComprehensiveReading(
    query: string,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.getSpiritualConsultation(query, {
      userContext,
      strategy: "collaborative",
    });
  }

  async getQuickInsight(
    query: string,
    preferredAgent: AgentType,
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.getSpiritualConsultation(query, {
      userContext,
      requestedAgents: [preferredAgent],
      strategy: "sequential",
    });
  }

  async getMultiAgentPerspective(
    query: string,
    agents: AgentType[],
    userContext?: Partial<UserContext>
  ): Promise<OrchestrationResponse> {
    return this.getSpiritualConsultation(query, {
      userContext,
      requestedAgents: agents,
      strategy: "parallel",
    });
  }

  /**
   * Utility methods
   */
  getCurrentSessionId(): string | null {
    return this.sessionId;
  }

  async clearSession(): Promise<void> {
    try {
      await AsyncStorage.removeItem("spiritual_session_id");
      this.sessionId = null;
    } catch (error) {
      console.warn("Could not clear session:", error);
    }
  }

  // Agent information helpers
  getAgentDisplayName(agentType: AgentType): string {
    const names = {
      astrology: "Celestia (Astrology Master)",
      numerology: "Pythagoras (Numerology Expert)",
      tarot: "Luna (Tarot Reader)",
      spiritual_coach: "Sage (Spiritual Coach)",
    };
    return names[agentType];
  }

  getAgentDescription(agentType: AgentType): string {
    const descriptions = {
      astrology:
        "Specializes in natal charts, planetary influences, and cosmic guidance",
      numerology:
        "Expert in life path numbers, destiny calculations, and sacred mathematics",
      tarot:
        "Gifted in card interpretations, spreads, and intuitive symbolic guidance",
      spiritual_coach:
        "Guide for meditation, chakras, crystals, and holistic spiritual wellness",
    };
    return descriptions[agentType];
  }

  getAgentIcon(agentType: AgentType): string {
    const icons = {
      astrology: "🌟",
      numerology: "🔢",
      tarot: "🌙",
      spiritual_coach: "🧘‍♀️",
    };
    return icons[agentType];
  }
}

// Singleton instance
export const spiritualOrchestrationService =
  new SpiritualOrchestrationService();

// Export service class for testing
export default SpiritualOrchestrationService;
