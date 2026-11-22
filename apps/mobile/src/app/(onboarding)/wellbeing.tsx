import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Button } from '@/components/Button';
import { OnboardingShell } from '@/components/OnboardingShell';
import { OptionRow } from '@/components/OptionRow';
import { Skeleton } from '@/components/Skeleton';
import {
  ONBOARDING_TEXT_VERSIONS,
  WELLBEING_ITEMS,
  WELLBEING_OPTIONS,
} from '@/constants/onboarding-copy';
import { ApiCallError, submitWellbeing, trackOnboardingEvent } from '@/services/auth';

type StepIndex = 0 | 1 | 2 | 3 | 4;
type DraftScores = [number | null, number | null, number | null, number | null, number | null];

const STEP_EVENTS = ['who5_1', 'who5_2', 'who5_3', 'who5_4', 'who5_5'] as const;

/**
 * A5: Quick well-being check — 5 one-item screens + E5 resume notice + E2 retry.
 * Zero research jargon in UI copy or accessibility labels.
 * Partial drafts stay in memory only (never written to device storage).
 * Never optimistic: waits for server save before routing to the first check-in.
 */
export default function WellbeingScreen() {
  const { resumed } = useLocalSearchParams<{ resumed?: string }>();
  const reduced = useReducedMotion();

  const [step, setStep] = useState<StepIndex>(0);
  const [scores, setScores] = useState<DraftScores>([null, null, null, null, null]);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const shiftX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const stepAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: shiftX.get() }],
  }));

  useEffect(() => {
    trackOnboardingEvent('onboarding_step_viewed', { step: STEP_EVENTS[step] });
  }, [step]);

  const currentItem = WELLBEING_ITEMS[step];
  const selectedScore = scores[step];
  const answeredCount = scores.filter((v) => v !== null).length;

  const animateStep = (direction: 1 | -1) => {
    if (reduced) {
      opacity.set(0);
      opacity.set(withTiming(1, { duration: MOTION.TIMING_REDUCED_MS, easing: Easing.out(Easing.ease) }));
      return;
    }
    shiftX.set(direction * MOTION.STEP_SHIFT_PX);
    opacity.set(0);
    shiftX.set(withTiming(0, { duration: MOTION.STEP_MS, easing: Easing.inOut(Easing.ease) }));
    opacity.set(withTiming(1, { duration: MOTION.STEP_MS, easing: Easing.inOut(Easing.ease) }));
  };

  const handleSelect = (value: number) => {
    setScores((prev) => {
      const next: DraftScores = [prev[0], prev[1], prev[2], prev[3], prev[4]];
      next[step] = value;
      return next;
    });
    setErrorText(null);
  };

  const handleBack = () => {
    setErrorText(null);
    if (step > 0) {
      setStep((prev) => (prev - 1) as StepIndex);
      animateStep(-1);
    }
  };

  const handleContinue = async () => {
    if (selectedScore === null || saving) return;
    setErrorText(null);

    if (step < 4) {
      setStep((prev) => (prev + 1) as StepIndex);
      animateStep(1);
      return;
    }

    const [s0, s1, s2, s3, s4] = scores;
    if (s0 === null || s1 === null || s2 === null || s3 === null || s4 === null) return;

    setSaving(true);
    try {
      await submitWellbeing({
        measurement: 'T0',
        textVersion: ONBOARDING_TEXT_VERSIONS.wellbeing,
        items: [s0, s1, s2, s3, s4],
      });
      trackOnboardingEvent('who5_baseline_saved', {});
      trackOnboardingEvent('onboarding_completed', {});
      // Go directly to the first energy check-in; no separate congratulations screen.
      router.replace('/');
    } catch (err) {
      const code = err instanceof ApiCallError ? err.code : 'unknown';
      trackOnboardingEvent('save_failed', { section: 'who5', error: code });
      setErrorText('Could not save right now. Your answers are still here.');
    } finally {
      setSaving(false);
    }
  };

  if (saving) {
    return <Skeleton variant="check-in" />;
  }

  return (
    <OnboardingShell
      progress={{
        emailVerified: true,
        consentGranted: true,
        demographicsAnswered: 3,
        who5Answered: answeredCount,
      }}
      title="Quick check"
      bubble={`Question ${step + 1} of 5`}
      onBack={step > 0 ? handleBack : undefined}
      footer={
        <Button
          label={errorText ? 'Try again' : step === 4 ? 'Save' : 'Continue'}
          accent="potassium"
          disabled={selectedScore === null}
          onPress={() => {
            void handleContinue();
          }}
        />
      }
    >
      {resumed === '1' && step === 0 ? (
        <View accessibilityLiveRegion="polite" style={styles.resumeBanner}>
          <Text style={styles.resumeTitle}>Continue setup</Text>
          <Text style={styles.resumeBody}>
            Your earlier answers are saved. Start this quick check from question 1.
          </Text>
        </View>
      ) : null}

      <Animated.View style={[styles.questionBlock, stepAnimatedStyle]}>
        <Text accessibilityLanguage="hr" style={styles.promptText}>{currentItem.prompt}</Text>
        <View accessibilityLanguage="hr" accessibilityRole="radiogroup" style={styles.optionsList}>
          {WELLBEING_OPTIONS.map((option) => (
            <OptionRow
              key={option.value}
              label={`${option.value} · ${option.label}`}
              selected={selectedScore === option.value}
              accent="potassium"
              onPress={() => handleSelect(option.value)}
            />
          ))}
        </View>
      </Animated.View>

      {errorText ? (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorBox}>
          <Text style={styles.errorText}>{errorText}</Text>
        </View>
      ) : null}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  resumeBanner: {
    backgroundColor: color.sodiumTint,
    borderWidth: 2,
    borderColor: color.sodiumLip,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    padding: spacing.screenX,
    gap: 4,
  },
  resumeTitle: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  resumeBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 21,
    color: color.carbon,
  },
  questionBlock: {
    gap: 16,
  },
  promptText: {
    fontFamily: font.textBold,
    fontSize: 18,
    lineHeight: 25,
    color: color.carbon,
  },
  optionsList: {
    gap: spacing.gap,
  },
  errorBox: {
    backgroundColor: color.strontiumTint,
    borderWidth: 2,
    borderColor: color.strontium,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    padding: 12,
  },
  errorText: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 20,
    color: color.strontiumLip,
  },
});
