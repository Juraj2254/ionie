import { Redirect } from 'expo-router';
import { getAccessToken } from '@/services/auth';

/**
 * Root entry: signed-in users go to Today; signed-out users start at e-mail sign-in (A1).
 * See docs/product/onboarding-research-flow.md §2.
 */
export default function Index() {
  return getAccessToken() ? <Redirect href="/(tabs)/today" /> : <Redirect href="/(onboarding)/email" />;
}
