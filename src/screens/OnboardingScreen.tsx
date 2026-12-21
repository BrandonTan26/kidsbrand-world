import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AGE_GROUPS, AVATARS } from '../constants/curriculum';
import { COLORS, GRADIENTS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { AgeGroupId } from '../types';
import { playTapFeedback, speakEnglish } from '../services/audioService';

interface OnboardingScreenProps {
  onComplete: (nickname: string, ageGroup: AgeGroupId, avatarId: string) => void;
  onCancel?: () => void;
}

export default function OnboardingScreen({ onComplete, onCancel }: OnboardingScreenProps) {
  const [selectedAge, setSelectedAge] = useState<AgeGroupId>('5-6');
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('leo');

  const unlockedAvatars = AVATARS.filter((a) => a.unlockStars === 0);

  const handleSelectAge = async (id: AgeGroupId, label: string) => {
    await playTapFeedback(true);
    setSelectedAge(id);
    speakEnglish(`Great! Age ${label.replace('Tahun', 'years old').replace('–', 'to')}`);
  };

  const handleStart = async () => {
    const trimmed = nickname.trim();
    if (!trimmed) {
      Alert.alert('Halo!', 'Yuk tulis nama panggilan kamu dulu ya 😊');
      return;
    }
    await playTapFeedback(true);
    speakEnglish(`Welcome ${trimmed}! Let us start our adventure in Kidsbrand World!`);
    onComplete(trimmed, selectedAge, selectedAvatar);
  };

  return (
    <LinearGradient colors={GRADIENTS.hero} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.mascot}>🦁</Text>
            <Text style={styles.title}>KIDSBRAND WORLD</Text>
            <Text style={styles.subtitle}>
              Hai teman! Pilih umurmu & buat karakter untuk mulai belajar bahasa Inggris seru!
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>1. Siapa nama panggilanmu?</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Bintang, Ayla, Dika..."
              placeholderTextColor={COLORS.textMuted}
              value={nickname}
              onChangeText={setNickname}
              maxLength={18}
            />

            <Text style={styles.sectionTitle}>2. Pilih teman belajarmu</Text>
            <View style={styles.avatarRow}>
              {unlockedAvatars.map((avatar) => {
                const active = selectedAvatar === avatar.id;
                return (
                  <TouchableOpacity
                    key={avatar.id}
                    style={[styles.avatarBox, active && styles.avatarBoxActive]}
                    activeOpacity={0.8}
                    onPress={() => {
                      playTapFeedback(true);
                      setSelectedAvatar(avatar.id);
                    }}
                  >
                    <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
                    <Text style={[styles.avatarName, active && styles.avatarNameActive]}>
                      {avatar.name.split(' ')[0]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>3. Pilih umurmu</Text>
            {AGE_GROUPS.map((group) => {
              const active = selectedAge === group.id;
              return (
                <TouchableOpacity
                  key={group.id}
                  style={[
                    styles.ageCard,
                    active && { borderColor: group.color, backgroundColor: COLORS.surfaceSoft },
                  ]}
                  activeOpacity={0.85}
                  onPress={() => handleSelectAge(group.id, group.label)}
                >
                  <Text style={styles.ageEmoji}>{group.emoji}</Text>
                  <View style={styles.ageInfo}>
                    <Text style={[styles.ageLabel, { color: group.color }]}>{group.label}</Text>
                    <Text style={styles.ageSubtitle}>{group.subtitle}</Text>
                  </View>
                  <View style={[styles.radio, active && { backgroundColor: group.color, borderColor: group.color }]}>
                    {active && <Text style={styles.radioCheck}>✓</Text>}
                  </View>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity style={styles.startButton} activeOpacity={0.85} onPress={handleStart}>
              <Text style={styles.startButtonText}>🚀 Mulai Petualangan!</Text>
            </TouchableOpacity>

            {onCancel && (
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelText}>Kembali</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  mascot: { fontSize: 64 },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.surface,
    letterSpacing: 0.6,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#F0F9FF',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: SPACING.md,
    lineHeight: 20,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.card,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  avatarBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  avatarBoxActive: {
    borderColor: COLORS.purple,
    backgroundColor: '#F3E8FF',
  },
  avatarEmoji: { fontSize: 32 },
  avatarName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  avatarNameActive: {
    color: COLORS.purpleDark,
    fontWeight: '900',
  },
  ageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginBottom: 10,
  },
  ageEmoji: { fontSize: 30, marginRight: 12 },
  ageInfo: { flex: 1 },
  ageLabel: { fontSize: 16, fontWeight: '900' },
  ageSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCheck: {
    color: COLORS.surface,
    fontWeight: '900',
    fontSize: 14,
  },
  startButton: {
    backgroundColor: COLORS.greenDark,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.md,
    ...SHADOW.button,
  },
  startButtonText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: '900',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
});
