import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import LlamaAIAgents, {
  AstrologyReading,
  NumerologyReading,
  TarotReading,
  SpiritualGuidance,
} from '../services/LlamaAIAgents';
import { useTheme } from '../contexts/ThemeContext';

interface AIAgentDemoProps {
  navigation?: any;
}

type AgentType = 'astrology' | 'numerology' | 'tarot' | 'spiritual' | 'comprehensive';

const AIAgentDemo: React.FC<AIAgentDemoProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const colors = theme.colors;
  const [question, setQuestion] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<AgentType>('astrology');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const agentOptions = [
    { type: 'astrology' as AgentType, name: '🌟 Astrology Expert', description: 'Celestia - Master Astrologer' },
    { type: 'numerology' as AgentType, name: '🔢 Numerology Master', description: 'Pythagoras - Sacred Numbers' },
    { type: 'tarot' as AgentType, name: '🎴 Tarot Reader', description: 'Luna - Card Wisdom' },
    { type: 'spiritual' as AgentType, name: '🧘 Spiritual Coach', description: 'Sage - Life Guidance' },
    { type: 'comprehensive' as AgentType, name: '✨ All Agents', description: 'Complete Reading' },
  ];

  const handleGetReading = async () => {
    if (!question.trim()) {
      Alert.alert('Question Required', 'Please enter a question for the reading.');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      let response;

      if (selectedAgent === 'comprehensive') {
        // Get readings from all agents
        response = await LlamaAIAgents.getComprehensiveReading(question, {
          fullName: fullName.trim() || undefined,
          birthDate: birthDate.trim() || undefined,
        });
      } else {
        // Get reading from specific agent
        const agent = LlamaAIAgents.getAgent(selectedAgent);
        
        switch (selectedAgent) {
          case 'astrology':
            response = await agent.getAstrologyReading(question);
            break;
          case 'numerology':
            if (!fullName.trim() || !birthDate.trim()) {
              Alert.alert('Information Required', 'Numerology readings require your full name and birth date.');
              setLoading(false);
              return;
            }
            response = await agent.getNumerologyReading(fullName, birthDate, question);
            break;
          case 'tarot':
            response = await agent.getTarotReading(question, 'Three Card');
            break;
          case 'spiritual':
            response = await agent.getSpiritualGuidance(question, 'General');
            break;
        }
      }

      setResults(response);
    } catch (error) {
      console.error('AI Agent Error:', error);
      Alert.alert('Error', 'Failed to get reading. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderAstrologyReading = (reading: AstrologyReading) => (
    <View style={[styles.readingContainer, { backgroundColor: colors.surface }]}>
      <Text style={[styles.readingTitle, { color: colors.primary }]}>
        {reading.agentType} - {reading.success ? '✨ Reading Complete' : '⚠️ Partial Reading'}
      </Text>
      <Text style={[styles.readingMessage, { color: colors.onSurface }]}>
        {reading.message}
      </Text>
      
      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🌌 Planetary Influences
        </Text>
        {reading.reading.planetaryInfluences.map((influence, index) => (
          <Text key={index} style={[styles.listItem, { color: colors.onSurface }]}>
            • {influence}
          </Text>
        ))}
      </View>

      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🔮 Predictions
        </Text>
        {reading.reading.predictions.map((prediction, index) => (
          <Text key={index} style={[styles.listItem, { color: colors.onSurface }]}>
            • {prediction}
          </Text>
        ))}
      </View>

      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🌟 Lucky Elements
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          Colors: {reading.reading.luckyElements.colors.join(', ')}
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          Numbers: {reading.reading.luckyElements.numbers.join(', ')}
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          Days: {reading.reading.luckyElements.days.join(', ')}
        </Text>
      </View>
    </View>
  );

  const renderNumerologyReading = (reading: NumerologyReading) => (
    <View style={[styles.readingContainer, { backgroundColor: colors.surface }]}>
      <Text style={[styles.readingTitle, { color: colors.primary }]}>
        {reading.agentType} - Life Path {reading.numerology.lifePathNumber}
      </Text>
      <Text style={[styles.readingMessage, { color: colors.onSurface }]}>
        {reading.message}
      </Text>
      
      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🔢 Life Path Meaning
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          {reading.numerology.lifePathMeaning}
        </Text>
      </View>

      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          ✨ Strengths
        </Text>
        {reading.numerology.strengths.map((strength, index) => (
          <Text key={index} style={[styles.listItem, { color: colors.onSurface }]}>
            • {strength}
          </Text>
        ))}
      </View>
    </View>
  );

  const renderTarotReading = (reading: TarotReading) => (
    <View style={[styles.readingContainer, { backgroundColor: colors.surface }]}>
      <Text style={[styles.readingTitle, { color: colors.primary }]}>
        {reading.agentType} - {reading.tarot.spread} Spread
      </Text>
      <Text style={[styles.readingMessage, { color: colors.onSurface }]}>
        {reading.message}
      </Text>
      
      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🎴 Cards Drawn
        </Text>
        {reading.tarot.cards.map((card, index) => (
          <View key={index} style={styles.cardContainer}>
            <Text style={[styles.cardName, { color: colors.primary }]}>
              {card.name} {card.reversed ? '(Reversed)' : ''}
            </Text>
            <Text style={[styles.cardPosition, { color: colors.onSurfaceVariant }]}>
              Position: {card.position}
            </Text>
            <Text style={[styles.cardMeaning, { color: colors.onSurface }]}>
              {card.meaning}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          💫 Overall Message
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          {reading.tarot.overallMessage}
        </Text>
      </View>
    </View>
  );

  const renderSpiritualGuidance = (guidance: SpiritualGuidance) => (
    <View style={[styles.readingContainer, { backgroundColor: colors.surface }]}>
      <Text style={[styles.readingTitle, { color: colors.primary }]}>
        {guidance.agentType}
      </Text>
      <Text style={[styles.readingMessage, { color: colors.onSurface }]}>
        {guidance.message}
      </Text>
      
      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🙏 Spiritual Message
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          {guidance.guidance.spiritualMessage}
        </Text>
      </View>

      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          🧘 Meditation Suggestion
        </Text>
        <Text style={[styles.listItem, { color: colors.onSurface }]}>
          {guidance.guidance.meditationSuggestion}
        </Text>
      </View>

      <View style={styles.readingSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          💎 Crystal Recommendations
        </Text>
        {guidance.guidance.crystalRecommendations.map((crystal, index) => (
          <Text key={index} style={[styles.listItem, { color: colors.onSurface }]}>
            • {crystal}
          </Text>
        ))}
      </View>
    </View>
  );

  const renderResults = () => {
    if (!results) return null;

    if (selectedAgent === 'comprehensive') {
      return (
        <View>
          {results.astrology && renderAstrologyReading(results.astrology)}
          {results.numerology && renderNumerologyReading(results.numerology)}
          {results.tarot && renderTarotReading(results.tarot)}
          {results.spiritual && renderSpiritualGuidance(results.spiritual)}
        </View>
      );
    }

    // Single agent result
    switch (selectedAgent) {
      case 'astrology':
        return renderAstrologyReading(results);
      case 'numerology':
        return renderNumerologyReading(results);
      case 'tarot':
        return renderTarotReading(results);
      case 'spiritual':
        return renderSpiritualGuidance(results);
      default:
        return null;
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.onBackground }]}>
        🤖 AI Spiritual Agents
      </Text>
      <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
        Powered by Meta Llama 3.1
      </Text>

      {/* Agent Selection */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.onBackground }]}>
          Choose Your Spiritual Guide:
        </Text>
        {agentOptions.map((option) => (
          <TouchableOpacity
            key={option.type}
            style={[
              styles.agentOption,
              {
                backgroundColor: selectedAgent === option.type ? colors.primaryContainer : colors.surface,
                borderColor: colors.outline,
              },
            ]}
            onPress={() => setSelectedAgent(option.type)}
          >
            <Text
              style={[
                styles.agentName,
                { color: selectedAgent === option.type ? colors.onPrimaryContainer : colors.onSurface },
              ]}
            >
              {option.name}
            </Text>
            <Text
              style={[
                styles.agentDescription,
                { color: selectedAgent === option.type ? colors.onPrimaryContainer : colors.onSurfaceVariant },
              ]}
            >
              {option.description}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Input Fields */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.onBackground }]}>
          Your Question:
        </Text>
        <TextInput
          style={[styles.textInput, { backgroundColor: colors.surface, color: colors.onSurface, borderColor: colors.outline }]}
          value={question}
          onChangeText={setQuestion}
          placeholder="What guidance do you seek from the spiritual realm?"
          placeholderTextColor={colors.onSurfaceVariant}
          multiline
          numberOfLines={3}
        />
      </View>

      {(selectedAgent === 'numerology' || selectedAgent === 'comprehensive') && (
        <>
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.onBackground }]}>
              Full Name (for Numerology):
            </Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.surface, color: colors.onSurface, borderColor: colors.outline }]}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              placeholderTextColor={colors.onSurfaceVariant}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.onBackground }]}>
              Birth Date (for Numerology):
            </Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.surface, color: colors.onSurface, borderColor: colors.outline }]}
              value={birthDate}
              onChangeText={setBirthDate}
              placeholder="YYYY-MM-DD (e.g., 1990-05-15)"
              placeholderTextColor={colors.onSurfaceVariant}
            />
          </View>
        </>
      )}

      {/* Get Reading Button */}
      <TouchableOpacity
        style={[styles.getReadingButton, { backgroundColor: colors.primary }]}
        onPress={handleGetReading}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
            ✨ Get Spiritual Reading
          </Text>
        )}
      </TouchableOpacity>

      {/* Results */}
      {renderResults()}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  agentOption: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  agentName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  agentDescription: {
    fontSize: 14,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  getReadingButton: {
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
    marginVertical: 20,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  readingContainer: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  readingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  readingMessage: {
    fontSize: 16,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  readingSection: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  listItem: {
    fontSize: 15,
    marginBottom: 5,
    lineHeight: 22,
  },
  cardContainer: {
    marginBottom: 15,
    paddingLeft: 10,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardPosition: {
    fontSize: 14,
    marginBottom: 4,
  },
  cardMeaning: {
    fontSize: 15,
    lineHeight: 20,
  },
  bottomPadding: {
    height: 50,
  },
});

export default AIAgentDemo;
