import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { OnboardingShell } from '@/components/OnboardingShell';
import { Skeleton } from '@/components/Skeleton';
import { CONSENT_COPY, ONBOARDING_TEXT_VERSIONS } from '@/constants/onboarding-copy';
import { ApiCallError, submitConsent, trackOnboardingEvent } from '@/services/auth';

const CONSENT_PROGRESS = {
  emailVerified: true,
  consentGranted: false,
  demographicsAnswered: 0,
  who5Answered: 0,
} as const;

function ConsentCheckbox({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityLanguage="hr"
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={[styles.checkboxRow, checked && styles.checkboxRowChecked]}
    >
      <View
        accessibilityElementsHidden
        style={[styles.checkboxBox, checked && styles.checkboxBoxChecked]}
      >
        {checked ? <Text style={styles.checkboxMark}>✓</Text> : null}
      </View>
      <Text accessibilityLanguage="hr" style={styles.checkboxLabel}>{label}</Text>
    </Pressable>
  );
}

/**
 * A3: Eligibility (18+) & explicit consent.
 * Nothing is preselected. Never optimistic: saves to POST /api/me/consent first.
 */
export default function ConsentScreen() {
  const [isAdult, setIsAdult] = useState(false);
  const [granted, setGranted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    trackOnboardingEvent('onboarding_step_viewed', { step: 'consent' });
  }, []);

  const canContinue = isAdult && granted && !saving;

  const handleSave = async () => {
    if (!canContinue) return;
    setSaving(true);
    setErrorText(null);
    try {
      await submitConsent({
        textVersion: ONBOARDING_TEXT_VERSIONS.consent,
        granted: true,
        isAdult: true,
      });
      trackOnboardingEvent('consent_saved', {});
      router.replace('/(onboarding)/about');
    } catch (err) {
      const code = err instanceof ApiCallError ? err.code : 'unknown';
      trackOnboardingEvent('save_failed', { section: 'consent', error: code });
      setErrorText('Could not save right now. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (saving) {
    return <Skeleton variant="generic" />;
  }

  return (
    <OnboardingShell
      progress={CONSENT_PROGRESS}
      title="Before we start"
      bubble="Confirm your age and data consent."
      onBack={() => router.replace('/(onboarding)/code')}
      footer={
        <Button
          label={errorText ? 'Try again' : 'Continue'}
          accent="xenon"
          disabled={!canContinue}
          onPress={() => {
            void handleSave();
          }}
        />
      }
    >
      <View style={styles.card}>
        <Text accessibilityLanguage="hr" style={styles.summaryText}>{CONSENT_COPY.summary}</Text>
        {expanded ? <Text accessibilityLanguage="hr" style={styles.fullText}>{CONSENT_COPY.fullText}</Text> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((prev) => !prev)}
          style={styles.expandButton}
        >
          <Text style={styles.expandLabel}>{expanded ? 'Hide details' : 'Read full details'}</Text>
        </Pressable>
      </View>

      <View style={styles.checksGroup}>
        <ConsentCheckbox
          checked={isAdult}
          label={CONSENT_COPY.adultCheckboxLabel}
          onToggle={() => {
            setIsAdult((prev) => !prev);
            setErrorText(null);
          }}
        />
        <ConsentCheckbox
          checked={granted}
          label={CONSENT_COPY.consentCheckboxLabel}
          onToggle={() => {
            setGranted((prev) => !prev);
            setErrorText(null);
          }}
        />
      </View>

      {errorText ? (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorBox}>
          <Text style={styles.errorText}>{errorText}</Text>
        </View>
      ) : null}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    padding: spacing.screenX,
    gap: 12,
  },
  summaryText: {
    fontFamily: font.text,
    fontSize: 16,
    lineHeight: 23,
    color: color.carbon,
  },
  fullText: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.regolith,
  },
  expandButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  expandLabel: {
    fontFamily: font.textBold,
    fontSize: 15,
    color: color.xenon,
  },
  checksGroup: {
    gap: spacing.gap,
  },
  checkboxRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 14,
  },
  checkboxRowChecked: {
    backgroundColor: color.xenonTint,
    borderColor: color.xenon,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.regolith,
    backgroundColor: color.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    borderColor: color.xenon,
    backgroundColor: color.xenon,
  },
  checkboxMark: {
    fontFamily: font.textBold,
    fontSize: 14,
    color: color.white,
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: font.textBold,
    fontSize: 16,
    lineHeight: 22,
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
