import { color, glow } from '@ionie/ui-tokens';
import { useEffect, useId } from 'react';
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
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

export type BeeMood = 'sleepy' | 'calm' | 'happy' | 'talk' | 'wink';

const WING_A = '#dcebff';
const WING_B = '#c4dcfb';
const MOUTH_RED = '#b03a3a';

/**
 * ionie vector bee mascot, ported 1:1 from design/ux/src/bee.mjs (Duolingo flat style):
 * Capsule body, flat glow colour, two carbon stripes, pale-xenon wings, antennae, pill eyes.
 * Calm vertical float (±3 px, 2.6 s ease-in-out) and gentle blink; paused under Reduced Motion.
 */
export function BeeMascot({
  size = 96,
  energyLevel = 5,
  mood = 'calm',
  showShadow = true,
  flip = false,
}: {
  size?: number;
  energyLevel?: number;
  mood?: BeeMood;
  showShadow?: boolean;
  flip?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduced = useReducedMotion();
  const floatY = useSharedValue(0);
  const blinkOpacity = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      floatY.set(0);
      blinkOpacity.set(0);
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

    blinkOpacity.set(
      withRepeat(
        withSequence(
          withDelay(4400, withTiming(1, { duration: 80, easing: Easing.linear })),
          withTiming(0, { duration: 100, easing: Easing.linear }),
        ),
        -1,
        false,
      ),
    );
  }, [blinkOpacity, floatY, reduced]);

  const bodyAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.get() }],
  }));

  const blinkStyle = useAnimatedStyle(() => ({
    opacity: blinkOpacity.get(),
  }));

  const clampedLevel = Math.min(7, Math.max(1, Math.round(energyLevel)));
  const bodyColor = glow[clampedLevel - 1];
  const haloStrength = 0.25 + ((clampedLevel - 1) / 6) * 0.65;
  const clipId = `bc-${uid}`;
  const haloId = `bh-${uid}`;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { width: size, height: size }]}
    >
      <Animated.View style={[styles.svgWrap, bodyAnimatedStyle]}>
        <Svg width={size} height={size} viewBox="-130 -140 260 260">
          <Defs>
            <RadialGradient id={haloId} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#fff3c4" stopOpacity={0.5 + haloStrength * 0.45} />
              <Stop offset="100%" stopColor="#fff3c4" stopOpacity={0} />
            </RadialGradient>
            <ClipPath id={clipId}>
              <Rect x={-70} y={-42} width={140} height={84} rx={42} />
            </ClipPath>
          </Defs>

          <Circle cx={0} cy={-10} r={80 + haloStrength * 45} fill={`url(#${haloId})`} />

          {showShadow ? <Ellipse cx={0} cy={92} rx={52} ry={9} fill={color.carbon} opacity={0.1} /> : null}

          <G transform={flip ? 'scale(-1 1)' : undefined}>
            {/* Pale-xenon wings */}
            <Rect
              x={-40}
              y={-92}
              width={34}
              height={58}
              rx={17}
              fill={WING_B}
              transform="rotate(-25 -23 -38)"
            />
            <Rect
              x={-14}
              y={-96}
              width={34}
              height={62}
              rx={17}
              fill={WING_A}
              transform="rotate(10 3 -38)"
            />

            {/* Capsule body */}
            <Rect x={-70} y={-42} width={140} height={84} rx={42} fill={bodyColor} />

            {/* Two carbon stripes clipped to body */}
            <G clipPath={`url(#${clipId})`}>
              <Rect x={-46} y={-50} width={17} height={100} rx={8} fill={color.carbon} />
              <Rect x={-18} y={-50} width={17} height={100} rx={8} fill={color.carbon} />
            </G>

            {/* Antennae */}
            <Path d="M40 -38 L48 -64" stroke={color.carbon} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={48} cy={-66} r={7} fill={color.carbon} />
            <Path d="M56 -34 L70 -56" stroke={color.carbon} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={71} cy={-58} r={7} fill={color.carbon} />

            {/* Pill eyes */}
            <Rect x={26} y={-24} width={17} height={26} rx={8.5} fill={color.white} />
            <Rect x={48} y={-24} width={17} height={26} rx={8.5} fill={color.white} />

            {/* Pupils + specular dots */}
            <Rect x={31} y={-21} width={9} height={13} rx={4.5} fill={color.carbon} />
            <Circle cx={37} cy={-17} r={2} fill={color.white} />
            {mood !== 'wink' ? (
              <>
                <Rect x={53} y={-21} width={9} height={13} rx={4.5} fill={color.carbon} />
                <Circle cx={59} cy={-17} r={2} fill={color.white} />
              </>
            ) : null}

            {/* Mood eyelids & mouth */}
            {mood === 'sleepy' ? (
              <>
                <Rect x={22} y={-30} width={48} height={19} fill={bodyColor} />
                <Path d="M40 16 L52 16" stroke={color.carbon} strokeWidth={4} strokeLinecap="round" />
              </>
            ) : null}

            {mood === 'happy' ? (
              <>
                <Rect x={22} y={-3} width={48} height={12} rx={6} fill={bodyColor} />
                <Path d="M34 10 Q46 26 58 10 Z" fill={MOUTH_RED} />
                <Path d="M36 10 L56 10" stroke={color.white} strokeWidth={4} strokeLinecap="round" />
              </>
            ) : null}

            {mood === 'talk' ? <Ellipse cx={46} cy={15} rx={8} ry={7} fill={MOUTH_RED} /> : null}

            {mood === 'wink' ? (
              <>
                <Rect x={46} y={-26} width={20} height={13} fill={bodyColor} />
                <Path
                  d="M48 -10 Q56 -18 64 -10"
                  fill="none"
                  stroke={color.carbon}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <Path
                  d="M36 12 Q46 22 56 12"
                  fill="none"
                  stroke={color.carbon}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              </>
            ) : null}

            {mood === 'calm' ? (
              <Path
                d="M38 13 Q46 20 54 13"
                fill="none"
                stroke={color.carbon}
                strokeWidth={4}
                strokeLinecap="round"
              />
            ) : null}
          </G>
        </Svg>

        {/* Subtle animated blink overlay */}
        {!reduced && mood !== 'sleepy' ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.blinkOverlay,
              {
                top: size * 0.44,
                left: size * (flip ? 0.28 : 0.56),
                width: size * 0.18,
                height: size * 0.11,
                backgroundColor: bodyColor,
                borderRadius: size * 0.04,
              },
              blinkStyle,
            ]}
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  blinkOverlay: {
    position: 'absolute',
  },
});
