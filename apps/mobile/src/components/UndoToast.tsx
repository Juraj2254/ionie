import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

/**
 * Floating Undo toast (P4, motion-and-interactions.md §1 Rule 8).
 * Auto-dismisses after UNDO_TOAST_MS (5 s) with a progress bar, pausing when a screen reader is active.
 * Use ONLY for reversible actions (e.g. skipping today's task), never for account deletion.
 */
export function UndoToast({
  message,
  durationMs = MOTION.UNDO_TOAST_MS,
  onUndo,
  onExpire,
  onDismiss,
}: {
  message: string;
  durationMs?: number;
  onUndo: () => void;
  onExpire?: () => void;
  onDismiss?: () => void;
}) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(1);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    if (Platform.OS !== 'web') {
      AccessibilityInfo.announceForAccessibility(message);
    }

    void AccessibilityInfo.isScreenReaderEnabled().then((readerOn) => {
      if (cancelled || readerOn) return;
      progress.set(withTiming(0, { duration: durationMs, easing: Easing.linear }));
      if (onExpire) {
        timer = setTimeout(onExpire, durationMs);
      }
    });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [durationMs, message, onExpire, progress]);

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.get() }],
  }));

  const entering = reduced
    ? FadeIn.duration(MOTION.TIMING_REDUCED_MS)
    : SlideInDown.springify().damping(MOTION.SPRING_SHEET.damping).stiffness(MOTION.SPRING_SHEET.stiffness);
  const exiting = reduced ? FadeOut.duration(MOTION.TIMING_REDUCED_MS) : SlideOutDown.duration(MOTION.TIMING_MICRO_MS);

  return (
    <Animated.View
      entering={entering}
      exiting={exiting}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.toast}
    >
      <View style={styles.row}>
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
      </View>
      {!reduced ? (
        <View accessibilityElementsHidden style={styles.barTrack}>
          <Animated.View style={[styles.barFill, barStyle]} />
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    backgroundColor: color.carbon,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap,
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
  barTrack: {
    height: 3,
    backgroundColor: 'rgba(255, 248, 231, 0.2)',
  },
  barFill: {
    height: '100%',
    width: '100%',
    backgroundColor: color.sodium,
    transformOrigin: 'left',
  },
});
