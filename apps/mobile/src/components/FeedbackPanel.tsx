import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown, useReducedMotion } from 'react-native-reanimated';
import { Button } from './Button';

/**
 * Bottom save feedback panel (P5, motion-and-interactions.md §3):
 * Slides up in 200 ms with overshoot; Reduced Motion falls back to a 140 ms fade.
 */
export function FeedbackPanel({
  headline,
  message,
  actionLabel = 'Continue',
  tone = 'success',
  onContinue,
}: {
  headline: string;
  message?: string;
  actionLabel?: string;
  tone?: 'success' | 'offline';
  onContinue: () => void;
}) {
  const reduced = useReducedMotion();
  const [x1, y1, x2, y2] = MOTION.PANEL_IN.easing;
  const entering = reduced
    ? FadeIn.duration(MOTION.TIMING_REDUCED_MS)
    : SlideInDown.duration(MOTION.PANEL_IN.duration).easing(Easing.bezier(x1, y1, x2, y2));

  useEffect(() => {
    if (Platform.OS !== 'web') {
      AccessibilityInfo.announceForAccessibility(message ? `${headline}. ${message}` : headline);
    }
  }, [headline, message]);

  const isSuccess = tone === 'success';

  return (
    <Animated.View
      entering={entering}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.panel, isSuccess ? styles.success : styles.offline]}
    >
      <View style={styles.textGroup}>
        <Text style={[styles.headline, { color: isSuccess ? color.bariumLip : color.carbon }]}>{headline}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
      <Button label={actionLabel} accent={isSuccess ? 'barium' : 'sodium'} onPress={onContinue} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderTopLeftRadius: shape.radius,
    borderTopRightRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.footerPadding,
    paddingBottom: spacing.footerPadding,
    gap: 16,
  },
  success: { backgroundColor: color.bariumTint },
  offline: { backgroundColor: color.sodiumTint },
  textGroup: { gap: 4 },
  headline: { fontFamily: font.displayBold, fontSize: 24, lineHeight: 26 },
  message: { fontFamily: font.text, fontSize: 15, lineHeight: 20, color: color.carbon },
});
