import React from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { playTapFeedback, speakEnglish } from '../services/audioService';

interface GamesHubScreenProps {
  accent: 'en-US' | 'en-GB';
  volume: number;
  onSelectGame?: (gameId: string) => void;
}

const GAMES_LIST = [
  { id: 'guess_picture', title: 'Guess the Picture', emoji: '🖼️', color: COLORS.skyBlue },
  { id: 'guess_word', title: 'Guess the Word', emoji: '🔎', color: COLORS.green },
  { id: 'listen_choose', title: 'Listen and Choose', emoji: '🎧', color: COLORS.purple },
  { id: 'missing_letters', title: 'Missing Letters', emoji: '✏️', color: COLORS.orange },
  { id: 'word_puzzle', title: 'Word Puzzle', emoji: '🧩', color: COLORS.pink },
  { id: 'match_words', title: 'Match the Words', emoji: '🔗', color: COLORS.yellow },
  { id: 'memory_card', title: 'Memory Card', emoji: '🃏', color: COLORS.skyBlue },
  { id: 'english_riddles', title: 'English Riddles', emoji: '🤔', color: COLORS.purple },
  { id: 'animal_quiz', title: 'Animal Quiz', emoji: '🦁', color: COLORS.green },
  { id: 'color_challenge', title: 'Color Challenge', emoji: '🎨', color: COLORS.pink },
  { id: 'number_challenge', title: 'Number Challenge', emoji: '🔢', color: COLORS.orange },
  { id: 'sentence_builder', title: 'Sentence Builder', emoji: '🏗️', color: COLORS.skyBlue },
  { id: 'speed_quiz', title: 'Speed Quiz', emoji: '⚡', color: COLORS.yellow },
  { id: 'daily_challenge', title: 'Daily Challenge', emoji: '🌟', color: COLORS.purple },
  { id: 'treasure_hunt', title: 'Treasure Hunt', emoji: '🗺️', color: COLORS.orange },
];

export default function GamesHubScreen({ accent, volume, onSelectGame }: GamesHubScreenProps) {
  const handlePress = async (game: (typeof GAMES_LIST)[number]) => {
    await playTapFeedback(true);
    speakEnglish(game.title, { accent, volume });
    if (onSelectGame) {
      onSelectGame(game.id);
    } else {
      Alert.alert(
        `${game.emoji} ${game.title}`,
        'Mini game interaktif dengan skor, bintang, dan reward akan diaktifkan di Tahap 5!'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>🎮 Zona Game</Text>
        <Text style={styles.subtitle}>Mainkan 15 game seru untuk dapat XP, Bintang, dan Badge!</Text>

        <View style={styles.grid}>
          {GAMES_LIST.map((game) => (
            <TouchableOpacity
              key={game.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => handlePress(game)}
            >
              <View style={[styles.badge, { backgroundColor: game.color }]}>
                <Text style={styles.emoji}>{game.emoji}</Text>
              </View>
              <Text style={styles.cardTitle}>{game.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 32 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, marginTop: 8 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, marginBottom: SPACING.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  card: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOW.card,
  },
  badge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emoji: { fontSize: 30 },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
});
