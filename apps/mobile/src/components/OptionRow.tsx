import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

export type OptionAccent = 'xenon' | 'sodium' | 'barium' | 'potassium';

const ACCENT_MAP: Record<OptionAccent, { tint: string; border: string }> = {
  xenon: { tint: color.xenonTint, border: color.xenon },
  sodium: { tint: color.sodiumTint, border: color.sodiumLip },
  barium: { tint: color.bariumTint, border: color.bariumLip },
  potassium: { tint: color.potassiumTint, border: color.potassium },
};

/**
 * Single-choice option row (duolingo-pattern-study.md §2–3):
 * 62 px min height, 12 px squircle radius, static 4 px lip layer, explicit check mark when selected.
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

  const faceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.get() * MOTION.LIP_PX }],
  }));

  const handlePressIn = () => {
    press.set(reduced ? 1 : withTiming(1, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePressOut = () => {
    press.set(reduced ? 0 : withTiming(0, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePress = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    onPress();
  };

  return (
    <View style={styles.wrapper}>
      <View
        pointerEvents="none"
        style={[styles.lip, { backgroundColor: selected ? tone.border : color.stardust }]}
      />
      <Animated.View style={faceAnimatedStyle}>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: selected }}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.row,
            selected && {
              backgroundColor: tone.tint,
              borderColor: tone.border,
            },
          ]}
        >
          <View style={styles.textCol}>
            <Text style={styles.label}>{label}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {selected ? (
            <View accessibilityElementsHidden style={[styles.checkBadge, { backgroundColor: tone.border }]}>
              <Text style={styles.checkText}>✓</Text>
            </View>
          ) : null}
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
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
  },
  row: {
    minHeight: spacing.optionHeight,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    backgroundColor: color.white,
    paddingHorizontal: spacing.screenX,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap,
  },
  textCol: {
    flex: 1,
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
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.white,
  },
});
