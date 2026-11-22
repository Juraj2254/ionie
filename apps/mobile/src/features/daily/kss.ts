/**
 * Croatian 1–9 sleepiness scale items (Commission Delegated Regulation (EU) 2021/1341, Annex I,
 * with feminine forms added; draft strings until Juraj's instrument freeze).
 *
 * UI rule: never show internal instrument names in any user-facing heading, label, or hint.
 */
export interface SleepinessOption {
  value: number;
  label: string;
}

export const SLEEPINESS_PROMPT = 'Koliko se budno ili pospano osjećaš sada?';

export const SLEEPINESS_OPTIONS: readonly SleepinessOption[] = [
  { value: 1, label: 'Izuzetno budan/budna' },
  { value: 2, label: 'Vrlo budan/budna' },
  { value: 3, label: 'Budan/budna' },
  { value: 4, label: 'Prilično budan/budna' },
  { value: 5, label: 'Ni budan/budna ni pospan/pospana' },
  { value: 6, label: 'Neki znakovi pospanosti' },
  { value: 7, label: 'Pospan/pospana, ali bez napora ostajem budan/budna' },
  { value: 8, label: 'Pospan/pospana, uz određeni napor ostajem budan/budna' },
  { value: 9, label: 'Vrlo pospan/pospana, uz velik napor ostajem budan/budna' },
] as const;
