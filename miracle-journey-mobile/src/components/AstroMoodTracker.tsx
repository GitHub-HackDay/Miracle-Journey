import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { Text } from './StyledComponents';
import { COLORS, SPACING, FONT_SIZES } from '../styles/theme';
import { useAuth } from '../contexts/AuthContext';

interface MoodEntry {
  id: number;
  mood_rating: number;
  energy_level: number;
  notes: string;
  date: string;
  astrological_correlation?: string;
}

interface MoodOption {
  rating: number;
  emoji: string;
  label: string;
  color: string;
}

const moodOptions: MoodOption[] = [
  { rating: 1, emoji: '😢', label: 'Very Low', color: '#EF4444' },
  { rating: 2, emoji: '😔', label: 'Low', color: '#F97316' },
  { rating: 3, emoji: '😐', label: 'Neutral', color: '#EAB308' },
  { rating: 4, emoji: '😊', label: 'Good', color: '#22C55E' },
  { rating: 5, emoji: '😄', label: 'Excellent', color: '#10B981' },
];

const energyOptions: MoodOption[] = [
  { rating: 1, emoji: '🔋', label: 'Drained', color: '#EF4444' },
  { rating: 2, emoji: '🔋', label: 'Low', color: '#F97316' },
  { rating: 3, emoji: '🔋', label: 'Moderate', color: '#EAB308' },
  { rating: 4, emoji: '⚡', label: 'High', color: '#22C55E' },
  { rating: 5, emoji: '⚡', label: 'Energized', color: '#10B981' },
];

export const AstroMoodTracker: React.FC = () => {
  const { token } = useAuth();
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number>(3);
  const [selectedEnergy, setSelectedEnergy] = useState<number>(3);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadMoodEntries();
  }, []);

  const loadMoodEntries = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/mood-tracker/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMoodEntries(data.results || data);
      }
    } catch (error) {
      console.error('Error loading mood entries:', error);
      Alert.alert('Error', 'Failed to load mood entries');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMoodEntries();
    setRefreshing(false);
  };

  const submitMoodEntry = async () => {
    try {
      setSubmitting(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/mood-tracker/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mood_rating: selectedMood,
          energy_level: selectedEnergy,
          notes: notes.trim(),
        }),
      });

      if (response.ok) {
        setShowLogModal(false);
        setSelectedMood(3);
        setSelectedEnergy(3);
        setNotes('');
        await loadMoodEntries();
        Alert.alert('Success', 'Mood entry logged successfully! 🌟');
      } else {
        throw new Error('Failed to submit mood entry');
      }
    } catch (error) {
      console.error('Error submitting mood entry:', error);
      Alert.alert('Error', 'Failed to log mood entry');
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

  const getMoodOption = (rating: number) => {
    return moodOptions.find(option => option.rating === rating) || moodOptions[2];
  };

  const getEnergyOption = (rating: number) => {
    return energyOptions.find(option => option.rating === rating) || energyOptions[2];
  };

  const renderMoodSelector = (
    title: string,
    options: MoodOption[],
    selectedValue: number,
    onSelect: (value: number) => void
  ) => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorTitle}>{title}</Text>
      <View style={styles.optionsRow}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.rating}
            style={[
              styles.optionButton,
              selectedValue === option.rating && {
                backgroundColor: option.color + '20',
                borderColor: option.color,
              }
            ]}
            onPress={() => onSelect(option.rating)}
          >
            <Text style={styles.optionEmoji}>{option.emoji}</Text>
            <Text style={[
              styles.optionLabel,
              selectedValue === option.rating && { color: option.color }
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderMoodEntry = (entry: MoodEntry) => {
    const moodOption = getMoodOption(entry.mood_rating);
    const energyOption = getEnergyOption(entry.energy_level);

    return (
      <View key={entry.id} style={styles.entryCard}>
        <View style={styles.entryHeader}>
          <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
          <View style={styles.entryRatings}>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingEmoji}>{moodOption.emoji}</Text>
              <Text style={styles.ratingLabel}>Mood</Text>
            </View>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingEmoji}>{energyOption.emoji}</Text>
              <Text style={styles.ratingLabel}>Energy</Text>
            </View>
          </View>
        </View>

        {entry.notes && (
          <Text style={styles.entryNotes}>{entry.notes}</Text>
        )}

        {entry.astrological_correlation && (
          <View style={styles.correlationContainer}>
            <Text style={styles.correlationTitle}>Astrological Insight</Text>
            <Text style={styles.correlationText}>{entry.astrological_correlation}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderLogModal = () => (
    <Modal
      visible={showLogModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowLogModal(false)}>
            <Text style={styles.modalCancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Log Your Mood</Text>
          <TouchableOpacity 
            onPress={submitMoodEntry}
            disabled={submitting}
          >
            <Text style={[
              styles.modalSaveButton,
              submitting && styles.modalSaveButtonDisabled
            ]}>
              {submitting ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          {renderMoodSelector('How are you feeling?', moodOptions, selectedMood, setSelectedMood)}
          {renderMoodSelector('What\'s your energy level?', energyOptions, selectedEnergy, setSelectedEnergy)}

          <View style={styles.notesContainer}>
            <Text style={styles.notesTitle}>Notes (Optional)</Text>
            <Text style={styles.notesSubtitle}>
              What influenced your mood today? Any thoughts or observations?
            </Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Share your thoughts..."
              placeholderTextColor={COLORS.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
              maxLength={300}
            />
            <Text style={styles.characterCount}>
              {notes.length}/300 characters
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  const calculateAverageMood = () => {
    if (moodEntries.length === 0) return 0;
    const sum = moodEntries.reduce((acc, entry) => acc + entry.mood_rating, 0);
    return (sum / moodEntries.length).toFixed(1);
  };

  const calculateAverageEnergy = () => {
    if (moodEntries.length === 0) return 0;
    const sum = moodEntries.reduce((acc, entry) => acc + entry.energy_level, 0);
    return (sum / moodEntries.length).toFixed(1);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading mood data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Astro-Mood Tracker</Text>
        <Text style={styles.headerSubtitle}>
          Track your emotional patterns and discover cosmic correlations
        </Text>
      </View>

      {moodEntries.length > 0 && (
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{calculateAverageMood()}</Text>
            <Text style={styles.statLabel}>Avg Mood</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{calculateAverageEnergy()}</Text>
            <Text style={styles.statLabel}>Avg Energy</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{moodEntries.length}</Text>
            <Text style={styles.statLabel}>Total Entries</Text>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.entriesContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {moodEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Start tracking your mood to discover patterns with cosmic influences! 🌙✨
            </Text>
          </View>
        ) : (
          moodEntries.map(renderMoodEntry)
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.logButton}
        onPress={() => setShowLogModal(true)}
      >
        <Text style={styles.logButtonText}>📝 Log Today's Mood</Text>
      </TouchableOpacity>

      {renderLogModal()}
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  statValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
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
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  entryDate: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  entryRatings: {
    flexDirection: 'row',
  },
  ratingItem: {
    alignItems: 'center',
    marginLeft: SPACING.md,
  },
  ratingEmoji: {
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  ratingLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  entryNotes: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  correlationContainer: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 12,
  },
  correlationTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  correlationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 18,
  },
  logButton: {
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
  logButtonText: {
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
  modalContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  selectorContainer: {
    marginBottom: SPACING.xl,
  },
  selectorTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  optionButton: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
    marginHorizontal: SPACING.xs,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  optionEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  optionLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  notesContainer: {
    marginBottom: SPACING.lg,
  },
  notesTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  notesSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  notesInput: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: SPACING.sm,
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
});

// Add missing TextInput import
import { TextInput } from 'react-native';
