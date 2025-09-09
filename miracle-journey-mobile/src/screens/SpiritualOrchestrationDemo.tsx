/**
 * AI Agent Orchestration Demo Screen
 * Demonstrates the new spiritual AI agent orchestration system
 * Based on IBM's AI Agent Orchestration best practices
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";

import {
  spiritualOrchestrationService,
  AgentType,
  OrchestrationStrategy,
  OrchestrationResponse,
  SystemInfo,
} from "../services/SpiritualOrchestrationService";

interface Props {
  navigation?: any;
}

const SpiritualOrchestrationDemo: React.FC<Props> = ({ navigation }) => {
  // State management
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<OrchestrationResponse | null>(null);
  const [selectedStrategy, setSelectedStrategy] =
    useState<OrchestrationStrategy>("adaptive");
  const [selectedAgents, setSelectedAgents] = useState<AgentType[]>([]);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [userContext, setUserContext] = useState({
    name: "",
    birth_date: "",
    birth_time: "",
    birth_location: "",
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Sample queries for different scenarios
  const sampleQueries = [
    "What does my birth chart reveal about my life purpose?",
    "Give me a comprehensive spiritual reading",
    "What are my lucky numbers and their meanings?",
    "I need guidance on my spiritual journey",
    "Help me understand my recent dreams and their symbolism",
  ];

  useEffect(() => {
    loadSystemInfo();
  }, []);

  const loadSystemInfo = async () => {
    try {
      const result = await spiritualOrchestrationService.getSystemInfo();
      if (result.success && result.data) {
        setSystemInfo(result.data);
      }
    } catch (error) {
      console.warn("Could not load system info:", error);
    }
  };

  const handleConsultation = async () => {
    if (!query.trim()) {
      Alert.alert(
        "Please enter a question",
        "Ask anything about your spiritual journey"
      );
      return;
    }

    setLoading(true);
    setResponse(null);

    try {
      // Prepare user context
      const contextData = {
        ...userContext,
        // Filter out empty values
        ...Object.fromEntries(
          Object.entries(userContext).filter(
            ([_, value]) => value.trim() !== ""
          )
        ),
      };

      let result: OrchestrationResponse;

      if (selectedAgents.length > 0) {
        // Use specific agents
        result = await spiritualOrchestrationService.getSpiritualConsultation(
          query,
          {
            userContext: contextData,
            requestedAgents: selectedAgents,
            strategy: selectedStrategy,
          }
        );
      } else {
        // Let AI decide which agents to use
        result = await spiritualOrchestrationService.getSpiritualConsultation(
          query,
          {
            userContext: contextData,
            strategy: selectedStrategy,
          }
        );
      }

      setResponse(result);
    } catch (error) {
      console.error("Consultation error:", error);
      Alert.alert(
        "Error",
        "Failed to get spiritual consultation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSampleQuery = (sampleQuery: string) => {
    setQuery(sampleQuery);
  };

  const toggleAgentSelection = (agent: AgentType) => {
    setSelectedAgents((prev) =>
      prev.includes(agent) ? prev.filter((a) => a !== agent) : [...prev, agent]
    );
  };

  const getAgentInfo = (agentType: AgentType) => {
    const info = {
      astrology: { name: "Celestia", icon: "🌟", color: "#8B5CF6" },
      numerology: { name: "Pythagoras", icon: "🔢", color: "#10B981" },
      tarot: { name: "Luna", icon: "🌙", color: "#F59E0B" },
      spiritual_coach: { name: "Sage", icon: "🧘‍♀️", color: "#EF4444" },
    };
    return info[agentType];
  };

  const renderAgentSelector = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Choose Your Spiritual Guides</Text>
      <Text style={styles.sectionSubtitle}>
        Select specific agents or leave empty for AI to decide
      </Text>

      <View style={styles.agentGrid}>
        {(Object.keys(getAgentInfo("astrology"))
          ? ([
              "astrology",
              "numerology",
              "tarot",
              "spiritual_coach",
            ] as AgentType[])
          : []
        ).map((agent) => {
          const info = getAgentInfo(agent);
          const isSelected = selectedAgents.includes(agent);

          return (
            <TouchableOpacity
              key={agent}
              style={[
                styles.agentCard,
                { borderColor: info.color },
                isSelected && { backgroundColor: `${info.color}20` },
              ]}
              onPress={() => toggleAgentSelection(agent)}
            >
              <Text style={styles.agentIcon}>{info.icon}</Text>
              <Text style={[styles.agentName, { color: info.color }]}>
                {info.name}
              </Text>
              {isSelected && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={info.color}
                  style={styles.agentSelected}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderStrategySelector = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Orchestration Strategy</Text>

      <View style={styles.strategyGrid}>
        {(
          [
            "adaptive",
            "collaborative",
            "parallel",
            "sequential",
          ] as OrchestrationStrategy[]
        ).map((strategy) => (
          <TouchableOpacity
            key={strategy}
            style={[
              styles.strategyCard,
              selectedStrategy === strategy && styles.strategySelected,
            ]}
            onPress={() => setSelectedStrategy(strategy)}
          >
            <Text
              style={[
                styles.strategyText,
                selectedStrategy === strategy && styles.strategyTextSelected,
              ]}
            >
              {strategy.charAt(0).toUpperCase() + strategy.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderUserContext = () => (
    <View style={styles.sectionContainer}>
      <TouchableOpacity
        style={styles.advancedToggle}
        onPress={() => setShowAdvanced(!showAdvanced)}
      >
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <Ionicons
          name={showAdvanced ? "chevron-up" : "chevron-down"}
          size={20}
          color="#6B46C1"
        />
      </TouchableOpacity>

      {showAdvanced && (
        <View style={styles.contextForm}>
          <TextInput
            style={styles.contextInput}
            placeholder="Your name"
            placeholderTextColor="#999"
            value={userContext.name}
            onChangeText={(text) =>
              setUserContext((prev) => ({ ...prev, name: text }))
            }
          />
          <TextInput
            style={styles.contextInput}
            placeholder="Birth date (YYYY-MM-DD)"
            placeholderTextColor="#999"
            value={userContext.birth_date}
            onChangeText={(text) =>
              setUserContext((prev) => ({ ...prev, birth_date: text }))
            }
          />
          <TextInput
            style={styles.contextInput}
            placeholder="Birth time (HH:MM)"
            placeholderTextColor="#999"
            value={userContext.birth_time}
            onChangeText={(text) =>
              setUserContext((prev) => ({ ...prev, birth_time: text }))
            }
          />
          <TextInput
            style={styles.contextInput}
            placeholder="Birth location"
            placeholderTextColor="#999"
            value={userContext.birth_location}
            onChangeText={(text) =>
              setUserContext((prev) => ({ ...prev, birth_location: text }))
            }
          />
        </View>
      )}
    </View>
  );

  const renderSampleQueries = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Sample Questions</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sampleQueriesContainer}
      >
        {sampleQueries.map((sample, index) => (
          <TouchableOpacity
            key={index}
            style={styles.sampleQuery}
            onPress={() => handleSampleQuery(sample)}
          >
            <Text style={styles.sampleQueryText}>{sample}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderResponse = () => {
    if (!response) return null;

    if (!response.success) {
      return (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={24} color="#EF4444" />
          <Text style={styles.errorText}>
            {response.error || "Something went wrong"}
          </Text>
          {response.message && (
            <Text style={styles.errorMessage}>{response.message}</Text>
          )}
        </View>
      );
    }

    if (!response.data) return null;

    return (
      <View style={styles.responseContainer}>
        <Text style={styles.responseTitle}>✨ Your Spiritual Consultation</Text>

        {/* Main orchestrated response */}
        <View style={styles.responseCard}>
          <Text style={styles.responseText}>
            {response.data.orchestrated_response}
          </Text>
          <View style={styles.confidenceContainer}>
            <Text style={styles.confidenceText}>
              Confidence:{" "}
              {(response.data.synthesis_confidence * 100).toFixed(0)}%
            </Text>
          </View>
        </View>

        {/* Individual agent responses */}
        {response.data.individual_responses &&
          response.data.individual_responses.length > 0 && (
            <View style={styles.individualResponsesContainer}>
              <Text style={styles.sectionTitle}>Individual Agent Insights</Text>
              {response.data.individual_responses.map(
                (agentResponse, index) => {
                  const info = getAgentInfo(
                    agentResponse.agent_type as AgentType
                  );
                  return (
                    <View
                      key={index}
                      style={[
                        styles.agentResponseCard,
                        { borderLeftColor: info.color },
                      ]}
                    >
                      <View style={styles.agentResponseHeader}>
                        <Text style={styles.agentResponseIcon}>
                          {info.icon}
                        </Text>
                        <Text
                          style={[
                            styles.agentResponseName,
                            { color: info.color },
                          ]}
                        >
                          {info.name}
                        </Text>
                        <Text style={styles.agentConfidence}>
                          {(agentResponse.confidence * 100).toFixed(0)}%
                        </Text>
                      </View>
                      <Text style={styles.agentResponseText}>
                        {agentResponse.response}
                      </Text>
                    </View>
                  );
                }
              )}
            </View>
          )}

        {/* Recommendations */}
        {response.data.recommendations &&
          response.data.recommendations.length > 0 && (
            <View style={styles.recommendationsContainer}>
              <Text style={styles.sectionTitle}>🎯 Recommendations</Text>
              {response.data.recommendations.map((recommendation, index) => (
                <View key={index} style={styles.recommendationItem}>
                  <Text style={styles.recommendationText}>
                    • {recommendation}
                  </Text>
                </View>
              ))}
            </View>
          )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0F0A1A", "#1A0B2E", "#2D1B69"]}
        style={styles.background}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>🤖 Spiritual AI Orchestration</Text>
            <Text style={styles.subtitle}>
              Advanced multi-agent system for comprehensive spiritual guidance
            </Text>
          </View>

          {renderAgentSelector()}
          {renderStrategySelector()}
          {renderUserContext()}
          {renderSampleQueries()}

          {/* Query input */}
          <View style={styles.queryContainer}>
            <Text style={styles.sectionTitle}>Ask Your Question</Text>
            <TextInput
              style={styles.queryInput}
              placeholder="What would you like to know about your spiritual journey?"
              placeholderTextColor="#999"
              multiline
              value={query}
              onChangeText={setQuery}
            />
          </View>

          {/* Consultation button */}
          <TouchableOpacity
            style={[
              styles.consultButton,
              loading && styles.consultButtonDisabled,
            ]}
            onPress={handleConsultation}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color="#fff" />
                <Text style={styles.consultButtonText}>
                  Get Spiritual Consultation
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Response */}
          {renderResponse()}

          <View style={styles.bottomPadding} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#B8B8D4",
    textAlign: "center",
    lineHeight: 22,
  },
  sectionContainer: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#B8B8D4",
    marginBottom: 16,
  },
  agentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  agentCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 12,
    padding: 16,
    minWidth: "45%",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative",
  },
  agentIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  agentName: {
    fontSize: 14,
    fontWeight: "600",
  },
  agentSelected: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  strategyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  strategyCard: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  strategySelected: {
    backgroundColor: "#6B46C1",
    borderColor: "#6B46C1",
  },
  strategyText: {
    color: "#B8B8D4",
    fontSize: 14,
    fontWeight: "500",
  },
  strategyTextSelected: {
    color: "#fff",
  },
  advancedToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contextForm: {
    marginTop: 16,
    gap: 12,
  },
  contextInput: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  sampleQueriesContainer: {
    flexDirection: "row",
  },
  sampleQuery: {
    backgroundColor: "rgba(107, 70, 193, 0.2)",
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    maxWidth: 200,
  },
  sampleQueryText: {
    color: "#B8B8D4",
    fontSize: 12,
    lineHeight: 16,
  },
  queryContainer: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  queryInput: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
    padding: 16,
    color: "#fff",
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  consultButton: {
    backgroundColor: "#6B46C1",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  consultButtonDisabled: {
    backgroundColor: "rgba(107, 70, 193, 0.5)",
  },
  consultButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  responseContainer: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  responseTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
    textAlign: "center",
  },
  responseCard: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  responseText: {
    color: "#E8E8E8",
    fontSize: 16,
    lineHeight: 24,
  },
  confidenceContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  confidenceText: {
    color: "#6B46C1",
    fontSize: 14,
    fontWeight: "500",
  },
  individualResponsesContainer: {
    marginBottom: 16,
  },
  agentResponseCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  agentResponseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  agentResponseIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  agentResponseName: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  agentConfidence: {
    color: "#B8B8D4",
    fontSize: 12,
  },
  agentResponseText: {
    color: "#E8E8E8",
    fontSize: 14,
    lineHeight: 20,
  },
  recommendationsContainer: {
    marginBottom: 16,
  },
  recommendationItem: {
    marginBottom: 8,
  },
  recommendationText: {
    color: "#B8B8D4",
    fontSize: 14,
    lineHeight: 20,
  },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },
  errorMessage: {
    color: "#FCA5A5",
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },
  bottomPadding: {
    height: 50,
  },
});

export default SpiritualOrchestrationDemo;
