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

interface LearnHubScreenProps {
  accent: 'en-US' | 'en-GB';
  volume: number;
  onSelectModule?: (moduleId: string) => void;
}

const LEARN_MODULES = [
  { id: 'alphabet', title: 'Alphabet A–Z', subtitle: 'Huruf, audio pengucapan & contoh kata', emoji: '🔤', color: COLORS.skyBlueDark },
  { id: 'vocabulary', title: 'Vocabulary', subtitle: '15 kategori lengkap + terjemahan & suara', emoji: '🍎', color: COLORS.greenDark },
  { id: 'listening', title: 'Listening', subtitle: 'Dengarkan kata, kalimat & tebak gambar', emoji: '🎧', color: COLORS.purpleDark },
  { id: 'speaking', title: 'Speaking', subtitle: 'Latihan pengucapan & dialog sederhana', emoji: '🎤', color: COLORS.pinkDark },
  { id: 'grammar', title: 'Grammar', subtitle: 'I am, Simple Present, Tenses sesuai umur', emoji: '✍️', color: COLORS.orangeDark },
  { id: 'reading', title: 'Reading', subtitle: 'Cerita pendek, narasi audio & kuis bacaan', emoji: '📖', color: COLORS.yellowDark },
];

export default function LearnHubScreen({ accent, volume, onSelectModule }: LearnHubScreenProps) {
  const handlePress = async (mod: (typeof LEARN_MODULES)[number]) => {
    await playTapFeedback(true);
    speakEnglish(mod.title, { accent, volume });
    if (onSelectModule) {
      onSelectModule(mod.id);
    } else {
      Alert.alert(
        `${mod.emoji} ${mod.title}`,
        'Modul interaktif lengkap akan diaktifkan di Tahap 4!'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>📚 Menu Belajar</Text>
        <Text style={styles.subtitle}>Pilih materi seru yang ingin kamu pelajari hari ini!</Text>

        <View style={styles.grid}>
          {LEARN_MODULES.map((mod) => (
            <TouchableOpacity
              key={mod.id}
              style={[styles.card, { borderLeftColor: mod.color }]}
              activeOpacity={0.85}
              onPress={() => handlePress(mod)}
            >
              <View style={[styles.iconBox, { backgroundColor: mod.color }]}>
                <Text style={styles.emoji}>{mod.emoji}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.cardTitle}>{mod.title}</Text>
                <Text style={styles.cardSubtitle}>{mod.subtitle}</Text>
              </View>
              <Text style={styles.arrow}>›</Text>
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
  grid: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderLeftWidth: 6,
    ...SHADOW.card,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  emoji: { fontSize: 28 },
  info: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '900', color: COLORS.textPrimary },
  cardSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  arrow: { fontSize: 28, color: COLORS.textMuted, fontWeight: '700' },
});
