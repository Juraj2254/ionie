import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

export type OptionAccent = 'xenon' | 'sodium' | 'barium' | 'potassium';

const ACCENT_MAP: Record<OptionAccent, { tint: string; border: string }> = {
  xenon: { tint: color.xenonTint, border: color.xenon },
  sodium: { tint: color.sodiumTint, border: color.sodiumLip },
  barium: { tint: color.bariumTint, border: color.barium },
  potassium: { tint: color.potassiumTint, border: color.potassium },
};

/**
 * Single-choice option row (duolingo-pattern-study.md §2–3):
 * 62 px min height, 12 px squircle radius, 2/4 border, tactile 4 px lip press.
 */
export function OptionRow({
  label,
  subtitle,
  selected,
  onPress,
  accent = 'xenon',
}: {
  label: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  accent?: OptionAccent;
}) {
  const reduced = useReducedMotion();
  const press = useSharedValue(0);
  const tone = ACCENT_MAP[accent];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.get() * MOTION.LIP_PX }],
  }));

  const handlePressIn = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    press.set(reduced ? 1 : withTiming(1, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePressOut = () => {
    press.set(reduced ? 0 : withTiming(0, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.row,
          selected && {
            backgroundColor: tone.tint,
            borderColor: tone.border,
            borderBottomColor: tone.border,
          },
        ]}
      >
        <Text style={styles.label}>{label}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: spacing.optionHeight,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderBottomWidth: shape.lip,
    borderColor: color.stardust,
    borderBottomColor: color.stardust,
    backgroundColor: color.white,
    paddingHorizontal: spacing.screenX,
    paddingVertical: 14,
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 24,
    color: color.carbon,
  },
  subtitle: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 20,
    color: color.regolith,
  },
});
