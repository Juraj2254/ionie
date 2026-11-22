import type { OnboardingProgressInput } from '@ionie/decisions';
import { color, font, shape, spacing } from '@ionie/ui-tokens';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SetupProgress } from '@/components/SetupProgress';

/**
 * Shared layout shell for onboarding screens (duolingo-pattern-study.md §2,
 * onboarding-research-flow.md §4): 16 px side padding, static SetupProgress
 * pill, 44 pt circular back button, balanced title, and 2 px divider footer.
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
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.frame}>
        <View style={styles.topBar}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={onBack}
              style={styles.backButton}
            >
              <Text accessibilityElementsHidden style={styles.backIcon}>‹</Text>
            </Pressable>
          ) : null}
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
          <View style={styles.headerBlock}>
            <Text
              accessibilityRole="header"
              textBreakStrategy="balanced"
              style={hero ? styles.heroTitle : styles.title}
            >
              {title}
            </Text>
            {bubble ? (
              <View style={styles.bubble}>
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
          {children}
        </ScrollView>

        <View style={styles.footer}>{footer}</View>
      </View>
    </SafeAreaView>
  );
}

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
    backgroundColor: color.white,
    borderWidth: 1.5,
    borderColor: color.stardust,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingTop: 8,
    paddingBottom: 24,
    gap: 20,
  },
  headerBlock: {
    gap: 12,
  },
  heroTitle: {
    fontFamily: font.display,
    fontSize: 32,
    lineHeight: 40,
    color: color.carbon,
  },
  title: {
    fontFamily: font.displayBold,
    fontSize: 25,
    lineHeight: 31,
    color: color.carbon,
  },
  bubble: {
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: 'flex-start',
  },
  bubbleText: {
    fontFamily: font.text,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.footerPadding,
    gap: spacing.gap,
    backgroundColor: color.cosmicLatte,
  },
});
