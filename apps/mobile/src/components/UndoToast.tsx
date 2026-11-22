import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown, useReducedMotion } from 'react-native-reanimated';

/**
 * Floating Undo toast (P4, motion-and-interactions.md §1 Rule 8).
 * Use ONLY for reversible actions (e.g. skipping today's task), never for account deletion.
 */
export function UndoToast({
  message,
  onUndo,
  onDismiss,
}: {
  message: string;
  onUndo: () => void;
  onDismiss?: () => void;
}) {
  const reduced = useReducedMotion();
  const entering = reduced
    ? FadeIn.duration(MOTION.TIMING_REDUCED_MS)
    : SlideInDown.springify().damping(MOTION.SPRING_SHEET.damping).stiffness(MOTION.SPRING_SHEET.stiffness);
  const exiting = reduced ? FadeOut.duration(MOTION.TIMING_REDUCED_MS) : SlideOutDown.duration(MOTION.TIMING_MICRO_MS);

  return (
    <Animated.View
      entering={entering}
      exiting={exiting}
      accessibilityLiveRegion="polite"
      style={styles.toast}
    >
      <Text style={styles.message}>{message}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={onUndo} style={styles.undoButton}>
          <Text style={styles.undoText}>Undo</Text>
        </Pressable>
        {onDismiss ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={onDismiss} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap,
    backgroundColor: color.carbon,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingVertical: 10,
    paddingHorizontal: spacing.screenX,
  },
  message: {
    flex: 1,
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.cosmicLatte,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  undoButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 14,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    backgroundColor: color.sodium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoText: { fontFamily: font.textBold, fontSize: 14, color: color.carbon, textTransform: 'uppercase' },
  closeButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontFamily: font.textBold, fontSize: 16, color: color.cosmicLatte },
});
