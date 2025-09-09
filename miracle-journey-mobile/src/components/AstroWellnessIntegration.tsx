import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Text } from './StyledComponents';
import { COLORS, SPACING, FONT_SIZES } from '../styles/theme';
import { useAuth } from '../contexts/AuthContext';

interface WellnessTip {
  id: number;
  category: string;
  title: string;
  description: string;
  astrological_basis: string;
  created_at: string;
}

interface WellnessCategory {
  key: string;
  title: string;
  emoji: string;
  color: string;
}

const wellnessCategories: WellnessCategory[] = [
  { key: 'ayurveda', title: 'Ayurveda', emoji: '🌿', color: '#22C55E' },
  { key: 'yoga', title: 'Yoga', emoji: '🧘', color: '#8B5CF6' },
  { key: 'breathwork', title: 'Breathwork', emoji: '💨', color: '#06B6D4' },
  { key: 'diet', title: 'Diet', emoji: '🥗', color: '#F59E0B' },
  { key: 'meditation', title: 'Meditation', emoji: '🕉️', color: '#EF4444' },
  { key: 'crystals', title: 'Crystals', emoji: '💎', color: '#EC4899' },
];

export const AstroWellnessIntegration: React.FC = () => {
  const { token } = useAuth();
  const [wellnessTips, setWellnessTips] = useState<WellnessTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadWellnessTips();
  }, []);

  const loadWellnessTips = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/wellness/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setWellnessTips(data.results || data);
      }
    } catch (error) {
      console.error('Error loading wellness tips:', error);
      Alert.alert('Error', 'Failed to load wellness recommendations');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWellnessTips();
    setRefreshing(false);
  };

  const generateNewTips = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/wellness/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        await loadWellnessTips();
        Alert.alert('Success', 'New personalized wellness tips generated! 🌟');
      } else {
        throw new Error('Failed to generate wellness tips');
      }
    } catch (error) {
      console.error('Error generating wellness tips:', error);
      Alert.alert('Error', 'Failed to generate new wellness tips');
    }
  };

  const getCategoryInfo = (category: string) => {
    return wellnessCategories.find(cat => cat.key === category) || wellnessCategories[0];
  };

  const filteredTips = selectedCategory === 'all' 
    ? wellnessTips 
    : wellnessTips.filter(tip => tip.category === selectedCategory);

  const renderCategoryFilter = () => (
    <View style={styles.categoryFilter}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          style={[
            styles.categoryChip,
            selectedCategory === 'all' && styles.categoryChipSelected
          ]}
          onPress={() => setSelectedCategory('all')}
        >
          <Text style={[
            styles.categoryChipText,
            selectedCategory === 'all' && styles.categoryChipTextSelected
          ]}>
            All
          </Text>
        </TouchableOpacity>
        
        {wellnessCategories.map((category) => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.categoryChip,
              selectedCategory === category.key && styles.categoryChipSelected
            ]}
            onPress={() => setSelectedCategory(category.key)}
          >
            <Text style={styles.categoryEmoji}>{category.emoji}</Text>
            <Text style={[
              styles.categoryChipText,
              selectedCategory === category.key && styles.categoryChipTextSelected
            ]}>
              {category.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderWellnessTip = (tip: WellnessTip) => {
    const categoryInfo = getCategoryInfo(tip.category);
    
    return (
      <View key={tip.id} style={styles.tipCard}>
        <View style={styles.tipHeader}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeEmoji}>{categoryInfo.emoji}</Text>
            <Text style={[styles.categoryBadgeText, { color: categoryInfo.color }]}>
              {categoryInfo.title}
            </Text>
          </View>
        </View>

        <Text style={styles.tipTitle}>{tip.title}</Text>
        <Text style={styles.tipDescription}>{tip.description}</Text>

        <View style={styles.astroBasisContainer}>
          <Text style={styles.astroBasisTitle}>Astrological Basis</Text>
          <Text style={styles.astroBasisText}>{tip.astrological_basis}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading wellness recommendations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Astro-Wellness</Text>
        <Text style={styles.headerSubtitle}>
          Personalized wellness recommendations based on your astrological profile
        </Text>
      </View>

      {renderCategoryFilter()}

      <ScrollView
        style={styles.tipsContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredTips.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {selectedCategory === 'all' 
                ? 'No wellness tips yet. Generate your first personalized recommendations! 🌟'
                : `No ${getCategoryInfo(selectedCategory).title.toLowerCase()} tips available yet.`
              }
            </Text>
          </View>
        ) : (
          filteredTips.map(renderWellnessTip)
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.generateButton}
        onPress={generateNewTips}
      >
        <Text style={styles.generateButtonText}>🌟 Generate New Tips</Text>
      </TouchableOpacity>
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
  categoryFilter: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    marginRight: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  categoryEmoji: {
    fontSize: 16,
    marginRight: SPACING.xs,
  },
  categoryChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  categoryChipTextSelected: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  tipsContainer: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  tipCard: {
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
  tipHeader: {
    marginBottom: SPACING.md,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  categoryBadgeEmoji: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  categoryBadgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
  },
  tipTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  tipDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  astroBasisContainer: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  astroBasisTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  astroBasisText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  generateButton: {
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
  generateButtonText: {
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
});
