// Single source of truth for ionie screens and user flow.
// The Excalidraw board (src/board.js) and docs/product/screen-map.md (src/check-spec.mjs) are generated from it.
//
// Item kinds: text, btn (secondary Button), primary (primary Button), quote (research item box),
// load (skeleton / grid), toggle (checkbox / switch), field (TextField), row (scale or info row),
// banner (notification / alert card), tabs (bottom tab bar).
// Link kinds: next, back, system (automatic: time, push, e-mail), edge (edge case / failure).

export const lanes = [
  { id: 'A', title: 'A · Day 1 Onboarding', who: 'New participant · ~2 min (10 real units)' },
  { id: 'B', title: 'B · Daily Loop', who: 'Days 1–17 · 10:00 & 16:00 check-in (≤ 15 s)' },
  { id: 'C', title: 'C · Weekly & Pilot End', who: 'Days 7, 14 summary & Day 17 evening' },
  { id: 'E', title: 'E · Edge Cases & Failures', who: 'Auth, offline, window rules, tie, Jev boundary' },
  { id: 'F', title: 'F · System One (Jev) · offline', who: 'Proposed only (ADR 0011) · outside the pilot runtime · no participant data' },
]

export const statuses = {
  core: 'Core flow',
  v0: 'Pilot v1',
}

export const screens = [
  // ── A · Day 1 Onboarding ──────────────────────────────────────────
  {
    id: 'A1', lane: 'A', col: 0, title: 'E-mail', status: 'core', story: 1,
    note: 'Passwordless sign-in (FR1). No welcome carousel or optional steps.',
    items: [
      { kind: 'text', text: 'ionie', big: true },
      { kind: 'text', text: 'Setup · 0 of 10' },
      { kind: 'field', text: 'you@email.com' },
      { kind: 'primary', key: 'send', text: 'Send one-time code' },
    ],
  },
  {
    id: 'A2', lane: 'A', col: 1, title: 'One-time code', status: 'core', story: 2, back: true,
    note: 'Paste or autofill code. No puzzle or countdown timer.',
    items: [
      { kind: 'text', text: 'Setup · 1 of 10' },
      { kind: 'field', key: 'code', text: '6-digit code' },
      { kind: 'primary', key: 'verify', text: 'Verify and continue' },
      { kind: 'btn', key: 'resend', text: 'Resend code' },
    ],
  },
  {
    id: 'A3', lane: 'A', col: 2, title: '18+ & Consent', status: 'core', story: 3, back: true,
    note: 'Required before research answers. Nothing is preselected.',
    items: [
      { kind: 'text', text: 'Setup · 2 of 10' },
      { kind: 'quote', text: 'Consent summary (3 points)\nCroatian, verbatim — Juraj' },
      { kind: 'toggle', on: false, text: 'I am 18 or older' },
      { kind: 'toggle', on: false, text: 'I consent to pilot study' },
      { kind: 'primary', key: 'save', text: 'Save and continue' },
    ],
  },
  {
    id: 'A4', lane: 'A', col: 3, title: 'About you', status: 'core', story: 4, back: true,
    note: 'Three demographic items on one screen, saved in one transaction.',
    items: [
      { kind: 'text', text: 'Setup · 2 → 5 of 10' },
      { kind: 'quote', text: '3 demographic items\nCroatian, verbatim — Juraj' },
      { kind: 'row', text: '1. Age · 2. Role · 3. Hours' },
      { kind: 'primary', key: 'save', text: 'Save and continue' },
    ],
  },
  {
    id: 'A5', lane: 'A', col: 4, title: 'WHO-5 (T0)', status: 'core', story: 5, back: true,
    note: '5 screens (1 item per screen). Back edits local draft; append-only after save.',
    items: [
      { kind: 'text', text: '2 answers left (5 → 10 of 10)' },
      { kind: 'quote', text: 'WHO-5 item 1..5 (lang="hr")\nCroatian, verbatim — Juraj' },
      { kind: 'row', text: 'Scale:  0  ·  1  ·  2  ·  3  ·  4  ·  5' },
      { kind: 'primary', key: 'save', text: 'Save baseline' },
    ],
  },
  {
    id: 'A6', lane: 'A', col: 5, title: 'Notifications', status: 'v0',
    note: 'Asked only after the first check-in (B2). Denial never blocks use.',
    items: [
      { kind: 'text', text: 'Reminders at 10:00 & 16:00' },
      { kind: 'text', text: 'Two 15-second check-ins a day.' },
      { kind: 'primary', key: 'allow', text: 'Enable reminders' },
      { kind: 'btn', key: 'skip', text: 'Not now' },
    ],
  },

  // ── B · Daily Loop (Days 1–17) ────────────────────────────────────
  {
    id: 'B1', lane: 'B', col: 0, title: 'Reminder', status: 'core', story: 6,
    note: '10:00 morning and 16:00 afternoon reminders. E-mail link fallback on KSS days.',
    items: [
      { kind: 'text', text: 'Lock screen · 10:00 / 16:00' },
      { kind: 'banner', key: 'tap', text: 'ionie · How is your energy?\n15-second check-in' },
      { kind: 'row', key: 'email', text: 'Days 1–3 & 15–17: e-mail link' },
    ],
  },
  {
    id: 'B2', lane: 'B', col: 1, title: 'Check-in', status: 'core', story: 7, tabs: 'Today',
    note: 'Cognitive 1–7, physical 1–7, Karolinska 1–9 on days 1–3 and 15–17 (FR2).',
    items: [
      { kind: 'text', text: 'Energy check-in (≤ 15 s)' },
      { kind: 'row', key: 'window', text: 'Cognitive: 1 Drained ··· 7 Rested' },
      { kind: 'row', text: 'Physical:  1 Drained ··· 7 Rested' },
      { kind: 'quote', key: 'kss', text: 'Karolinska 1–9 (KSS days)\nCroatian, verbatim — Juraj' },
      { kind: 'primary', key: 'save', text: 'Save check-in' },
      { kind: 'tabs' },
    ],
  },
  {
    id: 'B3', lane: 'B', col: 2, title: 'Adherence', status: 'core', story: 8,
    note: 'First open next morning (Days 5–17). One tap, optional (FR7).',
    items: [
      { kind: 'text', text: 'Day 5–17 · First open' },
      { kind: 'quote', text: 'Did you use yesterday’s slot?\nCroatian, verbatim — Juraj' },
      { kind: 'primary', key: 'yes', text: 'Yes' },
      { kind: 'btn', key: 'partly', text: 'Partly' },
      { kind: 'btn', key: 'no', text: 'No / Skip' },
    ],
  },
  {
    id: 'B4', lane: 'B', col: 3, title: 'Today’s task', status: 'core', story: 9,
    note: 'First morning open on Days 4–17. Hidden on baseline Days 1–3 (FR4, FR12).',
    items: [
      { kind: 'text', text: 'Day 4–17 · Morning' },
      { kind: 'text', text: 'Most important task today' },
      { kind: 'field', text: 'One line (e.g. Q4 report)' },
      { kind: 'primary', key: 'save', text: 'See recommended slot' },
      { kind: 'btn', key: 'skip', text: 'Skip task' },
    ],
  },
  {
    id: 'B5', lane: 'B', col: 4, title: 'Recommended slot', status: 'core', story: 10, tabs: 'Today',
    note: 'Deterministic rule from morning vs afternoon cognitive averages (FR5, ADR 0008).',
    items: [
      { kind: 'text', text: 'Today’s slot', big: true },
      { kind: 'banner', text: 'Morning · 09:00 – 12:00' },
      { kind: 'row', text: 'Based on: AM 5.4 (6) vs PM 4.1 (5)\nRule: higher average (≥ 0.5)' },
      { kind: 'primary', key: 'done', text: 'Done' },
      { kind: 'btn', key: 'extra', text: '+ Extra check-in' },
      { kind: 'tabs' },
    ],
  },

  // ── C · Weekly & Pilot End ────────────────────────────────────────
  {
    id: 'C1', lane: 'C', col: 0, title: 'Energy profile', status: 'v0', tabs: 'Profile',
    note: 'Average cognitive energy per window from own check-ins (FR6).',
    items: [
      { kind: 'text', text: 'Your energy pattern' },
      { kind: 'row', text: 'Morning (08–13) · Avg 5.4 / 7' },
      { kind: 'row', text: 'Afternoon (13–20) · Avg 4.1 / 7' },
      { kind: 'primary', key: 'weekly', text: 'Open weekly summary' },
      { kind: 'tabs' },
    ],
  },
  {
    id: 'C2', lane: 'C', col: 1, title: 'Weekly summary', status: 'core', story: 11, back: true,
    note: 'Days 7 and 14. Honeycomb with numbers + lowest-energy days (FR8).',
    items: [
      { kind: 'text', text: 'Days 7 & 14 · Week pattern' },
      { kind: 'load', text: 'Honeycomb: Mon–Sun × AM/PM', tall: true },
      { kind: 'row', text: 'Lowest energy: Wed PM, Fri PM' },
      { kind: 'primary', key: 'back', text: 'Back to Today' },
    ],
  },
  {
    id: 'C3', lane: 'C', col: 2, title: 'WHO-5 (T1)', status: 'core', story: 12,
    note: 'Day 17 evening mandatory final well-being index (FR10).',
    items: [
      { kind: 'text', text: 'Day 17 evening · Final (1–5)' },
      { kind: 'quote', text: 'WHO-5 T1 (5 screens)\nCroatian, verbatim — Juraj' },
      { kind: 'row', text: 'Scale:  0  ·  1  ·  2  ·  3  ·  4  ·  5' },
      { kind: 'primary', key: 'save', text: 'Save final WHO-5' },
    ],
  },
  {
    id: 'C4', lane: 'C', col: 3, title: 'Final feedback', status: 'v0', back: true,
    note: 'Three 1–7 acceptance items and one open free-text question.',
    items: [
      { kind: 'quote', text: '3 acceptance items (1–7) + 1 open\nCroatian, verbatim — Juraj' },
      { kind: 'row', text: 'Usefulness · Ease · Keep using' },
      { kind: 'field', text: 'Open feedback' },
      { kind: 'primary', key: 'finish', text: 'Finish pilot' },
    ],
  },
  {
    id: 'C5', lane: 'C', col: 4, title: 'Resume / Post-pilot', status: 'v0',
    note: 'Returning sign-in resumes first incomplete step. Day 18+ state is OPEN.',
    items: [
      { kind: 'row', key: 'resume', text: 'Session expired → resumes at\nfirst incomplete step' },
      { kind: 'banner', text: 'OPEN: Day 18+ post-pilot view\n(awaiting Juraj decision)' },
      { kind: 'btn', key: 'today', text: 'Go to Today' },
    ],
  },

  // ── E · Edge Cases & Failures ─────────────────────────────────────
  {
    id: 'E1', lane: 'E', col: 0, title: 'Expired / wrong code', status: 'v0', edge: true,
    note: 'Auth error on A2. Recovery: resend code while keeping e-mail.',
    items: [
      { kind: 'banner', text: 'Code expired or wrong' },
      { kind: 'text', text: 'E-mail address is kept.' },
      { kind: 'primary', key: 'resend', text: 'Send new code' },
    ],
  },
  {
    id: 'E2', lane: 'E', col: 1, title: 'Offline / Save failed', status: 'v0', edge: true,
    note: 'Covers offline, Hono 5xx & unapplied migration. Draft preserved, idempotent retry.',
    items: [
      { kind: 'banner', text: 'Could not save (Offline / 5xx)' },
      { kind: 'text', text: 'Selected answers are preserved.' },
      { kind: 'primary', key: 'retry', text: 'Try again' },
    ],
  },
  {
    id: 'E3', lane: 'E', col: 2, title: 'Outside window / 2nd', status: 'v0', edge: true,
    note: 'Before 08:00, after 20:00, or 2nd entry in same window: stored, not counted.',
    items: [
      { kind: 'banner', text: 'Saved as extra check-in' },
      { kind: 'text', text: 'Outside 08–20 or 2nd in window:\ndoes not change slot average.' },
      { kind: 'primary', key: 'ok', text: 'Back to Today' },
    ],
  },
  {
    id: 'E4', lane: 'E', col: 3, title: 'Tie or < 2 check-ins', status: 'v0', edge: true,
    note: 'Diff < 0.5 ("tie") or < 2 values in a window ("not enough data") → Morning block.',
    items: [
      { kind: 'banner', text: 'Morning · 09:00 – 12:00' },
      { kind: 'row', text: 'Rule: "tie" (< 0.5) or\n"not enough data" (< 2 values)' },
      { kind: 'primary', key: 'ok', text: 'Got it' },
    ],
  },
  {
    id: 'E5', lane: 'E', col: 4, title: 'Closed mid-WHO-5', status: 'v0', edge: true,
    note: 'Consent & About you stay saved. Unsubmitted WHO-5 restarts from item 1.',
    items: [
      { kind: 'text', text: 'Resuming onboarding' },
      { kind: 'row', text: 'Consent & About you: saved ✓\nNo partial health draft on device' },
      { kind: 'primary', key: 'resume', text: 'Restart WHO-5 section' },
    ],
  },
  {
    id: 'E6', lane: 'E', col: 5, title: 'Push off / iPhone tab', status: 'v0', edge: true,
    note: 'iPhone Web Push needs Home Screen install; measurement days send e-mail link.',
    items: [
      { kind: 'text', text: 'Notifications disabled' },
      { kind: 'row', text: 'Days 1–3 & 15–17: e-mail at\n10:00 & 16:00 opens B2 directly' },
      { kind: 'primary', key: 'ok', text: 'Continue to check-in' },
    ],
  },
  {
    id: 'E7', lane: 'E', col: 6, title: 'API key / FortiGate', status: 'v0', edge: true,
    note: 'Missing publishable anon key (503) or FortiGuard Newly Registered Domain block.',
    items: [
      { kind: 'banner', text: 'Service unreachable (503 / block)' },
      { kind: 'text', text: 'Use mobile data or retry.' },
      { kind: 'primary', key: 'retry', text: 'Try again' },
    ],
  },
  {
    id: 'E8', lane: 'E', col: 7, title: 'Jev boundary (ADR 0011)', status: 'v0', edge: true,
    note: 'Boundary only: Jev runs offline on synthetic or redacted input, never in the participant runtime.',
    items: [
      { kind: 'banner', text: 'Offline · proposed only (ADR 0011)' },
      { kind: 'row', key: 'copy', text: 'P0 · Synthetic UX copy review' },
      { kind: 'row', key: 'triage', text: 'P0 · Redacted UX issue triage' },
      { kind: 'row', key: 'route', text: 'P1 · Post-pilot support routing' },
      { kind: 'primary', key: 'gate', text: 'Bounds & adoption gate' },
    ],
  },

  // ── F · System One (Jev), offline (ADR 0011) ──────────────────────
  {
    id: 'F1', lane: 'F', col: 0, title: 'P0 · Copy review', status: 'v0', edge: true,
    note: 'Semantic risks in English screen copy before release. Jev never edits copy.',
    items: [
      { kind: 'text', text: 'Pre-release · synthetic input' },
      { kind: 'row', text: 'Noul: possible health claim?' },
      { kind: 'row', text: 'Noul: action or error ambiguous?' },
      { kind: 'row', text: 'Score: clarity vs written rubric' },
      { kind: 'primary', key: 'ok', text: 'Back to boundary' },
    ],
  },
  {
    id: 'F2', lane: 'F', col: 1, title: 'P0 · Issue triage', status: 'v0', edge: true,
    note: 'Synthetic or legally cleared, redacted usability notes reach the right workstream.',
    items: [
      { kind: 'text', text: 'Redacted notes only' },
      { kind: 'row', text: 'Choice: journey stage · issue type' },
      { kind: 'row', text: 'Noul: accessibility barrier?' },
      { kind: 'row', text: 'Score: severity' },
      { kind: 'primary', key: 'ok', text: 'Back to boundary' },
    ],
  },
  {
    id: 'F3', lane: 'F', col: 2, title: 'P1 · Support routing', status: 'v0', edge: true,
    note: 'Post-pilot support requests routed to the right stream. A person always replies.',
    items: [
      { kind: 'text', text: 'Post-pilot only (Day 18+)' },
      { kind: 'row', text: 'Choice: sign-in · reminders · check-in\naccessibility · privacy/withdrawal · other' },
      { kind: 'row', text: 'Noul: privacy / withdrawal?' },
      { kind: 'primary', key: 'ok', text: 'Back to boundary' },
    ],
  },
  {
    id: 'F4', lane: 'F', col: 3, title: 'Bounds & adoption gate', status: 'v0', edge: true,
    note: 'Synthetic human-labelled evaluation first. A person approves every critical call.',
    items: [
      { kind: 'row', text: 'Never: slots, research wording,\npilot data, WCAG verdicts, screenshots' },
      { kind: 'row', text: 'Synthetic labelled set vs baseline' },
      { kind: 'row', text: 'Thresholds from ionie’s own results' },
      { kind: 'btn', key: 'ok', text: 'No runtime dependency' },
    ],
  },
]

export const links = [
  // A · Onboarding
  { from: 'A1.send', to: 'A2', label: 'code sent', kind: 'next', pitch: true },
  { from: 'A1', to: 'E7', label: '503 / FortiGate', kind: 'edge' },
  { from: 'A2.verify', to: 'A3', label: 'verified (1/10)', kind: 'next', pitch: true },
  { from: 'A2.resend', to: 'E1', label: 'expired / wrong', kind: 'edge' },
  { from: 'A3.save', to: 'A4', label: 'consent (2/10)', kind: 'next', pitch: true },
  { from: 'A4.save', to: 'A5', label: 'saved (5/10)', kind: 'next', pitch: true },
  { from: 'A5.save', to: 'B2', label: '10/10 → 1st check-in', kind: 'next', pitch: true },
  { from: 'A5', to: 'E5', label: 'app closed mid-WHO-5', kind: 'edge' },
  { from: 'A5', to: 'E2', label: 'offline / save failed', kind: 'edge' },
  { from: 'A6.allow', to: 'B1', label: '10:00 & 16:00', kind: 'system' },
  { from: 'A6.skip', to: 'E6', label: 'denied / iPhone tab', kind: 'edge' },

  // B · Daily Loop
  { from: 'B1.tap', to: 'B2', label: 'tap notification', kind: 'next', pitch: true },
  { from: 'B1.email', to: 'B2', label: 'e-mail deep link', kind: 'system' },
  { from: 'B2.window', to: 'E3', label: 'outside 08–20 / 2nd', kind: 'edge' },
  { from: 'B2.kss', to: 'C3', label: 'Day 17 evening', kind: 'system', pitch: true },
  { from: 'B2.save', to: 'B3', label: 'Day 5+ next morning', kind: 'system', pitch: true },
  { from: 'B2.save', to: 'A6', label: 'Day 1 only', kind: 'next' },
  { from: 'B2.save', to: 'B4', label: 'Day 4 morning', kind: 'system' },
  { from: 'B2.save', to: 'C1', label: 'Days 1–3 baseline', kind: 'next' },
  { from: 'B2', to: 'E2', label: 'offline / 500 migration', kind: 'edge' },
  { from: 'B3.yes', to: 'B4', label: 'saved', kind: 'next', pitch: true },
  { from: 'B3.partly', to: 'B4', label: 'saved', kind: 'next' },
  { from: 'B3.no', to: 'B4', label: 'skipped / no', kind: 'next' },
  { from: 'B4.save', to: 'B5', label: 'compute slot', kind: 'next', pitch: true },
  { from: 'B4.skip', to: 'B5', label: 'slot without task', kind: 'next' },
  { from: 'B5.done', to: 'C1', label: 'profile', kind: 'next', pitch: true },
  { from: 'B5.extra', to: 'B2', label: 'extra check-in', kind: 'next' },
  { from: 'B5', to: 'E4', label: 'tie (<0.5) / <2 entries', kind: 'edge' },

  // C · Weekly & Pilot End
  { from: 'C1.weekly', to: 'C2', label: 'Days 7 & 14', kind: 'next', pitch: true },
  { from: 'C2.back', to: 'B2', label: 'Back to Today', kind: 'back' },
  { from: 'C3.save', to: 'C4', label: 'T1 saved', kind: 'next' },
  { from: 'C4.finish', to: 'C5', label: 'pilot finished', kind: 'next' },
  { from: 'C5.resume', to: 'A3', label: 'first incomplete step', kind: 'system' },
  { from: 'C5.today', to: 'B2', label: 'active study day', kind: 'next' },

  // E · Edge Cases & Failures recovery paths
  { from: 'E1.resend', to: 'A2', label: 'new code sent', kind: 'back' },
  { from: 'E2.retry', to: 'B2', label: 'idempotent retry', kind: 'back' },
  { from: 'E3.ok', to: 'B5', label: 'Back to Today', kind: 'back' },
  { from: 'E4.ok', to: 'C1', label: 'Morning 09–12', kind: 'back' },
  { from: 'E5.resume', to: 'A5', label: 'WHO-5 item 1', kind: 'back' },
  { from: 'E6.ok', to: 'B2', label: 'e-mail link → B2', kind: 'back' },
  { from: 'E7.retry', to: 'A1', label: 'connection restored', kind: 'back' },

  // F · System One (Jev), offline (ADR 0011)
  { from: 'E8.copy', to: 'F1', label: 'P0 copy review', kind: 'edge' },
  { from: 'E8.triage', to: 'F2', label: 'P0 triage', kind: 'edge' },
  { from: 'E8.route', to: 'F3', label: 'P1 routing', kind: 'edge' },
  { from: 'E8.gate', to: 'F4', label: 'bounds & gate', kind: 'edge' },
  { from: 'F1.ok', to: 'E8', label: 'findings → human review', kind: 'back' },
  { from: 'F2.ok', to: 'E8', label: 'low confidence → person', kind: 'back' },
  { from: 'F3.ok', to: 'E8', label: 'escalation stays human', kind: 'back' },
  { from: 'F4.ok', to: 'E8', label: 'ADR 0011 review', kind: 'back' },
]

export const globalRules = [
  'Tabs: Today · Profile. A tab is a root view with no Back button.',
  'Onboarding has 10 real progress units: E-mail (1) + Consent (1) + About you (3) + WHO-5 T0 (5).',
  'Progress is truthful and accessible: text plus programmatic value, no animation, no endowed unit (implemented: packages/decisions progress.ts).',
  'Baseline Days 1–3 collect check-ins only; recommendations appear on Days 4–17 (weekends included).',
  'Research items (Consent, About you, WHO-5, Karolinska, Adherence, Acceptance) are Croatian, verbatim from Juraj.',
  'Recommendations are 100% deterministic rules in packages/decisions (ADR 0008). Jev is offline-only, in lane F (ADR 0011).',
]
