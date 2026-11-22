import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

export type ButtonAccent = 'sodium' | 'xenon' | 'barium' | 'potassium';
export type ButtonVariant = 'primary' | 'secondary';

const ACCENTS: Record<ButtonAccent, { face: string; lip: string; text: string }> = {
  sodium: { face: color.sodium, lip: color.sodiumLip, text: color.carbon },
  xenon: { face: color.xenon, lip: color.xenonLip, text: color.white },
  barium: { face: color.barium, lip: color.bariumLip, text: color.white },
  potassium: { face: color.potassium, lip: color.potassiumLip, text: color.white },
};

/**
 * Tactile 3D button (duolingo-pattern-study.md §2–3, motion-and-interactions.md §2):
 * 50 px height, 16 px squircle radius, 4 px bottom lip that presses down 4 px over 100 ms.
 * Disabled state has no lip (#efe6d2).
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

  const animatedStyle = useAnimatedStyle(() => {
    const offset = press.get() * MOTION.LIP_PX;
    return {
      transform: [{ translateY: offset }],
    };
  });

  const handlePressIn = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    press.set(reduced ? 1 : withTiming(1, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePressOut = () => {
    press.set(reduced ? 0 : withTiming(0, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const surfaceStyle = disabled
    ? styles.disabled
    : variant === 'secondary'
      ? {
          backgroundColor: color.white,
          borderWidth: 2,
          borderColor: color.stardust,
          borderBottomWidth: shape.lip,
          borderBottomColor: color.stardust,
        }
      : {
          backgroundColor: palette.face,
          borderBottomWidth: shape.lip,
          borderBottomColor: palette.lip,
        };

  const textColor = disabled ? color.regolith : variant === 'secondary' ? color.carbon : palette.text;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.base, surfaceStyle]}
      >
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: spacing.buttonHeight,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 12,
  },
  disabled: {
    backgroundColor: color.disabledSurface,
    borderBottomWidth: 0,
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
