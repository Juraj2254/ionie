import type { DemographicAnswer } from '@ionie/contracts';
import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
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
import { DEMOGRAPHIC_ITEMS, ONBOARDING_TEXT_VERSIONS } from '@/constants/onboarding-copy';
import { ApiCallError, submitDemographics, trackOnboardingEvent } from '@/services/auth';

type DraftAnswers = [string | null, string | null, string | null];

/**
 * A4: About you — 3 one-question steps per P6 using OptionRow,
 * saved together in one transaction on step 3.
 */
export default function AboutScreen() {
  const reduced = useReducedMotion();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [answers, setAnswers] = useState<DraftAnswers>([null, null, null]);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const shiftX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const stepAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: shiftX.get() }],
  }));

  useEffect(() => {
    trackOnboardingEvent('onboarding_step_viewed', { step: 'demographics' });
  }, []);

  const currentItem = DEMOGRAPHIC_ITEMS[step];
  const selectedValue = answers[step];
  const answeredCount = answers.filter((v) => v !== null).length;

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

  const handleSelect = (value: string) => {
    setAnswers((prev) => {
      const next: DraftAnswers = [prev[0], prev[1], prev[2]];
      next[step] = value;
      return next;
    });
    setErrorText(null);
  };

  const handleBack = () => {
    setErrorText(null);
    if (step === 2) {
      setStep(1);
      animateStep(-1);
    } else if (step === 1) {
      setStep(0);
      animateStep(-1);
    }
  };

  const handleContinue = async () => {
    if (!selectedValue || saving) return;
    setErrorText(null);

    if (step === 0) {
      setStep(1);
      animateStep(1);
      return;
    }
    if (step === 1) {
      setStep(2);
      animateStep(1);
      return;
    }

    const [a0, a1, a2] = answers;
    if (!a0 || !a1 || !a2) return;

    const payload: [DemographicAnswer, DemographicAnswer, DemographicAnswer] = [
      {
        itemId: DEMOGRAPHIC_ITEMS[0].itemId,
        itemCode: DEMOGRAPHIC_ITEMS[0].itemCode,
        textVersion: ONBOARDING_TEXT_VERSIONS.demographics,
        value: a0,
      },
      {
        itemId: DEMOGRAPHIC_ITEMS[1].itemId,
        itemCode: DEMOGRAPHIC_ITEMS[1].itemCode,
        textVersion: ONBOARDING_TEXT_VERSIONS.demographics,
        value: a1,
      },
      {
        itemId: DEMOGRAPHIC_ITEMS[2].itemId,
        itemCode: DEMOGRAPHIC_ITEMS[2].itemCode,
        textVersion: ONBOARDING_TEXT_VERSIONS.demographics,
        value: a2,
      },
    ];

    setSaving(true);
    try {
      await submitDemographics({ answers: payload });
      trackOnboardingEvent('demographics_saved', {});
      router.replace('/(onboarding)/wellbeing');
    } catch (err) {
      const code = err instanceof ApiCallError ? err.code : 'unknown';
      trackOnboardingEvent('save_failed', { section: 'demographics', error: code });
      setErrorText('Could not save right now. Your answers are still here.');
    } finally {
      setSaving(false);
    }
  };

  if (saving) {
    return <Skeleton variant="generic" />;
  }

  return (
    <OnboardingShell
      progress={{
        emailVerified: true,
        consentGranted: true,
        demographicsAnswered: answeredCount,
        who5Answered: 0,
      }}
      title="About you"
      bubble={currentItem.prompt}
      bubbleLanguage="hr"
      onBack={step > 0 ? handleBack : undefined}
      footer={
        <Button
          label={errorText ? 'Try again' : step === 2 ? 'Save' : 'Continue'}
          accent="xenon"
          disabled={!selectedValue}
          onPress={() => {
            void handleContinue();
          }}
        />
      }
    >
      <Animated.View
        accessibilityLanguage="hr"
        accessibilityRole="radiogroup"
        style={[styles.optionsList, stepAnimatedStyle]}
      >
        {currentItem.options.map((option) => (
          <OptionRow
            key={option.value}
            label={option.label}
            selected={selectedValue === option.value}
            accent="xenon"
            onPress={() => handleSelect(option.value)}
          />
        ))}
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
