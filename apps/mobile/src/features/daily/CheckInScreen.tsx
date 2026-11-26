import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { EnergyScale } from '@/components/EnergyScale';
import { FeedbackPanel } from '@/components/FeedbackPanel';
import { BeeMascot } from './BeeMascot';
import { OutsideWindowBanner } from './DailyEdgeBanners';
import { SleepinessScale } from './SleepinessScale';
import type { QuickCheckInValues } from './QuickCheckInSheet';
import type { WindowCheckNotice } from './date';

export type CheckInSaveOutcome = 'idle' | 'saving' | 'saved' | 'offline';

/**
 * B2 Full-screen Check-in (motion-and-interactions.md §3 P5):
 * Compact bee + speech bubble header, Mental 1–7, Physical 1–7, optional 1–9 sleepiness scale.
 * Tapping Save locks the scales (opacity 0.55) and slides up the P5 FeedbackPanel.
 */
export function CheckInScreen({
  asksKss,
  windowNotice,
  onBack,
  onSubmit,
  onContinue,
}: {
  asksKss: boolean;
  windowNotice: WindowCheckNotice;
  onBack: () => void;
  onSubmit: (values: QuickCheckInValues) => Promise<'saved' | 'offline'>;
  onContinue: () => void;
}) {
  const [cognitive, setCognitive] = useState<number | null>(null);
  const [physical, setPhysical] = useState<number | null>(null);
  const [kss, setKss] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<CheckInSaveOutcome>('idle');

  const locked = outcome === 'saving' || outcome === 'saved';
  const canSave = !locked && cognitive !== null && physical !== null && (!asksKss || kss !== null);
  const beeEnergy = cognitive ?? physical ?? 5;

  const handleSave = async () => {
    if (!canSave || cognitive === null || physical === null) return;
    setOutcome('saving');
    const result = await onSubmit({
      cognitive,
      physical,
      ...(asksKss && kss !== null ? { kss } : {}),
    });
    setOutcome(result);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Today" onPress={onBack} style={styles.backButton}>
          <Text accessibilityElementsHidden style={styles.backText}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.screenTitle}>Energy check-in</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.beeHeader}>
          <BeeMascot size={78} energyLevel={beeEnergy} />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>How&apos;s your energy right now?</Text>
          </View>
        </View>

        {windowNotice ? <OutsideWindowBanner notice={windowNotice} /> : null}

        <View pointerEvents={locked ? 'none' : 'auto'} style={[styles.scales, locked && styles.locked]}>
          <EnergyScale label="Mental energy" value={cognitive} onChange={setCognitive} />
          <EnergyScale label="Physical energy" value={physical} onChange={setPhysical} />
          {asksKss ? <SleepinessScale value={kss} disabled={locked} onChange={setKss} /> : null}
        </View>
      </ScrollView>

      {outcome === 'saved' ? (
        <FeedbackPanel
          headline="Saved"
          message={windowNotice ? 'Added to your energy log.' : undefined}
          actionLabel="Continue"
          tone="success"
          onContinue={onContinue}
        />
      ) : outcome === 'offline' ? (
        <FeedbackPanel
          headline="Saved on this phone"
          message="Your draft is safe. Try again when you're back online."
          actionLabel="Try again"
          tone="offline"
          onContinue={() => {
            void handleSave();
          }}
        />
      ) : (
        <View style={styles.footer}>
          <Button
            label={outcome === 'saving' ? 'Saving…' : 'Save'}
            accent="sodium"
            disabled={!canSave}
            onPress={() => {
              void handleSave();
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.cosmicLatte,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 10,
  },
  backButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: color.white,
    borderWidth: 1.5,
    borderColor: color.stardust,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontFamily: font.displayBold,
    fontSize: 26,
    lineHeight: 28,
    color: color.carbon,
    marginTop: -2,
  },
  screenTitle: {
    fontFamily: font.displayBold,
    fontSize: 20,
    lineHeight: 26,
    color: color.carbon,
  },
  topBarSpacer: {
    width: 44,
  },
  content: {
    padding: spacing.screenX,
    gap: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  beeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bubble: {
    flex: 1,
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  bubbleText: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
  },
  scales: {
    gap: 24,
  },
  locked: {
    opacity: 0.55,
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.footerPadding,
    paddingBottom: 96,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
});
