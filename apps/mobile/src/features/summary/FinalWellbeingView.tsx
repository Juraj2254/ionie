import type { Who5Request } from '@ionie/contracts';
import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<DraftAnswers>([null, null, null, null, null]);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const item = WELLBEING_ITEMS[step];
  const selected = answers[step];
  const isLast = step === WELLBEING_ITEMS.length - 1;
  const totalSteps = WELLBEING_ITEMS.length;
  const remaining = totalSteps - step;
  const progressLabel = remaining <= 2 ? `${remaining} ${remaining === 1 ? 'question' : 'questions'} left` : `Question ${step + 1} of ${totalSteps}`;
  const fillPct: `${number}%` = `${Math.round(((step + 1) / totalSteps) * 100)}%`;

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
      setStep(step - 1);
    } else {
      onCancel();
    }
  };

  const handleContinue = async () => {
    if (selected === null || saving) return;
    setErrorMessage(null);

    if (!isLast) {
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
          <View style={[styles.progressFill, { width: fillPct }]} />
        </View>
      </View>

      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Final check-in</Text>
        <Text style={styles.lead}>Over the last two weeks, how often have you felt this way?</Text>
      </View>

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
    height: '100%',
    borderRadius: spacing.progressHeight / 2,
    borderCurve: 'continuous',
    backgroundColor: color.barium,
  },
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
