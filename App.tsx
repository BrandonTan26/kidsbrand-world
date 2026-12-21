import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOW } from './src/constants/theme';
import { AgeGroupId, AppSettings, AppStateData } from './src/types';
import {
  addAndActivateProfile,
  getInitialState,
  loadAppState,
  switchActiveProfile,
  updateActiveProfile,
  updateSettings,
} from './src/services/storageService';
import { applyActivityReward } from './src/services/rewardService';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import LearnHubScreen from './src/screens/LearnHubScreen';
import LearnModuleScreen from './src/screens/LearnModuleScreen';
import GamesHubScreen from './src/screens/GamesHubScreen';
import GamePlayScreen from './src/screens/GamePlayScreen';
import AiTutorScreen from './src/screens/AiTutorScreen';
import ParentScreen from './src/screens/ParentScreen';

type TabKey = 'home' | 'learn' | 'games' | 'ai' | 'parent';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [appState, setAppState] = useState<AppStateData>(getInitialState());
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [activeLearnModule, setActiveLearnModule] = useState<string | null>(null);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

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
    setActiveTab('home');
  };

  const handleUpdateSettings = async (partial: Partial<AppSettings>) => {
    const nextState = await updateSettings(appState, partial);
    setAppState(nextState);
  };

  const handleSwitchProfile = async (profileId: string) => {
    const nextState = await switchActiveProfile(appState, profileId);
    setAppState(nextState);
    setActiveLearnModule(null);
    setActiveGameId(null);
    setActiveTab('home');
  };

  const handleLearnReward = async (
    title: string,
    xpEarned: number,
    starsEarned: number,
    newWords: string[] = []
  ) => {
    const nextState = await updateActiveProfile(appState, (profile) =>
      applyActivityReward(
        profile,
        { title, category: 'learn', score: 100, xpEarned, starsEarned },
        newWords,
        1
      )
    );
    setAppState(nextState);
  };

  const handleGameReward = async (
    title: string,
    score: number,
    xpEarned: number,
    starsEarned: number
  ) => {
    const nextState = await updateActiveProfile(appState, (profile) =>
      applyActivityReward(
        profile,
        { title, category: 'game', score, xpEarned, starsEarned },
        [],
        2
      )
    );
    setAppState(nextState);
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

  const tabs: { key: TabKey; label: string; emoji: string }[] = [
    { key: 'home', label: 'Home', emoji: '🏠' },
    { key: 'learn', label: 'Belajar', emoji: '📚' },
    { key: 'games', label: 'Game', emoji: '🎮' },
    { key: 'ai', label: 'AI', emoji: '🤖' },
    { key: 'parent', label: 'Ortu', emoji: '🔒' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.skyBlue} />
      <View style={styles.content}>
        {activeTab === 'home' && (
          <HomeScreen
            profile={activeProfile}
            accent={appState.settings.accent}
            volume={appState.settings.volume}
            onGoToLearn={() => {
              setActiveLearnModule(null);
              setActiveTab('learn');
            }}
            onGoToGames={() => {
              setActiveGameId(null);
              setActiveTab('games');
            }}
            onGoToParent={() => setActiveTab('parent')}
          />
        )}
        {activeTab === 'learn' && !activeLearnModule && (
          <LearnHubScreen
            accent={appState.settings.accent}
            volume={appState.settings.volume}
            onSelectModule={(id) => setActiveLearnModule(id)}
          />
        )}
        {activeTab === 'learn' && activeLearnModule && (
          <LearnModuleScreen
            moduleId={activeLearnModule}
            ageGroup={activeProfile.ageGroup}
            accent={appState.settings.accent}
            volume={appState.settings.volume}
            soundEffectsEnabled={appState.settings.soundEffectsEnabled}
            onBack={() => setActiveLearnModule(null)}
            onReward={handleLearnReward}
          />
        )}
        {activeTab === 'games' && !activeGameId && (
          <GamesHubScreen
            accent={appState.settings.accent}
            volume={appState.settings.volume}
            onSelectGame={(id) => setActiveGameId(id)}
          />
        )}
        {activeTab === 'games' && activeGameId && (
          <GamePlayScreen
            gameId={activeGameId}
            accent={appState.settings.accent}
            volume={appState.settings.volume}
            soundEffectsEnabled={appState.settings.soundEffectsEnabled}
            onBack={() => setActiveGameId(null)}
            onFinishGame={handleGameReward}
          />
        )}
        {activeTab === 'ai' && (
          <AiTutorScreen
            profile={activeProfile}
            apiKey={appState.settings.geminiApiKey}
            accent={appState.settings.accent}
            volume={appState.settings.volume}
            onGoToParent={() => setActiveTab('parent')}
            onReward={(t, xp, st) => handleLearnReward(t, xp, st)}
          />
        )}
        {activeTab === 'parent' && (
          <ParentScreen
            appState={appState}
            activeProfile={activeProfile}
            onUpdateSettings={handleUpdateSettings}
            onSwitchProfile={handleSwitchProfile}
            onAddProfile={() => setShowOnboarding(true)}
          />
        )}
      </View>

      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabItem}
              activeOpacity={0.8}
              onPress={() => {
                setActiveLearnModule(null);
                setActiveGameId(null);
                setActiveTab(tab.key);
              }}
            >
              <View style={[styles.tabPill, active && styles.tabPillActive]}>
                <Text style={styles.tabEmoji}>{tab.emoji}</Text>
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: {
    color: COLORS.surface,
    fontWeight: '800',
    fontSize: 16,
    marginTop: 12,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...SHADOW.card,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tabPillActive: { backgroundColor: '#E0F2FE' },
  tabEmoji: { fontSize: 20 },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tabLabelActive: { color: COLORS.skyBlueDark, fontWeight: '900' },
});
