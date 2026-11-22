import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

export type ButtonAccent = 'sodium' | 'xenon' | 'barium' | 'potassium';
export type ButtonVariant = 'primary' | 'secondary';

/** All pairings meet WCAG 2.2 AA (>= 4.5:1): carbon on sodium (8.1:1), white on xenon/bariumLip/potassium. */
const ACCENTS: Record<ButtonAccent, { face: string; lip: string; text: string }> = {
  sodium: { face: color.sodium, lip: color.sodiumLip, text: color.carbon },
  xenon: { face: color.xenon, lip: color.xenonLip, text: color.white },
  barium: { face: color.bariumLip, lip: color.bariumDarkLip, text: color.white },
  potassium: { face: color.potassium, lip: color.potassiumLip, text: color.white },
};

/**
 * Tactile 3D button (duolingo-pattern-study.md §2–3, motion-and-interactions.md §2):
 * 50 px height, 16 px squircle radius, static 4 px lip layer behind the face.
 * Pressing moves only the face down 4 px over 100 ms so the lip collapses cleanly.
 */
export function Button({
  label,
  disabled,
  onPress,
  accent = 'sodium',
  variant = 'primary',
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
  accent?: ButtonAccent;
  variant?: ButtonVariant;
}) {
  const reduced = useReducedMotion();
  const press = useSharedValue(0);
  const palette = ACCENTS[accent];

  const faceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.get() * MOTION.LIP_PX }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    press.set(reduced ? 1 : withTiming(1, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePressOut = () => {
    press.set(reduced ? 0 : withTiming(0, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const isSecondary = variant === 'secondary';
  const lipColor = isSecondary ? color.stardust : palette.lip;
  const faceStyle = disabled
    ? styles.disabledFace
    : isSecondary
      ? styles.secondaryFace
      : { backgroundColor: palette.face };
  const textColor = disabled ? color.regolith : isSecondary ? color.carbon : palette.text;

  return (
    <View style={styles.wrapper}>
      {!disabled ? <View pointerEvents="none" style={[styles.lip, { backgroundColor: lipColor }]} /> : null}
      <Animated.View style={faceAnimatedStyle}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !!disabled }}
          disabled={disabled}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.face, faceStyle]}
        >
          <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: MOTION.LIP_PX,
  },
  lip: {
    position: 'absolute',
    top: MOTION.LIP_PX,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
  },
  face: {
    minHeight: spacing.buttonHeight,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 12,
  },
  secondaryFace: {
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
  },
  disabledFace: {
    backgroundColor: color.disabledSurface,
  },
  label: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
});
