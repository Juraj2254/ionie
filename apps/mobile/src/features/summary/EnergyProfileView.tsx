import type { EnergyProfileResponse } from '@ionie/contracts';
import { ENERGY_MAX, ENERGY_MIN } from '@ionie/contracts';
import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { Platform, Pressable, StyleSheet, Text, View, type DimensionValue } from 'react-native';
import { Button } from '@/components/Button';

function formatAvg(avg: number | null): string {
  return avg === null ? '–' : avg.toFixed(1);
}

function fillPercent(avg: number | null): DimensionValue {
  if (avg === null) return '0%';
  const pct = Math.round(((avg - ENERGY_MIN) / (ENERGY_MAX - ENERGY_MIN)) * 100);
  return `${Math.max(12, Math.min(100, pct))}%`;
}

function WindowMeter({
  title,
  windowRange,
  avg,
  count,
  barColor,
}: {
  title: string;
  windowRange: string;
  avg: number | null;
  count: number;
  barColor: string;
}) {
  const countLabel = count === 1 ? '1 check-in' : `${count} check-ins`;
  const a11ySummary =
    avg === null
      ? `${title}, ${windowRange}. No check-ins yet.`
      : `${title}, ${windowRange}. Average mental energy ${formatAvg(avg)} out of ${ENERGY_MAX}, from ${countLabel}.`;

  return (
    <View accessible accessibilityLabel={a11ySummary} style={styles.meterBlock}>
      <View style={styles.meterHeader}>
        <View style={styles.meterTitleGroup}>
          <Text style={styles.meterTitle}>{title}</Text>
          <Text style={styles.meterMeta}>
            {windowRange} · {countLabel}
          </Text>
        </View>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreValue}>{formatAvg(avg)}</Text>
          <Text style={styles.scoreScale}>/ 7</Text>
        </View>
      </View>

      <View accessibilityElementsHidden style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            {
              width: fillPercent(avg),
              backgroundColor: avg === null ? 'rgba(255, 248, 231, 0.16)' : barColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

/**
 * C1 · Energy profile (FR6).
 * One luminous Deep Carbon hero showing the user's peak window and Morning/Afternoon meters.
 */
export function EnergyProfileView({
  profile,
  showFinalCheckPrompt,
  onOpenWeekly,
  onOpenFinalCheck,
  onOpenPrivacy,
}: {
  profile: EnergyProfileResponse;
  showFinalCheckPrompt?: boolean;
  onOpenWeekly: () => void;
  onOpenFinalCheck?: () => void;
  onOpenPrivacy: () => void;
}) {
  const hasAnyData = profile.morningCount > 0 || profile.afternoonCount > 0;

  let peakHeadline = 'Still learning';
  let insight = 'Log a few morning and afternoon check-ins to see when your mind feels sharpest.';
  if (profile.morningAvg !== null && profile.afternoonAvg !== null) {
    const diff = profile.morningAvg - profile.afternoonAvg;
    if (Math.abs(diff) < 0.5) {
      peakHeadline = 'Balanced day';
      insight = 'Your morning and afternoon energy stay close. Either window works well for focused work.';
    } else if (diff > 0) {
      peakHeadline = '09:00 – 12:00';
      insight = 'Your mental energy averages higher in the morning. Save demanding work for that window.';
    } else {
      peakHeadline = '14:00 – 17:00';
      insight = 'Your mental energy averages higher in the afternoon. Save demanding work for that window.';
    }
  } else if (hasAnyData) {
    peakHeadline = 'Building pattern';
    insight = 'Keep checking in across both parts of the day to compare morning and afternoon energy.';
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Energy profile</Text>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Your strongest window</Text>
        <Text style={styles.heroPeak}>{peakHeadline}</Text>
        <Text style={styles.heroInsight}>{insight}</Text>

        <View style={styles.meters}>
          <WindowMeter
            title="Morning"
            windowRange="09:00 – 12:00"
            avg={profile.morningAvg}
            count={profile.morningCount}
            barColor={color.sodium}
          />
          <WindowMeter
            title="Afternoon"
            windowRange="14:00 – 17:00"
            avg={profile.afternoonAvg}
            count={profile.afternoonCount}
            barColor={color.potassium}
          />
        </View>
      </View>

      <Button label="Open weekly pattern" accent="potassium" onPress={onOpenWeekly} />

      {showFinalCheckPrompt && onOpenFinalCheck ? (
        <View style={styles.promptCard}>
          <Text style={styles.promptTitle}>Ready to wrap up?</Text>
          <Text style={styles.promptBody}>Complete your final check-in and share a short note on how ionie worked for you.</Text>
          <Button label="Start final check-in" accent="barium" onPress={onOpenFinalCheck} />
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Account and privacy"
        onPress={onOpenPrivacy}
        style={styles.linkRow}
      >
        <Text style={styles.linkText}>Account &amp; privacy</Text>
        <Text accessibilityElementsHidden style={styles.linkChevron}>›</Text>
      </Pressable>
    </View>
  );
}

const heroShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
  },
  android: { elevation: 6 },
  default: {
    boxShadow: '0 18px 40px rgba(59, 40, 23, 0.16)',
  },
});

const cardShadow = Platform.select({
  ios: {
    shadowColor: color.carbon,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  android: { elevation: 2 },
  default: {
    boxShadow: '0 4px 16px rgba(59, 40, 23, 0.06)',
  },
});

const styles = StyleSheet.create({
  container: { gap: 18 },
  header: { gap: 4 },
  title: {
    fontFamily: font.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: color.carbon,
  },
  heroCard: {
    backgroundColor: color.carbonDeep,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255, 248, 231, 0.12)',
    padding: 22,
    gap: 14,
    ...heroShadow,
  },
  heroLabel: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.sand,
  },
  heroPeak: {
    fontFamily: font.display,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: color.cosmicLatte,
    fontVariant: ['tabular-nums'],
    marginTop: -6,
  },
  heroInsight: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.sand,
  },
  meters: {
    gap: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 248, 231, 0.14)',
  },
  meterBlock: {
    gap: 8,
  },
  meterHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  meterTitleGroup: {
    gap: 2,
    flex: 1,
  },
  meterTitle: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 21,
    color: color.cosmicLatte,
  },
  meterMeta: {
    fontFamily: font.text,
    fontSize: 13,
    lineHeight: 18,
    color: color.sand,
    fontVariant: ['tabular-nums'],
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  scoreValue: {
    fontFamily: font.displayBold,
    fontSize: 24,
    lineHeight: 28,
    color: color.sodium,
    fontVariant: ['tabular-nums'],
  },
  scoreScale: {
    fontFamily: font.textBold,
    fontSize: 13,
    lineHeight: 18,
    color: color.sand,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255, 248, 231, 0.12)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
    borderCurve: 'continuous',
  },
  promptCard: {
    backgroundColor: color.bariumTint,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.bariumLip,
    padding: spacing.screenX,
    gap: 12,
  },
  promptTitle: {
    fontFamily: font.textBold,
    fontSize: 18,
    lineHeight: 24,
    color: color.carbon,
  },
  promptBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 21,
    color: color.carbon,
  },
  linkRow: {
    minHeight: 52,
    backgroundColor: color.white,
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...cardShadow,
  },
  linkText: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  linkChevron: {
    fontFamily: font.displayBold,
    fontSize: 22,
    lineHeight: 24,
    color: color.regolith,
  },
});
