/**
 * Onboarding research item text and version metadata.
 *
 * STATUS: DRAFTS PENDING INSTRUMENT FREEZE (Juraj, 22 Nov 2026, 20:00).
 * Replace only with the verbatim Croatian strings handed over at freeze.
 * Never show internal research jargon in any user-facing title, button,
 * bubble or accessibility label (docs/developer-guide.md §1 rule 13).
 */

export const ONBOARDING_TEXT_VERSIONS = {
  consent: 'draft-v1',
  demographics: 'draft-v1',
  wellbeing: 'draft-v1',
} as const;

export const CONSENT_COPY = {
  /** Croatian draft summary pending freeze. */
  summary:
    'ionie prikuplja vaše dnevne unose energije, kratke odgovore o raspoloženju i podatke o korištenju aplikacije radi unaprjeđenja preporuka radnog vremena.',
  /** Croatian draft full details pending freeze. */
  fullText:
    'Vaši podaci pohranjuju se u Europskoj uniji (Frankfurt) i dostupni su samo vašem računu. Podaci o raspoloženju obrađuju se isključivo uz vašu izričitu privolu. Sudjelovanje je dobrovoljno i možete odustati u bilo kojem trenutku brisanjem računa. Aplikacija ne pruža medicinske savjete ni dijagnoze.',
  adultCheckboxLabel: 'Potvrđujem da imam 18 ili više godina.',
  consentCheckboxLabel: 'Pročitao/la sam informacije i dajem izričitu privolu za obradu podataka.',
} as const;

export type DemographicOption = {
  value: string;
  label: string;
};

export type DemographicItem = {
  itemId: string;
  itemCode: string;
  prompt: string;
  options: readonly DemographicOption[];
};

/** Croatian draft demographic items (3 one-question steps per P6). */
export const DEMOGRAPHIC_ITEMS: readonly [DemographicItem, DemographicItem, DemographicItem] = [
  {
    itemId: 'demo_age',
    itemCode: 'DEMO_AGE',
    prompt: 'Kojoj dobnoj skupini pripadate?',
    options: [
      { value: '18_21', label: '18 – 21 godina' },
      { value: '22_25', label: '22 – 25 godina' },
      { value: '26_28', label: '26 – 28 godina' },
      { value: '29_plus', label: '29 ili više godina' },
    ],
  },
  {
    itemId: 'demo_role',
    itemCode: 'DEMO_ROLE',
    prompt: 'Što najbolje opisuje vaš trenutni status?',
    options: [
      { value: 'student', label: 'Student / studentica' },
      { value: 'junior', label: 'Početak karijere / junior' },
      { value: 'professional', label: 'Zaposlen/a (iskusniji/a)' },
      { value: 'other', label: 'Drugo' },
    ],
  },
  {
    itemId: 'demo_schedule',
    itemCode: 'DEMO_SCHEDULE',
    prompt: 'Kakav je najčešće vaš dnevni raspored?',
    options: [
      { value: 'fixed', label: 'Fiksno radno vrijeme' },
      { value: 'flexible', label: 'Fleksibilan raspored' },
      { value: 'shifts', label: 'Smjenski ili promjenjiv rad' },
      { value: 'study_work', label: 'Kombinacija studija i posla' },
    ],
  },
] as const;

export type WellbeingItem = {
  itemId: string;
  itemCode: string;
  prompt: string;
};

/**
 * Croatian draft well-being items (5 one-item screens, 0–5 scale).
 * Pending Juraj's verified Croatian freeze text (22 Nov 2026, 20:00).
 */
export const WELLBEING_ITEMS: readonly [
  WellbeingItem,
  WellbeingItem,
  WellbeingItem,
  WellbeingItem,
  WellbeingItem,
] = [
  {
    itemId: 'wb_1',
    itemCode: 'WB_01',
    prompt: 'U posljednja dva tjedna osjećao/la sam se vedro i dobro raspoloženo.',
  },
  {
    itemId: 'wb_2',
    itemCode: 'WB_02',
    prompt: 'U posljednja dva tjedna osjećao/la sam se smireno i opušteno.',
  },
  {
    itemId: 'wb_3',
    itemCode: 'WB_03',
    prompt: 'U posljednja dva tjedna osjećao/la sam se aktivno i puno energije.',
  },
  {
    itemId: 'wb_4',
    itemCode: 'WB_04',
    prompt: 'U posljednja dva tjedna budio/la sam se svjež/a i odmoran/na.',
  },
  {
    itemId: 'wb_5',
    itemCode: 'WB_05',
    prompt: 'U posljednja dva tjedna moj svakodnevni život bio je ispunjen stvarima koje me zanimaju.',
  },
] as const;

export type WellbeingOption = {
  value: 0 | 1 | 2 | 3 | 4 | 5;
  label: string;
};

/** 0–5 Croatian response scale, ordered 5 down to 0 per standard form layout. */
export const WELLBEING_OPTIONS: readonly WellbeingOption[] = [
  { value: 5, label: 'Cijelo vrijeme' },
  { value: 4, label: 'Većinu vremena' },
  { value: 3, label: 'Više od polovice vremena' },
  { value: 2, label: 'Manje od polovice vremena' },
  { value: 1, label: 'Ponekad' },
  { value: 0, label: 'Nikada' },
] as const;
