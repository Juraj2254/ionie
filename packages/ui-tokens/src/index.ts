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
  barium: '#2fa84a', bariumLip: '#1f7f36', bariumTint: '#ddf5e2',
  /** Form errors only. */
  strontium: '#d93a31', strontiumLip: '#a82820', strontiumTint: '#ffe1de',
  /** All text, instead of black. */
  carbon: '#3b2817',
  /** Secondary text. */
  regolith: '#76603f',
  /** Borders and rules. */
  stardust: '#f0e4c8',
  /** Background: the average colour of the universe. */
  cosmicLatte: '#fff8e7',
  /** Cards only. */
  white: '#ffffff',
} as const;

/** Energy check-in glow, 1–7. Pale to full sodium; 6 and 7 differ by halo size, never a traffic light. */
export const glow = ['#fff4d6', '#ffe9a8', '#ffdc75', '#ffcd47', '#ffc229', '#ffb81c', '#ffb81c'] as const;

/** Font family names as registered with expo-font in apps/mobile/src/app/_layout.tsx. */
export const font = { display: 'Baloo2_800ExtraBold', displayBold: 'Baloo2_700Bold', text: 'Nunito_600SemiBold', textBold: 'Nunito_800ExtraBold' } as const;

export const shape = { radius: 16, lip: 4 } as const;

/** Minimum touch target in points. */
export const touch = { min: 48 } as const;

export const motion = { fast: 150, base: 250 } as const;
