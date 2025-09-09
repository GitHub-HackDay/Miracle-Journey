import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { Text } from './StyledComponents';
import { COLORS, SPACING, FONT_SIZES } from '../styles/theme';
import { useAuth } from '../contexts/AuthContext';

interface JournalEntry {
  id: number;
  title: string;
  content: string;
  ai_reflection: string;
  mood_rating: number;
  created_at: string;
  updated_at: string;
}

export const ManifestationJournal: React.FC = () => {
  const { token } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [moodRating, setMoodRating] = useState(3);

  const moodEmojis = ['😢', '😔', '😐', '😊', '😄'];
  const moodLabels = ['Very Low', 'Low', 'Neutral', 'Good', 'Excellent'];

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/journal/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setEntries(data.results || data);
      }
    } catch (error) {
      console.error('Error loading journal entries:', error);
      Alert.alert('Error', 'Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  };

  const submitEntry = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in both title and content');
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/journal/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          mood_rating: moodRating,
        }),
      });

      if (response.ok) {
        setShowEntryModal(false);
        setTitle('');
        setContent('');
        setMoodRating(3);
        await loadEntries();
        Alert.alert('Success', 'Journal entry saved! AI reflection will be generated shortly. ✨');
      } else {
        throw new Error('Failed to submit journal entry');
      }
    } catch (error) {
      console.error('Error submitting journal entry:', error);
      Alert.alert('Error', 'Failed to save journal entry');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }
  };

  const renderMoodSelector = () => (
    <View style={styles.moodSelector}>
      <Text style={styles.moodSelectorTitle}>How are you feeling?</Text>
      <View style={styles.moodOptions}>
        {moodEmojis.map((emoji, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.moodOption,
              moodRating === index + 1 && styles.moodOptionSelected
            ]}
            onPress={() => setMoodRating(index + 1)}
          >
            <Text style={styles.moodEmoji}>{emoji}</Text>
            <Text style={[
              styles.moodLabel,
              moodRating === index + 1 && styles.moodLabelSelected
            ]}>
              {moodLabels[index]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderEntryCard = (entry: JournalEntry) => (
    <TouchableOpacity
      key={entry.id}
      style={styles.entryCard}
      onPress={() => {
        setSelectedEntry(entry);
        setShowViewModal(true);
      }}
    >
      <View style={styles.entryHeader}>
        <Text style={styles.entryTitle}>{entry.title}</Text>
        <View style={styles.entryMeta}>
          <Text style={styles.entryMood}>{moodEmojis[entry.mood_rating - 1]}</Text>
          <Text style={styles.entryDate}>{formatDate(entry.created_at)}</Text>
        </View>
      </View>
      
      <Text style={styles.entryPreview} numberOfLines={3}>
        {entry.content}
      </Text>
      
      {entry.ai_reflection && (
        <View style={styles.reflectionPreview}>
          <Text style={styles.reflectionLabel}>AI Reflection</Text>
          <Text style={styles.reflectionText} numberOfLines={2}>
            {entry.ai_reflection}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderEntryModal = () => (
    <Modal
      visible={showEntryModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowEntryModal(false)}>
            <Text style={styles.modalCancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>New Journal Entry</Text>
          <TouchableOpacity 
            onPress={submitEntry}
            disabled={submitting || !title.trim() || !content.trim()}
          >
            <Text style={[
              styles.modalSaveButton,
              (!title.trim() || !content.trim() || submitting) && styles.modalSaveButtonDisabled
            ]}>
              {submitting ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Title</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="What's on your mind today?"
              placeholderTextColor={COLORS.textSecondary}
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />
            <Text style={styles.characterCount}>{title.length}/100</Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Your Thoughts</Text>
            <TextInput
              style={styles.contentInput}
              placeholder="Share your thoughts, dreams, goals, or reflections..."
              placeholderTextColor={COLORS.textSecondary}
              value={content}
              onChangeText={setContent}
              multiline
              maxLength={1000}
              textAlignVertical="top"
            />
            <Text style={styles.characterCount}>{content.length}/1000</Text>
          </View>

          {renderMoodSelector()}
        </ScrollView>
      </View>
    </Modal>
  );

  const renderViewModal = () => (
    <Modal
      visible={showViewModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowViewModal(false)}>
            <Text style={styles.modalCancelButton}>Close</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Journal Entry</Text>
          <View style={styles.modalPlaceholder} />
        </View>

        {selectedEntry && (
          <ScrollView style={styles.modalContent}>
            <View style={styles.entryDetail}>
              <View style={styles.entryDetailHeader}>
                <Text style={styles.entryDetailTitle}>{selectedEntry.title}</Text>
                <View style={styles.entryDetailMeta}>
                  <Text style={styles.entryDetailMood}>
                    {moodEmojis[selectedEntry.mood_rating - 1]} {moodLabels[selectedEntry.mood_rating - 1]}
                  </Text>
                  <Text style={styles.entryDetailDate}>
                    {formatDate(selectedEntry.created_at)}
                  </Text>
                </View>
              </View>

              <View style={styles.contentSection}>
                <Text style={styles.contentTitle}>Your Thoughts</Text>
                <Text style={styles.contentText}>{selectedEntry.content}</Text>
              </View>

              {selectedEntry.ai_reflection && (
                <View style={styles.reflectionSection}>
                  <Text style={styles.reflectionTitle}>AI Reflection & Insights</Text>
                  <View style={styles.reflectionContainer}>
                    <Text style={styles.reflectionFullText}>{selectedEntry.ai_reflection}</Text>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your journal...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manifestation Journal</Text>
        <Text style={styles.headerSubtitle}>
          Private reflections with AI-powered insights for spiritual growth
        </Text>
      </View>

      <ScrollView
        style={styles.entriesContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Start your spiritual journey with your first journal entry! 📔✨
            </Text>
          </View>
        ) : (
          entries.map(renderEntryCard)
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowEntryModal(true)}
      >
        <Text style={styles.addButtonText}>📝 New Entry</Text>
      </TouchableOpacity>

      {renderEntryModal()}
      {renderViewModal()}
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
  entriesContainer: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  entryCard: {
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
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  entryTitle: {
    flex: 1,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: SPACING.md,
  },
  entryMeta: {
    alignItems: 'flex-end',
  },
  entryMood: {
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  entryDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  entryPreview: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  reflectionPreview: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 12,
  },
  reflectionLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  reflectionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 18,
  },
  addButton: {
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
  addButtonText: {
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
  modalSaveButton: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  modalSaveButtonDisabled: {
    color: COLORS.textSecondary,
  },
  modalPlaceholder: {
    width: 60,
  },
  modalContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  formSection: {
    marginBottom: SPACING.xl,
  },
  formLabel: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  titleInput: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  contentInput: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    minHeight: 120,
    marginBottom: SPACING.sm,
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  moodSelector: {
    marginBottom: SPACING.lg,
  },
  moodSelectorTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  moodOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodOption: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
    marginHorizontal: SPACING.xs,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  moodOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  moodLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  moodLabelSelected: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  entryDetail: {
    marginBottom: SPACING.xl,
  },
  entryDetailHeader: {
    marginBottom: SPACING.xl,
  },
  entryDetailTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  entryDetailMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
  },
  entryDetailMood: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  entryDetailDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  contentSection: {
    marginBottom: SPACING.xl,
  },
  contentTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  contentText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 24,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 12,
  },
  reflectionSection: {
    marginBottom: SPACING.xl,
  },
  reflectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  reflectionContainer: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.lg,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  reflectionFullText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
    fontStyle: 'italic',
  },
});
