export type AgeGroupId = '3-4' | '5-6' | '7-8' | '9-10' | '11-12';

export type AccentType = 'en-US' | 'en-GB';

export interface AgeGroupOption {
  id: AgeGroupId;
  label: string;
  subtitle: string;
  color: string;
  emoji: string;
  focus: string[];
}

export interface ActivityLog {
  id: string;
  title: string;
  category: 'learn' | 'game';
  score: number;
  xpEarned: number;
  starsEarned: number;
  timestamp: string;
}

export interface ChildProfile {
  id: string;
  nickname: string;
  ageGroup: AgeGroupId;
  avatarId: string;
  avatarEmoji: string;
  xp: number;
  level: number;
  stars: number;
  streakDays: number;
  lastStudyDate: string | null;
  learnedWords: string[];
  completedStories: string[];
  unlockedAvatars: string[];
  badges: string[];
  activityHistory: ActivityLog[];
  lastGameTitle: string | null;
  totalStudyMinutes: number;
}

export interface AppSettings {
  accent: AccentType;
  volume: number;
  soundEffectsEnabled: boolean;
  parentPin: string;
  dailyTimeLimitMinutes: number;
  geminiApiKey: string;
}

export interface AppStateData {
  profiles: ChildProfile[];
  activeProfileId: string | null;
  settings: AppSettings;
}
