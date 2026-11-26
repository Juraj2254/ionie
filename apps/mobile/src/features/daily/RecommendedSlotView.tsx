import type { RecommendationResponse } from '@ionie/contracts';
import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type DimensionValue } from 'react-native';
import Animated, { Easing, FadeIn, useReducedMotion } from 'react-native-reanimated';
import { Button } from '@/components/Button';
import { SlotRuleNotice } from './DailyEdgeBanners';
import { EnergyArc } from './EnergyArc';
import { downloadSlotIcs } from './calendar-ics';
import { formatBlockDisplay, formatLocalDate } from './date';

function formatAvg(value: number | null): string {
  return value === null ? '–' : value.toFixed(1);
}

function barWidth(value: number | null): DimensionValue {
  if (value === null) return '0%';
  const pct = Math.max(10, Math.min(100, Math.round((value / 7) * 100)));
  return `${pct}%`;
}

/**
 * B5 Recommended slot view (FR5, ADR 0008, P3 card expansion):
 * Luminous Deep Carbon slot card matching ionie.io's recommended-slot panel,
 * with inline Morning/Afternoon comparison bars, deterministic explanation, and local .ics export.
 */
export function RecommendedSlotView({
  recommendation,
  taskTitle,
  onDone,
  onExtraCheckIn,
}: {
  recommendation: RecommendationResponse;
  taskTitle: string | null;
  onDone: () => void;
  onExtraCheckIn: () => void;
}) {
  const reduced = useReducedMotion();
  const [calendarSaved, setCalendarSaved] = useState(false);
  const [x1, y1, x2, y2] = MOTION.EASE_OUT;
  const entering = reduced
    ? FadeIn.duration(MOTION.TIMING_REDUCED_MS)
    : FadeIn.duration(MOTION.ENTER_MS).easing(Easing.bezier(x1, y1, x2, y2));

  const slotTitle = recommendation.slot === 'morning' ? 'Morning focus block' : 'Afternoon focus block';
  const blockText = formatBlockDisplay(recommendation.block);

  const handleAddToCalendar = () => {
    const ok = downloadSlotIcs({
      localDate: formatLocalDate(),
      block: recommendation.block,
    });
    if (ok) setCalendarSaved(true);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Today" onPress={onDone} style={styles.backButton}>
          <Text accessibilityElementsHidden style={styles.backText}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.screenTitle}>Recommended slot</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={entering} style={styles.heroCard}>
          <View style={styles.slotHeaderRow}>
            <View accessibilityElementsHidden style={styles.slotDot} />
            <Text style={styles.slotLabel}>{slotTitle}</Text>
          </View>
          <Text style={styles.blockTime}>{blockText}</Text>
          {taskTitle ? (
            <View style={styles.taskPill}>
              <Text style={styles.taskPillLabel}>Today&apos;s focus</Text>
              <Text style={styles.taskPillText}>{taskTitle}</Text>
            </View>
          ) : null}
          <EnergyArc peakSlot={recommendation.slot} theme="dark" />
          <Text style={styles.explanation}>{recommendation.explanation}</Text>

          <View style={styles.barsSection}>
            <View style={styles.barRow}>
              <Text style={styles.barName}>Morning</Text>
              <View accessibilityElementsHidden style={styles.barTrack}>
                <View style={[styles.barFillMorning, { width: barWidth(recommendation.morningAvg) }]} />
              </View>
              <Text style={styles.barValue}>
                {formatAvg(recommendation.morningAvg)} ({recommendation.morningCount})
              </Text>
            </View>
            <View style={styles.barRow}>
              <Text style={styles.barName}>Afternoon</Text>
              <View accessibilityElementsHidden style={styles.barTrack}>
                <View style={[styles.barFillAfternoon, { width: barWidth(recommendation.afternoonAvg) }]} />
              </View>
              <Text style={styles.barValue}>
                {formatAvg(recommendation.afternoonAvg)} ({recommendation.afternoonCount})
              </Text>
            </View>
          </View>
        </Animated.View>

        <SlotRuleNotice ruleId={recommendation.ruleId} />
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Done" accent="barium" onPress={onDone} />
        <Button
          label={calendarSaved ? 'Calendar file saved' : 'Add to calendar'}
          variant="secondary"
          onPress={handleAddToCalendar}
        />
        <Button label="Extra check-in" variant="secondary" onPress={onExtraCheckIn} />
      </View>
    </View>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
  },
  android: { elevation: 6 },
  default: {
    boxShadow: '0 18px 40px rgba(59, 40, 23, 0.18)',
  },
});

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
    borderWidth: 1,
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
    gap: 16,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: color.carbonDeep,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255, 248, 231, 0.12)',
    padding: 22,
    gap: 16,
    ...cardShadow,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slotDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: color.barium,
  },
  slotLabel: {
    fontFamily: font.textBold,
    fontSize: 15,
    color: color.sand,
  },
  blockTime: {
    fontFamily: font.display,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.5,
    color: color.cosmicLatte,
    fontVariant: ['tabular-nums'],
  },
  taskPill: {
    backgroundColor: color.carbonCard,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255, 248, 231, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 2,
  },
  taskPillLabel: {
    fontFamily: font.textBold,
    fontSize: 12,
    color: color.sand,
  },
  taskPillText: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.cosmicLatte,
  },
  explanation: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.sand,
  },
  barsSection: {
    gap: 10,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 248, 231, 0.14)',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barName: {
    width: 72,
    fontFamily: font.textBold,
    fontSize: 13,
    color: color.sand,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 248, 231, 0.12)',
    overflow: 'hidden',
  },
  barFillMorning: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: color.sodium,
  },
  barFillAfternoon: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: color.potassium,
  },
  barValue: {
    minWidth: 58,
    textAlign: 'right',
    fontFamily: font.textBold,
    fontSize: 13,
    color: color.cosmicLatte,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    borderTopWidth: 1,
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
