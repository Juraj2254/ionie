import type { FinalFeedbackRequest } from '@ionie/contracts';
import { MOTION, color, font, glow, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';
import { Button } from '@/components/Button';
import type { SummaryApiResult } from './api';

const RATINGS = [1, 2, 3, 4, 5, 6, 7] as const;

function RatingDot({
  label,
  value,
  selected,
  lowLabel,
  highLabel,
  onSelect,
}: {
  label: string;
  value: number;
  selected: boolean;
  lowLabel: string;
  highLabel: string;
  onSelect: () => void;
}) {
  const reduced = useReducedMotion();
  const targetScale = selected ? MOTION.SCALE_SELECTED : 1;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? targetScale : withSpring(targetScale, MOTION.SPRING_SNAPPY) }],
  }));

  const handlePress = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    onSelect();
  };

  const suffix = value === 1 ? `, ${lowLabel}` : value === 7 ? `, ${highLabel}` : '';

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`${label} ${value} of 7${suffix}`}
        onPress={handlePress}
        style={[
          styles.dot,
          { backgroundColor: glow[value - 1] },
          selected && styles.dotSelected,
        ]}
      >
        <Text style={styles.dotText}>{value}</Text>
      </Pressable>
    </Animated.View>
  );
}

function RatingScale({
  label,
  lowLabel,
  highLabel,
  value,
  onChange,
}: {
  label: string;
  lowLabel: string;
  highLabel: string;
  value: number | null;
  onChange: (value: number) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.scaleGroup}>
      <Text style={styles.scaleLabel}>{label}</Text>
      <View style={styles.scaleRow}>
        {RATINGS.map((r) => (
          <RatingDot
            key={r}
            label={label}
            value={r}
            selected={value === r}
            lowLabel={lowLabel}
            highLabel={highLabel}
            onSelect={() => onChange(r)}
          />
        ))}
      </View>
      <View style={styles.scaleEnds}>
        <Text style={styles.scaleEnd}>{lowLabel}</Text>
        <Text style={styles.scaleEnd}>{highLabel}</Text>
      </View>
    </View>
  );
}

/**
 * C4 · Share feedback.
 * Three 1–7 acceptance ratings (usefulness, ease of use, intention to keep using)
 * plus one optional open question. Preserves local input on network failure.
 */
export function FinalFeedbackView({
  onSubmit,
  onCompleted,
  onBack,
}: {
  onSubmit: (payload: FinalFeedbackRequest) => Promise<SummaryApiResult<{ id: string }>>;
  onCompleted: () => void;
  onBack?: () => void;
}) {
  const [usefulness, setUsefulness] = useState<number | null>(null);
  const [easeOfUse, setEaseOfUse] = useState<number | null>(null);
  const [keepUsing, setKeepUsing] = useState<number | null>(null);
  const [openNote, setOpenNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canSubmit = usefulness !== null && easeOfUse !== null && keepUsing !== null && !saving;

  const handleSubmit = async () => {
    if (!canSubmit || usefulness === null || easeOfUse === null || keepUsing === null) return;
    setErrorMessage(null);
    setSaving(true);
    const trimmed = openNote.trim();
    const result = await onSubmit({
      usefulness,
      easeOfUse,
      keepUsing,
      ...(trimmed.length > 0 ? { openNote: trimmed } : {}),
    });
    setSaving(false);

    if (result.ok) {
      onCompleted();
    } else if (result.code === 'network') {
      setErrorMessage('Could not reach the server. Your answers are kept here — tap Try again when you are back online.');
    } else {
      setErrorMessage('Could not save your feedback right now. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Share feedback</Text>
        <Text style={styles.subtitle}>Three quick ratings on how ionie worked in your workday.</Text>
      </View>

      <View style={styles.card}>
        <RatingScale
          label="How useful was ionie for planning your day?"
          lowLabel="Not useful"
          highLabel="Very useful"
          value={usefulness}
          onChange={setUsefulness}
        />
        <RatingScale
          label="How easy was ionie to use?"
          lowLabel="Difficult"
          highLabel="Very easy"
          value={easeOfUse}
          onChange={setEaseOfUse}
        />
        <RatingScale
          label="How likely are you to keep using ionie?"
          lowLabel="Unlikely"
          highLabel="Very likely"
          value={keepUsing}
          onChange={setKeepUsing}
        />
      </View>

      <View style={styles.noteCard}>
        <Text style={styles.scaleLabel}>Anything else you want to share? (optional)</Text>
        <TextInput
          accessibilityLabel="Optional feedback note"
          value={openNote}
          onChangeText={setOpenNote}
          multiline
          maxLength={1000}
          placeholder="What worked well, or what got in the way?"
          placeholderTextColor={color.regolith}
          style={styles.textArea}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{openNote.length} / 1000</Text>
      </View>

      {errorMessage ? (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Button
          label={saving ? 'Saving...' : errorMessage ? 'Try again' : 'Finish'}
          accent="sodium"
          disabled={!canSubmit}
          onPress={() => void handleSubmit()}
        />
        {onBack ? (
          <Button label="Back" variant="secondary" disabled={saving} onPress={onBack} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 20 },
  header: { gap: 6 },
  title: {
    fontFamily: font.displayBold,
    fontSize: 28,
    lineHeight: 34,
    color: color.carbon,
  },
  subtitle: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.regolith,
  },
  card: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: spacing.screenX,
    gap: 24,
  },
  scaleGroup: { gap: 10 },
  scaleLabel: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  scaleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  dot: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 22,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: color.stardust,
  },
  dotSelected: {
    borderColor: color.carbon,
    borderWidth: 3,
  },
  dotText: {
    fontFamily: font.textBold,
    fontSize: 16,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  scaleEnds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  scaleEnd: {
    fontFamily: font.text,
    fontSize: 13,
    color: color.regolith,
  },
  noteCard: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: spacing.screenX,
    gap: 10,
  },
  textArea: {
    minHeight: 104,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    backgroundColor: color.cosmicLatte,
    padding: 12,
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.carbon,
  },
  charCount: {
    fontFamily: font.text,
    fontSize: 12,
    lineHeight: 16,
    color: color.regolith,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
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
