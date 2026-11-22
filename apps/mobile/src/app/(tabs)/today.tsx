import { DailyHome } from '@/features/daily/DailyHome';

/**
 * Today tab (H1 Home + B2–B5 daily loop).
 * Auth token / API wiring is injected by the Wave 1 integration shell; until then
 * DailyHome runs interactively with the deterministic @ionie/decisions rules.
 */
export default function TodayTabScreen() {
  return <DailyHome />;
}
