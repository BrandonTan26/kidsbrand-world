import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { VOCAB_CATEGORIES } from '../data/learningData';
import { ENGLISH_RIDDLES, NUMBER_QUIZ_ITEMS, SENTENCE_PUZZLES } from '../data/gameData';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { AccentType } from '../types';
import {
  playCorrectFeedback,
  playTapFeedback,
  playWrongFeedback,
  speakEnglish,
  stopSpeech,
} from '../services/audioService';

interface GamePlayScreenProps {
  gameId: string;
  accent: AccentType;
  volume: number;
  soundEffectsEnabled: boolean;
  onBack: () => void;
  onFinishGame: (title: string, score: number, xp: number, stars: number) => void;
}

const GAME_TITLES: Record<string, string> = {
  guess_picture: 'Guess the Picture',
  guess_word: 'Guess the Word',
  listen_choose: 'Listen and Choose',
  missing_letters: 'Missing Letters',
  word_puzzle: 'Word Puzzle',
  match_words: 'Match the Words',
  memory_card: 'Memory Card',
  english_riddles: 'English Riddles',
  animal_quiz: 'Animal Quiz',
  color_challenge: 'Color Challenge',
  number_challenge: 'Number Challenge',
  sentence_builder: 'Sentence Builder',
  speed_quiz: 'Speed Quiz',
  daily_challenge: 'Daily Challenge',
  treasure_hunt: 'Treasure Hunt',
};

const TOTAL_ROUNDS = 5;

function pickOptions<T extends { id: string }>(pool: T[], target: T, count = 4): T[] {
  const others = pool.filter((p) => p.id !== target.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, count - 1);
  return [target, ...shuffled].sort(() => Math.random() - 0.5);
}

export default function GamePlayScreen({
  gameId,
  accent,
  volume,
  soundEffectsEnabled,
  onBack,
  onFinishGame,
}: GamePlayScreenProps) {
  const allVocab = useMemo(() => VOCAB_CATEGORIES.flatMap((c) => c.items), []);
  const animalPool = useMemo(
    () => VOCAB_CATEGORIES.find((c) => c.id === 'animals')?.items ?? allVocab,
    [allVocab]
  );
  const colorPool = useMemo(
    () => VOCAB_CATEGORIES.find((c) => c.id === 'colors')?.items ?? allVocab,
    [allVocab]
  );

  const gameTitle = GAME_TITLES[gameId] ?? 'Mini Game';

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Speed Quiz Timer
  const [timeLeft, setTimeLeft] = useState(30);

  // Word Puzzle & Sentence Builder states
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);

  // Memory Card states
  const memoryDeck = useMemo(() => {
    const picks = allVocab.slice(0, 4);
    const cards = picks.flatMap((item) => [
      { key: `${item.id}-e`, pairId: item.id, display: item.emoji, isEmoji: true },
      { key: `${item.id}-w`, pairId: item.id, display: item.word, isEmoji: false },
    ]);
    return cards.sort(() => Math.random() - 0.5);
  }, [allVocab]);
  const [flippedKeys, setFlippedKeys] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

  // Match Words states
  const matchItems = useMemo(() => allVocab.slice(0, 4), [allVocab]);
  const matchShuffledIndo = useMemo(
    () => [...matchItems].sort(() => Math.random() - 0.5),
    [matchItems]
  );
  const [pickedWordId, setPickedWordId] = useState<string | null>(null);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);

  const speak = (text: string) => speakEnglish(text, { accent, volume });

  useEffect(() => {
    if (gameId !== 'speed_quiz' || finished) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameId, finished]);

  const finishRound = (isCorrect: boolean, spokenWord?: string) => {
    const nextScore = isCorrect ? score + 20 : score;
    if (isCorrect) {
      playCorrectFeedback(soundEffectsEnabled);
      speak(spokenWord ? `Correct! ${spokenWord}` : 'Awesome!');
      setScore(nextScore);
    } else {
      playWrongFeedback(soundEffectsEnabled);
      speak('Try again next time!');
    }

    setSelectedTokens([]);

    if (round + 1 >= TOTAL_ROUNDS) {
      setFinished(true);
    } else {
      setRound((r) => r + 1);
    }
  };

  const handleClaimReward = () => {
    const stars = score >= 80 ? 3 : score >= 40 ? 2 : 1;
    const xp = Math.max(10, Math.round(score * 0.4));
    onFinishGame(gameTitle, score, xp, stars);
    stopSpeech();
    onBack();
  };

  // Active pool for vocab-based games
  const activePool =
    gameId === 'animal_quiz'
      ? animalPool
      : gameId === 'color_challenge'
      ? colorPool
      : allVocab;

  const currentVocab = useMemo(() => {
    const dayOffset = gameId === 'daily_challenge' ? new Date().getDate() : 0;
    return activePool[(round * 3 + dayOffset) % activePool.length];
  }, [activePool, gameId, round]);

  const currentOptions = useMemo(
    () => pickOptions(activePool, currentVocab, Math.min(4, activePool.length)),
    [activePool, currentVocab]
  );

  // Word Puzzle shuffled letters
  const puzzleLetters = useMemo(() => {
    const letters = currentVocab.word.toUpperCase().split('');
    return [...letters].sort(() => Math.random() - 0.5);
  }, [currentVocab.word]);

  // Sentence Builder shuffled words
  const currentSentence = SENTENCE_PUZZLES[round % SENTENCE_PUZZLES.length];
  const shuffledSentence = useMemo(
    () => [...currentSentence.target].sort(() => Math.random() - 0.5),
    [currentSentence]
  );

  // Missing letter index
  const missingIndex = Math.min(1, currentVocab.word.length - 1);
  const correctMissingChar = currentVocab.word[missingIndex].toUpperCase();
  const missingChoices = useMemo(() => {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const set = new Set<string>([correctMissingChar]);
    while (set.size < 4) {
      set.add(alpha[Math.floor(Math.random() * alpha.length)]);
    }
    return Array.from(set).sort();
  }, [correctMissingChar]);

  // Memory Card click handler
  const handleFlipCard = (card: (typeof memoryDeck)[number]) => {
    if (
      flippedKeys.length === 2 ||
      flippedKeys.includes(card.key) ||
      matchedPairs.includes(card.pairId)
    ) {
      return;
    }
    playTapFeedback(soundEffectsEnabled);
    if (!card.isEmoji) speak(card.display);
    const nextFlipped = [...flippedKeys, card.key];
    setFlippedKeys(nextFlipped);

    if (nextFlipped.length === 2) {
      const [k1, k2] = nextFlipped;
      const c1 = memoryDeck.find((c) => c.key === k1);
      const c2 = memoryDeck.find((c) => c.key === k2);
      if (c1 && c2 && c1.pairId === c2.pairId) {
        playCorrectFeedback(soundEffectsEnabled);
        const updated = [...matchedPairs, c1.pairId];
        setMatchedPairs(updated);
        setScore((s) => s + 25);
        setFlippedKeys([]);
        if (updated.length === 4) {
          setTimeout(() => setFinished(true), 400);
        }
      } else {
        playWrongFeedback(soundEffectsEnabled);
        setTimeout(() => setFlippedKeys([]), 700);
      }
    }
  };

  // Match Words click handler
  const handlePickIndo = (id: string) => {
    if (!pickedWordId || matchedWordIds.includes(id)) return;
    if (pickedWordId === id) {
      playCorrectFeedback(soundEffectsEnabled);
      const next = [...matchedWordIds, id];
      setMatchedWordIds(next);
      setPickedWordId(null);
      setScore((s) => s + 25);
      if (next.length === matchItems.length) {
        setTimeout(() => setFinished(true), 300);
      }
    } else {
      playWrongFeedback(soundEffectsEnabled);
      Alert.alert('Belum Cocok', 'Coba cocokkan dengan kata bahasa Inggris yang tepat ya!');
    }
  };

  if (finished) {
    const stars = score >= 80 ? 3 : score >= 40 ? 2 : 1;
    const xp = Math.max(10, Math.round(score * 0.4));
    return (
      <SafeAreaView style={styles.center}>
        <View style={styles.resultCard}>
          <Text style={{ fontSize: 64 }}>🏆</Text>
          <Text style={styles.resultTitle}>Selesai! {gameTitle}</Text>
          <Text style={styles.resultScore}>Skor Kamu: {score}</Text>
          <Text style={styles.resultStars}>{'⭐'.repeat(stars)}</Text>
          <Text style={styles.resultXp}>+{xp} XP • +{stars} Bintang</Text>
          <TouchableOpacity style={styles.claimBtn} onPress={handleClaimReward}>
            <Text style={styles.claimBtnText}>Ambil Hadiah & Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            stopSpeech();
            onBack();
          }}
        >
          <Text style={styles.backText}>← Keluar</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>{gameTitle}</Text>
        <Text style={styles.scoreBadge}>⭐ {score}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {gameId !== 'memory_card' && gameId !== 'match_words' && (
          <View style={styles.progressRow}>
            <Text style={styles.roundText}>
              Soal {round + 1} / {TOTAL_ROUNDS}
            </Text>
            {gameId === 'speed_quiz' && (
              <Text style={styles.timerText}>⏱️ {timeLeft}s</Text>
            )}
          </View>
        )}

        {/* 1. MEMORY CARD */}
        {gameId === 'memory_card' && (
          <View style={styles.card}>
            <Text style={styles.question}>Temukan pasangan gambar dan kata bahasa Inggris!</Text>
            <View style={styles.grid2}>
              {memoryDeck.map((card) => {
                const revealed =
                  flippedKeys.includes(card.key) || matchedPairs.includes(card.pairId);
                return (
                  <TouchableOpacity
                    key={card.key}
                    style={[
                      styles.memCard,
                      revealed && styles.memCardOpen,
                      matchedPairs.includes(card.pairId) && styles.memCardMatched,
                    ]}
                    onPress={() => handleFlipCard(card)}
                  >
                    <Text style={card.isEmoji && revealed ? styles.memEmoji : styles.memText}>
                      {revealed ? card.display : '❓'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* 2. MATCH THE WORDS */}
        {gameId === 'match_words' && (
          <View style={styles.card}>
            <Text style={styles.question}>Ketuk kata Inggris, lalu ketuk artinya!</Text>
            <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 12 }}>
              <View style={{ flex: 1, gap: 8 }}>
                {matchItems.map((item) => {
                  const matched = matchedWordIds.includes(item.id);
                  const picked = pickedWordId === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.matchBtn,
                        picked && styles.matchPicked,
                        matched && styles.matchDone,
                      ]}
                      disabled={matched}
                      onPress={() => {
                        setPickedWordId(item.id);
                        speak(item.word);
                      }}
                    >
                      <Text style={styles.matchText}>
                        {item.emoji} {item.word}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={{ flex: 1, gap: 8 }}>
                {matchShuffledIndo.map((item) => {
                  const matched = matchedWordIds.includes(item.id);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.matchBtn, matched && styles.matchDone]}
                      disabled={matched}
                      onPress={() => handlePickIndo(item.id)}
                    >
                      <Text style={styles.matchText}>{item.indo}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* 3. MISSING LETTERS */}
        {gameId === 'missing_letters' && (
          <View style={styles.card}>
            <Text style={styles.bigEmoji}>{currentVocab.emoji}</Text>
            <Text style={styles.question}>Lengkapi huruf yang hilang ({currentVocab.indo})</Text>
            <Text style={styles.maskedWord}>
              {currentVocab.word
                .toUpperCase()
                .split('')
                .map((ch, idx) => (idx === missingIndex ? '_' : ch))
                .join(' ')}
            </Text>
            <View style={styles.grid2}>
              {missingChoices.map((ch) => (
                <TouchableOpacity
                  key={ch}
                  style={styles.optionBtn}
                  onPress={() => finishRound(ch === correctMissingChar, currentVocab.word)}
                >
                  <Text style={styles.optionText}>{ch}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* 4. WORD PUZZLE */}
        {gameId === 'word_puzzle' && (
          <View style={styles.card}>
            <Text style={styles.bigEmoji}>{currentVocab.emoji}</Text>
            <Text style={styles.question}>Susun huruf menjadi: {currentVocab.indo}</Text>
            <Text style={styles.maskedWord}>
              {selectedTokens.map((idx) => puzzleLetters[idx]).join(' ') || '...'}
            </Text>
            <View style={styles.tokenWrap}>
              {puzzleLetters.map((ch, idx) => {
                const used = selectedTokens.includes(idx);
                return (
                  <TouchableOpacity
                    key={`${ch}-${idx}`}
                    style={[styles.tokenBtn, used && styles.tokenUsed]}
                    disabled={used}
                    onPress={() => {
                      playTapFeedback(soundEffectsEnabled);
                      const next = [...selectedTokens, idx];
                      setSelectedTokens(next);
                      if (next.length === puzzleLetters.length) {
                        const formed = next.map((i) => puzzleLetters[i]).join('');
                        finishRound(
                          formed === currentVocab.word.toUpperCase(),
                          currentVocab.word
                        );
                      }
                    }}
                  >
                    <Text style={styles.tokenText}>{ch}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => setSelectedTokens([])}
            >
              <Text style={styles.resetText}>Ulangi Huruf</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 5. SENTENCE BUILDER */}
        {gameId === 'sentence_builder' && (
          <View style={styles.card}>
            <Text style={styles.question}>Susun kalimat: "{currentSentence.indo}"</Text>
            <Text style={styles.builtSentence}>
              {selectedTokens.map((i) => shuffledSentence[i]).join(' ') || '...'}
            </Text>
            <View style={styles.tokenWrap}>
              {shuffledSentence.map((w, idx) => {
                const used = selectedTokens.includes(idx);
                return (
                  <TouchableOpacity
                    key={`${w}-${idx}`}
                    style={[styles.wordTokenBtn, used && styles.tokenUsed]}
                    disabled={used}
                    onPress={() => {
                      playTapFeedback(soundEffectsEnabled);
                      const next = [...selectedTokens, idx];
                      setSelectedTokens(next);
                      if (next.length === shuffledSentence.length) {
                        const formed = next.map((i) => shuffledSentence[i]).join(' ');
                        finishRound(
                          formed === currentSentence.target.join(' '),
                          currentSentence.target.join(' ')
                        );
                      }
                    }}
                  >
                    <Text style={styles.tokenText}>{w}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => setSelectedTokens([])}
            >
              <Text style={styles.resetText}>Reset Kalimat</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 6. ENGLISH RIDDLES */}
        {gameId === 'english_riddles' && (() => {
          const riddle = ENGLISH_RIDDLES[round % ENGLISH_RIDDLES.length];
          return (
            <View style={styles.card}>
              <Text style={styles.question}>🤔 {riddle.clue}</Text>
              <TouchableOpacity
                style={styles.audioBtn}
                onPress={() => speak(riddle.clue)}
              >
                <Text style={styles.audioBtnText}>🔊 Dengarkan Teka-Teki</Text>
              </TouchableOpacity>
              <Text style={styles.hintText}>Hint: {riddle.hint}</Text>
              <View style={styles.grid2}>
                {riddle.options.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={styles.optionBtn}
                    onPress={() => finishRound(opt === riddle.answer, riddle.answer)}
                  >
                    <Text style={styles.optionText}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })()}

        {/* 7. NUMBER CHALLENGE */}
        {gameId === 'number_challenge' && (() => {
          const nq = NUMBER_QUIZ_ITEMS[round % NUMBER_QUIZ_ITEMS.length];
          return (
            <View style={styles.card}>
              <Text style={styles.bigEmoji}>{nq.emoji}</Text>
              <Text style={styles.question}>{nq.prompt}</Text>
              <TouchableOpacity
                style={styles.audioBtn}
                onPress={() => speak(nq.spoken)}
              >
                <Text style={styles.audioBtnText}>🔊 Dengarkan Soal</Text>
              </TouchableOpacity>
              <View style={styles.grid2}>
                {nq.options.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={styles.optionBtn}
                    onPress={() => finishRound(opt === nq.answer, nq.answer)}
                  >
                    <Text style={styles.optionText}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })()}

        {/* 8. VOCAB / AUDIO / QUIZ GAMES (Guess Picture, Guess Word, Listen, Animal, Color, Speed, Daily, Treasure) */}
        {[
          'guess_picture',
          'guess_word',
          'listen_choose',
          'animal_quiz',
          'color_challenge',
          'speed_quiz',
          'daily_challenge',
          'treasure_hunt',
        ].includes(gameId) && (
          <View style={styles.card}>
            {gameId === 'treasure_hunt' && (
              <Text style={styles.treasureText}>
                🗺️ Peti Harta Karun: {round + 1}/{TOTAL_ROUNDS} terbuka!
              </Text>
            )}
            {gameId === 'guess_picture' || gameId === 'listen_choose' ? (
              <>
                <Text style={styles.question}>
                  {gameId === 'listen_choose'
                    ? 'Dengarkan suara lalu pilih gambar!'
                    : `Mana gambar untuk "${currentVocab.word}"?`}
                </Text>
                <TouchableOpacity
                  style={styles.audioBtn}
                  onPress={() => speak(currentVocab.word)}
                >
                  <Text style={styles.audioBtnText}>🔊 Dengarkan Kata</Text>
                </TouchableOpacity>
                <View style={styles.grid2}>
                  {currentOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt.id}
                      style={styles.optionBtn}
                      onPress={() => finishRound(opt.id === currentVocab.id, opt.word)}
                    >
                      <Text style={{ fontSize: 42 }}>{opt.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : (
              <>
                <Text style={styles.bigEmoji}>{currentVocab.emoji}</Text>
                <Text style={styles.question}>Apa bahasa Inggris dari gambar ini?</Text>
                <TouchableOpacity
                  style={styles.audioBtn}
                  onPress={() => speak(currentVocab.word)}
                >
                  <Text style={styles.audioBtnText}>🔊 Petunjuk Suara</Text>
                </TouchableOpacity>
                <View style={styles.grid2}>
                  {currentOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt.id}
                      style={styles.optionBtn}
                      onPress={() => finishRound(opt.id === currentVocab.id, opt.word)}
                    >
                      <Text style={styles.optionText}>{opt.word}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    gap: 10,
    ...SHADOW.button,
  },
  backBtn: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  backText: { fontWeight: '800', color: COLORS.danger, fontSize: 13 },
  topTitle: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary, flex: 1 },
  scoreBadge: {
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    fontWeight: '900',
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  scroll: { padding: SPACING.md, paddingBottom: 32 },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  roundText: { fontSize: 14, fontWeight: '800', color: COLORS.skyBlueDark },
  timerText: { fontSize: 14, fontWeight: '900', color: COLORS.danger },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.card,
  },
  bigEmoji: { fontSize: 64, marginBottom: 8 },
  question: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  hintText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 8 },
  treasureText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.orangeDark,
    marginBottom: 6,
  },
  audioBtn: {
    backgroundColor: COLORS.skyBlueDark,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    marginBottom: 14,
  },
  audioBtnText: { color: COLORS.surface, fontWeight: '900', fontSize: 14 },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    width: '100%',
    marginTop: 8,
  },
  optionBtn: {
    width: '48%',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
  },
  optionText: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary },
  maskedWord: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.purpleDark,
    letterSpacing: 3,
    marginVertical: 12,
  },
  builtSentence: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.purpleDark,
    marginVertical: 12,
    textAlign: 'center',
  },
  tokenWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginTop: 8,
  },
  tokenBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.button,
  },
  wordTokenBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.yellow,
    ...SHADOW.button,
  },
  tokenUsed: { opacity: 0.3 },
  tokenText: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary },
  resetBtn: { marginTop: 14, paddingVertical: 8, paddingHorizontal: 16 },
  resetText: { color: COLORS.skyBlueDark, fontWeight: '800', fontSize: 13 },
  memCard: {
    width: '48%',
    height: 82,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.purpleDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memCardOpen: { backgroundColor: COLORS.surfaceSoft, borderWidth: 2, borderColor: COLORS.yellow },
  memCardMatched: { backgroundColor: '#DCFCE7', borderColor: COLORS.greenDark },
  memEmoji: { fontSize: 38 },
  memText: { fontSize: 15, fontWeight: '900', color: COLORS.textPrimary },
  matchBtn: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  matchPicked: { borderColor: COLORS.purple, backgroundColor: '#F3E8FF' },
  matchDone: { borderColor: COLORS.greenDark, backgroundColor: '#DCFCE7', opacity: 0.7 },
  matchText: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  resultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOW.card,
  },
  resultTitle: { fontSize: 22, fontWeight: '900', color: COLORS.purpleDark, marginTop: 8, textAlign: 'center' },
  resultScore: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginTop: 8 },
  resultStars: { fontSize: 34, marginTop: 8 },
  resultXp: { fontSize: 15, fontWeight: '900', color: COLORS.greenDark, marginTop: 6 },
  claimBtn: {
    marginTop: 20,
    width: '100%',
    backgroundColor: COLORS.greenDark,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  claimBtnText: { color: COLORS.surface, fontSize: 16, fontWeight: '900' },
});
