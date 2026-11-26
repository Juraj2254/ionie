import { ENERGY_MAX, ENERGY_MIN } from '@ionie/contracts';
import { MOTION, color, font, glow } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View, type DimensionValue } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';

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
  const targetScale = selected ? (value === ENERGY_MAX ? MOTION.SCALE_PEAK : MOTION.SCALE_SELECTED) : 1;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? targetScale : withSpring(targetScale, MOTION.SPRING_SNAPPY) }],
  }));

  const handlePress = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    onSelect();
  };

  const endSuffix = value === ENERGY_MIN ? ', Drained' : value === ENERGY_MAX ? ', Fully rested' : '';

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`${label} ${value} of ${ENERGY_MAX}${endSuffix}`}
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

/**
 * FR2: Luminous Deep Carbon 1–7 glow tile inspired by Construct Design's GlowSlider.
 * Keeps discrete 44 pt radio targets so every check-in takes one tap per scale, wraps at 200% text,
 * prints numbers on every point, and uses tabular display readouts.
 */
export function EnergyScale({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
}) {
  const fillWidth: DimensionValue =
    value === null ? '0%' : `${Math.round(((value - ENERGY_MIN) / (ENERGY_MAX - ENERGY_MIN)) * 100)}%`;

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.tile}>
      <View style={styles.headerRow}>
        <View style={styles.labelGroup}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.scaleNote}>1 to {ENERGY_MAX}</Text>
        </View>
        <View style={styles.readoutGroup}>
          <Text style={[styles.readoutValue, value !== null && styles.readoutValueActive]}>
            {value === null ? '–' : value}
          </Text>
          <Text style={styles.readoutMax}>/ {ENERGY_MAX}</Text>
        </View>
      </View>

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

      <View accessibilityElementsHidden style={styles.track}>
        <View style={[styles.trackFill, { width: fillWidth }]} />
      </View>

      <View style={styles.ends}>
        <Text style={styles.end}>Drained</Text>
        <Text style={styles.end}>Fully rested</Text>
      </View>
    </View>
  );
}

const tileShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
  },
  android: { elevation: 4 },
  default: {
    boxShadow: '0 12px 28px rgba(59, 40, 23, 0.14)',
  },
});

const styles = StyleSheet.create({
  tile: {
    backgroundColor: color.carbonDeep,
    borderRadius: 22,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255, 248, 231, 0.12)',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
    ...tileShadow,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  labelGroup: {
    gap: 2,
    flex: 1,
  },
  label: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 22,
    color: color.cosmicLatte,
  },
  scaleNote: {
    fontFamily: font.text,
    fontSize: 13,
    lineHeight: 18,
    color: color.sand,
    fontVariant: ['tabular-nums'],
  },
  readoutGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  readoutValue: {
    fontFamily: font.display,
    fontSize: 30,
    lineHeight: 34,
    color: color.sand,
    fontVariant: ['tabular-nums'],
  },
  readoutValueActive: {
    color: color.sodium,
  },
  readoutMax: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 18,
    color: color.sand,
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  dot: {
    minWidth: 42,
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(59, 40, 23, 0.16)',
  },
  selected: {
    borderColor: color.cosmicLatte,
    borderWidth: 3,
  },
  dotText: {
    fontFamily: font.textBold,
    fontSize: 16,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 248, 231, 0.16)',
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: color.sodium,
  },
  ends: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: -4,
  },
  end: {
    fontFamily: font.textBold,
    fontSize: 12,
    lineHeight: 16,
    color: color.sand,
  },
});
