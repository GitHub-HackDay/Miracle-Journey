import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Text } from './StyledComponents';
import { COLORS, SPACING, FONT_SIZES } from '../styles/theme';
import { useAuth } from '../contexts/AuthContext';

interface DashaOverview {
  current_mahadasha: {
    planet: string;
    start_date: string;
    end_date: string;
    remaining_years: number;
  };
  current_antardasha: {
    planet: string;
    start_date: string;
    end_date: string;
    remaining_months: number;
  };
  current_pratyantardasha: {
    planet: string;
    start_date: string;
    end_date: string;
    remaining_days: number;
  };
  spiritual_guidance: string;
}

interface UniverseMessage {
  id: number;
  content: string;
  created_at: string;
  blessing_count: number;
}

interface QuickAction {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  onPress: () => void;
}

export const PersonalizedHomeDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [dashaOverview, setDashaOverview] = useState<DashaOverview | null>(null);
  const [universeMessage, setUniverseMessage] = useState<UniverseMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const quickActions: QuickAction[] = [
    {
      id: 'chat',
      title: 'AI Guide',
      subtitle: 'Spiritual Chat',
      icon: '🤖',
      color: COLORS.primary,
      onPress: () => {/* Navigate to AI Chat */}
    },
    {
      id: 'message',
      title: 'Message',
      subtitle: 'To Universe',
      icon: '🙏',
      color: '#8B5CF6',
      onPress: () => {/* Navigate to Messages */}
    },
    {
      id: 'mood',
      title: 'Mood',
      subtitle: 'Tracker',
      icon: '😌',
      color: '#10B981',
      onPress: () => {/* Navigate to Mood Tracker */}
    },
    {
      id: 'ritual',
      title: 'Rituals',
      subtitle: 'AI Guided',
      icon: '🕯️',
      color: '#F59E0B',
      onPress: () => {/* Navigate to Rituals */}
    },
    {
      id: 'journal',
      title: 'Journal',
      subtitle: 'Reflection',
      icon: '📔',
      color: '#EF4444',
      onPress: () => {/* Navigate to Journal */}
    },
    {
      id: 'wellness',
      title: 'Wellness',
      subtitle: 'Astro Tips',
      icon: '🧘',
      color: '#06B6D4',
      onPress: () => {/* Navigate to Wellness */}
    }
  ];

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchDashaOverview(),
        fetchUniverseMessage()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDashaOverview = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/current-dasha/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDashaOverview(data);
      }
    } catch (error) {
      console.error('Error fetching dasha overview:', error);
    }
  };

  const fetchUniverseMessage = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/universe-message/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUniverseMessage(data);
      }
    } catch (error) {
      console.error('Error fetching universe message:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const renderGreeting = () => {
    const hour = new Date().getHours();
    let greeting = 'Good Morning';
    if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
    else if (hour >= 17) greeting = 'Good Evening';

    return (
      <View style={styles.greetingContainer}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.userName}>{user?.first_name || 'Spiritual Seeker'}</Text>
      </View>
    );
  };

  const renderDashaCard = () => {
    if (!dashaOverview) return null;

    return (
      <View style={styles.dashaCard}>
        <Text style={styles.cardTitle}>Current Cosmic Period</Text>
        
        <View style={styles.dashaLevel}>
          <Text style={styles.dashaLabel}>Mahadasha</Text>
          <Text style={styles.dashaPlanet}>{dashaOverview.current_mahadasha.planet}</Text>
          <Text style={styles.dashaTime}>
            {dashaOverview.current_mahadasha.remaining_years.toFixed(1)} years remaining
          </Text>
        </View>

        <View style={styles.dashaLevel}>
          <Text style={styles.dashaLabel}>Antardasha</Text>
          <Text style={styles.dashaPlanet}>{dashaOverview.current_antardasha.planet}</Text>
          <Text style={styles.dashaTime}>
            {dashaOverview.current_antardasha.remaining_months} months remaining
          </Text>
        </View>

        <View style={styles.dashaLevel}>
          <Text style={styles.dashaLabel}>Pratyantardasha</Text>
          <Text style={styles.dashaPlanet}>{dashaOverview.current_pratyantardasha.planet}</Text>
          <Text style={styles.dashaTime}>
            {dashaOverview.current_pratyantardasha.remaining_days} days remaining
          </Text>
        </View>

        {dashaOverview.spiritual_guidance && (
          <View style={styles.guidanceContainer}>
            <Text style={styles.guidanceTitle}>Cosmic Guidance</Text>
            <Text style={styles.guidanceText}>{dashaOverview.spiritual_guidance}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderUniverseMessageCard = () => {
    if (!universeMessage) return null;

    return (
      <View style={styles.messageCard}>
        <Text style={styles.cardTitle}>Message from the Universe</Text>
        <Text style={styles.messageText}>{universeMessage.content}</Text>
        <View style={styles.messageFooter}>
          <Text style={styles.messageDate}>
            {formatDate(universeMessage.created_at)}
          </Text>
          <Text style={styles.blessingsCount}>
            🙏 {universeMessage.blessing_count} blessings
          </Text>
        </View>
      </View>
    );
  };

  const renderQuickActions = () => (
    <View style={styles.quickActionsContainer}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={[styles.actionCard, { borderLeftColor: action.color }]}
            onPress={action.onPress}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <Text style={styles.actionTitle}>{action.title}</Text>
            <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your cosmic dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {renderGreeting()}
      {renderDashaCard()}
      {renderUniverseMessageCard()}
      {renderQuickActions()}
    </ScrollView>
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
    backgroundColor: COLORS.background,
  },
  loadingText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  greetingContainer: {
    padding: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  greeting: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  userName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  dashaCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  dashaLevel: {
    marginBottom: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dashaLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dashaPlanet: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginVertical: SPACING.xs,
  },
  dashaTime: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  guidanceContainer: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
  },
  guidanceTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  guidanceText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  messageCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  messageText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: SPACING.md,
    fontStyle: 'italic',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  messageDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  blessingsCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  quickActionsContainer: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: SPACING.sm,
  },
  actionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  actionSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
});
