import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { AccentType, ChildProfile } from '../types';
import { askGeminiTutor, ChatTurn } from '../services/geminiService';
import { playTapFeedback, speakEnglish } from '../services/audioService';

interface AiTutorScreenProps {
  profile: ChildProfile;
  apiKey: string;
  accent: AccentType;
  volume: number;
  onGoToParent: () => void;
  onReward: (title: string, xp: number, stars: number) => void;
}

const QUICK_PROMPTS = [
  { label: '📖 Cerita Pendek', prompt: 'Buat cerita pendek lucu 3 kalimat tentang hewan dalam bahasa Inggris dan artinya.' },
  { label: '🎮 Kuis Cepat', prompt: 'Berikan 1 soal kuis bahasa Inggris seru sesuai umurku!' },
  { label: '💬 Latihan Bicara', prompt: 'Ajak aku latihan percakapan sederhana bahasa Inggris tentang hobi.' },
  { label: '🍎 3 Kata Baru', prompt: 'Ajarkan aku 3 kosakata bahasa Inggris baru hari ini beserta contoh kalimat.' },
];

export default function AiTutorScreen({
  profile,
  apiKey,
  accent,
  volume,
  onGoToParent,
  onReward,
}: AiTutorScreenProps) {
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      role: 'model',
      text: `Hello ${profile.nickname}! (Halo ${profile.nickname}!) Aku Guru AI Leo. Mau belajar cerita, kosakata, atau main kuis apa hari ini?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const speakText = (text: string) => {
    const clean = text.replace(/\(.*?\)/g, '').trim();
    speakEnglish(clean || text, { accent, volume });
  };

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    await playTapFeedback(true);
    setErrorText(null);
    if (!customText) setInput('');

    const nextHistory: ChatTurn[] = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const reply = await askGeminiTutor(
        apiKey,
        profile.nickname,
        profile.ageGroup,
        messages,
        text
      );
      setMessages([...nextHistory, { role: 'model', text: reply }]);
      speakText(reply);
      onReward('Belajar bareng Guru AI', 10, 1);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Gagal menghubungi Guru AI.');
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🤖</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Guru AI Leo (Gemini)</Text>
            <Text style={styles.headerSub}>Umur {profile.ageGroup} tahun • +10 XP tiap tanya</Text>
          </View>
        </View>

        {!apiKey.trim() && (
          <TouchableOpacity style={styles.warningBar} onPress={onGoToParent}>
            <Text style={styles.warningText}>
              🔑 API Key Gemini belum diisi. Ketuk di sini untuk isi di menu Ortu (PIN: 1234).
            </Text>
          </TouchableOpacity>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickRow}
          style={{ maxHeight: 54 }}
        >
          {QUICK_PROMPTS.map((q) => (
            <TouchableOpacity
              key={q.label}
              style={styles.quickChip}
              onPress={() => handleSend(q.prompt)}
            >
              <Text style={styles.quickChipText}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatArea}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg, idx) => {
            const isAi = msg.role === 'model';
            return (
              <View
                key={idx}
                style={[styles.bubble, isAi ? styles.aiBubble : styles.userBubble]}
              >
                <Text style={[styles.bubbleText, !isAi && { color: COLORS.surface }]}>
                  {msg.text}
                </Text>
                {isAi && (
                  <TouchableOpacity
                    style={styles.listenBtn}
                    onPress={() => speakText(msg.text)}
                  >
                    <Text style={styles.listenBtnText}>🔊 Dengarkan</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}

          {loading && (
            <View style={[styles.bubble, styles.aiBubble, { flexDirection: 'row', gap: 8 }]}>
              <ActivityIndicator color={COLORS.purpleDark} size="small" />
              <Text style={styles.bubbleText}>Leo sedang berpikir...</Text>
            </View>
          )}

          {errorText && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorText}</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Tanya apa saja ke Guru AI..."
            placeholderTextColor={COLORS.textMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => handleSend()}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={() => handleSend()}
            disabled={loading}
          >
            <Text style={styles.sendText}>Kirim</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.purpleDark,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    ...SHADOW.button,
  },
  headerEmoji: { fontSize: 34 },
  headerTitle: { color: COLORS.surface, fontSize: 18, fontWeight: '900' },
  headerSub: { color: '#E9D5FF', fontSize: 12, fontWeight: '600' },
  warningBar: {
    backgroundColor: '#FEF9C3',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.yellow,
  },
  warningText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  quickRow: { paddingHorizontal: SPACING.md, paddingVertical: 8, gap: 8, alignItems: 'center' },
  quickChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.purple,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickChipText: { color: COLORS.purpleDark, fontWeight: '800', fontSize: 12 },
  chatArea: { padding: SPACING.md, gap: 10, paddingBottom: 20 },
  bubble: {
    maxWidth: '88%',
    padding: 14,
    borderRadius: RADIUS.lg,
    ...SHADOW.button,
  },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: COLORS.surface, borderBottomLeftRadius: 6 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: COLORS.skyBlueDark, borderBottomRightRadius: 6 },
  bubbleText: { fontSize: 14, lineHeight: 21, fontWeight: '600', color: COLORS.textPrimary },
  listenBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  listenBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.skyBlueDark },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  errorText: { color: '#991B1B', fontSize: 13, fontWeight: '700' },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  sendBtn: {
    backgroundColor: COLORS.greenDark,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  sendText: { color: COLORS.surface, fontWeight: '900', fontSize: 14 },
});
