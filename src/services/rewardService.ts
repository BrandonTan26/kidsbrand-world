import { AVATARS } from '../constants/curriculum';
import { ActivityLog, ChildProfile } from '../types';

export function calculateLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export function xpForNextLevel(level: number): number {
  return level * 100;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function applyActivityReward(
  profile: ChildProfile,
  activity: Omit<ActivityLog, 'id' | 'timestamp'>,
  newWordsLearned: string[] = [],
  studyMinutesAdded = 1
): ChildProfile {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  let streakDays = profile.streakDays;
  if (profile.lastStudyDate === today) {
    streakDays = Math.max(1, streakDays);
  } else if (profile.lastStudyDate === yesterday) {
    streakDays = streakDays + 1;
  } else {
    streakDays = 1;
  }

  const updatedXp = profile.xp + activity.xpEarned;
  const updatedStars = profile.stars + activity.starsEarned;
  const updatedLevel = calculateLevelFromXp(updatedXp);

  const mergedWords = Array.from(new Set([...profile.learnedWords, ...newWordsLearned]));

  const unlockedAvatars = Array.from(
    new Set([
      ...profile.unlockedAvatars,
      ...AVATARS.filter((a) => updatedStars >= a.unlockStars).map((a) => a.id),
    ])
  );

  const badges = new Set(profile.badges);
  badges.add('first_step');
  if (mergedWords.length >= 10) badges.add('word_starter');
  if (streakDays >= 3) badges.add('streak_3');
  if (updatedStars >= 20) badges.add('star_collector');
  if (updatedLevel >= 5) badges.add('level_5');

  const logEntry: ActivityLog = {
    id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...activity,
  };

  return {
    ...profile,
    xp: updatedXp,
    stars: updatedStars,
    level: updatedLevel,
    streakDays,
    lastStudyDate: today,
    learnedWords: mergedWords,
    unlockedAvatars,
    badges: Array.from(badges),
    lastGameTitle: activity.category === 'game' ? activity.title : profile.lastGameTitle,
    totalStudyMinutes: profile.totalStudyMinutes + studyMinutesAdded,
    activityHistory: [logEntry, ...profile.activityHistory].slice(0, 50),
  };
}
