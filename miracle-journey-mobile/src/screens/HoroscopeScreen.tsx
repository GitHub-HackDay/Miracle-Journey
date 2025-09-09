import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const zodiacSigns = [
  { name: "Aries", emoji: "♈", dates: "Mar 21 - Apr 19" },
  { name: "Taurus", emoji: "♉", dates: "Apr 20 - May 20" },
  { name: "Gemini", emoji: "♊", dates: "May 21 - Jun 20" },
  { name: "Cancer", emoji: "♋", dates: "Jun 21 - Jul 22" },
  { name: "Leo", emoji: "♌", dates: "Jul 23 - Aug 22" },
  { name: "Virgo", emoji: "♍", dates: "Aug 23 - Sep 22" },
  { name: "Libra", emoji: "♎", dates: "Sep 23 - Oct 22" },
  { name: "Scorpio", emoji: "♏", dates: "Oct 23 - Nov 21" },
  { name: "Sagittarius", emoji: "♐", dates: "Nov 22 - Dec 21" },
  { name: "Capricorn", emoji: "♑", dates: "Dec 22 - Jan 19" },
  { name: "Aquarius", emoji: "♒", dates: "Jan 20 - Feb 18" },
  { name: "Pisces", emoji: "♓", dates: "Feb 19 - Mar 20" },
];

const HoroscopeScreen: React.FC = () => {
  const [selectedSign, setSelectedSign] = useState<string | null>(null);
  const [horoscope, setHoroscope] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const fetchHoroscope = async (signName: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const horoscopes = [
        `Today brings exciting opportunities for ${signName}. The alignment of planets suggests a focus on personal growth and new beginnings. Trust your intuition and take calculated risks.`,
        `${signName}, your creative energy is at an all-time high today. Use this cosmic boost to pursue your passions and express yourself authentically. Love may surprise you in unexpected ways.`,
        `The stars encourage ${signName} to focus on relationships today. Communication is key, and honest conversations will strengthen your bonds. Financial stability is within reach.`,
        `${signName}, today's planetary alignment emphasizes balance and harmony. Take time for self-care and reflection. Your patience will be rewarded with meaningful progress.`,
        `Adventure calls to ${signName} today. The cosmos supports bold moves and exploration. Trust your instincts and don't be afraid to step outside your comfort zone.`,
      ];

      const randomHoroscope =
        horoscopes[Math.floor(Math.random() * horoscopes.length)];
      setHoroscope(randomHoroscope);
    } catch (error) {
      setHoroscope(
        "Unable to fetch horoscope at this time. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignSelect = (sign: (typeof zodiacSigns)[0]) => {
    setSelectedSign(sign.name);
    fetchHoroscope(sign.name);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose Your Sign</Text>
          <Text style={styles.subtitle}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </Text>
        </View>

        <View style={styles.signsGrid}>
          {zodiacSigns.map((sign) => (
            <TouchableOpacity
              key={sign.name}
              style={[
                styles.signCard,
                selectedSign === sign.name && styles.selectedSign,
              ]}
              onPress={() => handleSignSelect(sign)}
            >
              <Text style={styles.signEmoji}>{sign.emoji}</Text>
              <Text
                style={[
                  styles.signName,
                  selectedSign === sign.name && styles.selectedSignText,
                ]}
              >
                {sign.name}
              </Text>
              <Text style={styles.signDates}>{sign.dates}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedSign && (
          <View style={styles.horoscopeSection}>
            <View style={styles.horoscopeHeader}>
              <Text style={styles.horoscopeTitle}>
                Daily Horoscope for {selectedSign}
              </Text>
              <TouchableOpacity
                style={styles.refreshButton}
                onPress={() => selectedSign && fetchHoroscope(selectedSign)}
                disabled={loading}
              >
                <Ionicons
                  name="refresh"
                  size={20}
                  color="#667eea"
                  style={loading ? { transform: [{ rotate: "180deg" }] } : {}}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.horoscopeContent}>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#667eea" />
                  <Text style={styles.loadingText}>Reading the stars...</Text>
                </View>
              ) : (
                <Text style={styles.horoscopeText}>{horoscope}</Text>
              )}
            </View>

            <View style={styles.actionsContainer}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="bookmark-outline" size={20} color="#667eea" />
                <Text style={styles.actionButtonText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="share-outline" size={20} color="#667eea" />
                <Text style={styles.actionButtonText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="chatbubble-outline" size={20} color="#667eea" />
                <Text style={styles.actionButtonText}>Discuss</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#b8b8d4",
  },
  signsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  signCard: {
    width: "30%",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  selectedSign: {
    backgroundColor: "rgba(102, 126, 234, 0.2)",
    borderColor: "#667eea",
  },
  signEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  signName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 4,
  },
  selectedSignText: {
    color: "#667eea",
  },
  signDates: {
    fontSize: 10,
    color: "#8e8ea9",
    textAlign: "center",
  },
  horoscopeSection: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    padding: 20,
  },
  horoscopeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  horoscopeTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    flex: 1,
  },
  refreshButton: {
    padding: 8,
  },
  horoscopeContent: {
    marginBottom: 24,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#b8b8d4",
    marginTop: 16,
  },
  horoscopeText: {
    fontSize: 16,
    lineHeight: 24,
    color: "#e8e8e8",
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionButtonText: {
    fontSize: 14,
    color: "#667eea",
    marginLeft: 6,
    fontWeight: "500",
  },
});

export default HoroscopeScreen;
