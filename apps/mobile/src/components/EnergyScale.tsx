import { ENERGY_MAX, ENERGY_MIN } from '@ionie/contracts';
import { MOTION, color, font, glow } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

const values = Array.from({ length: ENERGY_MAX - ENERGY_MIN + 1 }, (_, i) => ENERGY_MIN + i);

function ScaleDot({
  label,
  value,
  selected,
  onSelect,
}: {
  label: string;
  value: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const targetScale = selected ? (value === 7 ? 1.18 : 1.14) : 1;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? targetScale : scale.get() }],
  }));

  const handlePress = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    scale.set(
      reduced
        ? targetScale
        : withSpring(value === 7 ? 1.18 : 1.14, MOTION.SPRING_SNAPPY),
    );
    onSelect();
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={`${label} ${value} of ${ENERGY_MAX}`}
        onPress={handlePress}
        style={[
          styles.dot,
          { backgroundColor: glow[value - 1] },
          selected && styles.selected,
        ]}
      >
        <Text style={styles.dotText}>{value}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** FR2: one 1–7 energy row with described end points, wrapping cleanly at 200% text. */
export function EnergyScale({ label, value, onChange }: { label: string; value: number | null; onChange: (value: number) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {values.map((v) => (
          <ScaleDot
            key={v}
            label={label}
            value={v}
            selected={v === value}
            onSelect={() => onChange(v)}
          />
        ))}
      </View>
      <View style={styles.ends}>
        <Text style={styles.end}>Drained</Text>
        <Text style={styles.end}>Fully rested</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  label: { fontFamily: font.textBold, fontSize: 18, color: color.carbon },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  dot: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 22,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: color.stardust,
  },
  selected: { borderColor: color.carbon, borderWidth: 3 },
  dotText: {
    fontFamily: font.textBold,
    fontSize: 16,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  end: { fontFamily: font.text, fontSize: 13, color: color.regolith },
});
