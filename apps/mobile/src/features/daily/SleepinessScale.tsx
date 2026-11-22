import { color, font, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SLEEPINESS_OPTIONS, SLEEPINESS_PROMPT } from './kss';

/**
 * 1–9 Croatian sleepiness scale shown only on designated days (`asksKss(day)`).
 * Zero research jargon in titles or accessibility labels.
 */
export function SleepinessScale({
  value,
  disabled,
  onChange,
}: {
  value: number | null;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const selectedItem = SLEEPINESS_OPTIONS.find((item) => item.value === value) ?? null;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={SLEEPINESS_PROMPT}
      accessibilityLanguage="hr"
      style={[styles.group, disabled && styles.locked]}
    >
      <Text accessibilityLanguage="hr" style={styles.prompt}>{SLEEPINESS_PROMPT}</Text>
      <View style={styles.row}>
        {SLEEPINESS_OPTIONS.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: !!disabled }}
              accessibilityLabel={`${option.value} od 9, ${option.label}`}
              accessibilityLanguage="hr"
              disabled={disabled}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.selectionAsync();
                onChange(option.value);
              }}
              style={[styles.dot, selected && styles.dotSelected]}
            >
              <Text style={[styles.dotText, selected && styles.dotTextSelected]}>{option.value}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.ends}>
        <Text accessibilityLanguage="hr" style={styles.end}>1 · Izuzetno budan/budna</Text>
        <Text accessibilityLanguage="hr" style={styles.end}>9 · Vrlo pospan/pospana</Text>
      </View>
      {selectedItem ? (
        <View style={styles.selectedCaption}>
          <Text accessibilityLanguage="hr" style={styles.selectedText}>
            {selectedItem.value} — {selectedItem.label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 10,
  },
  locked: {
    opacity: 0.55,
  },
  prompt: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dot: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    backgroundColor: color.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotSelected: {
    backgroundColor: color.xenonTint,
    borderColor: color.xenon,
    borderWidth: 2.5,
  },
  dotText: {
    fontFamily: font.textBold,
    fontSize: 16,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  dotTextSelected: {
    color: color.xenonLip,
  },
  ends: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.gap,
    flexWrap: 'wrap',
  },
  end: {
    fontFamily: font.text,
    fontSize: 13,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  selectedCaption: {
    backgroundColor: color.white,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: color.stardust,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectedText: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
});
