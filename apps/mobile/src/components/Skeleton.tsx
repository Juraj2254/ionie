import { MOTION, color, shape, spacing } from '@ionie/ui-tokens';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

/**
 * Branded skeleton loading (Juraj, 20 Nov 2026): ionie never shows a spinner.
 * Uses GPU-composited opacity pulse only (motion-and-interactions.md §2).
 * Reduced Motion: static tint, no pulse.
 */
export type SkeletonVariant = 'check-in' | 'slot' | 'summary' | 'generic';

const TINT: Record<SkeletonVariant, string> = {
  'check-in': color.sodiumTint,
  slot: color.bariumTint,
  summary: color.potassiumTint,
  generic: color.stardust,
};

const LABEL: Record<SkeletonVariant, string> = {
  'check-in': 'Loading check-in',
  slot: 'Loading your time slot',
  summary: 'Loading your week',
  generic: 'Loading',
};

function Block({ w, h, round, variant, still }: { w: DimensionValue; h: number; round?: boolean; variant: SkeletonVariant; still: boolean }) {
  const pulse = still
    ? null
    : ({
        animationName: { from: { opacity: 1 }, to: { opacity: 0.45 } },
        animationDuration: `${MOTION.TIMING_SKELETON_MS}ms`,
        animationIterationCount: 'infinite',
        animationDirection: 'alternate',
        animationTimingFunction: 'ease-in-out',
      } as const);
  return (
    <Animated.View
      style={[
        {
          width: w,
          height: h,
          borderRadius: round ? h / 2 : shape.radius,
          borderCurve: 'continuous',
          backgroundColor: TINT[variant],
        },
        pulse,
      ]}
    />
  );
}

export function Skeleton({ variant = 'generic' }: { variant?: SkeletonVariant }) {
  const still = useReducedMotion();
  const b = (w: DimensionValue, h: number, round?: boolean) => ({ w, h, round, variant, still });
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={LABEL[variant]} style={styles.screen}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.content}>
        <Block {...b('72%', 31)} />
        {variant === 'check-in' && (
          <>
            {[0, 1].map((row) => (
              <View key={row} style={styles.group}>
                <Block {...b('30%', 18)} />
                <View style={styles.row}>
                  {Array.from({ length: 7 }, (_, i) => <Block key={i} {...b(40, 40, true)} />)}
                </View>
              </View>
            ))}
          </>
        )}
        {variant === 'slot' && (
          <>
            <View style={styles.center}><Block {...b(120, 120, true)} /></View>
            <Block {...b('100%', 150)} />
          </>
        )}
        {variant === 'summary' && (
          <View style={styles.row}>
            {Array.from({ length: 7 }, (_, i) => <Block key={i} {...b(38, 88)} />)}
          </View>
        )}
        {variant === 'generic' && (
          <>
            <Block {...b('100%', 18)} />
            <Block {...b('84%', 18)} />
            <Block {...b('100%', 140)} />
          </>
        )}
        <View style={styles.push} />
        <Block {...b('100%', spacing.buttonHeight)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.cosmicLatte },
  content: { flex: 1, padding: spacing.screenX, paddingTop: 64, gap: 24, maxWidth: 480, width: '100%', alignSelf: 'center' },
  group: { gap: spacing.gap },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  center: { alignItems: 'center' },
  push: { flex: 1 },
});
