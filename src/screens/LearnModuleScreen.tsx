import React, { useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ALPHABET_DATA,
  GRAMMAR_LESSONS,
  READING_STORIES,
  SPEAKING_PHRASES,
  VOCAB_CATEGORIES,
} from '../data/learningData';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { AccentType, AgeGroupId } from '../types';
import {
  playCorrectFeedback,
  playTapFeedback,
  playWrongFeedback,
  speakEnglish,
  stopSpeech,
} from '../services/audioService';

interface LearnModuleScreenProps {
  moduleId: string;
  ageGroup: AgeGroupId;
  accent: AccentType;
  volume: number;
  soundEffectsEnabled: boolean;
  onBack: () => void;
  onReward: (title: string, xp: number, stars: number, newWords?: string[]) => void;
}

export default function LearnModuleScreen({
  moduleId,
  ageGroup,
  accent,
  volume,
  soundEffectsEnabled,
  onBack,
  onReward,
}: LearnModuleScreenProps) {
  // Alphabet state
  const [selectedLetterIdx, setSelectedLetterIdx] = useState(0);
  const [quizLetterTargetIdx, setQuizLetterTargetIdx] = useState(2);

  // Vocab state
  const [selectedCatId, setSelectedCatId] = useState(VOCAB_CATEGORIES[0].id);

  // Listening state
  const allVocab = useMemo(() => VOCAB_CATEGORIES.flatMap((c) => c.items), []);
  const [listenIndex, setListenIndex] = useState(0);

  // Reading state
  const [showTranslation, setShowTranslation] = useState(false);

  const speak = (text: string) => {
    speakEnglish(text, { accent, volume });
  };

  const listenTarget = allVocab[listenIndex % allVocab.length];
  const listenOptions = useMemo(() => {
    const base = allVocab[listenIndex % allVocab.length];
    const others = allVocab
      .filter((item) => item.id !== base.id)
      .slice(listenIndex % 10, (listenIndex % 10) + 3);
    const combined = [base, ...others];
    return combined.sort((a, b) => a.word.localeCompare(b.word));
  }, [allVocab, listenIndex]);

  const activeCat =
    VOCAB_CATEGORIES.find((c) => c.id === selectedCatId) ?? VOCAB_CATEGORIES[0];

  const handleBack = () => {
    stopSpeech();
    onBack();
  };

  const handleHeaderTitle = () => {
    switch (moduleId) {
      case 'alphabet': return '🔤 Alphabet A–Z';
      case 'vocabulary': return '🍎 Vocabulary (15 Kategori)';
      case 'listening': return '🎧 Listening Practice';
      case 'speaking': return '🎤 Speaking Practice';
      case 'grammar': return '✍️ Grammar';
      case 'reading': return '📖 Reading Stories';
      default: return '📚 Belajar';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>{handleHeaderTitle()}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* === ALPHABET === */}
        {moduleId === 'alphabet' && (() => {
          const item = ALPHABET_DATA[selectedLetterIdx];
          const quizTarget = ALPHABET_DATA[quizLetterTargetIdx];
          const quizChoices = [
            quizTarget,
            ALPHABET_DATA[(quizLetterTargetIdx + 3) % 26],
            ALPHABET_DATA[(quizLetterTargetIdx + 7) % 26],
          ].sort((a, b) => a.letter.localeCompare(b.letter));

          return (
            <View style={{ gap: 14 }}>
              <View style={styles.card}>
                <Text style={styles.bigEmoji}>{item.emoji}</Text>
                <Text style={styles.bigLetter}>{item.letter}</Text>
                <Text style={styles.wordTitle}>{item.word} ({item.indo})</Text>
                <Text style={styles.sentence}>"{item.sentence}"</Text>
                <TouchableOpacity
                  style={styles.audioBtn}
                  onPress={() => {
                    speak(`${item.letter}. ${item.word}. ${item.sentence}`);
                    onReward(`Alphabet ${item.letter}`, 5, 1, [item.word.toLowerCase()]);
                  }}
                >
                  <Text style={styles.audioBtnText}>🔊 Dengarkan (+5 XP)</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.letterGrid}>
                {ALPHABET_DATA.map((a, idx) => (
                  <TouchableOpacity
                    key={a.letter}
                    style={[
                      styles.letterChip,
                      idx === selectedLetterIdx && styles.letterChipActive,
                    ]}
                    onPress={async () => {
                      await playTapFeedback(soundEffectsEnabled);
                      setSelectedLetterIdx(idx);
                      speak(`${a.letter}. ${a.word}`);
                    }}
                  >
                    <Text
                      style={[
                        styles.letterChipText,
                        idx === selectedLetterIdx && { color: COLORS.surface },
                      ]}
                    >
                      {a.letter}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>🎯 Latihan Tebak Huruf</Text>
                <TouchableOpacity
                  style={[styles.audioBtn, { backgroundColor: COLORS.purpleDark }]}
                  onPress={() => speak(`Find letter ${quizTarget.letter}`)}
                >
                  <Text style={styles.audioBtnText}>🔊 Putar Soal Huruf</Text>
                </TouchableOpacity>
                <View style={styles.choiceRow}>
                  {quizChoices.map((c) => (
                    <TouchableOpacity
                      key={c.letter}
                      style={styles.choiceBtn}
                      onPress={async () => {
                        if (c.letter === quizTarget.letter) {
                          await playCorrectFeedback(soundEffectsEnabled);
                          speak('Great job!');
                          onReward('Alphabet Quiz', 10, 1);
                          Alert.alert('Benar! 🎉', `Kamu berhasil menebak huruf ${c.letter}! (+10 XP)`);
                          setQuizLetterTargetIdx((quizLetterTargetIdx + 5) % 26);
                        } else {
                          await playWrongFeedback(soundEffectsEnabled);
                          speak('Try again!');
                          Alert.alert('Coba Lagi', 'Dengarkan soalnya lalu pilih huruf yang tepat ya!');
                        }
                      }}
                    >
                      <Text style={styles.choiceText}>{c.letter}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          );
        })()}

        {/* === VOCABULARY === */}
        {moduleId === 'vocabulary' && (
          <View style={{ gap: 14 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {VOCAB_CATEGORIES.map((cat) => {
                const active = cat.id === selectedCatId;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.catChip, active && styles.catChipActive]}
                    onPress={() => setSelectedCatId(cat.id)}
                  >
                    <Text style={[styles.catChipText, active && { color: COLORS.surface }]}>
                      {cat.emoji} {cat.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {activeCat.items.map((item) => (
              <View key={item.id} style={styles.vocabCard}>
                <Text style={styles.vocabEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vocabWord}>{item.word}</Text>
                  <Text style={styles.vocabIndo}>{item.indo}</Text>
                  <Text style={styles.vocabSentence}>"{item.sentence}"</Text>
                </View>
                <TouchableOpacity
                  style={styles.speakIconBtn}
                  onPress={() => {
                    speak(`${item.word}. ${item.sentence}`);
                    onReward(`Vocab: ${item.word}`, 5, 0, [item.word.toLowerCase()]);
                  }}
                >
                  <Text style={{ fontSize: 22 }}>🔊</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* === LISTENING === */}
        {moduleId === 'listening' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>🎧 Dengarkan lalu pilih gambar yang benar!</Text>
            <TouchableOpacity
              style={[styles.audioBtn, { backgroundColor: COLORS.skyBlueDark, marginVertical: 14 }]}
              onPress={() => speak(listenTarget.word)}
            >
              <Text style={styles.audioBtnText}>🔊 Dengarkan Kata</Text>
            </TouchableOpacity>

            <View style={styles.listenGrid}>
              {listenOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={styles.listenOption}
                  onPress={async () => {
                    if (opt.id === listenTarget.id) {
                      await playCorrectFeedback(soundEffectsEnabled);
                      speak(`Correct! ${opt.word}`);
                      onReward('Listening Practice', 15, 2, [opt.word.toLowerCase()]);
                      Alert.alert('Hebat! ⭐', `Benar, jawabannya ${opt.word} (${opt.indo})! (+15 XP)`);
                      setListenIndex((i) => i + 1);
                    } else {
                      await playWrongFeedback(soundEffectsEnabled);
                      speak('Oops, try again!');
                      Alert.alert('Belum Tepat', 'Tekan Dengarkan Kata lalu coba pilih lagi ya.');
                    }
                  }}
                >
                  <Text style={{ fontSize: 42 }}>{opt.emoji}</Text>
                  <Text style={styles.listenOptionText}>{opt.word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* === SPEAKING === */}
        {moduleId === 'speaking' && (
          <View style={{ gap: 12 }}>
            <View style={styles.infoBanner}>
              <Text style={styles.infoBannerText}>
                Dengarkan contoh pengucapan, lalu tirukan dengan suara lantang! Tekan "Sudah Ucapkan" untuk dapat XP.
              </Text>
            </View>
            {SPEAKING_PHRASES.map((phrase) => (
              <View key={phrase.id} style={styles.card}>
                <Text style={{ fontSize: 36 }}>{phrase.emoji}</Text>
                <Text style={styles.wordTitle}>{phrase.en}</Text>
                <Text style={styles.sentence}>{phrase.id}</Text>
                <View style={styles.choiceRow}>
                  <TouchableOpacity
                    style={[styles.audioBtn, { flex: 1, backgroundColor: COLORS.skyBlueDark }]}
                    onPress={() => speak(phrase.en)}
                  >
                    <Text style={styles.audioBtnText}>🔊 Dengar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.audioBtn, { flex: 1, backgroundColor: COLORS.greenDark }]}
                    onPress={async () => {
                      await playCorrectFeedback(soundEffectsEnabled);
                      speak('Awesome pronunciation!');
                      onReward('Speaking Practice', 10, 1);
                      Alert.alert('Keren! 🎤', 'Latihan pengucapan berhasil dicatat (+10 XP).');
                    }}
                  >
                    <Text style={styles.audioBtnText}>✅ Sudah Ucapkan</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* === GRAMMAR === */}
        {moduleId === 'grammar' && (
          <View style={{ gap: 14 }}>
            {GRAMMAR_LESSONS.map((lesson) => {
              const recommended = lesson.ageGroups.includes(ageGroup);
              return (
                <View key={lesson.id} style={styles.card}>
                  {recommended && (
                    <Text style={styles.recBadge}>DIREKOMENDASIKAN UNTUK USIAMU</Text>
                  )}
                  <Text style={styles.sectionTitle}>{lesson.title}</Text>
                  <Text style={styles.sentence}>{lesson.explanation}</Text>
                  {lesson.examples.map((ex, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.exampleBox}
                      onPress={() => speak(ex.en)}
                    >
                      <Text style={styles.exampleEn}>🔊 {ex.en}</Text>
                      <Text style={styles.exampleId}>{ex.id}</Text>
                    </TouchableOpacity>
                  ))}
                  <Text style={styles.quizQ}>Latihan: {lesson.question}</Text>
                  <View style={styles.choiceRow}>
                    {lesson.options.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={styles.choiceBtn}
                        onPress={async () => {
                          if (opt === lesson.answer) {
                            await playCorrectFeedback(soundEffectsEnabled);
                            speak('Correct answer!');
                            onReward(`Grammar: ${lesson.title}`, 15, 2);
                            Alert.alert('Benar! 🎉', `Jawaban "${opt}" tepat sekali! (+15 XP)`);
                          } else {
                            await playWrongFeedback(soundEffectsEnabled);
                            Alert.alert('Coba Lagi', 'Baca penjelasan di atas lalu coba lagi ya.');
                          }
                        }}
                      >
                        <Text style={styles.choiceText}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* === READING === */}
        {moduleId === 'reading' && (
          <View style={{ gap: 14 }}>
            {READING_STORIES.map((story) => (
              <View key={story.id} style={styles.card}>
                <Text style={styles.bigEmoji}>{story.emoji}</Text>
                <Text style={styles.wordTitle}>{story.title}</Text>
                <Text style={styles.storyBody}>{story.enText}</Text>

                <View style={styles.choiceRow}>
                  <TouchableOpacity
                    style={[styles.audioBtn, { flex: 1, backgroundColor: COLORS.skyBlueDark }]}
                    onPress={() => speak(story.enText)}
                  >
                    <Text style={styles.audioBtnText}>🔊 Dengarkan Cerita</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.audioBtn, { flex: 1, backgroundColor: COLORS.orangeDark }]}
                    onPress={() => setShowTranslation((v) => !v)}
                  >
                    <Text style={styles.audioBtnText}>
                      {showTranslation ? 'Sembunyikan' : 'Terjemahan'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {showTranslation && (
                  <Text style={styles.translationBox}>{story.idText}</Text>
                )}

                <Text style={styles.quizQ}>❓ {story.question}</Text>
                <View style={styles.choiceRow}>
                  {story.options.map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={styles.choiceBtn}
                      onPress={async () => {
                        if (opt === story.answer) {
                          await playCorrectFeedback(soundEffectsEnabled);
                          speak('Great reading!');
                          onReward(`Reading: ${story.title}`, 20, 2);
                          Alert.alert('Hebat! 📖', 'Jawabanmu benar! (+20 XP & 2 Bintang)');
                        } else {
                          await playWrongFeedback(soundEffectsEnabled);
                          Alert.alert('Belum Tepat', 'Yuk baca lagi ceritanya pelan-pelan.');
                        }
                      }}
                    >
                      <Text style={styles.choiceText}>{opt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    gap: 12,
    ...SHADOW.button,
  },
  backBtn: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  backText: { fontWeight: '800', color: COLORS.skyBlueDark, fontSize: 13 },
  topTitle: { fontSize: 17, fontWeight: '900', color: COLORS.textPrimary, flex: 1 },
  scroll: { padding: SPACING.md, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOW.card,
  },
  bigEmoji: { fontSize: 56 },
  bigLetter: { fontSize: 52, fontWeight: '900', color: COLORS.purpleDark },
  wordTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary, marginTop: 4, textAlign: 'center' },
  sentence: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  audioBtn: {
    marginTop: 12,
    backgroundColor: COLORS.greenDark,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  audioBtnText: { color: COLORS.surface, fontWeight: '900', fontSize: 14 },
  letterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  letterChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.button,
  },
  letterChipActive: { backgroundColor: COLORS.purpleDark },
  letterChipText: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  choiceRow: { flexDirection: 'row', gap: 8, marginTop: 12, width: '100%' },
  choiceBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
    alignItems: 'center',
  },
  choiceText: { fontWeight: '900', fontSize: 15, color: COLORS.textPrimary },
  catChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  catChipActive: { backgroundColor: COLORS.purpleDark, borderColor: COLORS.purpleDark },
  catChipText: { fontWeight: '800', fontSize: 13, color: COLORS.textPrimary },
  vocabCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 12,
    ...SHADOW.card,
  },
  vocabEmoji: { fontSize: 40 },
  vocabWord: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  vocabIndo: { fontSize: 13, fontWeight: '700', color: COLORS.skyBlueDark },
  vocabSentence: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  speakIconBtn: {
    backgroundColor: COLORS.background,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listenGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%', justifyContent: 'space-between' },
  listenOption: {
    width: '48%',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
  },
  listenOptionText: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginTop: 6 },
  infoBanner: {
    backgroundColor: '#FEF9C3',
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.yellow,
  },
  infoBannerText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  recBadge: {
    backgroundColor: COLORS.yellow,
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginBottom: 6,
  },
  exampleBox: {
    width: '100%',
    backgroundColor: COLORS.background,
    padding: 10,
    borderRadius: RADIUS.sm,
    marginTop: 8,
  },
  exampleEn: { fontSize: 14, fontWeight: '800', color: COLORS.skyBlueDark },
  exampleId: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  quizQ: { fontSize: 14, fontWeight: '800', color: COLORS.purpleDark, marginTop: 12, textAlign: 'center' },
  storyBody: { fontSize: 15, lineHeight: 23, color: COLORS.textPrimary, marginTop: 10, textAlign: 'left', width: '100%' },
  translationBox: {
    marginTop: 10,
    backgroundColor: COLORS.surfaceSoft,
    padding: 12,
    borderRadius: RADIUS.sm,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
    width: '100%',
  },
});
