import { MOTION, color, font } from '@ionie/ui-tokens';
import type { TimeWindow } from '@ionie/decisions';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] as const;

function isPeakHour(hour: number, peakSlot: TimeWindow | null): boolean {
  if (peakSlot === 'morning') return hour >= 9 && hour <= 11;
  if (peakSlot === 'afternoon') return hour >= 14 && hour <= 16;
  return false;
}

function segmentHeight(hour: number, peakSlot: TimeWindow | null): number {
  if (peakSlot === null) {
    // Gentle balanced arch while learning rhythm on Days 1–3.
    const dist = Math.abs(hour - 13.5);
    return Math.round(40 - dist * 2.4);
  }
  if (isPeakHour(hour, peakSlot)) return 52;
  const center = peakSlot === 'morning' ? 10 : 15;
  const dist = Math.abs(hour - center);
  return Math.max(20, Math.round(44 - dist * 4));
}

function ArcSegment({
  hour,
  index,
  peakSlot,
  reduced,
}: {
  hour: number;
  index: number;
  peakSlot: TimeWindow | null;
  reduced: boolean;
}) {
  const peak = isPeakHour(hour, peakSlot);
  const targetOpacity = peak ? 1 : peakSlot === null ? 0.65 : 0.45;
  const opacity = useSharedValue(reduced ? targetOpacity : 0.15);

  useEffect(() => {
    if (reduced) {
      opacity.set(targetOpacity);
      return;
    }
    opacity.set(
      withDelay(
        index * 20,
        withTiming(targetOpacity, { duration: MOTION.TIMING_MICRO_MS, easing: Easing.out(Easing.ease) }),
      ),
    );
  }, [index, opacity, reduced, targetOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
  }));

  const height = segmentHeight(hour, peakSlot);

  return (
    <View style={styles.barSlot}>
      <Animated.View
        style={[
          styles.bar,
          {
            height,
            backgroundColor: peak ? color.sodium : color.sodiumTint,
            borderColor: peak ? color.sodiumLip : color.stardust,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
}

/**
 * H1 Energy Arc (08:00 → 20:00):
 * 12 hourly segments that illuminate sequentially (20 ms stagger) so the peak focus
 * block draws the eye naturally. Static under Reduced Motion.
 */
export function EnergyArc({ peakSlot }: { peakSlot: TimeWindow | null }) {
  const reduced = useReducedMotion();

  return (
    <View
      accessible
      accessibilityLabel={
        peakSlot === 'morning'
          ? 'Energy arc highlighting morning focus block 09:00 to 12:00'
          : peakSlot === 'afternoon'
            ? 'Energy arc highlighting afternoon focus block 14:00 to 17:00'
            : 'Daily energy arc from 08:00 to 20:00'
      }
      style={styles.container}
    >
      <View accessibilityElementsHidden style={styles.barsRow}>
        {HOURS.map((hour, index) => (
          <ArcSegment key={hour} hour={hour} index={index} peakSlot={peakSlot} reduced={reduced} />
        ))}
      </View>
      <View accessibilityElementsHidden style={styles.axisRow}>
        <Text style={styles.axisLabel}>08:00</Text>
        <Text style={styles.axisLabel}>12:00</Text>
        <Text style={styles.axisLabel}>16:00</Text>
        <Text style={styles.axisLabel}>20:00</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 56,
    gap: 4,
  },
  barSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 8,
    borderCurve: 'continuous',
    borderWidth: 1.5,
  },
  axisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  axisLabel: {
    fontFamily: font.text,
    fontSize: 12,
    lineHeight: 16,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
});
