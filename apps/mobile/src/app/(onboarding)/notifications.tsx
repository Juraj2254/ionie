import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { OnboardingShell } from '@/components/OnboardingShell';
import { registerPushSubscription } from '@/services/auth';

type ReminderState = 'prompt' | 'enabled' | 'fallback';

function isIosSafariTab(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const standalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches;
  return isIos && !standalone;
}

function uint8ArrayFromBase64Url(base64Url: string): Uint8Array {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

function toBase64Url(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * A6: Notifications prompt (shown only after the first check-in) + E6 recovery.
 * Denial or iPhone browser tab never blocks using ionie.
 */
export default function NotificationsScreen() {
  const [state, setState] = useState<ReminderState>(() => (isIosSafariTab() ? 'fallback' : 'prompt'));
  const [working, setWorking] = useState(false);

  const handleEnable = async () => {
    if (working) return;
    setWorking(true);
    try {
      if (Platform.OS !== 'web' || typeof window === 'undefined' || !('Notification' in window)) {
        setState('fallback');
        return;
      }

      const permission = await window.Notification.requestPermission();
      if (permission !== 'granted') {
        setState('fallback');
        return;
      }

      const vapidKey = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY?.trim();
      if (vapidKey && 'serviceWorker' in window.navigator && 'PushManager' in window) {
        const reg = await window.navigator.serviceWorker.ready;
        const sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: uint8ArrayFromBase64Url(vapidKey) as BufferSource,
        });
        const p256dh = toBase64Url(sub.getKey('p256dh'));
        const auth = toBase64Url(sub.getKey('auth'));
        if (sub.endpoint && p256dh && auth) {
          await registerPushSubscription({ endpoint: sub.endpoint, p256dh, auth });
        }
      }

      setState('enabled');
    } catch {
      setState('fallback');
    } finally {
      setWorking(false);
    }
  };

  if (state === 'enabled') {
    return (
      <OnboardingShell
        title="Reminders are on"
        bubble="Two short pings at 10:00 and 16:00."
        footer={
          <Button
            label="Continue"
            accent="barium"
            onPress={() => router.replace('/')}
          />
        }
      >
        <View style={styles.infoCard}>
          <Text style={styles.timeRow}>10:00 · Morning check-in</Text>
          <Text style={styles.timeRow}>16:00 · Afternoon check-in</Text>
        </View>
      </OnboardingShell>
    );
  }

  if (state === 'fallback') {
    return (
      <OnboardingShell
        title="Reminders stay optional"
        bubble="You can still use ionie anytime."
        footer={
          <Button
            label="Continue"
            accent="sodium"
            onPress={() => router.replace('/')}
          />
        }
      >
        <View accessibilityLiveRegion="polite" style={styles.fallbackCard}>
          <Text style={styles.fallbackTitle}>On iPhone or with alerts off</Text>
          <Text style={styles.fallbackBody}>
            Add ionie to your Home Screen for push alerts. On key days, we also send a quick e-mail link at 10:00 and 16:00.
          </Text>
        </View>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      title="Daily check-in reminders"
      bubble="Just two short pings each day."
      footer={
        <>
          <Button
            label={working ? 'Enabling…' : 'Enable reminders'}
            accent="barium"
            disabled={working}
            onPress={() => {
              void handleEnable();
            }}
          />
          <Button
            label="Not now"
            variant="secondary"
            disabled={working}
            onPress={() => setState('fallback')}
          />
        </>
      }
    >
      <View style={styles.infoCard}>
        <Text style={styles.timeRow}>10:00 · Morning check-in</Text>
        <Text style={styles.timeRow}>16:00 · Afternoon check-in</Text>
        <Text style={styles.noteText}>Each check-in takes under 15 seconds. You can turn alerts off anytime.</Text>
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    padding: spacing.screenX,
    gap: 10,
  },
  timeRow: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
    fontVariant: ['tabular-nums'],
  },
  noteText: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 21,
    color: color.regolith,
    marginTop: 4,
  },
  fallbackCard: {
    backgroundColor: color.sodiumTint,
    borderWidth: 2,
    borderColor: color.sodiumLip,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    padding: spacing.screenX,
    gap: 8,
  },
  fallbackTitle: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
  },
  fallbackBody: {
    fontFamily: font.text,
    fontSize: 15,
    lineHeight: 22,
    color: color.carbon,
  },
});
