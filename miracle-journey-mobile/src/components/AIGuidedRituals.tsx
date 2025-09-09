import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
} from "react-native";
import { Text } from "./StyledComponents";
import { COLORS, SPACING, FONT_SIZES } from "../styles/theme";
import { useAuth } from "../contexts/AuthContext";

interface AIRitual {
  id: number;
  title: string;
  description: string;
  steps: string[];
  duration_minutes: number;
  intention: string;
  ritual_type: string;
  is_completed: boolean;
  created_at: string;
  completed_at?: string;
}

interface RitualRequest {
  intention: string;
  ritual_type: string;
  preferred_duration: number;
}

const ritualTypes = [
  { value: "morning", label: "Morning Practice", emoji: "🌅" },
  { value: "evening", label: "Evening Reflection", emoji: "🌙" },
  { value: "manifestation", label: "Manifestation", emoji: "✨" },
  { value: "protection", label: "Protection", emoji: "🛡️" },
  { value: "healing", label: "Healing", emoji: "💚" },
  { value: "gratitude", label: "Gratitude", emoji: "🙏" },
  { value: "cleansing", label: "Energy Cleansing", emoji: "🔮" },
  { value: "abundance", label: "Abundance", emoji: "💰" },
];

const durations = [
  { value: 5, label: "5 minutes" },
  { value: 10, label: "10 minutes" },
  { value: 15, label: "15 minutes" },
  { value: 20, label: "20 minutes" },
  { value: 30, label: "30 minutes" },
];

export const AIGuidedRituals: React.FC = () => {
  const { token } = useAuth();
  const [rituals, setRituals] = useState<AIRitual[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showRitualModal, setShowRitualModal] = useState(false);
  const [selectedRitual, setSelectedRitual] = useState<AIRitual | null>(null);
  const [generating, setGenerating] = useState(false);

  // Request form state
  const [intention, setIntention] = useState("");
  const [selectedType, setSelectedType] = useState("morning");
  const [selectedDuration, setSelectedDuration] = useState(10);

  useEffect(() => {
    loadRituals();
  }, []);

  const loadRituals = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/rituals/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setRituals(data.results || data);
      }
    } catch (error) {
      console.error("Error loading rituals:", error);
      Alert.alert("Error", "Failed to load rituals");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRituals();
    setRefreshing(false);
  };

  const generateRitual = async () => {
    if (!intention.trim()) {
      Alert.alert("Error", "Please enter your intention");
      return;
    }

    try {
      setGenerating(true);
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/rituals/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            intention: intention.trim(),
            ritual_type: selectedType,
            preferred_duration: selectedDuration,
          }),
        }
      );

      if (response.ok) {
        setShowRequestModal(false);
        setIntention("");
        setSelectedType("morning");
        setSelectedDuration(10);
        await loadRituals();
        Alert.alert(
          "Success",
          "Your personalized ritual has been generated! ✨"
        );
      } else {
        throw new Error("Failed to generate ritual");
      }
    } catch (error) {
      console.error("Error generating ritual:", error);
      Alert.alert("Error", "Failed to generate ritual");
    } finally {
      setGenerating(false);
    }
  };

  const completeRitual = async (ritualId: number) => {
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/messages-to-universe/rituals/${ritualId}/complete/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        setRituals((prev) =>
          prev.map((ritual) =>
            ritual.id === ritualId
              ? {
                  ...ritual,
                  is_completed: true,
                  completed_at: new Date().toISOString(),
                }
              : ritual
          )
        );
        setShowRitualModal(false);
        Alert.alert(
          "Congratulations! 🎉",
          "Ritual completed successfully. Your spiritual energy is aligned!"
        );
      } else {
        throw new Error("Failed to complete ritual");
      }
    } catch (error) {
      console.error("Error completing ritual:", error);
      Alert.alert("Error", "Failed to complete ritual");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getRitualTypeInfo = (type: string) => {
    return ritualTypes.find((t) => t.value === type) || ritualTypes[0];
  };

  const renderRitualCard = (ritual: AIRitual) => {
    const typeInfo = getRitualTypeInfo(ritual.ritual_type);

    return (
      <TouchableOpacity
        key={ritual.id}
        style={[
          styles.ritualCard,
          ritual.is_completed && styles.ritualCardCompleted,
        ]}
        onPress={() => {
          setSelectedRitual(ritual);
          setShowRitualModal(true);
        }}
      >
        <View style={styles.ritualHeader}>
          <View style={styles.ritualTypeContainer}>
            <Text style={styles.ritualTypeEmoji}>{typeInfo.emoji}</Text>
            <Text style={styles.ritualType}>{typeInfo.label}</Text>
          </View>
          <Text style={styles.ritualDuration}>
            {ritual.duration_minutes} min
          </Text>
        </View>

        <Text style={styles.ritualTitle}>{ritual.title}</Text>
        <Text style={styles.ritualDescription} numberOfLines={2}>
          {ritual.description}
        </Text>

        <View style={styles.ritualFooter}>
          <Text style={styles.ritualDate}>{formatDate(ritual.created_at)}</Text>
          {ritual.is_completed ? (
            <Text style={styles.completedBadge}>✅ Completed</Text>
          ) : (
            <Text style={styles.pendingBadge}>⏳ Pending</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderRequestModal = () => (
    <Modal
      visible={showRequestModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowRequestModal(false)}>
            <Text style={styles.modalCancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Request AI Ritual</Text>
          <TouchableOpacity
            onPress={generateRitual}
            disabled={generating || !intention.trim()}
          >
            <Text
              style={[
                styles.modalGenerateButton,
                (!intention.trim() || generating) &&
                  styles.modalGenerateButtonDisabled,
              ]}
            >
              {generating ? "Generating..." : "Generate"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>What's your intention?</Text>
            <TextInput
              style={styles.intentionInput}
              placeholder="e.g., I want to attract abundance and prosperity..."
              placeholderTextColor={COLORS.textSecondary}
              value={intention}
              onChangeText={setIntention}
              multiline
              maxLength={200}
            />
            <Text style={styles.characterCount}>{intention.length}/200</Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Ritual Type</Text>
            <View style={styles.typeGrid}>
              {ritualTypes.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeOption,
                    selectedType === type.value && styles.typeOptionSelected,
                  ]}
                  onPress={() => setSelectedType(type.value)}
                >
                  <Text style={styles.typeEmoji}>{type.emoji}</Text>
                  <Text
                    style={[
                      styles.typeLabel,
                      selectedType === type.value && styles.typeLabelSelected,
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Preferred Duration</Text>
            <View style={styles.durationRow}>
              {durations.map((duration) => (
                <TouchableOpacity
                  key={duration.value}
                  style={[
                    styles.durationOption,
                    selectedDuration === duration.value &&
                      styles.durationOptionSelected,
                  ]}
                  onPress={() => setSelectedDuration(duration.value)}
                >
                  <Text
                    style={[
                      styles.durationLabel,
                      selectedDuration === duration.value &&
                        styles.durationLabelSelected,
                    ]}
                  >
                    {duration.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  const renderRitualModal = () => (
    <Modal
      visible={showRitualModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowRitualModal(false)}>
            <Text style={styles.modalCancelButton}>Close</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Ritual Guide</Text>
          {selectedRitual && !selectedRitual.is_completed && (
            <TouchableOpacity onPress={() => completeRitual(selectedRitual.id)}>
              <Text style={styles.modalCompleteButton}>Complete</Text>
            </TouchableOpacity>
          )}
        </View>

        {selectedRitual && (
          <ScrollView style={styles.modalContent}>
            <View style={styles.ritualDetailHeader}>
              <Text style={styles.ritualDetailTitle}>
                {selectedRitual.title}
              </Text>
              <Text style={styles.ritualDetailDescription}>
                {selectedRitual.description}
              </Text>

              <View style={styles.ritualDetailMeta}>
                <Text style={styles.ritualDetailDuration}>
                  ⏱️ {selectedRitual.duration_minutes} minutes
                </Text>
                <Text style={styles.ritualDetailIntention}>
                  🎯 {selectedRitual.intention}
                </Text>
              </View>
            </View>

            <View style={styles.stepsContainer}>
              <Text style={styles.stepsTitle}>Ritual Steps</Text>
              {selectedRitual.steps.map((step, index) => (
                <View key={index} style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your rituals...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI-Guided Rituals</Text>
        <Text style={styles.headerSubtitle}>
          Personalized sacred practices generated by AI based on your
          astrological profile
        </Text>
      </View>

      <ScrollView
        style={styles.ritualsContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {rituals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No rituals yet. Request your first personalized ritual! ✨🔮
            </Text>
          </View>
        ) : (
          rituals.map(renderRitualCard)
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.requestButton}
        onPress={() => setShowRequestModal(true)}
      >
        <Text style={styles.requestButtonText}>🔮 Request New Ritual</Text>
      </TouchableOpacity>

      {renderRequestModal()}
      {renderRitualModal()}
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
    justifyContent: "center",
    alignItems: "center",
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
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  ritualsContainer: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  ritualCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  ritualCardCompleted: {
    opacity: 0.8,
    borderLeftWidth: 4,
    borderLeftColor: "#22C55E",
  },
  ritualHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  ritualTypeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ritualTypeEmoji: {
    fontSize: 18,
    marginRight: SPACING.xs,
  },
  ritualType: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  ritualDuration: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: "bold",
  },
  ritualTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  ritualDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  ritualFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ritualDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  completedBadge: {
    fontSize: FONT_SIZES.sm,
    color: "#22C55E",
    fontWeight: "500",
  },
  pendingBadge: {
    fontSize: FONT_SIZES.sm,
    color: "#F59E0B",
    fontWeight: "500",
  },
  requestButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  requestButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "bold",
    color: COLORS.surface,
  },
  emptyState: {
    padding: SPACING.xl,
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
    fontWeight: "bold",
    color: COLORS.text,
  },
  modalGenerateButton: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: "bold",
  },
  modalGenerateButtonDisabled: {
    color: COLORS.textSecondary,
  },
  modalCompleteButton: {
    fontSize: FONT_SIZES.md,
    color: "#22C55E",
    fontWeight: "bold",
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
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  intentionInput: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: SPACING.sm,
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: "right",
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  typeOption: {
    width: "48%",
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  typeOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  typeEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  typeLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  typeLabelSelected: {
    color: COLORS.primary,
    fontWeight: "bold",
  },
  durationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  durationOption: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  durationOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  durationLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  durationLabelSelected: {
    color: COLORS.primary,
    fontWeight: "bold",
  },
  ritualDetailHeader: {
    marginBottom: SPACING.xl,
  },
  ritualDetailTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  ritualDetailDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  ritualDetailMeta: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 12,
  },
  ritualDetailDuration: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  ritualDetailIntention: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontStyle: "italic",
  },
  stepsContainer: {
    marginBottom: SPACING.xl,
  },
  stepsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  stepItem: {
    flexDirection: "row",
    marginBottom: SPACING.md,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "bold",
    color: COLORS.surface,
  },
  stepText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
  },
});
