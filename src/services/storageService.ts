import AsyncStorage from '@react-native-async-storage/async-storage';
import { AVATARS, DEFAULT_SETTINGS } from '../constants/curriculum';
import { AgeGroupId, AppSettings, AppStateData, ChildProfile } from '../types';
import { getTodayKey } from './rewardService';

const STORAGE_KEY = '@kidsbrand_world_state_v1';

export function getInitialState(): AppStateData {
  return {
    profiles: [],
    activeProfileId: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export async function loadAppState(): Promise<AppStateData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<AppStateData>;
    return {
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      activeProfileId: parsed.activeProfileId ?? null,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return getInitialState();
  }
}

export async function saveAppState(state: AppStateData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gagal simpan diabaikan agar aplikasi tetap berjalan
  }
}

export function createChildProfile(
  nickname: string,
  ageGroup: AgeGroupId,
  avatarId: string
): ChildProfile {
  const avatar = AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0];
  return {
    id: `child-${Date.now()}`,
    nickname: nickname.trim() || 'Little Star',
    ageGroup,
    avatarId: avatar.id,
    avatarEmoji: avatar.emoji,
    xp: 0,
    level: 1,
    stars: 0,
    streakDays: 1,
    lastStudyDate: getTodayKey(),
    learnedWords: [],
    completedStories: [],
    unlockedAvatars: AVATARS.filter((a) => a.unlockStars === 0).map((a) => a.id),
    badges: ['first_step'],
    activityHistory: [],
    lastGameTitle: null,
    totalStudyMinutes: 0,
  };
}

export async function addAndActivateProfile(
  currentState: AppStateData,
  nickname: string,
  ageGroup: AgeGroupId,
  avatarId: string
): Promise<AppStateData> {
  const newProfile = createChildProfile(nickname, ageGroup, avatarId);
  const nextState: AppStateData = {
    ...currentState,
    profiles: [...currentState.profiles, newProfile],
    activeProfileId: newProfile.id,
  };
  await saveAppState(nextState);
  return nextState;
}

export async function switchActiveProfile(
  currentState: AppStateData,
  profileId: string
): Promise<AppStateData> {
  const exists = currentState.profiles.some((p) => p.id === profileId);
  if (!exists) return currentState;
  const nextState: AppStateData = {
    ...currentState,
    activeProfileId: profileId,
  };
  await saveAppState(nextState);
  return nextState;
}

export async function updateSettings(
  currentState: AppStateData,
  partial: Partial<AppSettings>
): Promise<AppStateData> {
  const nextState: AppStateData = {
    ...currentState,
    settings: {
      ...currentState.settings,
      ...partial,
    },
  };
  await saveAppState(nextState);
  return nextState;
}

export async function updateActiveProfile(
  currentState: AppStateData,
  updater: (profile: ChildProfile) => ChildProfile
): Promise<AppStateData> {
  if (!currentState.activeProfileId) return currentState;
  const nextState: AppStateData = {
    ...currentState,
    profiles: currentState.profiles.map((p) =>
      p.id === currentState.activeProfileId ? updater(p) : p
    ),
  };
  await saveAppState(nextState);
  return nextState;
}
