import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { AccentType, AppSettings, AppStateData, ChildProfile } from '../types';
import { playTapFeedback, speakEnglish } from '../services/audioService';

interface ParentScreenProps {
  appState: AppStateData;
  activeProfile: ChildProfile;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onSwitchProfile: (profileId: string) => void;
  onAddProfile: () => void;
}

export default function ParentScreen({
  appState,
  activeProfile,
  onUpdateSettings,
  onSwitchProfile,
  onAddProfile,
}: ParentScreenProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState(appState.settings.geminiApiKey ?? '');

  const handleUnlock = async () => {
    await playTapFeedback(true);
    if (pinInput === appState.settings.parentPin) {
      setUnlocked(true);
      setPinInput('');
    } else {
      Alert.alert('PIN Salah', 'Masukkan PIN Orang Tua yang benar (default: 1234).');
    }
  };

  const handleSaveApiKey = () => {
    onUpdateSettings({ geminiApiKey: apiKeyInput.trim() });
    Alert.alert('Berhasil', 'Gemini API Key tersimpan aman di perangkat!');
  };

  const handleChangePin = () => {
    if (!/^\d{4}$/.test(newPin)) {
      Alert.alert('Format PIN', 'PIN harus terdiri dari 4 angka.');
      return;
    }
    onUpdateSettings({ parentPin: newPin });
    setNewPin('');
    Alert.alert('Berhasil', 'PIN Orang Tua berhasil diperbarui!');
  };

  const handleAccent = (accent: AccentType) => {
    onUpdateSettings({ accent });
    speakEnglish(
      accent === 'en-US' ? 'American English selected.' : 'British English selected.',
      { accent, volume: appState.settings.volume }
    );
  };

  if (!unlocked) {
    return (
      <SafeAreaView style={styles.lockContainer}>
        <View style={styles.lockCard}>
          <Text style={styles.lockEmoji}>🔒</Text>
          <Text style={styles.lockTitle}>Area Orang Tua</Text>
          <Text style={styles.lockSubtitle}>
            Masukkan PIN 4 angka untuk melihat laporan belajar dan mengatur aplikasi.
          </Text>
          <TextInput
            style={styles.pinInput}
            value={pinInput}
            onChangeText={setPinInput}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            placeholder="PIN (default: 1234)"
            placeholderTextColor={COLORS.textMuted}
          />
          <TouchableOpacity style={styles.unlockBtn} onPress={handleUnlock}>
            <Text style={styles.unlockBtnText}>Buka Dashboard</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const quizLogs = activeProfile.activityHistory.filter((a) => a.category === 'game');
  const avgScore =
    quizLogs.length > 0
      ? Math.round(quizLogs.reduce((sum, item) => sum + item.score, 0) / quizLogs.length)
      : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>👨‍👩‍👧 Dashboard Ortu</Text>
          <TouchableOpacity style={styles.lockAgainBtn} onPress={() => setUnlocked(false)}>
            <Text style={styles.lockAgainText}>Kunci</Text>
          </TouchableOpacity>
        </View>

        {/* Ringkasan Perkembangan Anak */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            📊 Perkembangan: {activeProfile.avatarEmoji} {activeProfile.nickname}
          </Text>
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{activeProfile.learnedWords.length}</Text>
              <Text style={styles.metricLabel}>Kosakata</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{avgScore}</Text>
              <Text style={styles.metricLabel}>Rata-rata Quiz</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{activeProfile.totalStudyMinutes}m</Text>
              <Text style={styles.metricLabel}>Durasi</Text>
            </View>
          </View>
        </View>

        {/* Pengaturan Suara & Batas Waktu */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>⚙️ Pengaturan Suara & Waktu</Text>

          <Text style={styles.label}>Aksen Bahasa Inggris</Text>
          <View style={styles.rowGap}>
            <TouchableOpacity
              style={[
                styles.chipBtn,
                appState.settings.accent === 'en-US' && styles.chipActive,
              ]}
              onPress={() => handleAccent('en-US')}
            >
              <Text style={styles.chipText}>🇺🇸 American</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.chipBtn,
                appState.settings.accent === 'en-GB' && styles.chipActive,
              ]}
              onPress={() => handleAccent('en-GB')}
            >
              <Text style={styles.chipText}>🇬🇧 British</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Volume Suara: {Math.round(appState.settings.volume * 100)}%</Text>
          <View style={styles.rowGap}>
            {[0.4, 0.7, 1.0].map((v) => (
              <TouchableOpacity
                key={v}
                style={[
                  styles.chipBtn,
                  Math.abs(appState.settings.volume - v) < 0.05 && styles.chipActive,
                ]}
                onPress={() => onUpdateSettings({ volume: v })}
              >
                <Text style={styles.chipText}>{Math.round(v * 100)}%</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.label}>Efek Getaran & Suara</Text>
            <Switch
              value={appState.settings.soundEffectsEnabled}
              onValueChange={(val) => onUpdateSettings({ soundEffectsEnabled: val })}
              trackColor={{ true: COLORS.greenDark, false: COLORS.border }}
            />
          </View>

          <Text style={styles.label}>
            Batas Waktu Belajar Harian: {appState.settings.dailyTimeLimitMinutes} menit
          </Text>
          <View style={styles.rowGap}>
            {[15, 30, 45, 60].map((m) => (
              <TouchableOpacity
                key={m}
                style={[
                  styles.chipBtn,
                  appState.settings.dailyTimeLimitMinutes === m && styles.chipActive,
                ]}
                onPress={() => onUpdateSettings({ dailyTimeLimitMinutes: m })}
              >
                <Text style={styles.chipText}>{m}m</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Kelola Profil Anak */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>👧 Ganti Profil Anak</Text>
          {appState.profiles.map((p) => {
            const active = p.id === activeProfile.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.profileItem, active && styles.profileItemActive]}
                onPress={() => onSwitchProfile(p.id)}
              >
                <Text style={styles.profileEmoji}>{p.avatarEmoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.profileName}>{p.nickname}</Text>
                  <Text style={styles.profileMeta}>
                    Umur {p.ageGroup} • Lv {p.level} • ⭐ {p.stars}
                  </Text>
                </View>
                {active && <Text style={styles.activeBadge}>Aktif</Text>}
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={styles.addProfileBtn} onPress={onAddProfile}>
            <Text style={styles.addProfileText}>+ Tambah Profil Anak Baru</Text>
          </TouchableOpacity>
        </View>

        {/* Riwayat Aktivitas */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📜 Riwayat Permainan & Belajar</Text>
          {activeProfile.activityHistory.length === 0 ? (
            <Text style={styles.emptyText}>Belum ada riwayat aktivitas.</Text>
          ) : (
            activeProfile.activityHistory.slice(0, 8).map((log) => (
              <View key={log.id} style={styles.logRow}>
                <Text style={styles.logTitle}>
                  {log.category === 'game' ? '🎮' : '📘'} {log.title}
                </Text>
                <Text style={styles.logScore}>+{log.xpEarned} XP</Text>
              </View>
            ))
          )}
        </View>

        {/* Pengaturan Gemini AI Key */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🤖 Gemini API Key (Guru AI)</Text>
          <View style={styles.rowGap}>
            <TextInput
              style={[
                styles.pinInput,
                { flex: 1, marginBottom: 0, textAlign: 'left', paddingHorizontal: 14, fontSize: 13 },
              ]}
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              secureTextEntry
              placeholder="Tempel AIza... dari Google AI Studio"
              placeholderTextColor={COLORS.textMuted}
            />
            <TouchableOpacity style={styles.savePinBtn} onPress={handleSaveApiKey}>
              <Text style={styles.savePinText}>Simpan</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Ganti PIN */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🔑 Ubah PIN Orang Tua</Text>
          <View style={styles.rowGap}>
            <TextInput
              style={[
                styles.pinInput,
                { flex: 1, marginBottom: 0, textAlign: 'left', paddingHorizontal: 14 },
              ]}
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              placeholder="PIN baru 4 angka"
              placeholderTextColor={COLORS.textMuted}
            />
            <TouchableOpacity style={styles.savePinBtn} onPress={handleChangePin}>
              <Text style={styles.savePinText}>Simpan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 32, gap: 14 },
  lockContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  lockCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOW.card,
  },
  lockEmoji: { fontSize: 56, marginBottom: 8 },
  lockTitle: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  lockSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: SPACING.md,
  },
  pinInput: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  unlockBtn: {
    width: '100%',
    backgroundColor: COLORS.purpleDark,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  unlockBtnText: { color: COLORS.surface, fontSize: 16, fontWeight: '900' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary },
  lockAgainBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  lockAgainText: { color: COLORS.surface, fontWeight: '800', fontSize: 13 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.card,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 10 },
  metricsRow: { flexDirection: 'row', gap: 10 },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricVal: { fontSize: 20, fontWeight: '900', color: COLORS.skyBlueDark },
  metricLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginTop: 2 },
  label: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary, marginTop: 10, marginBottom: 6 },
  rowGap: { flexDirection: 'row', gap: 8 },
  chipBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  chipActive: { borderColor: COLORS.purple, backgroundColor: '#F3E8FF' },
  chipText: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  profileItemActive: { borderColor: COLORS.greenDark, backgroundColor: '#F0FDF4' },
  profileEmoji: { fontSize: 30 },
  profileName: { fontSize: 15, fontWeight: '900', color: COLORS.textPrimary },
  profileMeta: { fontSize: 12, color: COLORS.textSecondary },
  activeBadge: {
    backgroundColor: COLORS.greenDark,
    color: COLORS.surface,
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  addProfileBtn: {
    marginTop: 6,
    borderWidth: 2,
    borderColor: COLORS.purple,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addProfileText: { color: COLORS.purpleDark, fontWeight: '800', fontSize: 14 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, fontStyle: 'italic' },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  logScore: { fontSize: 13, fontWeight: '900', color: COLORS.greenDark },
  savePinBtn: {
    backgroundColor: COLORS.greenDark,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
  },
  savePinText: { color: COLORS.surface, fontWeight: '900', fontSize: 14 },
});
