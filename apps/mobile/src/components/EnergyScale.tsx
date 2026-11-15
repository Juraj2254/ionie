import { ENERGY_MAX, ENERGY_MIN } from '@ionie/contracts';
import { color, font, glow, touch } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const values = Array.from({ length: ENERGY_MAX - ENERGY_MIN + 1 }, (_, i) => ENERGY_MIN + i);

/** FZ2: one 1–7 energy row with described end points (PLAN O3). */
export function EnergyScale({ label, value, onChange }: { label: string; value: number | null; onChange: (value: number) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {values.map((v) => {
          const selected = v === value;
          return (
            <Pressable
              key={v}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} ${v} of ${ENERGY_MAX}`}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.selectionAsync();
                onChange(v);
              }}
              style={[styles.dot, { backgroundColor: glow[v - 1] }, selected && styles.selected, selected && v >= 6 && { transform: [{ scale: v === 7 ? 1.18 : 1.1 }] }]}
            >
              <Text style={styles.dotText}>{v}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.ends}>
        <Text style={styles.end}>Drained</Text>
        <Text style={styles.end}>Fully rested</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  label: { fontFamily: font.textBold, fontSize: 18, color: color.carbon },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  dot: { width: touch.min - 4, height: touch.min - 4, borderRadius: touch.min, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.stardust },
  selected: { borderColor: color.carbon, borderWidth: 3 },
  dotText: { fontFamily: font.textBold, fontSize: 16, color: color.carbon },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  end: { fontFamily: font.text, fontSize: 13, color: color.regolith },
});
