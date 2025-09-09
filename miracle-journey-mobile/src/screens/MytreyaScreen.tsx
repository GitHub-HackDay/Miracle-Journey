/**
 * MytreyaScreen - Main Mytreya AI Agent Interface
 * 
 * Provides conversational spiritual guidance with GraphRAG-powered knowledge base
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface Message {
  id: string;
  type: 'user' | 'mytreya';
  content: string;
  timestamp: Date;
  sources?: Source[];
  isTyping?: boolean;
}

interface Source {
  type: 'entity' | 'community_report';
  name?: string;
  title?: string;
  description: string;
  entity_type?: string;
}

interface DailyDarshan {
  darshan: string;
  source_community: string;
  date: string;
}

const MytreyaScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dailyDarshan, setDailyDarshan] = useState<DailyDarshan | null>(null);
  const [showSources, setShowSources] = useState<{ [key: string]: boolean }>({});
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadDailyDarshan();
    addWelcomeMessage();
  }, []);

  const loadDailyDarshan = async () => {
    try {
      const response = await fetch('/api/mytreya/darshan/', {
        headers: {
          'Authorization': `Bearer ${await getAuthToken()}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setDailyDarshan(data);
      }
    } catch (error) {
      console.error('Failed to load daily darshan:', error);
    }
  };

  const getAuthToken = async (): Promise<string> => {
    // Implementation depends on your auth system
    // This is a placeholder
    return 'your-auth-token';
  };

  const addWelcomeMessage = () => {
    const welcomeMessage: Message = {
      id: 'welcome',
      type: 'mytreya',
      content: `🙏 Namaste, I am Mytreya, your AI spiritual guide. I draw wisdom from sacred texts, spiritual traditions, and esoteric knowledge from around the world.

I can help you with:
• Spiritual guidance and practices
• Understanding sacred texts and teachings
• Meditation and mindfulness techniques
• Astrological insights based on your birth chart
• Daily spiritual inspiration

How may I assist you on your spiritual journey today?`,
      timestamp: new Date(),
    };
    
    setMessages([welcomeMessage]);
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    const typingMessage: Message = {
      id: 'typing',
      type: 'mytreya',
      content: '',
      timestamp: new Date(),
      isTyping: true,
    };

    setMessages(prev => [...prev, userMessage, typingMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/mytreya/ask/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getAuthToken()}`,
        },
        body: JSON.stringify({
          question: userMessage.content,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        const mytreyaResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: 'mytreya',
          content: data.response,
          timestamp: new Date(),
          sources: data.sources,
        };

        setMessages(prev => prev.filter(m => m.id !== 'typing').concat(mytreyaResponse));
      } else {
        throw new Error('Failed to get response');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'mytreya',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date(),
      };

      setMessages(prev => prev.filter(m => m.id !== 'typing').concat(errorMessage));
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSources = (messageId: string) => {
    setShowSources(prev => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };

  const renderMessage = (message: Message) => {
    const isUser = message.type === 'user';
    
    return (
      <View key={message.id} style={[styles.messageContainer, isUser ? styles.userMessage : styles.mytreyaMessage]}>
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.mytreyaBubble]}>
          {message.isTyping ? (
            <View style={styles.typingContainer}>
              <ActivityIndicator size="small" color="#8B5CF6" />
              <Text style={styles.typingText}>Mytreya is thinking...</Text>
            </View>
          ) : (
            <>
              <Text style={[styles.messageText, isUser ? styles.userText : styles.mytreyaText]}>
                {message.content}
              </Text>
              
              {message.sources && message.sources.length > 0 && (
                <View style={styles.sourcesContainer}>
                  <TouchableOpacity
                    style={styles.sourcesToggle}
                    onPress={() => toggleSources(message.id)}
                  >
                    <Icon name="library-books" size={16} color="#8B5CF6" />
                    <Text style={styles.sourcesToggleText}>
                      {showSources[message.id] ? 'Hide' : 'Show'} Sources ({message.sources.length})
                    </Text>
                  </TouchableOpacity>
                  
                  {showSources[message.id] && (
                    <View style={styles.sourcesList}>
                      {message.sources.map((source, index) => (
                        <View key={index} style={styles.sourceItem}>
                          <Text style={styles.sourceName}>
                            {source.name || source.title}
                            {source.entity_type && ` (${source.entity_type})`}
                          </Text>
                          <Text style={styles.sourceDescription}>
                            {source.description}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </>
          )}
        </View>
        
        <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.mytreyaTimestamp]}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  const renderDailyDarshan = () => {
    if (!dailyDarshan) return null;

    return (
      <View style={styles.darshanContainer}>
        <View style={styles.darshanHeader}>
          <Icon name="auto-awesome" size={20} color="#F59E0B" />
          <Text style={styles.darshanTitle}>Daily Darshan</Text>
          <Text style={styles.darshanDate}>{dailyDarshan.date}</Text>
        </View>
        
        <Text style={styles.darshanText}>{dailyDarshan.darshan}</Text>
        
        <Text style={styles.darshanSource}>
          — {dailyDarshan.source_community}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Icon name="psychology" size={24} color="#8B5CF6" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Mytreya</Text>
            <Text style={styles.headerSubtitle}>AI Spiritual Guide</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView 
        style={styles.content} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {renderDailyDarshan()}
          
          {messages.map(renderMessage)}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask Mytreya about spiritual wisdom..."
            placeholderTextColor="#9CA3AF"
            multiline
            maxLength={500}
            editable={!isLoading}
          />
          
          <TouchableOpacity
            style={[styles.sendButton, (!inputText.trim() || isLoading) && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Icon name="send" size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0A1A',
  },
  header: {
    backgroundColor: '#1F1532',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#312E81',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#312E81',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#CBD5E1',
  },
  content: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  darshanContainer: {
    backgroundColor: '#1F1532',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  darshanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  darshanTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F59E0B',
    marginLeft: 8,
    flex: 1,
  },
  darshanDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  darshanText: {
    fontSize: 14,
    color: '#F8FAFC',
    lineHeight: 20,
    marginBottom: 12,
  },
  darshanSource: {
    fontSize: 12,
    color: '#CBD5E1',
    fontStyle: 'italic',
    textAlign: 'right',
  },
  messageContainer: {
    marginBottom: 16,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  mytreyaMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '85%',
    borderRadius: 16,
    padding: 12,
  },
  userBubble: {
    backgroundColor: '#6B46C1',
    borderBottomRightRadius: 4,
  },
  mytreyaBubble: {
    backgroundColor: '#1F1532',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#312E81',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  mytreyaText: {
    color: '#F8FAFC',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    marginHorizontal: 4,
  },
  userTimestamp: {
    color: '#CBD5E1',
    textAlign: 'right',
  },
  mytreyaTimestamp: {
    color: '#9CA3AF',
    textAlign: 'left',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingText: {
    color: '#8B5CF6',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  sourcesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#312E81',
  },
  sourcesToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sourcesToggleText: {
    color: '#8B5CF6',
    fontSize: 12,
    marginLeft: 4,
  },
  sourcesList: {
    marginTop: 8,
  },
  sourceItem: {
    backgroundColor: '#0F0A1A',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
  },
  sourceName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8B5CF6',
    marginBottom: 2,
  },
  sourceDescription: {
    fontSize: 11,
    color: '#9CA3AF',
    lineHeight: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: '#1F1532',
    borderTopWidth: 1,
    borderTopColor: '#312E81',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#0F0A1A',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#F8FAFC',
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#312E81',
  },
  sendButton: {
    backgroundColor: '#6B46C1',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#4B5563',
  },
});

export default MytreyaScreen;
