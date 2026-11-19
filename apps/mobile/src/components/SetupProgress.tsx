import { setupProgress, type OnboardingProgressInput } from '@ionie/decisions';
import { color, font, shape } from '@ionie/ui-tokens';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Truthful setup indicator for the onboarding screens (onboarding-research-flow.md §3–4).
 * Ten real units shown as text plus a programmatic value; the boxes are decorative.
 * No animation, no reward, no endowed unit; updates are immediate under Reduced Motion.
 */
export function SetupProgress({ input }: { input: OnboardingProgressInput }) {
  const p = setupProgress(input);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={p.label}
      accessibilityValue={{ min: 0, max: p.total, now: p.done }}
      style={styles.group}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.units}
      >
        {Array.from({ length: p.total }, (_, i) => (
          <View key={i} style={[styles.unit, i < p.done && styles.unitDone]} />
        ))}
      </View>
      <Text style={styles.text}>{p.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  units: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  /** Filled and empty units differ by fill and border, never by colour alone. */
  unit: {
    width: 18,
    height: 12,
    borderRadius: shape.radius / 2,
    borderWidth: 2,
    borderColor: color.carbon,
    backgroundColor: color.white,
  },
  unitDone: { backgroundColor: color.sodium },
  text: { fontFamily: font.text, fontSize: 14, color: color.regolith },
});
