import type { AdherenceRequest } from '@ionie/contracts';
import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { OptionRow } from '@/components/OptionRow';
import { BeeMascot } from './BeeMascot';

type AdherenceAnswer = AdherenceRequest['answer'];

const OPTIONS: readonly { value: AdherenceAnswer; label: string }[] = [
  { value: 'yes', label: 'Yes, I used that slot' },
  { value: 'partly', label: 'Partly' },
  { value: 'no', label: 'No, not yesterday' },
];

/**
 * B3 Yesterday's slot one-tap screen (P6 question layout, FR7):
 * Zero research jargon. Optional — participant can always skip without blocking.
 */
export function AdherenceScreen({
  onBack,
  onSubmit,
  onSkip,
}: {
  onBack: () => void;
  onSubmit: (answer: AdherenceAnswer) => void;
  onSkip: () => void;
}) {
  const [selected, setSelected] = useState<AdherenceAnswer | null>(null);

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Today" onPress={onBack} style={styles.backButton}>
          <Text accessibilityElementsHidden style={styles.backText}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.screenTitle}>Yesterday&apos;s slot</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.beeHeader}>
          <BeeMascot size={78} energyLevel={5} />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>Did yesterday&apos;s focus slot work?</Text>
          </View>
        </View>

        <View accessibilityRole="radiogroup" accessibilityLabel="Yesterday's focus slot" style={styles.options}>
          {OPTIONS.map((option) => (
            <OptionRow
              key={option.value}
              label={option.label}
              selected={selected === option.value}
              accent="xenon"
              onPress={() => setSelected(option.value)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Continue"
          accent="xenon"
          disabled={selected === null}
          onPress={() => {
            if (selected) onSubmit(selected);
          }}
        />
        <Button label="Skip" variant="secondary" onPress={onSkip} />
      </View>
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
  options: {
    gap: spacing.gap,
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.footerPadding,
    paddingBottom: 96,
    gap: spacing.gap,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
});
