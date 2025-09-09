import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Button } from '../../components/StyledComponents';
import { COLORS, SPACING, FONT_SIZES } from '../../styles/theme';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useOnboardingStore } from '../../contexts/OnboardingStore';

type OnboardingStackParamList = {
  BirthDetails: undefined;
  Notification: undefined;
};

type PreferencesScreenNavigationProp = StackNavigationProp<
  OnboardingStackParamList,
  'Notification'
>;

const PREFERENCES = [
  { id: 'daily_insights', label: 'Daily Cosmic Insights', description: 'Get personalized daily guidance' },
  { id: 'moon_phases', label: 'Moon Phase Alerts', description: 'Stay in tune with lunar cycles' },
  { id: 'retrograde', label: 'Retrograde Notifications', description: 'Be prepared for planetary retrogrades' },
  { id: 'aspects', label: 'Important Aspects', description: 'Get notified about significant planetary aspects' },
  { id: 'transits', label: 'Planetary Transits', description: 'Stay updated on major transits' },
];

const PreferencesScreen = () => {
  const navigation = useNavigation<PreferencesScreenNavigationProp>();
  const { preferences, setPreferences } = useOnboardingStore();
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>(preferences);

  const togglePreference = (id: string) => {
    setSelectedPreferences(prev => 
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const handleNext = () => {
    setPreferences(selectedPreferences);
    navigation.navigate('Notification');
  };

  const isFormValid = () => {
    return selectedPreferences.length > 0;
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Your Preferences</Text>
        <Text style={styles.subtitle}>
          Select what you'd like to be notified about
        </Text>

        <View style={styles.preferencesContainer}>
          {PREFERENCES.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.preferenceItem,
                selectedPreferences.includes(item.id) && styles.preferenceItemSelected,
              ]}
              onPress={() => togglePreference(item.id)}
              activeOpacity={0.7}
            >
              <View style={styles.checkboxContainer}>
                <View
                  style={[
                    styles.checkbox,
                    selectedPreferences.includes(item.id) && styles.checkboxSelected,
                  ]}
                >
                  {selectedPreferences.includes(item.id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
              </View>
              <View style={styles.preferenceTextContainer}>
                <Text style={styles.preferenceTitle}>{item.label}</Text>
                <Text style={styles.preferenceDescription}>{item.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleNext}
          disabled={!isFormValid()}
          style={[styles.button, !isFormValid() && styles.buttonDisabled]}
          textStyle={styles.buttonText}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  preferencesContainer: {
    marginTop: SPACING.md,
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  preferenceItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(124, 77, 255, 0.1)',
  },
  checkboxContainer: {
    marginRight: SPACING.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.background,
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
  },
  preferenceTextContainer: {
    flex: 1,
  },
  preferenceTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xxs,
  },
  preferenceDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: SPACING.md,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: COLORS.disabled,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});

export default PreferencesScreen;
