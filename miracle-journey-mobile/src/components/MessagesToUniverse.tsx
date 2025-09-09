import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { Text } from './StyledComponents';
import { COLORS, SPACING, FONT_SIZES } from '../styles/theme';
import { useAuth } from '../contexts/AuthContext';

interface MessageToUniverse {
  id: number;
  content: string;
  is_anonymous: boolean;
  created_at: string;
  blessing_count: number;
  user_blessed: boolean;
}

export const MessagesToUniverse: React.FC = () => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState<MessageToUniverse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data.results || data);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      Alert.alert('Error', 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMessages();
    setRefreshing(false);
  };

  const submitMessage = async () => {
    if (!newMessage.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newMessage.trim(),
          is_anonymous: isAnonymous,
        }),
      });

      if (response.ok) {
        setNewMessage('');
        setShowComposeModal(false);
        await loadMessages();
        Alert.alert('Success', 'Your message has been sent to the universe 🙏');
      } else {
        throw new Error('Failed to submit message');
      }
    } catch (error) {
      console.error('Error submitting message:', error);
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  const blessMessage = async (messageId: number) => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/${messageId}/bless/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Update the message in the local state
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, blessing_count: msg.blessing_count + 1, user_blessed: true }
            : msg
        ));
      } else {
        const errorData = await response.json();
        Alert.alert('Error', errorData.error || 'Failed to bless message');
      }
    } catch (error) {
      console.error('Error blessing message:', error);
      Alert.alert('Error', 'Failed to bless message');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 168) {
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderMessage = (message: MessageToUniverse) => (
    <View key={message.id} style={styles.messageCard}>
      <Text style={styles.messageContent}>{message.content}</Text>
      
      <View style={styles.messageFooter}>
        <View style={styles.messageInfo}>
          <Text style={styles.messageTime}>{formatDate(message.created_at)}</Text>
          {!message.is_anonymous && (
            <Text style={styles.messageAuthor}>• Public</Text>
          )}
        </View>
        
        <TouchableOpacity
          style={[
            styles.blessButton,
            message.user_blessed && styles.blessButtonBlessed
          ]}
          onPress={() => blessMessage(message.id)}
          disabled={message.user_blessed}
        >
          <Text style={[
            styles.blessButtonText,
            message.user_blessed && styles.blessButtonTextBlessed
          ]}>
            🙏 {message.blessing_count}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderComposeModal = () => (
    <Modal
      visible={showComposeModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowComposeModal(false)}>
            <Text style={styles.modalCancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Message to Universe</Text>
          <TouchableOpacity 
            onPress={submitMessage}
            disabled={submitting || !newMessage.trim()}
          >
            <Text style={[
              styles.modalSendButton,
              (!newMessage.trim() || submitting) && styles.modalSendButtonDisabled
            ]}>
              {submitting ? 'Sending...' : 'Send'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modalContent}>
          <TextInput
            style={styles.messageInput}
            placeholder="Share your prayers, intentions, or gratitude with the universe..."
            placeholderTextColor={COLORS.textSecondary}
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={500}
            autoFocus
          />

          <View style={styles.anonymousToggle}>
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => setIsAnonymous(!isAnonymous)}
            >
              <View style={[
                styles.toggleCircle,
                isAnonymous && styles.toggleCircleActive
              ]}>
                {isAnonymous && <Text style={styles.toggleCheck}>✓</Text>}
              </View>
              <View style={styles.toggleTextContainer}>
                <Text style={styles.toggleTitle}>Send Anonymously</Text>
                <Text style={styles.toggleSubtitle}>
                  Your message will be shared without identifying you
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <Text style={styles.characterCount}>
            {newMessage.length}/500 characters
          </Text>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages to Universe</Text>
        <Text style={styles.headerSubtitle}>
          Share your prayers and intentions with the cosmic community
        </Text>
      </View>

      <ScrollView
        style={styles.messagesContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No messages yet. Be the first to share with the universe! 🌟
            </Text>
          </View>
        ) : (
          messages.map(renderMessage)
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.composeButton}
        onPress={() => setShowComposeModal(true)}
      >
        <Text style={styles.composeButtonText}>✨ Send Message</Text>
      </TouchableOpacity>

      {renderComposeModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  header: {
    padding: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  messageCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  messageContent: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  messageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  messageTime: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  messageAuthor: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  blessButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
  },
  blessButtonBlessed: {
    backgroundColor: COLORS.primary,
  },
  blessButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  blessButtonTextBlessed: {
    color: COLORS.surface,
  },
  composeButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  composeButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  emptyState: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalCancelButton: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalSendButton: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  modalSendButtonDisabled: {
    color: COLORS.textSecondary,
  },
  modalContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  messageInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    textAlignVertical: 'top',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: SPACING.lg,
  },
  anonymousToggle: {
    marginBottom: SPACING.lg,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleCircleActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleCheck: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
  },
  toggleTextContainer: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  toggleSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
});
