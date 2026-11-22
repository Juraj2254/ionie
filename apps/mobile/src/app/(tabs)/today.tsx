import { DailyHome } from '@/features/daily/DailyHome';
import { getAccessToken, getApiUrl } from '@/services/auth';

/** Today tab (H1 Home + B2–B5 daily loop) wired to the shared auth session. */
export default function TodayTabScreen() {
  const token = getAccessToken();
  return <DailyHome apiConfig={token ? { apiUrl: getApiUrl(), token } : null} />;
}
