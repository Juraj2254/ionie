import { color, glow } from '@ionie/ui-tokens';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/**
 * ionie bee mascot (motion-and-interactions.md §3):
 * Calm vertical float (±3 px, 2.6 s ease-in-out loop) and occasional blink (every 4–6 s).
 * Pauses completely under Reduced Motion. Glow halo responds live to energy 1–7.
 */
export function BeeMascot({
  size = 76,
  energyLevel = 5,
}: {
  size?: number;
  energyLevel?: number;
}) {
  const reduced = useReducedMotion();
  const floatY = useSharedValue(0);
  const eyeScaleY = useSharedValue(1);

  useEffect(() => {
    if (reduced) {
      floatY.set(0);
      eyeScaleY.set(1);
      return;
    }

    floatY.set(
      withRepeat(
        withSequence(
          withTiming(-3, { duration: 1300, easing: Easing.inOut(Easing.ease) }),
          withTiming(3, { duration: 1300, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      ),
    );

    eyeScaleY.set(
      withRepeat(
        withSequence(
          withDelay(4600, withTiming(0.12, { duration: 90, easing: Easing.linear })),
          withTiming(1, { duration: 110, easing: Easing.linear }),
        ),
        -1,
        false,
      ),
    );
  }, [eyeScaleY, floatY, reduced]);

  const bodyAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.get() }],
  }));

  const eyeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: eyeScaleY.get() }],
  }));

  const clampedLevel = Math.min(7, Math.max(1, Math.round(energyLevel)));
  const haloColor = glow[clampedLevel - 1];
  const haloSize = size * (1.18 + (clampedLevel - 1) * 0.03);
  const bodyW = size * 0.78;
  const bodyH = size * 0.62;
  const wingW = size * 0.34;
  const wingH = size * 0.28;
  const eyeSize = Math.max(5, Math.round(size * 0.1));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { width: size * 1.35, height: size * 1.2 }]}
    >
      <View
        style={[
          styles.halo,
          {
            width: haloSize,
            height: haloSize,
            borderRadius: haloSize / 2,
            backgroundColor: haloColor,
          },
        ]}
      />
      <Animated.View style={[styles.beeWrap, bodyAnimatedStyle]}>
        <View style={[styles.wingsRow, { gap: size * 0.08, marginBottom: -size * 0.14 }]}>
          <View style={[styles.wing, styles.wingLeft, { width: wingW, height: wingH, borderRadius: wingH / 2 }]} />
          <View style={[styles.wing, styles.wingRight, { width: wingW, height: wingH, borderRadius: wingH / 2 }]} />
        </View>
        <View style={[styles.body, { width: bodyW, height: bodyH, borderRadius: bodyH / 2 }]}>
          <View style={[styles.stripe, { left: bodyW * 0.32, width: bodyW * 0.13 }]} />
          <View style={[styles.stripe, { left: bodyW * 0.56, width: bodyW * 0.13 }]} />
          <View style={[styles.face, { right: bodyW * 0.14, gap: Math.max(4, size * 0.07) }]}>
            <Animated.View style={[styles.eye, { width: eyeSize, height: eyeSize, borderRadius: eyeSize / 2 }, eyeAnimatedStyle]} />
            <Animated.View style={[styles.eye, { width: eyeSize, height: eyeSize, borderRadius: eyeSize / 2 }, eyeAnimatedStyle]} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    opacity: 0.72,
    borderCurve: 'continuous',
  },
  beeWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wing: {
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderCurve: 'continuous',
    opacity: 0.92,
  },
  wingLeft: {
    transform: [{ rotate: '-18deg' }],
  },
  wingRight: {
    transform: [{ rotate: '18deg' }],
  },
  body: {
    backgroundColor: color.sodium,
    borderWidth: 2.5,
    borderColor: color.carbon,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  stripe: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: color.carbon,
    opacity: 0.85,
  },
  face: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  eye: {
    backgroundColor: color.carbon,
  },
});
