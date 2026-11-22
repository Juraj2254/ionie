import type { EnergyProfileResponse, UsageTracker, WeeklySummaryResponse } from '@ionie/contracts';
import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Skeleton } from '@/components/Skeleton';
import {
  AccountPrivacyView,
  CompleteStateView,
  EnergyProfileView,
  FinalFeedbackView,
  FinalWellbeingView,
  WeeklyHoneycombView,
  deleteAccount,
  fetchEnergyProfile,
  fetchWeeklySummary,
  submitFinalFeedback,
  submitFinalWellbeing,
  type SummaryApiConfig,
} from '@/features/summary';
import { clearSession, getAccessToken, getApiUrl } from '@/services/auth';
import { createApiUsageTracker } from '@/services/usage';

type ProfileView = 'profile' | 'weekly' | 'final-check' | 'final-feedback' | 'complete' | 'privacy' | 'deleted';

const EMPTY_PROFILE: EnergyProfileResponse = {
  morningAvg: null,
  afternoonAvg: null,
  morningCount: 0,
  afternoonCount: 0,
};

function getApiConfig(): SummaryApiConfig {
  return {
    apiUrl: getApiUrl(),
    getToken: getAccessToken,
  };
}

/**
 * Profile tab route hosting C1 Energy profile, C2 Weekly pattern,
 * C3 Final check-in, C4 Share feedback, C5 Complete state, and Account & privacy.
 */
export default function ProfileTabScreen() {
  const [view, setView] = useState<ProfileView>('profile');
  const [selectedWeek, setSelectedWeek] = useState<1 | 2>(1);
  const [profile, setProfile] = useState<EnergyProfileResponse>(EMPTY_PROFILE);
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [tracker] = useState<UsageTracker | null>(() =>
    createApiUsageTracker(getApiConfig()),
  );

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      const config = getApiConfig();
      if (!config.getToken()) {
        if (!active) return;
        setProfile(EMPTY_PROFILE);
        setLoading(false);
        setLoadError(null);
        return;
      }

      setLoading(true);
      setLoadError(null);
      const result = await fetchEnergyProfile(config);
      if (!active) return;

      if (result.ok) {
        setProfile(result.data);
      } else if (result.code === 'unauthorized') {
        clearSession();
        router.replace('/(onboarding)/email');
        return;
      } else {
        setLoadError('Could not load your energy profile right now.');
      }
      setLoading(false);
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (view !== 'weekly') return;
    let active = true;

    const loadWeekly = async () => {
      const config = getApiConfig();
      if (!config.getToken()) {
        if (!active) return;
        setWeeklySummary({
          week: selectedWeek,
          days: [],
          lowestEnergyDates: [],
        });
        setLoading(false);
        setLoadError(null);
        return;
      }

      setLoading(true);
      setLoadError(null);
      const result = await fetchWeeklySummary(config, selectedWeek);
      if (!active) return;

      if (result.ok) {
        setWeeklySummary(result.data);
      } else if (result.code === 'unauthorized') {
        clearSession();
        router.replace('/(onboarding)/email');
        return;
      } else {
        setLoadError('Could not load your weekly pattern right now.');
      }
      setLoading(false);
    };

    void loadWeekly();
    return () => {
      active = false;
    };
  }, [view, selectedWeek, reloadKey]);

  if (loading && (view === 'profile' || view === 'weekly')) {
    return <Skeleton variant="summary" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {loadError && (view === 'profile' || view === 'weekly') ? (
          <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorCard}>
            <Text style={styles.errorTitle}>Connection issue</Text>
            <Text style={styles.errorBody}>{loadError}</Text>
            <Button label="Try again" accent="sodium" onPress={() => setReloadKey((k) => k + 1)} />
          </View>
        ) : null}

        {view === 'profile' ? (
          <View style={styles.profileStack}>
            <EnergyProfileView
              profile={profile}
              onOpenWeekly={() => setView('weekly')}
              onOpenFinalCheck={() => setView('final-check')}
              onOpenPrivacy={() => setView('privacy')}
            />
            <Button
              label="Reminders"
              variant="secondary"
              onPress={() => router.push('/(onboarding)/notifications')}
            />
          </View>
        ) : null}

        {view === 'weekly' && weeklySummary ? (
          <WeeklyHoneycombView
            summary={weeklySummary}
            selectedWeek={selectedWeek}
            onSelectWeek={(week) => setSelectedWeek(week)}
            onBack={() => setView('profile')}
            tracker={tracker}
          />
        ) : null}

        {view === 'final-check' ? (
          <FinalWellbeingView
            onSubmit={(payload) => submitFinalWellbeing(getApiConfig(), payload)}
            onCompleted={() => setView('final-feedback')}
            onCancel={() => setView('profile')}
          />
        ) : null}

        {view === 'final-feedback' ? (
          <FinalFeedbackView
            onSubmit={(payload) => submitFinalFeedback(getApiConfig(), payload)}
            onCompleted={() => setView('complete')}
            onBack={() => setView('final-check')}
          />
        ) : null}

        {view === 'complete' ? (
          <CompleteStateView
            onOpenProfile={() => setView('profile')}
            onOpenWeekly={() => setView('weekly')}
            onOpenPrivacy={() => setView('privacy')}
          />
        ) : null}

        {view === 'privacy' ? (
          <AccountPrivacyView
            onDeleteAccount={() => deleteAccount(getApiConfig())}
            onAccountDeleted={() => {
              clearSession();
              router.replace('/(onboarding)/email');
            }}
            onSignOut={() => {
              clearSession();
              router.replace('/(onboarding)/email');
            }}
            onBack={() => setView('profile')}
          />
        ) : null}

        {view === 'deleted' ? (
          <View style={styles.deletedCard}>
            <Text accessibilityRole="header" style={styles.deletedTitle}>Account deleted</Text>
            <Text style={styles.deletedBody}>
              Your account and saved data have been permanently removed.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.cosmicLatte,
  },
  content: {
    padding: spacing.screenX,
    paddingBottom: 112,
    gap: 20,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  profileStack: {
    gap: spacing.gap,
  },
  errorCard: {
    backgroundColor: color.sodiumTint,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.sodiumLip,
    padding: spacing.screenX,
    gap: 10,
  },
  errorTitle: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 22,
    color: color.carbon,
  },
  errorBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 21,
    color: color.carbon,
  },
  deletedCard: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: 20,
    gap: 8,
  },
  deletedTitle: {
    fontFamily: font.displayBold,
    fontSize: 26,
    lineHeight: 32,
    color: color.carbon,
  },
  deletedBody: {
    fontFamily: font.text,
    fontSize: 16,
    lineHeight: 24,
    color: color.regolith,
  },
});
