/**
 * ionie "Energy Levels" tokens, transcribed from design/brand/tokens.css (v2, 26 Oct 2026).
 * Every colour is a real emission colour; story in research/brand-story.md.
 * design/brand/tokens.css stays the canonical source: change it first, then mirror here.
 *
 * Contrast (WCAG 2.x): text on sodium is always carbon (8.1:1). White text only on
 * xenon, potassium, strontium and every lip. Sodium is never a text colour on light.
 */
export const color = {
  sodium: '#ffb81c', sodiumLip: '#d98c00', sodiumTint: '#ffedc2',
  xenon: '#1670d4', xenonLip: '#0f57ad', xenonTint: '#dcebff',
  potassium: '#8550f2', potassiumLip: '#6633d1', potassiumTint: '#ede4ff',
  barium: '#2fa84a', bariumLip: '#1f7f36', bariumDarkLip: '#145c26', bariumTint: '#ddf5e2',
  /** Form errors only. */
  strontium: '#d93a31', strontiumLip: '#a82820', strontiumTint: '#ffe1de',
  /** All text, instead of black. */
  carbon: '#3b2817',
  /** Deep warm dark surface for luminous hero cards (mirrors ionie.io). */
  carbonDeep: '#23170d',
  /** Elevated dark card surface on carbonDeep. */
  carbonCard: '#2e1f13',
  /** Secondary text on light grounds. */
  regolith: '#76603f',
  /** Secondary text on carbonDeep/carbonCard (WCAG AA > 9:1). */
  sand: '#dfd0ba',
  /** Borders and rules. */
  stardust: '#f0e4c8',
  /** Disabled button surface (no lip, duolingo-pattern-study.md). */
  disabledSurface: '#efe6d2',
  /** Background: the average colour of the universe. */
  cosmicLatte: '#fff8e7',
  /** Cards only. */
  white: '#ffffff',
} as const;

/** Energy check-in glow, 1–7. Pale to full sodium; 6 and 7 differ by halo size, never a traffic light. */
export const glow = ['#fff4d6', '#ffe9a8', '#ffdc75', '#ffcd47', '#ffc229', '#ffb81c', '#ffb81c'] as const;

/** Font family names as registered with expo-font in apps/mobile/src/app/_layout.tsx. */
export const font = {
  display: 'Baloo2_800ExtraBold',
  displayBold: 'Baloo2_700Bold',
  text: 'Nunito_600SemiBold',
  textBold: 'Nunito_800ExtraBold',
} as const;

export const shape = { radius: 16, optionRadius: 12, lip: 4 } as const;

/** Measured spacing and control heights (docs/product/duolingo-pattern-study.md). */
export const spacing = {
  screenX: 16,
  gap: 12,
  buttonHeight: 50,
  optionHeight: 62,
  progressHeight: 16,
  footerPadding: 20,
} as const;

/** Minimum touch target in points. */
export const touch = { min: 48 } as const;

/** Legacy shorthand kept for compatibility; prefer MOTION below. */
export const motion = { fast: 150, base: 250 } as const;

/** Reanimated 4 motion tokens (docs/product/motion-and-interactions.md §2). */
export const MOTION = {
  SPRING_SNAPPY: { damping: 22, stiffness: 420, mass: 0.7 },
  SCALE_SELECTED: 1.14,
  SCALE_PEAK: 1.18,
  SPRING_SHEET: { damping: 26, stiffness: 300, mass: 0.9 },
  SPRING_CARD: { damping: 24, stiffness: 260, mass: 0.95 },
  TIMING_MICRO_MS: 160,
  TIMING_REDUCED_MS: 140,
  TIMING_SKELETON_MS: 1100,
  UNDO_TOAST_MS: 5000,
  PRESS_MS: 100,
  LIP_PX: 4,
  SELECT_FILL: { duration: 150, easing: [0.32, 0, 0.67, 0] as const },
  SELECT_BORDER: { duration: 180, delay: 150, easing: [0.5, 1, 0.89, 1] as const },
  CONFIRM_LOCK_MS: 330,
  ERROR_HOLD_MS: 600,
  ERROR_FADE_MS: 300,
  PANEL_IN: { duration: 200, easing: [0.35, 1.8, 0.35, 0.83] as const },
  PROGRESS_MS: 400,
  STEP_MS: 400,
  STEP_SHIFT_PX: 200,
  SHEET_MS: 400,
  BACKDROP_MS: 300,
  /** Emil Kowalski custom easing curves (emil-design-eng). */
  EASE_OUT: [0.23, 1, 0.32, 1] as const,
  EASE_IN_OUT: [0.77, 0, 0.175, 1] as const,
  EASE_DRAWER: [0.32, 0.72, 0, 1] as const,
  ENTER_MS: 220,
} as const;
