import type { Who5Request } from '@ionie/contracts';
import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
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
import { OptionRow } from '@/components/OptionRow';
import type { SummaryApiResult } from './api';
import { WELLBEING_ITEMS, WELLBEING_OPTIONS, WELLBEING_TEXT_VERSION } from './wellbeing-items';

type DraftAnswers = [
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
];

/**
 * C3 · Final well-being check-in (FR10).
 *
 * One Croatian item per screen, preserving approved order.
 * Back edits the local unsubmitted draft; saving is NEVER optimistic — the view
 * waits for server confirmation and preserves all 5 answers if saving fails.
 * Progress fill animates over MOTION.PROGRESS_MS and steps transition with
 * MOTION.STEP_MS / MOTION.STEP_SHIFT_PX (falling back to a Reduced Motion fade).
 */
export function FinalWellbeingView({
  onSubmit,
  onCompleted,
  onCancel,
}: {
  onSubmit: (payload: Who5Request) => Promise<SummaryApiResult<{ id: string }>>;
  onCompleted: () => void;
  onCancel: () => void;
}) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<DraftAnswers>([null, null, null, null, null]);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totalSteps = WELLBEING_ITEMS.length;
  const progress = useSharedValue(1 / totalSteps);
  const stepOffset = useSharedValue(0);
  const stepOpacity = useSharedValue(1);

  useEffect(() => {
    const targetProgress = (step + 1) / totalSteps;
    progress.set(
      reduced
        ? targetProgress
        : withTiming(targetProgress, { duration: MOTION.PROGRESS_MS, easing: Easing.inOut(Easing.ease) }),
    );
  }, [step, totalSteps, reduced, progress]);

  useEffect(() => {
    if (reduced) {
      stepOffset.set(0);
      stepOpacity.set(0);
      stepOpacity.set(withTiming(1, { duration: MOTION.TIMING_REDUCED_MS, easing: Easing.linear }));
      return;
    }
    stepOffset.set(direction * MOTION.STEP_SHIFT_PX);
    stepOpacity.set(0);
    stepOffset.set(withTiming(0, { duration: MOTION.STEP_MS, easing: Easing.inOut(Easing.ease) }));
    stepOpacity.set(withTiming(1, { duration: MOTION.STEP_MS, easing: Easing.inOut(Easing.ease) }));
  }, [step, direction, reduced, stepOffset, stepOpacity]);

  const progressFillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.get() }],
  }));

  const stepContentStyle = useAnimatedStyle(() => ({
    opacity: stepOpacity.get(),
    transform: [{ translateX: stepOffset.get() }],
  }));

  const item = WELLBEING_ITEMS[step];
  const selected = answers[step];
  const isLast = step === totalSteps - 1;
  const remaining = totalSteps - step;
  const progressLabel = remaining <= 2 ? `${remaining} ${remaining === 1 ? 'question' : 'questions'} left` : `Question ${step + 1} of ${totalSteps}`;

  const selectScore = (score: number) => {
    if (saving) return;
    setErrorMessage(null);
    setAnswers((prev) => {
      const next: DraftAnswers = [...prev] as DraftAnswers;
      next[step] = score;
      return next;
    });
  };

  const handleBack = () => {
    if (saving) return;
    setErrorMessage(null);
    if (step > 0) {
      setDirection(-1);
      setStep(step - 1);
    } else {
      onCancel();
    }
  };

  const handleContinue = async () => {
    if (selected === null || saving) return;
    setErrorMessage(null);

    if (!isLast) {
      setDirection(1);
      setStep(step + 1);
      return;
    }

    if (answers.some((a) => a === null)) {
      setErrorMessage('Please answer every question before saving.');
      return;
    }

    const tuple = answers as [number, number, number, number, number];
    setSaving(true);
    const result = await onSubmit({
      measurement: 'T1',
      textVersion: WELLBEING_TEXT_VERSION,
      items: tuple,
    });
    setSaving(false);

    if (result.ok) {
      onCompleted();
    } else if (result.code === 'network') {
      setErrorMessage('Could not reach the server. Your answers are kept here — tap Try again when you are back online.');
    } else if (result.code === 'unauthorized') {
      setErrorMessage('Your session expired. Sign in again to save your check-in.');
    } else {
      setErrorMessage('Could not save right now. Your answers are kept here — please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`Final check-in progress: ${progressLabel}`}
        accessibilityValue={{ min: 1, max: totalSteps, now: step + 1 }}
        style={styles.progressGroup}
      >
        <Text style={styles.progressText}>{progressLabel}</Text>
        <View accessibilityElementsHidden style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, progressFillStyle]} />
        </View>
      </View>

      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Final check-in</Text>
        <Text style={styles.lead}>Over the last two weeks, how often have you felt this way?</Text>
      </View>

      <Animated.View style={[styles.stepBody, stepContentStyle]}>
        <View style={styles.promptCard}>
          <Text accessibilityLanguage="hr" style={styles.promptHr}>{item.promptHr}</Text>
        </View>

        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={item.promptHr}
          accessibilityLanguage="hr"
          style={styles.options}
        >
          {WELLBEING_OPTIONS.map((opt) => (
            <OptionRow
              key={opt.score}
              label={opt.labelHr}
              selected={selected === opt.score}
              accent="barium"
              onPress={() => selectScore(opt.score)}
            />
          ))}
        </View>
      </Animated.View>

      {errorMessage ? (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Button
          label={saving ? 'Saving...' : errorMessage && isLast ? 'Try again' : isLast ? 'Save check-in' : 'Continue'}
          accent="barium"
          disabled={selected === null || saving}
          onPress={() => void handleContinue()}
        />
        <Button
          label={step === 0 ? 'Cancel' : 'Back'}
          variant="secondary"
          disabled={saving}
          onPress={handleBack}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 20 },
  progressGroup: { gap: 8 },
  progressText: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: spacing.progressHeight,
    borderRadius: spacing.progressHeight / 2,
    borderCurve: 'continuous',
    backgroundColor: color.stardust,
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: spacing.progressHeight / 2,
    borderCurve: 'continuous',
    backgroundColor: color.barium,
    transformOrigin: 'left',
  },
  stepBody: { gap: 20 },
  header: { gap: 4 },
  title: {
    fontFamily: font.displayBold,
    fontSize: 28,
    lineHeight: 34,
    color: color.carbon,
  },
  lead: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.regolith,
  },
  promptCard: {
    backgroundColor: color.bariumTint,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.bariumLip,
    padding: spacing.screenX,
  },
  promptHr: {
    fontFamily: font.textBold,
    fontSize: 19,
    lineHeight: 26,
    color: color.carbon,
  },
  options: { gap: spacing.gap },
  errorBox: {
    backgroundColor: color.strontiumTint,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.strontium,
    padding: 14,
  },
  errorText: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.carbon,
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingTop: spacing.footerPadding,
    gap: spacing.gap,
  },
});
