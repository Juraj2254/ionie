import type { RecommendationResponse } from '@ionie/contracts';
import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, useReducedMotion } from 'react-native-reanimated';
import { Button } from '@/components/Button';
import { SlotRuleNotice } from './DailyEdgeBanners';
import { EnergyArc } from './EnergyArc';
import { downloadSlotIcs } from './calendar-ics';
import { formatBlockDisplay, formatLocalDate } from './date';

function formatAvg(value: number | null): string {
  return value === null ? '—' : value.toFixed(1);
}

/**
 * B5 Recommended slot view (FR5, ADR 0008, P3 card expansion):
 * Expands from Home's Energy Arc card with SPRING_CARD (or 140 ms fade under Reduced Motion).
 * Shows the deterministic slot block, "Based on..." explanation, and E4 tie/<2 notice.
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
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.screenTitle}>Recommended slot</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={entering} style={styles.heroCard}>
          <Text style={styles.slotLabel}>{slotTitle}</Text>
          <Text style={styles.blockTime}>{blockText}</Text>
          {taskTitle ? (
            <View style={styles.taskPill}>
              <Text style={styles.taskPillLabel}>Today&apos;s focus</Text>
              <Text style={styles.taskPillText}>{taskTitle}</Text>
            </View>
          ) : null}
          <EnergyArc peakSlot={recommendation.slot} />
          <Text style={styles.explanation}>{recommendation.explanation}</Text>
        </Animated.View>

        <View style={styles.averagesRow}>
          <View style={styles.avgCard}>
            <Text style={styles.avgLabel}>Morning avg</Text>
            <Text style={styles.avgValue}>{formatAvg(recommendation.morningAvg)}</Text>
            <Text style={styles.avgCount}>
              {recommendation.morningCount} {recommendation.morningCount === 1 ? 'entry' : 'entries'}
            </Text>
          </View>
          <View style={styles.avgCard}>
            <Text style={styles.avgLabel}>Afternoon avg</Text>
            <Text style={styles.avgValue}>{formatAvg(recommendation.afternoonAvg)}</Text>
            <Text style={styles.avgCount}>
              {recommendation.afternoonCount} {recommendation.afternoonCount === 1 ? 'entry' : 'entries'}
            </Text>
          </View>
        </View>

        <SlotRuleNotice ruleId={recommendation.ruleId} />
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Done" accent="barium" onPress={onDone} />
        <Button
          label={calendarSaved ? 'Calendar file saved' : 'Add to calendar'}
          variant="secondary"
          onPress={handleAddToCalendar}
        />
        <Button label="+ Extra check-in" variant="secondary" onPress={onExtraCheckIn} />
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
    fontFamily: font.textBold,
    fontSize: 20,
    color: color.carbon,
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
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: 20,
    gap: 14,
  },
  slotLabel: {
    fontFamily: font.textBold,
    fontSize: 15,
    color: color.regolith,
  },
  blockTime: {
    fontFamily: font.display,
    fontSize: 34,
    lineHeight: 40,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  taskPill: {
    backgroundColor: color.sodiumTint,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
  taskPillLabel: {
    fontFamily: font.textBold,
    fontSize: 12,
    color: color.regolith,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  taskPillText: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  explanation: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.carbon,
  },
  averagesRow: {
    flexDirection: 'row',
    gap: spacing.gap,
  },
  avgCard: {
    flex: 1,
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: 14,
    gap: 4,
  },
  avgLabel: {
    fontFamily: font.textBold,
    fontSize: 13,
    color: color.regolith,
  },
  avgValue: {
    fontFamily: font.displayBold,
    fontSize: 28,
    lineHeight: 34,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  avgCount: {
    fontFamily: font.text,
    fontSize: 13,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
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
