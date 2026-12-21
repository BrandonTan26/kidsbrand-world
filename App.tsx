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
  updateSettings,
} from './src/services/storageService';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import LearnHubScreen from './src/screens/LearnHubScreen';
import GamesHubScreen from './src/screens/GamesHubScreen';
import ParentScreen from './src/screens/ParentScreen';

type TabKey = 'home' | 'learn' | 'games' | 'parent';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [appState, setAppState] = useState<AppStateData>(getInitialState());
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('home');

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
    setActiveTab('home');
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
            onGoToLearn={() => setActiveTab('learn')}
            onGoToGames={() => setActiveTab('games')}
            onGoToParent={() => setActiveTab('parent')}
          />
        )}
        {activeTab === 'learn' && (
          <LearnHubScreen
            accent={appState.settings.accent}
            volume={appState.settings.volume}
          />
        )}
        {activeTab === 'games' && (
          <GamesHubScreen
            accent={appState.settings.accent}
            volume={appState.settings.volume}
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
              onPress={() => setActiveTab(tab.key)}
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
    paddingHorizontal: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...SHADOW.card,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tabPillActive: { backgroundColor: '#E0F2FE' },
  tabEmoji: { fontSize: 22 },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tabLabelActive: { color: COLORS.skyBlueDark, fontWeight: '900' },
});
