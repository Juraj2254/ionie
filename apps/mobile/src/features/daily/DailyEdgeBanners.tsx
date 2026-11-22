import { color, font, shape, spacing } from '@ionie/ui-tokens';
import type { SlotRuleId } from '@ionie/decisions';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import type { WindowCheckNotice } from './date';

/** E2: Offline / Save failed recovery banner with preserved draft and idempotent retry. */
export function OfflineDraftBanner({
  message,
  retrying,
  onRetry,
}: {
  message: string;
  retrying?: boolean;
  onRetry: () => void;
}) {
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.card, styles.offlineCard]}>
      <Text style={styles.title}>Saved on this phone</Text>
      <Text style={styles.body}>{message}</Text>
      <Button label={retrying ? 'Retrying…' : 'Try again'} accent="sodium" disabled={retrying} onPress={onRetry} />
    </View>
  );
}

/** E3: Outside window (before 08:00 / after 20:00) or 2nd entry in the same window. */
export function OutsideWindowBanner({ notice, onDismiss }: { notice: Exclude<WindowCheckNotice, null>; onDismiss?: () => void }) {
  const isOutside = notice === 'outside_window';
  const title = isOutside ? 'Saved outside daily hours' : 'Extra check-in saved';
  const body = isOutside
    ? 'Saved in your log. Check-ins between 08:00–12:59 and 13:00–19:59 shape your daily slot.'
    : 'Saved in your log. Your first check-in in each part of the day shapes your daily slot.';

  return (
    <View accessibilityRole="summary" style={[styles.card, styles.infoCard]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      {onDismiss ? <Button label="Got it" variant="secondary" onPress={onDismiss} /> : null}
    </View>
  );
}

/** E4: Tie (< 0.5 diff) or fewer than 2 check-ins in a window → Morning 09:00 – 12:00. */
export function SlotRuleNotice({ ruleId }: { ruleId: SlotRuleId }) {
  if (ruleId === 'higher_average') return null;

  const isTie = ruleId === 'tie';
  const title = isTie ? 'Morning and afternoon are close' : 'Still learning your rhythm';
  const body = isTie
    ? 'Your averages are within 0.5 points, so we suggest starting with 09:00 – 12:00.'
    : 'Log two morning and two afternoon check-ins to personalise your focus slot.';

  return (
    <View style={[styles.card, styles.ruleCard]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    padding: spacing.screenX,
    gap: 10,
  },
  offlineCard: {
    backgroundColor: color.sodiumTint,
    borderColor: color.sodiumLip,
  },
  infoCard: {
    backgroundColor: color.xenonTint,
    borderColor: color.xenon,
  },
  ruleCard: {
    backgroundColor: color.cosmicLatte,
    borderColor: color.stardust,
  },
  title: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  body: {
    fontFamily: font.text,
    fontSize: 14,
    lineHeight: 20,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
});
