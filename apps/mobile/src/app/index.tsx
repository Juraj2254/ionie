import { CheckInRequest } from '@ionie/contracts';
import { color, font, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { EnergyScale } from '@/components/EnergyScale';

/**
 * FR2 energy check-in. Wired to POST /api/me/check-ins once sign-in lands in Wave 1.
 * See docs/developer-guide.md §3.
 */
export default function CheckIn() {
  const [cognitive, setCognitive] = useState<number | null>(null);
  const [physical, setPhysical] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const save = () => {
    const parsed = CheckInRequest.safeParse({ cognitive, physical, localHour: new Date().getHours(), source: 'manual' });
    setSaved(parsed.success);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>How&apos;s your energy?</Text>
        <EnergyScale label="Mental energy" value={cognitive} onChange={(v) => { setCognitive(v); setSaved(false); }} />
        <EnergyScale label="Physical energy" value={physical} onChange={(v) => { setPhysical(v); setSaved(false); }} />
        <Button label={saved ? 'Saved' : 'Save'} disabled={cognitive === null || physical === null || saved} onPress={save} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.cosmicLatte },
  content: { padding: spacing.screenX, gap: 28, maxWidth: 480, width: '100%', alignSelf: 'center' },
  title: { fontFamily: font.displayBold, fontSize: 25, lineHeight: 31, color: color.carbon },
});
