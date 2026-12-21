import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { COLORS, GRADIENTS, RADIUS, SHADOW, SPACING } from './src/constants/theme';

export default function App() {
  const [statusText, setStatusText] = useState('Siap lanjut ke Tahap 2!');

  const handleTestAudio = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStatusText('Memutar suara sambutan...');
    Speech.stop();
    Speech.speak('Hello friend! Welcome to Kidsbrand World! Let us learn English together!', {
      language: 'en-US',
      rate: 0.9,
      pitch: 1.1,
      onDone: () => setStatusText('Audio TTS berhasil diputar!'),
      onError: () => setStatusText('Audio gagal. Cek volume & bahasa TTS perangkat.'),
    });
  };

  return (
    <LinearGradient colors={GRADIENTS.hero} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.skyBlue} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.card}>
          <Text style={styles.mascot}>🦁</Text>
          <Text style={styles.badge}>TAHAP 1 • FOUNDATION READY</Text>
          <Text style={styles.title}>KIDSBRAND WORLD</Text>
          <Text style={styles.subtitle}>
            Platform belajar bahasa Inggris interaktif untuk anak usia 3–12 tahun.
          </Text>

          <TouchableOpacity style={styles.button} activeOpacity={0.85} onPress={handleTestAudio}>
            <Text style={styles.buttonText}>🔊 Tes Suara & Getaran</Text>
          </TouchableOpacity>

          <View style={styles.statusBox}>
            <Text style={styles.statusText}>{statusText}</Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOW.card,
  },
  mascot: {
    fontSize: 76,
    marginBottom: SPACING.sm,
  },
  badge: {
    backgroundColor: COLORS.yellow,
    color: COLORS.textPrimary,
    fontWeight: '800',
    fontSize: 11,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.purpleDark,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  button: {
    width: '100%',
    backgroundColor: COLORS.greenDark,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOW.button,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 17,
    fontWeight: '800',
  },
  statusBox: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    width: '100%',
  },
  statusText: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.skyBlueDark,
  },
});
