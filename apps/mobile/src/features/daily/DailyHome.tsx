import type {
  AdherenceRequest,
  CheckInRequest,
  ClientErrorCode,
  DailyTaskRequest,
  RecommendationResponse,
  TodayStateResponse,
  UsageTracker,
} from '@ionie/contracts';
import { asksKss, recommendSlot, showsRecommendations } from '@ionie/decisions';
import { color, font, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Button } from '@/components/Button';
import { Skeleton } from '@/components/Skeleton';
import { UndoToast } from '@/components/UndoToast';
import { clearSession } from '@/services/auth';
import { createApiUsageTracker } from '@/services/usage';
import { AdherenceScreen } from './AdherenceScreen';
import {
  fetchTodayState,
  requestRecommendation,
  submitAdherence,
  submitCheckIn,
  submitDailyTask,
  type DailyApiConfig,
} from './api';
import { BeeMascot } from './BeeMascot';
import { CheckInScreen } from './CheckInScreen';
import { OfflineDraftBanner, OutsideWindowBanner } from './DailyEdgeBanners';
import { detectWindowNotice, formatBlockDisplay, formatLocalDate, type WindowCheckNotice } from './date';
import { EnergyArc } from './EnergyArc';
import { QuickCheckInSheet, type QuickCheckInValues } from './QuickCheckInSheet';
import { RecommendedSlotView } from './RecommendedSlotView';
import { TodayTaskScreen } from './TodayTaskScreen';

type ActiveView = 'home' | 'check_in' | 'adherence' | 'task' | 'slot';

type OfflineDraft =
  | { kind: 'check_in'; payload: CheckInRequest }
  | { kind: 'task'; payload: DailyTaskRequest }
  | { kind: 'adherence'; payload: AdherenceRequest };

function createLocalPreviewState(studyDay: number): TodayStateResponse {
  const canRecommend = showsRecommendations(studyDay);
  const localDate = formatLocalDate();
  const sampleRec: RecommendationResponse | null = canRecommend
    ? {
        id: '00000000-0000-4000-8000-000000000099',
        ...recommendSlot(
          [
            { localDate: '2026-11-23', localHour: 10, cognitive: 6, createdAt: '2026-11-23T09:00:00Z' },
            { localDate: '2026-11-23', localHour: 16, cognitive: 4, createdAt: '2026-11-23T15:00:00Z' },
            { localDate: '2026-11-24', localHour: 10, cognitive: 6, createdAt: '2026-11-24T09:00:00Z' },
            { localDate: '2026-11-24', localHour: 16, cognitive: 4, createdAt: '2026-11-24T15:00:00Z' },
          ],
          localDate,
        ),
      }
    : null;

  return {
    studyDay,
    showsRecommendations: canRecommend,
    asksKss: asksKss(studyDay),
    morningDone: false,
    afternoonDone: false,
    pendingAdherenceRecommendationId: canRecommend && studyDay >= 5 ? '00000000-0000-4000-8000-000000000088' : null,
    taskTitle: null,
    taskSkipped: false,
    recommendation: sampleRec,
    needsFinalCheck: studyDay >= 17,
  };
}

function SlotHeroGlow() {
  return (
    <Svg
      accessibilityElementsHidden
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      viewBox="0 0 360 220"
      preserveAspectRatio="xMidYMid slice"
    >
      <Defs>
        <RadialGradient id="slotSodium" cx="85%" cy="18%" r="65%">
          <Stop offset="0%" stopColor={color.sodium} stopOpacity="0.24" />
          <Stop offset="100%" stopColor={color.carbonDeep} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="360" height="220" fill={color.carbonDeep} />
      <Rect width="360" height="220" fill="url(#slotSodium)" />
    </Svg>
  );
}

/**
 * Daily loop orchestrator (Lane B: H1 Home, P2 Quick Check-in sheet, B2 full-screen check-in,
 * B3 Yesterday's slot, B4 Today's focus + P4 UndoToast, B5 Recommended slot + P3 expansion,
 * E2 offline draft retry, E3 outside-window notice, E4 tie/<2 entries).
 */
export function DailyHome({
  apiConfig = null,
  initialStudyDay = 4,
}: {
  apiConfig?: DailyApiConfig | null;
  initialStudyDay?: number;
}) {
  const [loading, setLoading] = useState(Boolean(apiConfig));
  const [state, setState] = useState<TodayStateResponse>(() => createLocalPreviewState(initialStudyDay));
  const [view, setView] = useState<ActiveView>('home');
  const [quickSheetOpen, setQuickSheetOpen] = useState(false);
  const [windowNotice, setWindowNotice] = useState<WindowCheckNotice>(null);
  const [offlineDraft, setOfflineDraft] = useState<OfflineDraft | null>(null);
  const [retryingDraft, setRetryingDraft] = useState(false);
  const [pendingTaskSkip, setPendingTaskSkip] = useState(false);
  const [lastEnergy, setLastEnergy] = useState(5);

  const trackerRef = useRef<UsageTracker | null>(null);

  useEffect(() => {
    if (!apiConfig) {
      trackerRef.current = null;
      return;
    }
    const tracker = createApiUsageTracker({
      apiUrl: apiConfig.apiUrl,
      getToken: () => apiConfig.token,
    });
    trackerRef.current = tracker;
    tracker?.track('app_open', {});
    void tracker?.flush();

    let cancelled = false;
    void fetchTodayState(apiConfig, formatLocalDate()).then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setState(res.data);
      } else if (res.error === 'unauthorized') {
        clearSession();
        router.replace('/(onboarding)/email');
        return;
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
      void tracker?.flush();
    };
  }, [apiConfig]);

  const trackSaveFailure = (section: 'check_in' | 'task' | 'adherence', error: ClientErrorCode) => {
    trackerRef.current?.track('save_failed', { section, error });
    void trackerRef.current?.flush();
  };

  // Pilot invariant: Days 1–3 never show recommendations, tasks, or yesterday's slot prompts.
  const canShowRecommendations = state.showsRecommendations && showsRecommendations(state.studyDay);
  const askSleepinessToday = state.asksKss || asksKss(state.studyDay);

  const applyCheckInLocally = (values: QuickCheckInValues, localHour: number) => {
    const check = detectWindowNotice(localHour, state.morningDone, state.afternoonDone);
    setWindowNotice(check.notice);
    setLastEnergy(values.cognitive);
    setState((prev) => ({
      ...prev,
      morningDone: prev.morningDone || check.window === 'morning',
      afternoonDone: prev.afternoonDone || check.window === 'afternoon',
    }));
  };

  const handleQuickCheckInSave = (values: QuickCheckInValues) => {
    const localHour = new Date().getHours();
    const payload: CheckInRequest = {
      cognitive: values.cognitive,
      physical: values.physical,
      ...(values.kss !== undefined ? { kss: values.kss } : {}),
      localHour,
      source: 'manual',
    };

    const prevMorningDone = state.morningDone;
    const prevAfternoonDone = state.afternoonDone;

    // Rule 2: Optimistic close + immediate pill update on Home, with rollback on failure.
    setQuickSheetOpen(false);
    applyCheckInLocally(values, localHour);

    if (!apiConfig) return;

    void submitCheckIn(apiConfig, payload).then((res) => {
      if (res.ok) {
        setOfflineDraft((prev) => (prev?.kind === 'check_in' ? null : prev));
        trackerRef.current?.track('check_in', { checkInId: res.data.id, source: payload.source });
        void trackerRef.current?.flush();
      } else {
        setState((prev) => ({
          ...prev,
          morningDone: prevMorningDone,
          afternoonDone: prevAfternoonDone,
        }));
        setWindowNotice(null);
        setOfflineDraft({ kind: 'check_in', payload });
        trackSaveFailure('check_in', res.error);
      }
    });
  };

  const handleFullCheckInSubmit = async (values: QuickCheckInValues): Promise<'saved' | 'offline'> => {
    const localHour = new Date().getHours();
    const payload: CheckInRequest = {
      cognitive: values.cognitive,
      physical: values.physical,
      ...(values.kss !== undefined ? { kss: values.kss } : {}),
      localHour,
      source: 'notification',
    };

    if (!apiConfig) {
      applyCheckInLocally(values, localHour);
      return 'saved';
    }

    const res = await submitCheckIn(apiConfig, payload);
    if (res.ok) {
      applyCheckInLocally(values, localHour);
      setOfflineDraft((prev) => (prev?.kind === 'check_in' ? null : prev));
      trackerRef.current?.track('check_in', { checkInId: res.data.id, source: payload.source });
      void trackerRef.current?.flush();
      return 'saved';
    }
    setOfflineDraft({ kind: 'check_in', payload });
    trackSaveFailure('check_in', res.error);
    return 'offline';
  };

  const openRecommendedSlot = async () => {
    if (!canShowRecommendations) return;

    if (state.recommendation) {
      setView('slot');
      trackerRef.current?.track('recommendation_shown', { recommendationId: state.recommendation.id });
      void trackerRef.current?.flush();
      return;
    }

    const localDate = formatLocalDate();
    if (!apiConfig) {
      const localRec: RecommendationResponse = {
        id: '00000000-0000-4000-8000-000000000099',
        ...recommendSlot([], localDate),
      };
      setState((prev) => ({ ...prev, recommendation: localRec }));
      setView('slot');
      return;
    }

    const res = await requestRecommendation(apiConfig, localDate);
    if (res.ok) {
      setState((prev) => ({ ...prev, recommendation: res.data }));
      setView('slot');
      trackerRef.current?.track('recommendation_shown', { recommendationId: res.data.id });
      void trackerRef.current?.flush();
    } else {
      setView('home');
    }
  };

  const handleSaveTask = (title: string) => {
    const payload: DailyTaskRequest = { localDate: formatLocalDate(), title };
    setPendingTaskSkip(false);
    setState((prev) => ({ ...prev, taskTitle: title, taskSkipped: false }));

    if (apiConfig) {
      void submitDailyTask(apiConfig, payload).then((res) => {
        if (res.ok) {
          setOfflineDraft((prev) => (prev?.kind === 'task' ? null : prev));
          trackerRef.current?.track('task_entered', {});
          void trackerRef.current?.flush();
        } else {
          setOfflineDraft({ kind: 'task', payload });
          trackSaveFailure('task', res.error);
        }
      });
    }

    void openRecommendedSlot();
  };

  // Insert-only invariant: hold POST /api/me/tasks until UndoToast expires so Undo cleanly cancels it.
  const handleSkipTask = () => {
    setPendingTaskSkip(true);
    setView('home');
  };

  const handleUndoTaskSkip = () => {
    setPendingTaskSkip(false);
    setView('task');
  };

  const commitTaskSkip = () => {
    setPendingTaskSkip(false);
    setState((prev) => ({ ...prev, taskTitle: null, taskSkipped: true }));
    if (!apiConfig) return;

    const payload: DailyTaskRequest = { localDate: formatLocalDate(), skipped: true };
    void submitDailyTask(apiConfig, payload).then((res) => {
      if (res.ok) {
        setOfflineDraft((prev) => (prev?.kind === 'task' ? null : prev));
      } else {
        setOfflineDraft({ kind: 'task', payload });
        trackSaveFailure('task', res.error);
      }
    });
  };

  const handleAdherenceSubmit = (answer: AdherenceRequest['answer']) => {
    const recId = state.pendingAdherenceRecommendationId;
    setState((prev) => ({ ...prev, pendingAdherenceRecommendationId: null }));
    setView(canShowRecommendations && !state.taskTitle && !state.taskSkipped ? 'task' : 'home');

    if (!apiConfig || !recId) return;
    const payload: AdherenceRequest = { recommendationId: recId, answer };
    void submitAdherence(apiConfig, payload).then((res) => {
      if (res.ok) {
        setOfflineDraft((prev) => (prev?.kind === 'adherence' ? null : prev));
        trackerRef.current?.track('adherence_answered', { recommendationId: recId });
        void trackerRef.current?.flush();
      } else {
        setOfflineDraft({ kind: 'adherence', payload });
        trackSaveFailure('adherence', res.error);
      }
    });
  };

  const handleRetryOfflineDraft = async () => {
    if (!apiConfig || !offlineDraft) return;
    setRetryingDraft(true);

    if (offlineDraft.kind === 'check_in') {
      const res = await submitCheckIn(apiConfig, offlineDraft.payload);
      if (res.ok) {
        setOfflineDraft(null);
        trackerRef.current?.track('check_in', { checkInId: res.data.id, source: offlineDraft.payload.source });
        void trackerRef.current?.flush();
      }
    } else if (offlineDraft.kind === 'task') {
      const res = await submitDailyTask(apiConfig, offlineDraft.payload);
      if (res.ok) {
        setOfflineDraft(null);
        if (!offlineDraft.payload.skipped) {
          trackerRef.current?.track('task_entered', {});
          void trackerRef.current?.flush();
        }
      }
    } else if (offlineDraft.kind === 'adherence') {
      const res = await submitAdherence(apiConfig, offlineDraft.payload);
      if (res.ok) {
        setOfflineDraft(null);
        if (offlineDraft.payload.recommendationId) {
          trackerRef.current?.track('adherence_answered', {
            recommendationId: offlineDraft.payload.recommendationId,
          });
          void trackerRef.current?.flush();
        }
      }
    }

    setRetryingDraft(false);
  };

  if (loading) {
    return <Skeleton variant="slot" />;
  }

  if (view === 'check_in') {
    const currentNotice = detectWindowNotice(new Date().getHours(), state.morningDone, state.afternoonDone).notice;
    return (
      <SafeAreaView style={styles.safe}>
        <CheckInScreen
          asksKss={askSleepinessToday}
          windowNotice={currentNotice}
          onBack={() => setView('home')}
          onSubmit={handleFullCheckInSubmit}
          onContinue={() => {
            if (canShowRecommendations && state.pendingAdherenceRecommendationId) {
              setView('adherence');
            } else if (canShowRecommendations && !state.taskTitle && !state.taskSkipped) {
              setView('task');
            } else {
              setView('home');
            }
          }}
        />
      </SafeAreaView>
    );
  }

  if (view === 'adherence' && canShowRecommendations) {
    return (
      <SafeAreaView style={styles.safe}>
        <AdherenceScreen
          onBack={() => setView('home')}
          onSubmit={handleAdherenceSubmit}
          onSkip={() => {
            setState((prev) => ({ ...prev, pendingAdherenceRecommendationId: null }));
            setView(!state.taskTitle && !state.taskSkipped ? 'task' : 'home');
          }}
        />
      </SafeAreaView>
    );
  }

  if (view === 'task' && canShowRecommendations) {
    return (
      <SafeAreaView style={styles.safe}>
        <TodayTaskScreen
          initialTitle={state.taskTitle}
          onBack={() => setView('home')}
          onSaveTask={handleSaveTask}
          onSkipTask={handleSkipTask}
        />
      </SafeAreaView>
    );
  }

  if (view === 'slot' && canShowRecommendations && state.recommendation) {
    return (
      <SafeAreaView style={styles.safe}>
        <RecommendedSlotView
          recommendation={state.recommendation}
          taskTitle={state.taskTitle}
          onDone={() => setView('home')}
          onExtraCheckIn={() => setView('check_in')}
        />
      </SafeAreaView>
    );
  }

  const slotBlockDisplay = state.recommendation ? formatBlockDisplay(state.recommendation.block) : '09:00 – 12:00';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroRow}>
          <View style={styles.heroText}>
            <Text accessibilityRole="header" style={styles.heading}>Today</Text>
            <Text style={styles.dayBadge}>Day {state.studyDay}</Text>
          </View>
          <BeeMascot size={74} energyLevel={lastEnergy} />
        </View>

        <View style={styles.pillsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={state.morningDone ? 'Morning check-in done' : 'Log morning check-in'}
            onPress={() => setQuickSheetOpen(true)}
            style={[styles.statusPill, state.morningDone && styles.statusPillDone]}
          >
            <Text style={[styles.statusPillText, state.morningDone && styles.statusPillTextDone]}>
              {state.morningDone ? '✓ AM done' : 'AM · 10:00'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={state.afternoonDone ? 'Afternoon check-in done' : 'Log afternoon check-in'}
            onPress={() => setQuickSheetOpen(true)}
            style={[styles.statusPill, state.afternoonDone && styles.statusPillDone]}
          >
            <Text style={[styles.statusPillText, state.afternoonDone && styles.statusPillTextDone]}>
              {state.afternoonDone ? '✓ PM done' : 'PM · 16:00'}
            </Text>
          </Pressable>
        </View>

        {offlineDraft ? (
          <OfflineDraftBanner
            message="We could not reach the server. Your draft is safe here."
            retrying={retryingDraft}
            onRetry={() => {
              void handleRetryOfflineDraft();
            }}
          />
        ) : null}

        {windowNotice ? (
          <OutsideWindowBanner notice={windowNotice} onDismiss={() => setWindowNotice(null)} />
        ) : null}

        {canShowRecommendations && state.pendingAdherenceRecommendationId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Answer how yesterday's focus slot worked"
            onPress={() => setView('adherence')}
            style={styles.promptCard}
          >
            <Text style={styles.promptEyebrow}>Yesterday&apos;s slot</Text>
            <Text style={styles.promptTitle}>Did yesterday&apos;s focus block work?</Text>
            <Text style={styles.promptAction}>Tap to answer →</Text>
          </Pressable>
        ) : null}

        {canShowRecommendations ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open recommended focus slot ${slotBlockDisplay}`}
            onPress={() => {
              void openRecommendedSlot();
            }}
            style={styles.arcCard}
          >
            <SlotHeroGlow />
            <View style={styles.arcHeader}>
              <View style={styles.arcTagRow}>
                <View accessibilityElementsHidden style={styles.arcLiveDot} />
                <Text style={styles.arcEyebrow}>Best focus slot</Text>
              </View>
              <Text style={styles.arcExpand}>Details ›</Text>
            </View>
            <Text style={styles.arcTime}>{slotBlockDisplay}</Text>
            <EnergyArc peakSlot={state.recommendation?.slot ?? 'morning'} theme="dark" />
            <Text style={styles.arcHint}>
              {state.recommendation?.explanation ?? 'Tap to view your personalised focus slot.'}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.arcCard}>
            <SlotHeroGlow />
            <Text style={styles.arcEyebrow}>Learning your rhythm</Text>
            <EnergyArc peakSlot={null} theme="dark" />
            <Text style={styles.arcHint}>
              Log your morning and afternoon energy for a few days. Your daily focus slot unlocks soon.
            </Text>
          </View>
        )}

        {canShowRecommendations ? (
          state.taskTitle !== null || state.taskSkipped ? (
            <View
              accessible
              accessibilityLabel={
                state.taskTitle ? `Today's focus: ${state.taskTitle}` : "Today's focus: Skipped for today"
              }
              style={[styles.focusTile, styles.focusTileLocked]}
            >
              <View style={styles.focusHeaderRow}>
                <View accessibilityElementsHidden style={styles.focusDot} />
                <Text style={styles.focusEyebrow}>Today&apos;s focus</Text>
              </View>
              <Text style={styles.focusTitle}>
                {state.taskTitle ?? 'Skipped for today'}
              </Text>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Set today's focus task"
              onPress={() => setView('task')}
              style={styles.focusTile}
            >
              <View style={styles.focusHeaderRow}>
                <View accessibilityElementsHidden style={styles.focusDot} />
                <Text style={styles.focusEyebrow}>Today&apos;s focus</Text>
              </View>
              <View style={styles.focusActionRow}>
                <Text style={styles.focusTitle}>Pick your one main task</Text>
                <Text accessibilityElementsHidden style={styles.focusChevron}>›</Text>
              </View>
            </Pressable>
          )
        ) : null}

        <View style={styles.actions}>
          <Button label="Quick check-in" accent="sodium" onPress={() => setQuickSheetOpen(true)} />
          <Button label="Full check-in" variant="secondary" onPress={() => setView('check_in')} />
        </View>
      </ScrollView>

      {pendingTaskSkip ? (
        <View style={styles.toastWrap}>
          <UndoToast
            message="Task skipped for today"
            onUndo={handleUndoTaskSkip}
            onExpire={commitTaskSkip}
            onDismiss={commitTaskSkip}
          />
        </View>
      ) : null}

      {quickSheetOpen ? (
        <QuickCheckInSheet
          visible
          asksKss={askSleepinessToday}
          onClose={() => setQuickSheetOpen(false)}
          onSave={handleQuickCheckInSave}
        />
      ) : null}
    </SafeAreaView>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  android: { elevation: 2 },
  default: {
    boxShadow: '0 6px 20px rgba(59, 40, 23, 0.07)',
  },
});

const heroShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
  },
  android: { elevation: 6 },
  default: {
    boxShadow: '0 18px 40px rgba(59, 40, 23, 0.18)',
  },
});

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: color.cosmicLatte,
  },
  content: {
    padding: spacing.screenX,
    paddingBottom: 112,
    gap: 18,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap,
  },
  heroText: {
    gap: 2,
  },
  heading: {
    fontFamily: font.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: color.carbon,
  },
  dayBadge: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  pillsRow: {
    flexDirection: 'row',
    gap: spacing.gap,
  },
  statusPill: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.stardust,
    backgroundColor: color.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    ...cardShadow,
  },
  statusPillDone: {
    backgroundColor: color.bariumTint,
    borderColor: color.bariumLip,
  },
  statusPillText: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  statusPillTextDone: {
    color: color.bariumDarkLip,
  },
  promptCard: {
    backgroundColor: color.xenonTint,
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.xenon,
    padding: spacing.screenX,
    gap: 6,
  },
  promptEyebrow: {
    fontFamily: font.textBold,
    fontSize: 13,
    color: color.xenonLip,
  },
  promptTitle: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
  },
  promptAction: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.xenonLip,
  },
  arcCard: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: color.carbonDeep,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255, 248, 231, 0.12)',
    padding: 20,
    gap: 14,
    ...heroShadow,
  },
  arcHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  arcTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arcLiveDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: color.barium,
  },
  arcEyebrow: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.sand,
  },
  arcExpand: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.sodium,
  },
  arcTime: {
    fontFamily: font.display,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: color.cosmicLatte,
    fontVariant: ['tabular-nums'],
  },
  arcHint: {
    fontFamily: font.text,
    fontSize: 14,
    lineHeight: 20,
    color: color.sand,
  },
  focusTile: {
    minHeight: 64,
    backgroundColor: color.white,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingVertical: 14,
    gap: 4,
    ...cardShadow,
  },
  focusTileLocked: {
    backgroundColor: color.white,
    borderColor: color.bariumTint,
  },
  focusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  focusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: color.barium,
  },
  focusEyebrow: {
    fontFamily: font.textBold,
    fontSize: 13,
    color: color.regolith,
  },
  focusActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  focusTitle: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
    flex: 1,
  },
  focusChevron: {
    fontFamily: font.displayBold,
    fontSize: 22,
    lineHeight: 24,
    color: color.regolith,
  },
  actions: {
    gap: spacing.gap,
    marginTop: 4,
  },
  toastWrap: {
    position: 'absolute',
    left: spacing.screenX,
    right: spacing.screenX,
    bottom: 20,
    maxWidth: 480,
    alignSelf: 'center',
  },
});
