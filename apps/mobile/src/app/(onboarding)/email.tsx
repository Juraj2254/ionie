import { AuthCodeRequest } from '@ionie/contracts';
import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { OnboardingShell } from '@/components/OnboardingShell';
import { Skeleton } from '@/components/Skeleton';
import {
  ApiCallError,
  getPendingEmail,
  requestAuthCode,
  setPendingEmail,
  trackOnboardingEvent,
} from '@/services/auth';

const EMAIL_PROGRESS = {
  emailVerified: false,
  consentGranted: false,
  demographicsAnswered: 0,
  who5Answered: 0,
} as const;

/**
 * A1: E-mail entry (FR1) + E7 connection / blocked-network recovery.
 * No welcome carousel, no optional steps.
 */
export default function EmailScreen() {
  const [email, setEmail] = useState(() => getPendingEmail());
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [networkBlocked, setNetworkBlocked] = useState(false);

  useEffect(() => {
    trackOnboardingEvent('onboarding_started', {});
    trackOnboardingEvent('onboarding_step_viewed', { step: 'email' });
  }, []);

  const isValid = AuthCodeRequest.safeParse({ email }).success;

  const submit = async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    setErrorText(null);
    setNetworkBlocked(false);
    try {
      await requestAuthCode(email);
      setPendingEmail(email);
      router.push('/(onboarding)/code');
    } catch (err) {
      if (err instanceof ApiCallError) {
        if (err.code === 'rate_limited') {
          setErrorText('Too many requests. Wait a minute and try again.');
        } else if (err.blockedByNetwork || err.code === 'unavailable' || err.code === 'network') {
          setNetworkBlocked(true);
        } else {
          setErrorText('Check your e-mail address and try again.');
        }
      } else {
        setNetworkBlocked(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitting) {
    return <Skeleton variant="generic" />;
  }

  return (
    <OnboardingShell
      hero
      progress={EMAIL_PROGRESS}
      title="Sign in with e-mail"
      bubble="We will send a 6-digit code."
      footer={
        <Button
          label={networkBlocked ? 'Try again' : 'Send code'}
          accent="xenon"
          disabled={!isValid}
          onPress={() => {
            void submit();
          }}
        />
      }
    >
      <View style={styles.fieldGroup}>
        <Text nativeID="email-label" style={styles.label}>
          E-mail address
        </Text>
        <TextInput
          accessibilityLabel="E-mail address"
          accessibilityLabelledBy="email-label"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="you@example.com"
          placeholderTextColor={color.regolith}
          returnKeyType="send"
          textContentType="emailAddress"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setErrorText(null);
            setNetworkBlocked(false);
          }}
          onSubmitEditing={() => {
            void submit();
          }}
          style={[styles.input, (errorText || networkBlocked) && styles.inputError]}
        />
      </View>

      {networkBlocked ? (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.recoveryCard}>
          <Text style={styles.recoveryTitle}>Can&apos;t reach ionie right now</Text>
          <Text style={styles.recoveryBody}>
            Check your connection or switch off restricted Wi-Fi, then try again.
          </Text>
        </View>
      ) : null}

      {errorText ? (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorBox}>
          <Text style={styles.errorText}>{errorText}</Text>
        </View>
      ) : null}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  input: {
    minHeight: spacing.buttonHeight,
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 12,
    fontFamily: font.text,
    fontSize: 17,
    lineHeight: 22,
    color: color.carbon,
  },
  inputError: {
    borderColor: color.strontium,
    backgroundColor: color.strontiumTint,
  },
  recoveryCard: {
    backgroundColor: color.sodiumTint,
    borderWidth: 2,
    borderColor: color.sodiumLip,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    padding: spacing.screenX,
    gap: 6,
  },
  recoveryTitle: {
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: color.carbon,
  },
  recoveryBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 21,
    color: color.carbon,
  },
  errorBox: {
    backgroundColor: color.strontiumTint,
    borderWidth: 2,
    borderColor: color.strontium,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    padding: 12,
  },
  errorText: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 20,
    color: color.strontiumLip,
  },
});
