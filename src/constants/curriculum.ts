import { AgeGroupOption, AppSettings } from '../types';
import { COLORS } from './theme';

export const AGE_GROUPS: AgeGroupOption[] = [
  {
    id: '3-4',
    label: '3 – 4 Tahun',
    subtitle: 'Huruf, warna, angka, hewan & suara seru',
    color: COLORS.pink,
    emoji: '🧸',
    focus: ['Alphabet A–Z', 'Colors & Numbers', 'Animals', 'Basic Sounds'],
  },
  {
    id: '5-6',
    label: '5 – 6 Tahun',
    subtitle: 'Kosakata dasar, mengeja & kalimat pendek',
    color: COLORS.yellowDark,
    emoji: '🚀',
    focus: ['Vocabulary', 'Spelling', 'Listening', 'Simple Sentences'],
  },
  {
    id: '7-8',
    label: '7 – 8 Tahun',
    subtitle: 'Reading, listening & grammar dasar',
    color: COLORS.greenDark,
    emoji: '🦊',
    focus: ['Vocabulary', 'Reading', 'Listening', 'Basic Grammar'],
  },
  {
    id: '9-10',
    label: '9 – 10 Tahun',
    subtitle: 'Percakapan, grammar & pemahaman cerita',
    color: COLORS.skyBlueDark,
    emoji: '🧭',
    focus: ['Conversation', 'Grammar', 'Reading Comprehension', 'Vocabulary+'],
  },
  {
    id: '11-12',
    label: '11 – 12 Tahun',
    subtitle: 'Tenses, writing, dialog & bacaan lanjutan',
    color: COLORS.purpleDark,
    emoji: '🏆',
    focus: ['Intermediate Grammar', 'Tenses', 'Writing', 'Conversation'],
  },
];

export interface AvatarOption {
  id: string;
  name: string;
  emoji: string;
  unlockStars: number;
}

export const AVATARS: AvatarOption[] = [
  { id: 'leo', name: 'Leo Lion', emoji: '🦁', unlockStars: 0 },
  { id: 'boba', name: 'Boba Bunny', emoji: '🐰', unlockStars: 0 },
  { id: 'milo', name: 'Milo Panda', emoji: '🐼', unlockStars: 0 },
  { id: 'pip', name: 'Pip Penguin', emoji: '🐧', unlockStars: 0 },
  { id: 'kiki', name: 'Kiki Fox', emoji: '🦊', unlockStars: 10 },
  { id: 'dino', name: 'Dino Rex', emoji: '🦖', unlockStars: 25 },
  { id: 'uni', name: 'Star Unicorn', emoji: '🦄', unlockStars: 50 },
  { id: 'astro', name: 'Astro Bear', emoji: '🐻‍❄️', unlockStars: 100 },
];

export interface BadgeOption {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const BADGES: BadgeOption[] = [
  { id: 'first_step', title: 'First Explorer', description: 'Memulai petualangan belajar', emoji: '🌟' },
  { id: 'word_starter', title: 'Word Starter', description: 'Belajar 10 kosakata pertama', emoji: '📘' },
  { id: 'streak_3', title: '3-Day Streak', description: 'Belajar 3 hari berturut-turut', emoji: '🔥' },
  { id: 'star_collector', title: 'Star Collector', description: 'Mengumpulkan 20 bintang', emoji: '⭐' },
  { id: 'level_5', title: 'Super Learner', description: 'Mencapai Level 5', emoji: '👑' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  accent: 'en-US',
  volume: 1.0,
  soundEffectsEnabled: true,
  parentPin: '1234',
  dailyTimeLimitMinutes: 30,
  geminiApiKey: '',
};
