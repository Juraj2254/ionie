import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';

/**
 * C5 · Complete state.
 * Shown after final check-in and feedback are saved. Calm, no gamification or rewards.
 */
export function CompleteStateView({
  onOpenProfile,
  onOpenWeekly,
  onOpenPrivacy,
}: {
  onOpenProfile: () => void;
  onOpenWeekly: () => void;
  onOpenPrivacy: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <Text accessibilityRole="header" style={styles.title}>You&apos;re all done</Text>
        <Text style={styles.body}>
          Thank you for tracking your energy with ionie. Your energy profile and weekly patterns remain available whenever you want to review them.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button label="View weekly pattern" accent="potassium" onPress={onOpenWeekly} />
        <Button label="Back to energy profile" variant="secondary" onPress={onOpenProfile} />
        <Button label="Account & privacy" variant="secondary" onPress={onOpenPrivacy} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  heroCard: {
    backgroundColor: color.bariumTint,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.bariumLip,
    padding: 20,
    gap: 10,
  },
  title: {
    fontFamily: font.displayBold,
    fontSize: 28,
    lineHeight: 34,
    color: color.carbon,
  },
  body: {
    fontFamily: font.text,
    fontSize: 16,
    lineHeight: 24,
    color: color.carbon,
  },
  actions: { gap: spacing.gap },
});
