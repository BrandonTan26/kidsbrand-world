import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AGE_GROUPS, AVATARS, BADGES } from '../constants/curriculum';
import { COLORS, GRADIENTS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { ChildProfile } from '../types';
import { xpForNextLevel } from '../services/rewardService';
import { playTapFeedback, speakEnglish } from '../services/audioService';

interface HomeScreenProps {
  profile: ChildProfile;
  accent: 'en-US' | 'en-GB';
  volume: number;
  onGoToLearn: () => void;
  onGoToGames: () => void;
  onGoToParent: () => void;
}

export default function HomeScreen({
  profile,
  accent,
  volume,
  onGoToLearn,
  onGoToGames,
  onGoToParent,
}: HomeScreenProps) {
  const ageInfo = AGE_GROUPS.find((a) => a.id === profile.ageGroup) ?? AGE_GROUPS[1];
  const nextXp = xpForNextLevel(profile.level);
  const currentLevelXp = profile.xp % 100;
  const progressPct = Math.min(100, Math.round((currentLevelXp / 100) * 100));

  // Buat 7 hari terakhir untuk kalender aktivitas belajar
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const active = profile.activityHistory.some((log) => log.timestamp.startsWith(key)) ||
      profile.lastStudyDate === key;
    return { key, label: dayNames[d.getDay()], dateNum: d.getDate(), active };
  });

  const earnedBadges = BADGES.filter((b) => profile.badges.includes(b.id));
  const unlockedCount = AVATARS.filter((a) => profile.unlockedAvatars.includes(a.id)).length;

  const handleGreet = async () => {
    await playTapFeedback(true);
    speakEnglish(`Hello ${profile.nickname}! Ready to learn English today?`, {
      accent,
      volume,
    });
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={GRADIENTS.hero} style={styles.headerBg}>
        <SafeAreaView>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.profileRow} onPress={handleGreet} activeOpacity={0.85}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarEmoji}>{profile.avatarEmoji}</Text>
              </View>
              <View>
                <Text style={styles.helloText}>Hai, {profile.nickname}!</Text>
                <Text style={styles.agePill}>
                  {ageInfo.emoji} {ageInfo.label} • Lv {profile.level}
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.parentBtn} onPress={onGoToParent}>
              <Text style={styles.parentBtnText}>🔒 Ortu</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.xpCard}>
            <View style={styles.xpTopRow}>
              <Text style={styles.xpTitle}>Progress Level {profile.level}</Text>
              <Text style={styles.xpNumbers}>
                {profile.xp} / {nextXp} XP
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statMini}>
                <Text style={styles.statValue}>⭐ {profile.stars}</Text>
                <Text style={styles.statLabel}>Bintang</Text>
              </View>
              <View style={styles.statMini}>
                <Text style={styles.statValue}>🔥 {profile.streakDays}</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </View>
              <View style={styles.statMini}>
                <Text style={styles.statValue}>📘 {profile.learnedWords.length}</Text>
                <Text style={styles.statLabel}>Kosakata</Text>
              </View>
              <View style={styles.statMini}>
                <Text style={styles.statValue}>🎭 {unlockedCount}/{AVATARS.length}</Text>
                <Text style={styles.statLabel}>Karakter</Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Rekomendasi Belajar */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>✨ Rekomendasi Hari Ini</Text>
          <Text style={styles.recSubtitle}>
            Disesuaikan untuk usia {ageInfo.label}: {ageInfo.focus.join(' • ')}
          </Text>
          <View style={styles.quickBtnRow}>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: COLORS.skyBlueDark }]}
              onPress={onGoToLearn}
              activeOpacity={0.85}
            >
              <Text style={styles.quickBtnEmoji}>📚</Text>
              <Text style={styles.quickBtnText}>Mulai Belajar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: COLORS.orangeDark }]}
              onPress={onGoToGames}
              activeOpacity={0.85}
            >
              <Text style={styles.quickBtnEmoji}>🎮</Text>
              <Text style={styles.quickBtnText}>Main Game</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Game Terakhir */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🕹️ Aktivitas Terakhir</Text>
          <Text style={styles.lastGameText}>
            {profile.lastGameTitle
              ? `Game terakhir: ${profile.lastGameTitle}`
              : 'Belum ada game yang dimainkan. Yuk coba game pertamamu!'}
          </Text>
        </View>

        {/* Kalender Aktivitas 7 Hari */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📅 Kalender Belajar (7 Hari Terakhir)</Text>
          <View style={styles.calendarRow}>
            {last7Days.map((day) => (
              <View
                key={day.key}
                style={[styles.dayBox, day.active && styles.dayBoxActive]}
              >
                <Text style={[styles.dayLabel, day.active && styles.dayTextActive]}>
                  {day.label}
                </Text>
                <Text style={[styles.dayNum, day.active && styles.dayTextActive]}>
                  {day.dateNum}
                </Text>
                <Text style={styles.dayDot}>{day.active ? '⭐' : '·'}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Badge Pencapaian */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🏅 Badge Pencapaian ({earnedBadges.length}/{BADGES.length})</Text>
          <View style={styles.badgeWrap}>
            {BADGES.map((badge) => {
              const unlocked = profile.badges.includes(badge.id);
              return (
                <View
                  key={badge.id}
                  style={[styles.badgeItem, !unlocked && styles.badgeLocked]}
                >
                  <Text style={styles.badgeEmoji}>{unlocked ? badge.emoji : '🔒'}</Text>
                  <Text style={styles.badgeTitle}>{badge.title}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  headerBg: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.button,
  },
  avatarEmoji: { fontSize: 32 },
  helloText: { fontSize: 22, fontWeight: '900', color: COLORS.surface },
  agePill: { fontSize: 13, fontWeight: '700', color: '#E0F2FE', marginTop: 2 },
  parentBtn: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  parentBtnText: { color: COLORS.surface, fontWeight: '800', fontSize: 13 },
  xpCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.card,
  },
  xpTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  xpTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  xpNumbers: { fontSize: 13, fontWeight: '800', color: COLORS.purpleDark },
  progressTrack: {
    height: 12,
    backgroundColor: COLORS.background,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.greenDark,
    borderRadius: 6,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  statMini: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 14, fontWeight: '900', color: COLORS.textPrimary },
  statLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: 2 },
  body: { padding: SPACING.md, paddingBottom: 32, gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.card,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 6 },
  recSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 12, lineHeight: 19 },
  quickBtnRow: { flexDirection: 'row', gap: 12 },
  quickBtn: {
    flex: 1,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    ...SHADOW.button,
  },
  quickBtnEmoji: { fontSize: 28, marginBottom: 4 },
  quickBtnText: { color: COLORS.surface, fontWeight: '900', fontSize: 15 },
  lastGameText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  dayBox: {
    flex: 1,
    marginHorizontal: 2,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  dayBoxActive: { backgroundColor: COLORS.yellow },
  dayLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  dayNum: { fontSize: 13, fontWeight: '900', color: COLORS.textPrimary, marginTop: 2 },
  dayTextActive: { color: COLORS.textPrimary },
  dayDot: { fontSize: 11, marginTop: 2 },
  badgeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  badgeItem: {
    width: '48%',
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADIUS.md,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.yellow,
  },
  badgeLocked: { backgroundColor: COLORS.background, borderColor: COLORS.border, opacity: 0.65 },
  badgeEmoji: { fontSize: 22 },
  badgeTitle: { fontSize: 12, fontWeight: '800', color: COLORS.textPrimary, flexShrink: 1 },
});
