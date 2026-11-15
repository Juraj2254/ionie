import { color, font, shape, touch } from '@ionie/ui-tokens';
import { Pressable, StyleSheet, Text } from 'react-native';

/** Primary 3D button: sodium face, darker lip, carbon text (contrast 8.1:1). */
export function Button({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, disabled ? styles.disabled : styles.enabled, pressed && !disabled && styles.pressed]}
    >
      <Text style={[styles.label, disabled && { color: color.regolith }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: touch.min + 6, borderRadius: shape.radius, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  enabled: { backgroundColor: color.sodium, borderBottomWidth: shape.lip, borderBottomColor: color.sodiumLip },
  disabled: { backgroundColor: color.stardust, borderBottomWidth: shape.lip, borderBottomColor: color.stardust },
  pressed: { borderBottomWidth: 0, transform: [{ translateY: shape.lip }] },
  label: { fontFamily: font.textBold, fontSize: 18, color: color.carbon },
});
