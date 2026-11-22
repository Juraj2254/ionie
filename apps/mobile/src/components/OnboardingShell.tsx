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

/**
 * Shared layout shell for onboarding screens (duolingo-pattern-study.md §2,
 * onboarding-research-flow.md §4, emil-design-eng):
 * - Intro (`hero`): soft xenon sky card with centred 140 px bee + balanced hero title.
 * - Question screens: 96 px bee beside a speech bubble with tail + crisp footer.
 * - Tactile glass back button (`scale(0.95)` on press), static `SetupProgress` pill.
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
              <BeeMascot size={136} energyLevel={6} mood="happy" />
              <Text
                accessibilityRole="header"
                textBreakStrategy="balanced"
                style={styles.heroTitle}
              >
                {title}
              </Text>
              {bubble ? (
                <View style={styles.heroBubble}>
                  <Text
                    accessibilityLanguage={bubbleLanguage}
                    textBreakStrategy="balanced"
                    style={styles.bubbleText}
                  >
                    {bubble}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.questionHeader}>
              <View style={styles.beeRow}>
                <BeeMascot size={92} energyLevel={5} mood="talk" showShadow={false} />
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
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  android: { elevation: 3 },
  default: {
    boxShadow: '0 6px 20px rgba(59, 40, 23, 0.07)',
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
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(240, 228, 200, 0.9)',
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
    gap: 20,
  },
  heroBand: {
    backgroundColor: color.xenonTint,
    borderRadius: 24,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 10,
    ...cardShadow,
  },
  heroTitle: {
    fontFamily: font.display,
    fontSize: 32,
    lineHeight: 38,
    color: color.carbon,
    textAlign: 'center',
  },
  heroBubble: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  questionHeader: {
    gap: 12,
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
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: color.stardust,
    transform: [{ rotate: '45deg' }],
    marginRight: -6,
    zIndex: 1,
  },
  bubble: {
    flex: 1,
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 11,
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
    fontSize: 25,
    lineHeight: 31,
    color: color.carbon,
  },
  body: {
    gap: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(240, 228, 200, 0.9)',
    paddingHorizontal: spacing.screenX,
    paddingTop: 16,
    paddingBottom: spacing.footerPadding,
    gap: spacing.gap,
    backgroundColor: color.cosmicLatte,
  },
});
