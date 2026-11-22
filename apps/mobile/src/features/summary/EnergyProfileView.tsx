import type { EnergyProfileResponse } from '@ionie/contracts';
import { ENERGY_MAX, ENERGY_MIN } from '@ionie/contracts';
import { color, font, glow, shape, spacing } from '@ionie/ui-tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';

function formatAvg(avg: number | null): string {
  return avg === null ? '—' : avg.toFixed(1);
}

function glowForAvg(avg: number | null): string {
  if (avg === null) return color.cosmicLatte;
  const clamped = Math.min(ENERGY_MAX, Math.max(ENERGY_MIN, Math.round(avg)));
  return glow[clamped - 1];
}

function fillPercent(avg: number | null): `${number}%` {
  if (avg === null) return '0%';
  const pct = Math.round(((avg - ENERGY_MIN) / (ENERGY_MAX - ENERGY_MIN)) * 100);
  return `${Math.max(12, Math.min(100, pct))}%`;
}

function WindowCard({
  title,
  windowRange,
  avg,
  count,
}: {
  title: string;
  windowRange: string;
  avg: number | null;
  count: number;
}) {
  const countLabel = count === 1 ? '1 check-in' : `${count} check-ins`;
  const a11ySummary =
    avg === null
      ? `${title}, ${windowRange}. No check-ins yet.`
      : `${title}, ${windowRange}. Average mental energy ${formatAvg(avg)} out of ${ENERGY_MAX}, from ${countLabel}.`;

  return (
    <View accessible accessibilityLabel={a11ySummary} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleGroup}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardTime}>{windowRange}</Text>
        </View>
        <View style={[styles.scoreBadge, { backgroundColor: glowForAvg(avg) }]}>
          <Text style={styles.scoreValue}>{formatAvg(avg)}</Text>
          <Text style={styles.scoreScale}>/ 7</Text>
        </View>
      </View>

      <View accessibilityElementsHidden style={styles.barTrack}>
        <View style={[styles.barFill, { width: fillPercent(avg), backgroundColor: avg === null ? color.stardust : color.sodium }]} />
      </View>

      <Text style={styles.countText}>{countLabel}</Text>
    </View>
  );
}

/**
 * C1 · Energy profile (FR6).
 * Shows morning and afternoon cognitive energy averages from the user's own check-ins.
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

  let insight = 'Log a few morning and afternoon check-ins to see when your mind feels sharpest.';
  if (profile.morningAvg !== null && profile.afternoonAvg !== null) {
    const diff = profile.morningAvg - profile.afternoonAvg;
    if (Math.abs(diff) < 0.5) {
      insight = 'Your morning and afternoon energy stay close. Either window works well for focused work.';
    } else if (diff > 0) {
      insight = 'Your mental energy averages higher in the morning. Save demanding work for 09:00 – 12:00.';
    } else {
      insight = 'Your mental energy averages higher in the afternoon. Save demanding work for 14:00 – 17:00.';
    }
  } else if (hasAnyData) {
    insight = 'Keep checking in across both parts of the day to compare morning and afternoon energy.';
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Energy profile</Text>
        <Text style={styles.subtitle}>{insight}</Text>
      </View>

      <View style={styles.cards}>
        <WindowCard
          title="Morning"
          windowRange="09:00 – 12:00"
          avg={profile.morningAvg}
          count={profile.morningCount}
        />
        <WindowCard
          title="Afternoon"
          windowRange="14:00 – 17:00"
          avg={profile.afternoonAvg}
          count={profile.afternoonCount}
        />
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

const styles = StyleSheet.create({
  container: { gap: 20 },
  header: { gap: 6 },
  title: {
    fontFamily: font.displayBold,
    fontSize: 28,
    lineHeight: 34,
    color: color.carbon,
  },
  subtitle: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.regolith,
  },
  cards: { gap: spacing.gap },
  card: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: spacing.screenX,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitleGroup: { gap: 2, flex: 1 },
  cardTitle: {
    fontFamily: font.textBold,
    fontSize: 18,
    lineHeight: 24,
    color: color.carbon,
  },
  cardTime: {
    fontFamily: font.text,
    fontSize: 14,
    lineHeight: 20,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
  },
  scoreValue: {
    fontFamily: font.displayBold,
    fontSize: 24,
    lineHeight: 28,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  scoreScale: {
    fontFamily: font.text,
    fontSize: 13,
    lineHeight: 18,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    borderCurve: 'continuous',
    backgroundColor: color.cosmicLatte,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
    borderCurve: 'continuous',
  },
  countText: {
    fontFamily: font.text,
    fontSize: 13,
    lineHeight: 18,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  promptCard: {
    backgroundColor: color.bariumTint,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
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
    minHeight: 48,
    backgroundColor: color.white,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkText: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  linkChevron: {
    fontFamily: font.textBold,
    fontSize: 22,
    lineHeight: 24,
    color: color.regolith,
  },
});
