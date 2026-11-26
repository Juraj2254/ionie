import { setupProgress, type OnboardingProgressInput } from '@ionie/decisions';
import { color, font } from '@ionie/ui-tokens';
import { StyleSheet, Text, View, type DimensionValue } from 'react-native';

/**
 * Truthful setup indicator for onboarding screens (onboarding-research-flow.md §3–4,
 * duolingo-pattern-study.md §6). Single 16 px pill + visible tabular text counter.
 * Static (no animation, no reward, no endowed unit).
 */
export function SetupProgress({ input }: { input: OnboardingProgressInput }) {
  const p = setupProgress(input);
  const percent: DimensionValue = `${Math.round((p.done / p.total) * 100)}%`;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={p.label}
      accessibilityValue={{ min: 0, max: p.total, now: p.done }}
      style={styles.group}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.track}
      >
        <View style={[styles.fill, { width: percent }]} />
      </View>
      <Text style={styles.text}>{p.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  track: {
    height: 10,
    borderRadius: 5,
    borderCurve: 'continuous',
    backgroundColor: color.stardust,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: color.xenon,
  },
  text: {
    fontFamily: font.textBold,
    fontSize: 13,
    lineHeight: 18,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
});
