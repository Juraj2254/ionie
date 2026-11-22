import { MOTION, color, font, shape, spacing } from '@ionie/ui-tokens';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Button } from '@/components/Button';
import type { SummaryApiResult } from './api';

/**
 * Tactile destructive button matching Button.tsx geometry (50 px height, 16 px
 * squircle, 4 px static lip, Reanimated .get()/.set()) with WCAG AA contrast
 * (white text on strontium).
 */
function DestructiveButton({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const reduced = useReducedMotion();
  const press = useSharedValue(0);

  const faceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.get() * MOTION.LIP_PX }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    press.set(reduced ? 1 : withTiming(1, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePressOut = () => {
    press.set(reduced ? 0 : withTiming(0, { duration: MOTION.PRESS_MS, easing: Easing.linear }));
  };

  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <View style={styles.btnWrapper}>
      {!disabled ? <View pointerEvents="none" style={styles.btnLip} /> : null}
      <Animated.View style={faceAnimatedStyle}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !!disabled }}
          disabled={disabled}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.btnFace, disabled ? styles.btnDisabledFace : styles.btnActiveFace]}
        >
          <Text style={[styles.btnLabel, { color: disabled ? color.regolith : color.white }]}>{label}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

/**
 * Account & privacy view with explicit permanent account deletion.
 *
 * Safety rule: NEVER use an Undo toast for account deletion. Require an explicit
 * two-step confirmation (checkbox + typing DELETE) before calling DELETE /api/me/account.
 */
export function AccountPrivacyView({
  onDeleteAccount,
  onAccountDeleted,
  onSignOut,
  onBack,
}: {
  onDeleteAccount: () => Promise<SummaryApiResult<{ ok: true }>>;
  onAccountDeleted: () => void;
  onSignOut?: () => void;
  onBack: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [understood, setUnderstood] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const readyToDelete = understood && confirmText.trim().toUpperCase() === 'DELETE' && !deleting;

  const handleDelete = async () => {
    if (!readyToDelete) return;
    setErrorMessage(null);
    setDeleting(true);
    const result = await onDeleteAccount();
    setDeleting(false);

    if (result.ok) {
      onAccountDeleted();
    } else if (result.code === 'network') {
      setErrorMessage('Could not reach the server. Check your connection and try again.');
    } else {
      setErrorMessage('Account deletion is temporarily unavailable. Please try again later or contact support.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Account &amp; privacy</Text>
        <Text style={styles.subtitle}>Your data is stored in the EU and only visible to your account.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What ionie stores</Text>
        <Text style={styles.cardBody}>
          Your e-mail address for sign-in, your energy check-ins, daily tasks, recommended focus slots, and feedback. Your data is never sold or shared with advertisers.
        </Text>
        {onSignOut ? (
          <Button label="Sign out" variant="secondary" onPress={onSignOut} />
        ) : null}
      </View>

      <View style={styles.dangerCard}>
        <Text style={styles.cardTitle}>Delete account</Text>
        <Text style={styles.cardBody}>
          Deleting your account permanently removes your profile, check-ins, and saved answers. This cannot be undone.
        </Text>

        {!confirmOpen ? (
          <DestructiveButton
            label="Delete account"
            onPress={() => {
              setConfirmOpen(true);
              setErrorMessage(null);
            }}
          />
        ) : (
          <View style={styles.confirmBox}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: understood }}
              accessibilityLabel="I understand this permanently deletes my account and all saved data"
              onPress={() => setUnderstood((prev) => !prev)}
              style={styles.checkboxRow}
            >
              <View style={[styles.checkboxBox, understood && styles.checkboxChecked]}>
                {understood ? <Text style={styles.checkboxMark}>✓</Text> : null}
              </View>
              <Text style={styles.checkboxLabel}>
                I understand this permanently deletes my account and all saved data.
              </Text>
            </Pressable>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Type DELETE to confirm</Text>
              <TextInput
                accessibilityLabel="Type DELETE to confirm account deletion"
                value={confirmText}
                onChangeText={setConfirmText}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="DELETE"
                placeholderTextColor={color.regolith}
                style={styles.input}
              />
            </View>

            {errorMessage ? (
              <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <DestructiveButton
              label={deleting ? 'Deleting...' : 'Permanently delete account'}
              disabled={!readyToDelete}
              onPress={() => void handleDelete()}
            />
            <Button
              label="Cancel"
              variant="secondary"
              disabled={deleting}
              onPress={() => {
                setConfirmOpen(false);
                setUnderstood(false);
                setConfirmText('');
                setErrorMessage(null);
              }}
            />
          </View>
        )}
      </View>

      <Button label="Back" variant="secondary" disabled={deleting} onPress={onBack} />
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
  card: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    padding: spacing.screenX,
    gap: 8,
  },
  dangerCard: {
    backgroundColor: color.white,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.strontium,
    padding: spacing.screenX,
    gap: 14,
  },
  cardTitle: {
    fontFamily: font.textBold,
    fontSize: 18,
    lineHeight: 24,
    color: color.carbon,
  },
  cardBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.regolith,
  },
  confirmBox: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingTop: 14,
    gap: 14,
  },
  checkboxRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.carbon,
    backgroundColor: color.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: color.strontium,
    borderColor: color.strontium,
  },
  checkboxMark: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.white,
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.carbon,
  },
  inputGroup: { gap: 6 },
  inputLabel: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.carbon,
  },
  input: {
    minHeight: 48,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    backgroundColor: color.cosmicLatte,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: font.textBold,
    fontSize: 16,
    color: color.carbon,
  },
  errorBox: {
    backgroundColor: color.strontiumTint,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.strontium,
    padding: 12,
  },
  errorText: {
    fontFamily: font.textBold,
    fontSize: 14,
    lineHeight: 20,
    color: color.carbon,
  },
  btnWrapper: {
    paddingBottom: MOTION.LIP_PX,
  },
  btnLip: {
    position: 'absolute',
    top: MOTION.LIP_PX,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    backgroundColor: color.strontiumLip,
  },
  btnFace: {
    minHeight: spacing.buttonHeight,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 12,
  },
  btnActiveFace: {
    backgroundColor: color.strontium,
  },
  btnDisabledFace: {
    backgroundColor: color.disabledSurface,
  },
  btnLabel: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
});
