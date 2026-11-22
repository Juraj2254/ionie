import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Button } from '@/components/Button';
import { OnboardingShell } from '@/components/OnboardingShell';
import { Skeleton } from '@/components/Skeleton';
import {
  ApiCallError,
  fetchOnboardingStatus,
  getPendingEmail,
  requestAuthCode,
  trackOnboardingEvent,
  verifyAuthCode,
} from '@/services/auth';

const CODE_LENGTH = 6;
const DIGITS = [0, 1, 2, 3, 4, 5] as const;

const CODE_PROGRESS = {
  emailVerified: false,
  consentGranted: false,
  demographicsAnswered: 0,
  who5Answered: 0,
} as const;

/**
 * A2: One-time code verification (P1 one-tap OTP autofill + E1 shake recovery).
 * Never optimistic: waits for server verification before advancing.
 */
export default function CodeScreen() {
  const email = getPendingEmail();
  const reduced = useReducedMotion();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const submittingRef = useRef(false);

  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const shakeX = useSharedValue(0);

  const boxesAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.get() }],
  }));

  useEffect(() => {
    trackOnboardingEvent('onboarding_step_viewed', { step: 'code' });
  }, []);

  const triggerShake = () => {
    if (reduced) return;
    const step = { duration: 40, easing: Easing.linear };
    shakeX.set(
      withSequence(
        withTiming(-6, step),
        withTiming(6, step),
        withTiming(-6, step),
        withTiming(6, step),
        withTiming(-4, step),
        withTiming(0, step),
      ),
    );
  };

  const verify = async (candidate: string) => {
    if (!email) {
      router.replace('/(onboarding)/email');
      return;
    }
    if (candidate.length !== CODE_LENGTH || submittingRef.current) return;
    submittingRef.current = true;
    setVerifying(true);
    setErrorText(null);
    setResendNotice(null);

    try {
      await verifyAuthCode(email, candidate);
      setVerified(true);
      trackOnboardingEvent('app_open', {});
      trackOnboardingEvent('onboarding_started', {});

      const status = await fetchOnboardingStatus();
      if (status.nextSection === 'complete') {
        router.replace('/');
      } else if (status.nextSection === 'who5') {
        router.replace({ pathname: '/(onboarding)/wellbeing', params: { resumed: '1' } });
      } else if (status.nextSection === 'demographics') {
        router.replace('/(onboarding)/about');
      } else {
        router.replace('/(onboarding)/consent');
      }
    } catch (err) {
      setVerified(false);
      triggerShake();
      if (err instanceof ApiCallError && err.code === 'rate_limited') {
        setErrorText('Too many attempts. Wait a minute, then send a new code.');
      } else if (err instanceof ApiCallError && (err.code === 'network' || err.code === 'unavailable')) {
        setErrorText('Could not verify right now. Check your connection and try again.');
      } else {
        setErrorText('Wrong or expired code. Check the digits or send a new one.');
      }
    } finally {
      submittingRef.current = false;
      setVerifying(false);
    }
  };

  const handleCodeChange = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(cleaned);
    setErrorText(null);
    // P1: auto-submit immediately when iOS QuickType or paste populates all 6 digits.
    if (cleaned.length === CODE_LENGTH) {
      void verify(cleaned);
    }
  };

  const handleResend = async () => {
    if (!email || resending) return;
    setResending(true);
    setErrorText(null);
    setResendNotice(null);
    try {
      await requestAuthCode(email);
      setCode('');
      setResendNotice('New code sent. Check your inbox.');
    } catch (err) {
      if (err instanceof ApiCallError && err.code === 'rate_limited') {
        setErrorText('Wait a minute before requesting another code.');
      } else {
        setErrorText('Could not send a new code right now.');
      }
    } finally {
      setResending(false);
    }
  };

  if (verifying && !verified) {
    return <Skeleton variant="generic" />;
  }

  return (
    <OnboardingShell
      progress={CODE_PROGRESS}
      title="Enter your code"
      bubble={email ? `Sent to ${email}` : 'Check your inbox for 6 digits.'}
      onBack={() => router.replace('/(onboarding)/email')}
      footer={
        <>
          <Button
            label="Verify"
            accent="xenon"
            disabled={code.length !== CODE_LENGTH || verifying}
            onPress={() => {
              void verify(code);
            }}
          />
          <Button
            label={resending ? 'Sending…' : 'Send new code'}
            variant="secondary"
            disabled={resending || !email}
            onPress={() => {
              void handleResend();
            }}
          />
        </>
      }
    >
      <View style={styles.otpContainer}>
        <Pressable
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onPress={() => inputRef.current?.focus()}
          style={styles.boxesPressable}
        >
          <Animated.View style={[styles.boxRow, boxesAnimatedStyle]}>
            {DIGITS.map((idx) => {
              const digit = code[idx] ?? '';
              const active = idx === code.length && !verified;
              return (
                <View
                  key={idx}
                  style={[
                    styles.digitBox,
                    active && styles.digitBoxActive,
                    verified && styles.digitBoxVerified,
                    !!errorText && styles.digitBoxError,
                  ]}
                >
                  <Text style={styles.digitText}>{digit}</Text>
                </View>
              );
            })}
          </Animated.View>
        </Pressable>

        <TextInput
          ref={inputRef}
          accessibilityLabel="One-time code"
          autoComplete="one-time-code"
          autoFocus
          caretHidden
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          textContentType="oneTimeCode"
          value={code}
          onChangeText={handleCodeChange}
          style={styles.hiddenInput}
        />
      </View>

      {verified ? (
        <View accessibilityLiveRegion="polite" style={styles.verifiedPill}>
          <Text style={styles.verifiedText}>Code verified</Text>
        </View>
      ) : null}

      {resendNotice ? (
        <View accessibilityLiveRegion="polite" style={styles.noticePill}>
          <Text style={styles.noticeText}>{resendNotice}</Text>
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
  otpContainer: {
    position: 'relative',
    paddingVertical: 8,
  },
  boxesPressable: {
    minHeight: 60,
    justifyContent: 'center',
  },
  boxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  digitBox: {
    flex: 1,
    minHeight: 56,
    minWidth: 44,
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitBoxActive: {
    borderColor: color.xenon,
    backgroundColor: color.xenonTint,
  },
  digitBoxVerified: {
    borderColor: color.bariumLip,
    backgroundColor: color.bariumTint,
  },
  digitBoxError: {
    borderColor: color.strontium,
    backgroundColor: color.strontiumTint,
  },
  digitText: {
    fontFamily: font.displayBold,
    fontSize: 26,
    lineHeight: 30,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.02,
    fontSize: 24,
  },
  verifiedPill: {
    alignSelf: 'flex-start',
    backgroundColor: color.bariumTint,
    borderWidth: 2,
    borderColor: color.bariumLip,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  verifiedText: {
    fontFamily: font.textBold,
    fontSize: 15,
    color: color.bariumDarkLip,
  },
  noticePill: {
    backgroundColor: color.xenonTint,
    borderWidth: 2,
    borderColor: color.xenon,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    padding: 12,
  },
  noticeText: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 20,
    color: color.carbon,
  },
  errorBox: {
    backgroundColor: color.strontiumTint,
    borderWidth: 2,
    borderColor: color.strontium,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    padding: spacing.gap,
  },
  errorText: {
    fontFamily: font.textBold,
    fontSize: 15,
    lineHeight: 20,
    color: color.strontiumLip,
  },
});
