import { router } from 'expo-router';
import { useEffect } from 'react';
import { Skeleton } from '@/components/Skeleton';
import { ApiCallError, clearSession, fetchOnboardingStatus, getAccessToken } from '@/services/auth';

/**
 * Root entry: derives the exact destination from the backend (onboarding-research-flow.md §2).
 * - Signed out -> /(onboarding)/email
 * - Signed in, incomplete onboarding -> first incomplete step (consent / about / wellbeing)
 * - Signed in, complete -> /(tabs)/today
 * - Expired or deleted account (401) -> clearSession() + /(onboarding)/email
 */
export default function Index() {
  useEffect(() => {
    let active = true;
    const resolve = async () => {
      if (!getAccessToken()) {
        router.replace('/(onboarding)/email');
        return;
      }
      try {
        const status = await fetchOnboardingStatus();
        if (!active) return;
        if (status.nextSection === 'consent') {
          router.replace('/(onboarding)/consent');
        } else if (status.nextSection === 'demographics') {
          router.replace('/(onboarding)/about');
        } else if (status.nextSection === 'who5') {
          router.replace('/(onboarding)/wellbeing');
        } else {
          router.replace('/(tabs)/today');
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiCallError && err.code === 'unauthorized') {
          clearSession();
          router.replace('/(onboarding)/email');
          return;
        }
        // Offline / transient network error with an existing session: let Today show offline recovery.
        router.replace('/(tabs)/today');
      }
    };
    void resolve();
    return () => {
      active = false;
    };
  }, []);

  return <Skeleton variant="generic" />;
}
