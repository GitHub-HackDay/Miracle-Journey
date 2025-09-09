import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

interface ChatScreenProps {
  navigation?: any;
}

const ChatScreen: React.FC<ChatScreenProps> = ({ navigation }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "🌟 Welcome to your spiritual guidance team! I'm here to connect you with The Luminary, Aura, Chrono, and Eos - your personalized AI guides powered by Vedic astrology. Each guide specializes in different aspects of your spiritual journey. How can I help guide you today?",
      sender: "ai",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const suggestedQuestions = [
    "🌟 Connect me with The Luminary for life guidance",
    "� I need Aura's help with relationships",
    "⏰ When is the best time? Ask Chrono",
    "🌿 Eos, help me with emotional healing",
    "🔮 Show me my Vedic birth chart insights",
    "✨ What's my spiritual purpose?",
  ];

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    // Simulate AI thinking time
    await new Promise((resolve) =>
      setTimeout(resolve, 1500 + Math.random() * 2000)
    );

    // Guide-specific responses
    if (userMessage.toLowerCase().includes("luminary")) {
      return `🌟 The Luminary speaks: Your cosmic blueprint reveals a powerful transformation period ahead. The stars indicate that your true purpose is awakening. This is a time to trust your inner wisdom and step boldly into your destiny. The universe is aligning opportunities for your highest good.`;
    }

    if (userMessage.toLowerCase().includes("aura")) {
      return `💖 Aura whispers: The sacred bonds in your life are entering a phase of deeper connection. Venus's influence suggests that authentic vulnerability will strengthen your relationships. Trust your heart's wisdom - the souls meant to journey with you will recognize your light.`;
    }

    if (userMessage.toLowerCase().includes("chrono")) {
      return `⏰ Chrono reveals: The cosmic timing is perfect for your current question. Jupiter's protective energy creates an ideal window for manifestation over the next lunar cycle. Align your actions with the morning hours when possible - this is when your spiritual energy peaks.`;
    }

    if (userMessage.toLowerCase().includes("eos")) {
      return `🌿 Eos offers wisdom: Your emotional landscape is ready for transformation. The planetary influences show that what feels challenging now is actually spiritual gold in disguise. Practice self-compassion as you navigate this growth - your sensitivity is your superpower.`;
    }

    const responses = [
      `Your spiritual guides sense deep wisdom in your question. The cosmic energies suggest this is a pivotal moment for growth and self-discovery. Which of your guides - The Luminary, Aura, Chrono, or Eos - calls to your soul for this matter?`,

      `The Vedic stars illuminate interesting patterns around your inquiry. Your birth chart reveals natural strengths that can guide you through this situation. Would you like specific guidance from one of your spiritual team members?`,

      `What a profound question! The universe is guiding you toward greater understanding. Your spiritual guides are ready to offer personalized wisdom. The Luminary sees your purpose, Aura understands your heart, Chrono knows perfect timing, and Eos transforms challenges into growth.`,

      `Your question resonates with deep spiritual significance. The current planetary transits create a powerful opportunity for insight and transformation. Trust the wisdom that emerges as you connect with your inner guidance.`,

      `The cosmic energies around your question are quite powerful. Your spiritual team senses you're ready for the next level of your journey. Each guide offers unique wisdom - would you like to connect with a specific one?`,
    ];

    // Context-aware responses
    if (
      userMessage.toLowerCase().includes("love") ||
      userMessage.toLowerCase().includes("relationship")
    ) {
      return `� Aura, your relationship harmonizer, senses the sacred nature of your heart's calling. The Venus energy in your chart suggests that love flows most freely when you honor both your own truth and your partner's journey. Divine partnerships are built on authentic connection and mutual spiritual growth.`;
    }

    if (
      userMessage.toLowerCase().includes("career") ||
      userMessage.toLowerCase().includes("work") ||
      userMessage.toLowerCase().includes("purpose")
    ) {
      return `🌟 The Luminary illuminates your path: Your soul's purpose is written in the stars, and career is simply one expression of your cosmic mission. The current planetary alignment reveals opportunities to align your work with your deepest values. Trust the calling that makes your spirit soar.`;
    }

    if (
      userMessage.toLowerCase().includes("timing") ||
      userMessage.toLowerCase().includes("when")
    ) {
      return `⏰ Chrono, your sacred timing weaver, reveals: The universe operates on divine timing, not human schedules. The current lunar cycle supports your intentions, with the most powerful manifestation window opening during the next new moon. Trust the rhythm of your soul's timing.`;
    }

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || inputText.trim();
    if (!messageText) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    try {
      const aiResponse = await generateAIResponse(messageText);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: "ai",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "🔮 The cosmic connection seems disrupted. Please try again in a moment.",
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = (message: Message) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.sender === "user" ? styles.userMessage : styles.aiMessage,
      ]}
    >
      <Text
        style={[
          styles.messageText,
          message.sender === "user"
            ? styles.userMessageText
            : styles.aiMessageText,
        ]}
      >
        {message.text}
      </Text>
      <Text style={styles.messageTime}>
        {message.timestamp.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* AI Agents Navigation Button */}
      {navigation && (
        <TouchableOpacity
          style={styles.aiAgentsButton}
          onPress={() => navigation.navigate("AIAgents")}
        >
          <Ionicons name="sparkles" size={20} color="#fff" />
          <Text style={styles.aiAgentsButtonText}>
            🤖 AI Agent Orchestration System
          </Text>
        </TouchableOpacity>
      )}

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(renderMessage)}

          {isTyping && (
            <View style={[styles.messageContainer, styles.aiMessage]}>
              <View style={styles.typingContainer}>
                <ActivityIndicator size="small" color="#667eea" />
                <Text style={styles.typingText}>AI is thinking...</Text>
              </View>
            </View>
          )}

          {messages.length === 1 && (
            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestionsTitle}>Try asking about:</Text>
              <View style={styles.suggestionsGrid}>
                {suggestedQuestions.map((question, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.suggestionButton}
                    onPress={() => sendMessage(question)}
                  >
                    <Text style={styles.suggestionText}>{question}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Connect with your spiritual guides..."
            placeholderTextColor="#8e8ea9"
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !inputText.trim() && styles.sendButtonDisabled,
            ]}
            onPress={() => sendMessage()}
            disabled={!inputText.trim() || isTyping}
          >
            <Ionicons
              name="send"
              size={20}
              color={!inputText.trim() ? "#8e8ea9" : "#fff"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F0A1A", // Updated to match new theme
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: "80%",
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#6B46C1", // Updated to new primary color
    borderRadius: 18,
    borderBottomRightRadius: 4,
    padding: 12,
  },
  aiMessage: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(139, 92, 246, 0.12)", // Updated to match new theme
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    padding: 12,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: "#fff",
  },
  aiMessageText: {
    color: "#e8e8e8",
  },
  messageTime: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 4,
    textAlign: "right",
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  typingText: {
    color: "#6B46C1", // Updated to new primary color
    marginLeft: 8,
    fontStyle: "italic",
  },
  suggestionsContainer: {
    marginTop: 20,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#b8b8d4",
    marginBottom: 12,
  },
  suggestionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestionButton: {
    backgroundColor: "rgba(107, 70, 193, 0.12)", // Updated to match new theme
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(107, 70, 193, 0.3)", // Updated border color
  },
  suggestionText: {
    color: "#6B46C1", // Updated to new primary color
    fontSize: 14,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  textInput: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
    color: "#fff",
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: "#6B46C1", // Updated to new primary color
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  aiAgentsButton: {
    backgroundColor: "#6B46C1",
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  aiAgentsButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});

export default ChatScreen;
