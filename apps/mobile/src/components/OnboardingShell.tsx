import type { OnboardingProgressInput } from '@ionie/decisions';
import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { SetupProgress } from '@/components/SetupProgress';
import { BeeMascot } from '@/features/daily/BeeMascot';

function GlassBackButton({ onPress }: { onPress: () => void }) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const [x1, y1, x2, y2] = MOTION.EASE_OUT;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onPress}
        onPressIn={() => {
          scale.set(
            reduced ? 0.96 : withTiming(0.95, { duration: 120, easing: Easing.bezier(x1, y1, x2, y2) }),
          );
        }}
        onPressOut={() => {
          scale.set(
            reduced ? 1 : withTiming(1, { duration: 160, easing: Easing.bezier(x1, y1, x2, y2) }),
          );
        }}
        style={styles.backButton}
      >
        <Text accessibilityElementsHidden style={styles.backIcon}>
          ‹
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function HeroGlowBackdrop() {
  return (
    <Svg
      accessibilityElementsHidden
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      viewBox="0 0 360 280"
      preserveAspectRatio="xMidYMid slice"
    >
      <Defs>
        <RadialGradient id="heroSodiumGlow" cx="50%" cy="22%" r="68%">
          <Stop offset="0%" stopColor={color.sodium} stopOpacity="0.32" />
          <Stop offset="55%" stopColor={color.sodium} stopOpacity="0.08" />
          <Stop offset="100%" stopColor={color.carbonDeep} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="heroXenonGlow" cx="88%" cy="88%" r="55%">
          <Stop offset="0%" stopColor={color.xenon} stopOpacity="0.22" />
          <Stop offset="100%" stopColor={color.carbonDeep} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="360" height="280" fill={color.carbonDeep} />
      <Rect width="360" height="280" fill="url(#heroSodiumGlow)" />
      <Rect width="360" height="280" fill="url(#heroXenonGlow)" />
    </Svg>
  );
}

/**
 * Shared layout shell for onboarding screens:
 * - Intro (`hero`): warm Deep Carbon stage with soft sodium emission light, centered bee,
 *   Cosmic Latte display heading and crisp sub-line (mirrors ionie.io's luminous craft).
 * - Question screens: compact bee + speech bubble with tail + clean question hierarchy.
 * - Tactile glass back button (`scale(0.95)` on press) and static truthful `SetupProgress`.
 */
export function OnboardingShell({
  progress,
  title,
  hero = false,
  bubble,
  bubbleLanguage,
  onBack,
  footer,
  children,
}: {
  progress?: OnboardingProgressInput;
  title: string;
  hero?: boolean;
  bubble?: string;
  bubbleLanguage?: string;
  onBack?: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const [x1, y1, x2, y2] = MOTION.EASE_OUT;
  const contentEntering = reduced
    ? FadeIn.duration(MOTION.TIMING_REDUCED_MS)
    : FadeIn.duration(MOTION.ENTER_MS).easing(Easing.bezier(x1, y1, x2, y2));

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.frame}>
        <View style={styles.topBar}>
          {onBack ? <GlassBackButton onPress={onBack} /> : null}
          {progress ? (
            <View style={styles.progressWrap}>
              <SetupProgress input={progress} />
            </View>
          ) : null}
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {hero ? (
            <View style={styles.heroBand}>
              <HeroGlowBackdrop />
              <Text style={styles.heroWordmark}>ionie</Text>
              <BeeMascot size={118} energyLevel={6} mood="happy" showShadow={false} />
              <Text
                accessibilityRole="header"
                textBreakStrategy="balanced"
                style={styles.heroTitle}
              >
                {title}
              </Text>
              {bubble ? (
                <Text
                  accessibilityLanguage={bubbleLanguage}
                  textBreakStrategy="balanced"
                  style={styles.heroSubtitle}
                >
                  {bubble}
                </Text>
              ) : null}
            </View>
          ) : (
            <View style={styles.questionHeader}>
              <View style={styles.beeRow}>
                <BeeMascot size={82} energyLevel={5} mood="talk" showShadow={false} />
                {bubble ? (
                  <View style={styles.speechWrap}>
                    <View accessibilityElementsHidden style={styles.speechTail} />
                    <View style={styles.bubble}>
                      <Text
                        accessibilityLanguage={bubbleLanguage}
                        textBreakStrategy="balanced"
                        style={styles.bubbleText}
                      >
                        {bubble}
                      </Text>
                    </View>
                  </View>
                ) : null}
              </View>
              <Text
                accessibilityRole="header"
                textBreakStrategy="balanced"
                style={styles.title}
              >
                {title}
              </Text>
            </View>
          )}

          <Animated.View entering={contentEntering} style={styles.body}>
            {children}
          </Animated.View>
        </ScrollView>

        <View style={styles.footer}>{footer}</View>
      </View>
    </SafeAreaView>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
  },
  android: { elevation: 3 },
  default: {
    boxShadow: '0 8px 24px rgba(59, 40, 23, 0.08)',
  },
});

const heroShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
  },
  android: { elevation: 6 },
  default: {
    boxShadow: '0 18px 40px rgba(59, 40, 23, 0.16)',
  },
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.cosmicLatte,
  },
  frame: {
    flex: 1,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
    paddingHorizontal: spacing.screenX,
    paddingTop: 14,
    paddingBottom: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 1,
    borderColor: color.stardust,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  backIcon: {
    fontFamily: font.displayBold,
    fontSize: 26,
    lineHeight: 28,
    color: color.carbon,
    marginTop: -2,
  },
  progressWrap: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: 6,
    paddingBottom: 28,
    gap: 24,
  },
  heroBand: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: color.carbonDeep,
    borderRadius: 28,
    borderCurve: 'continuous',
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 26,
    alignItems: 'center',
    gap: 8,
    ...heroShadow,
  },
  heroWordmark: {
    fontFamily: font.display,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.2,
    color: color.sodium,
    marginBottom: 2,
  },
  heroTitle: {
    fontFamily: font.display,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.4,
    color: color.cosmicLatte,
    textAlign: 'center',
    marginTop: 4,
  },
  heroSubtitle: {
    fontFamily: font.text,
    fontSize: 16,
    lineHeight: 22,
    color: color.sand,
    textAlign: 'center',
    maxWidth: 280,
  },
  questionHeader: {
    gap: 14,
  },
  beeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  speechWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  speechTail: {
    width: 10,
    height: 10,
    backgroundColor: color.white,
    borderLeftWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: color.stardust,
    transform: [{ rotate: '45deg' }],
    marginRight: -6,
    zIndex: 1,
  },
  bubble: {
    flex: 1,
    backgroundColor: color.white,
    borderWidth: 1.5,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...cardShadow,
  },
  bubbleText: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  title: {
    fontFamily: font.displayBold,
    fontSize: 28,
    lineHeight: 33,
    letterSpacing: -0.3,
    color: color.carbon,
  },
  body: {
    gap: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingTop: 16,
    paddingBottom: spacing.footerPadding,
    gap: spacing.gap,
    backgroundColor: color.cosmicLatte,
  },
});
