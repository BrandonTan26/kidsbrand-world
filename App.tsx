import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, RADIUS, SHADOW, SPACING } from './src/constants/theme';
import { AGE_GROUPS } from './src/constants/curriculum';
import { AccentType, AgeGroupId, AppStateData } from './src/types';
import {
  addAndActivateProfile,
  getInitialState,
  loadAppState,
  updateActiveProfile,
  updateSettings,
} from './src/services/storageService';
import { playCorrectFeedback, repeatLastSpeech, speakEnglish } from './src/services/audioService';
import { applyActivityReward, xpForNextLevel } from './src/services/rewardService';
import OnboardingScreen from './src/screens/OnboardingScreen';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [appState, setAppState] = useState<AppStateData>(getInitialState());
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [audioStatus, setAudioStatus] = useState('Tekan tombol suara untuk mengetes aksen.');

  useEffect(() => {
    (async () => {
      const loaded = await loadAppState();
      setAppState(loaded);
      setLoading(false);
    })();
  }, []);

  const activeProfile =
    appState.profiles.find((p) => p.id === appState.activeProfileId) ?? null;

  const handleCreateProfile = async (
    nickname: string,
    ageGroup: AgeGroupId,
    avatarId: string
  ) => {
    const nextState = await addAndActivateProfile(appState, nickname, ageGroup, avatarId);
    setAppState(nextState);
    setShowOnboarding(false);
  };

  const handleToggleAccent = async (accent: AccentType) => {
    const nextState = await updateSettings(appState, { accent });
    setAppState(nextState);
    const label = accent === 'en-US' ? 'American English' : 'British English';
    setAudioStatus(`Memutar aksen ${label}...`);
    speakEnglish(`Hello! You are listening to ${label}.`, {
      accent,
      volume: nextState.settings.volume,
      onDone: () => setAudioStatus(`Aksen ${label} aktif!`),
      onError: (msg) => setAudioStatus(msg),
    });
  };

  const handleBonusTest = async () => {
    await playCorrectFeedback(appState.settings.soundEffectsEnabled);
    const nextState = await updateActiveProfile(appState, (profile) =>
      applyActivityReward(
        profile,
        {
          title: 'Tahap 2 Check-In',
          category: 'learn',
          score: 100,
          xpEarned: 25,
          starsEarned: 2,
        },
        ['hello', 'friend'],
        1
      )
    );
    setAppState(nextState);
    speakEnglish('Awesome job! You earned twenty five XP and two stars!', {
      accent: appState.settings.accent,
      volume: appState.settings.volume,
    });
  };

  if (loading) {
    return (
      <LinearGradient colors={GRADIENTS.hero} style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.surface} />
        <Text style={styles.loadingText}>Memuat KIDSBRAND WORLD...</Text>
      </LinearGradient>
    );
  }

  if (!activeProfile || showOnboarding) {
    return (
      <OnboardingScreen
        onComplete={handleCreateProfile}
        onCancel={activeProfile ? () => setShowOnboarding(false) : undefined}
      />
    );
  }

  const ageInfo = AGE_GROUPS.find((a) => a.id === activeProfile.ageGroup);
  const nextLevelXp = xpForNextLevel(activeProfile.level);

  return (
    <LinearGradient colors={GRADIENTS.hero} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.skyBlue} />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <Text style={styles.badge}>TAHAP 2 • PROFILE & AUDIO READY</Text>
            <Text style={styles.avatar}>{activeProfile.avatarEmoji}</Text>
            <Text style={styles.greeting}>Halo, {activeProfile.nickname}!</Text>
            <Text style={styles.ageTag}>
              Kelompok Umur: {ageInfo?.label ?? activeProfile.ageGroup}
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>Lv {activeProfile.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{activeProfile.xp}/{nextLevelXp}</Text>
                <Text style={styles.statLabel}>XP</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>⭐ {activeProfile.stars}</Text>
                <Text style={styles.statLabel}>Bintang</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>🔥 {activeProfile.streakDays}</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Pilih Aksen Suara:</Text>
            <View style={styles.accentRow}>
              <TouchableOpacity
                style={[
                  styles.accentBtn,
                  appState.settings.accent === 'en-US' && styles.accentBtnActive,
                ]}
                onPress={() => handleToggleAccent('en-US')}
              >
                <Text style={styles.accentText}>🇺🇸 American</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.accentBtn,
                  appState.settings.accent === 'en-GB' && styles.accentBtnActive,
                ]}
                onPress={() => handleToggleAccent('en-GB')}
              >
                <Text style={styles.accentText}>🇬🇧 British</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.repeatBtn} onPress={repeatLastSpeech}>
              <Text style={styles.repeatText}>🔁 Ulangi Suara Terakhir</Text>
            </TouchableOpacity>

            <Text style={styles.statusText}>{audioStatus}</Text>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleBonusTest}>
              <Text style={styles.primaryBtnText}>✨ Klaim Bonus Tes (+25 XP & 2 Bintang)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => setShowOnboarding(true)}
            >
              <Text style={styles.secondaryBtnText}>+ Tambah Profil Anak Baru</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: {
    padding: SPACING.md,
    justifyContent: 'center',
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.surface,
    fontWeight: '800',
    fontSize: 16,
    marginTop: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.card,
  },
  badge: {
    backgroundColor: COLORS.yellow,
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  avatar: { fontSize: 72, marginTop: SPACING.sm },
  greeting: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.purpleDark,
    marginTop: 6,
  },
  ageTag: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.skyBlueDark,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    marginBottom: SPACING.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  accentRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  accentBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  accentBtnActive: {
    borderColor: COLORS.purple,
    backgroundColor: '#F3E8FF',
  },
  accentText: {
    fontWeight: '800',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  repeatBtn: {
    width: '100%',
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.skyBlue,
    alignItems: 'center',
  },
  repeatText: {
    color: COLORS.surface,
    fontWeight: '800',
    fontSize: 14,
  },
  statusText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginVertical: 10,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: COLORS.greenDark,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 4,
    ...SHADOW.button,
  },
  primaryBtnText: {
    color: COLORS.surface,
    fontWeight: '900',
    fontSize: 15,
  },
  secondaryBtn: {
    width: '100%',
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.purple,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.purpleDark,
    fontWeight: '800',
    fontSize: 14,
  },
});
