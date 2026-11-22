import type { UsageTracker, WeeklySummaryDay, WeeklySummaryResponse } from '@ionie/contracts';
import { ENERGY_MAX, ENERGY_MIN } from '@ionie/contracts';
import { color, font, glow, shape, spacing } from '@ionie/ui-tokens';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function formatShortDate(isoDate: string): { weekday: string; dayMonth: string; spoken: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = WEEKDAYS[dt.getUTCDay()];
  const month = MONTHS[dt.getUTCMonth()];
  return {
    weekday,
    dayMonth: `${d} ${month}`,
    spoken: `${weekday}, ${d} ${month}`,
  };
}

function formatScore(value: number | null): string {
  return value === null ? '—' : value.toFixed(1);
}

function cellFill(value: number | null): string {
  if (value === null) return color.cosmicLatte;
  const idx = Math.min(ENERGY_MAX, Math.max(ENERGY_MIN, Math.round(value))) - 1;
  return glow[idx];
}

function HoneycombDayCard({ day, isLowest }: { day: WeeklySummaryDay; isLowest: boolean }) {
  const { weekday, dayMonth, spoken } = formatShortDate(day.date);
  const amText = day.morningAvg === null ? 'no morning check-in' : `morning ${formatScore(day.morningAvg)} of 7`;
  const pmText = day.afternoonAvg === null ? 'no afternoon check-in' : `afternoon ${formatScore(day.afternoonAvg)} of 7`;
  const lowestSuffix = isLowest ? ' Lowest energy day this week.' : '';

  return (
    <View
      accessible
      accessibilityLabel={`${spoken}: ${amText}, ${pmText}.${lowestSuffix}`}
      style={[styles.hexCard, isLowest && styles.hexCardLowest]}
    >
      <View style={styles.hexHeader}>
        <View>
          <Text style={styles.hexWeekday}>{weekday}</Text>
          <Text style={styles.hexDate}>{dayMonth}</Text>
        </View>
        {isLowest ? (
          <View style={styles.lowestBadge}>
            <Text style={styles.lowestBadgeText}>Lowest</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.hexCells}>
        <View style={[styles.slotCell, { backgroundColor: cellFill(day.morningAvg) }]}>
          <Text style={styles.slotLabel}>AM</Text>
          <Text style={styles.slotValue}>{formatScore(day.morningAvg)}</Text>
        </View>
        <View style={[styles.slotCell, { backgroundColor: cellFill(day.afternoonAvg) }]}>
          <Text style={styles.slotLabel}>PM</Text>
          <Text style={styles.slotValue}>{formatScore(day.afternoonAvg)}</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * C2 · Weekly pattern (FR8).
 * Honeycomb grid with printed tabular numbers (never colour alone) and explicit
 * lowest-energy days list. Emits `weekly_summary_opened` FR11 usage event.
 */
export function WeeklyHoneycombView({
  summary,
  selectedWeek,
  onSelectWeek,
  onBack,
  tracker,
}: {
  summary: WeeklySummaryResponse;
  selectedWeek: 1 | 2;
  onSelectWeek: (week: 1 | 2) => void;
  onBack: () => void;
  tracker?: UsageTracker | null;
}) {
  useEffect(() => {
    tracker?.track('weekly_summary_opened', { week: summary.week });
  }, [tracker, summary.week]);

  const lowestSet = new Set(summary.lowestEnergyDates);
  const lowestLabels = summary.lowestEnergyDates.map((d) => formatShortDate(d).spoken);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Weekly pattern</Text>
        <Text style={styles.subtitle}>Morning and afternoon mental energy on a 1 to 7 scale.</Text>
      </View>

      <View accessibilityRole="tablist" style={styles.weekTabs}>
        {([1, 2] as const).map((week) => {
          const active = selectedWeek === week;
          return (
            <Pressable
              key={week}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Week ${week}`}
              onPress={() => onSelectWeek(week)}
              style={[styles.weekTab, active && styles.weekTabActive]}
            >
              <Text style={[styles.weekTabText, active && styles.weekTabTextActive]}>
                Week {week}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.grid}>
        {summary.days.map((day) => (
          <HoneycombDayCard key={day.date} day={day} isLowest={lowestSet.has(day.date)} />
        ))}
      </View>

      <View style={styles.lowestCard}>
        <Text style={styles.lowestTitle}>Lowest-energy days</Text>
        <Text style={styles.lowestBody}>
          {lowestLabels.length > 0
            ? lowestLabels.join(', ')
            : 'No check-ins logged in this week yet.'}
        </Text>
      </View>

      <Button label="Back to energy profile" variant="secondary" onPress={onBack} />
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
  weekTabs: {
    flexDirection: 'row',
    gap: spacing.gap,
  },
  weekTab: {
    flex: 1,
    minHeight: 44,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    backgroundColor: color.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  weekTabActive: {
    backgroundColor: color.potassiumTint,
    borderColor: color.potassium,
  },
  weekTabText: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 20,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  weekTabTextActive: {
    color: color.carbon,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap,
  },
  hexCard: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 150,
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: 12,
    gap: 10,
  },
  hexCardLowest: {
    borderColor: color.potassium,
    backgroundColor: color.potassiumTint,
  },
  hexHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
  },
  hexWeekday: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 20,
    color: color.carbon,
  },
  hexDate: {
    fontFamily: font.text,
    fontSize: 13,
    lineHeight: 18,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  lowestBadge: {
    backgroundColor: color.potassium,
    borderRadius: 8,
    borderCurve: 'continuous',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  lowestBadgeText: {
    fontFamily: font.textBold,
    fontSize: 12,
    lineHeight: 16,
    color: color.white,
  },
  hexCells: {
    flexDirection: 'row',
    gap: 8,
  },
  slotCell: {
    flex: 1,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.stardust,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
  },
  slotLabel: {
    fontFamily: font.textBold,
    fontSize: 12,
    lineHeight: 16,
    color: color.regolith,
  },
  slotValue: {
    fontFamily: font.displayBold,
    fontSize: 18,
    lineHeight: 22,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  lowestCard: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: spacing.screenX,
    gap: 4,
  },
  lowestTitle: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  lowestBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 21,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
});
