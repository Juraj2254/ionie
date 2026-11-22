# Motion, interactions, and iOS ergonomics

How ionie moves, responds to taps, and feels native on iOS and Expo web. Implementation agents read this document together with [`apps/mobile/AGENTS.md`](../../apps/mobile/AGENTS.md) and [`docs/developer-guide.md`](../developer-guide.md).

Visual references for every state live in [`design/ux/mockups/`](../../design/ux/mockups/index.html) (`H1`–`H2`, `P1`–`P6`, `K1`–`K3`). Spacing, press, select, feedback and step timings come from the measured Duolingo patterns in [`duolingo-pattern-study.md`](duolingo-pattern-study.md) (22 Nov 2026); §2 and §3 hold the resulting tokens and choreography.

---

## 1. Decision on the 10 iOS interaction rules

Source: `@jaimintf` / `appllama.io` (*"Stop making people relearn their iPhone — 10 rules"*). Each rule is evaluated against ionie's pilot constraints (no gamification, insert-only research records, accessibility-first WCAG 2.2 AA).

| # | Rule | Status | How ionie applies it |
|---|---|---|---|
| 1 | **Skeleton loaders** | **Adopted (enforced)** | Always show [`Skeleton`](../../apps/mobile/src/components/Skeleton.tsx) matching the next screen's shape (`K1`–`K3`). ESLint rejects `ActivityIndicator`. |
| 2 | **Optimistic UI** | **Adopted (selective)** | Use for daily check-ins (`B2`), Today's task (`B4`), and adherence (`B3`). Update Home at once and sync in the background. Roll back to the `E2` draft banner if saving fails. Never use on OTP (`A2`), consent (`A3`), or WHO-5 (`A5`, `C3`). |
| 3 | **Tabular numbers** | **Adopted** | Apply `fontVariant: ['tabular-nums']` (React Native) and `font-variant-numeric: tabular-nums` (web) to all scales (`1`–`7`), time slots (`09:00 – 12:00`), averages (`5.4`), OTP digits, and counters (`6 of 10`). |
| 4 | **Squircle corners** | **Adopted** | Set `borderCurve: 'continuous'` on every rounded iOS card, button, chip, sheet, and icon container. Zero runtime cost in Expo SDK 58 / React Native 0.88. |
| 5 | **Swipe to dismiss** | **Adopted** | Use a draggable bottom sheet with a top grabber for quick secondary flows: quick check-in from Home (`P2`), `+ Extra check-in`, and Today's task edit. Always keep an explicit `✕` Close button (minimum `44×44 pt`) for WCAG 2.2 AA. |
| 6 | **Shared element transitions** | **Adopted** | Expand the tapped **Today's Energy Arc / Slot** card from Home (`H1`) into the full **Recommended Slot (`B5`)** view (`P3`), and the **Today's focus** tile into `B4`. Fall back to a 160 ms cross-fade when Reduced Motion is on. |
| 7 | **One-tap OTP autofill** | **Adopted** | On `A2` (`P1`), set `textContentType="oneTimeCode"` and `autoComplete="one-time-code"` with `keyboardType="number-pad"`. Auto-submit as soon as all 6 digits populate. |
| 8 | **Undo instead of confirm** | **Adopted (selective)** | Use for reversible actions like skipping today's task (`B4` → Home + 5 s Undo toast, `P4`). Never use for pilot withdrawal or data deletion. Those actions require explicit confirmation. |
| 9 | **Balanced line breaks** | **Adopted** | Apply `text-wrap: balance` on web headings and speech bubbles, and `textBreakStrategy="balanced"` on Android / concise line lengths on iOS so no heading leaves a single orphan word. |
| 10 | **Blur placeholders** | **Skipped** | ionie has no user photos or remote photography. All visuals (bee mascot, honeycomb, energy arc) are local vector SVGs that render on frame 1. Revisit only if post-pilot versions add remote images. |

---

## 2. Reanimated 4 motion tokens

Follow [ADR 0010](../architecture/decisions/0010-agent-safe-react.md) and `apps/mobile/AGENTS.md`:
- Use **Reanimated 4** (`react-native-reanimated`).
- Always use `.get()` and `.set()` on shared values (never `.value`).
- Never use manual `useMemo` / `useCallback`; React Compiler handles memoization.
- Animate only GPU-composited properties (`transform`, `opacity`).

```ts
// Recommended tokens in packages/ui-tokens or apps/mobile/src/theme/motion.ts
export const MOTION = {
  /** Scale-dot halo and OTP box pop only. Buttons, chips and options use the lip press below. */
  SPRING_SNAPPY: { damping: 22, stiffness: 420, mass: 0.7 },
  /** Draggable bottom sheets (Rule 5) and toast entry/exit (Rule 8). */
  SPRING_SHEET: { damping: 26, stiffness: 300, mass: 0.9 },
  /** Shared-element card expansion (Rule 6) and habitat transitions. */
  SPRING_CARD: { damping: 24, stiffness: 260, mass: 0.95 },
  /** Micro opacity / colour feedback (optimistic pills, verified badge). */
  TIMING_MICRO_MS: 160,
  /** Reduced-motion cross-fade replacement for springs and shared elements. */
  TIMING_REDUCED_MS: 140,
  /** Skeleton glow pulse cycle (half-cycle). */
  TIMING_SKELETON_MS: 1100,
  /** Undo toast auto-dismiss duration (Rule 8). */
  UNDO_TOAST_MS: 5000,

  // Measured Duolingo patterns (duolingo-pattern-study.md §3), used 1:1.
  /** Lip press on buttons, chips and option rows: translateY(LIP_PX), lip to 0, linear. */
  PRESS_MS: 100,
  LIP_PX: 4,
  /** Option select: tint fill grows from the inset, then the border colour changes. */
  SELECT_FILL: { duration: 150, easing: [0.32, 0, 0.67, 0] },
  SELECT_BORDER: { duration: 180, delay: 150, easing: [0.5, 1, 0.89, 1] },
  /** Confirmed choice locks after this delay. */
  CONFIRM_LOCK_MS: 330,
  /** Invalid input (E1 wrong code): strontium tint holds, then fades back. No dialog. */
  ERROR_HOLD_MS: 600,
  ERROR_FADE_MS: 300,
  /** Feedback panel after Save (P5): slide up from 100 % with overshoot. */
  PANEL_IN: { duration: 200, easing: [0.35, 1.8, 0.35, 0.83] },
  /** In-flow progress fill (WHO-5 steps). The onboarding setup indicator stays static. */
  PROGRESS_MS: 400,
  /** Step to step inside a flow: 200 px shift + fade, reversed on Back. */
  STEP_MS: 400,
  STEP_SHIFT_PX: 200,
  /** Programmatic sheet open/close and its backdrop. Finger release keeps SPRING_SHEET. */
  SHEET_MS: 400,
  BACKDROP_MS: 300,
} as const
```

---

## 3. Screen-by-screen choreography

### A2 · One-time code (`P1`)
- **Input:** single hidden/overlaid numeric input with `textContentType="oneTimeCode"` and `autoComplete="one-time-code"` backing 6 visual tabular boxes (`borderCurve: 'continuous'`).
- **Fill:** when iOS QuickType fills all 6 digits in one tap, animate each box border to barium green with a 25 ms stagger (`scale 1 → 1.04 → 1` using `SPRING_SNAPPY`), show the `"Code verified"` pill (`TIMING_MICRO_MS`), and trigger `verify` automatically.
- **Error (`E1`):** gentle horizontal shake (`±6 px`, 3 cycles, 240 ms) on the 6 boxes; keep the e-mail intact.

### H1 / H2 · Home (`Today`)
- **Bee idle:** calm vertical float (`±3 px`, 2.6 s ease-in-out loop) and occasional blink (every 4–6 s). Pauses completely under Reduced Motion.
- **Energy Arc (`H1`):** on first mount, segments illuminate sequentially (`08:00` → `20:00`, 20 ms stagger per segment) so the peak `09:00 – 12:00` block draws the eye naturally.
- **Tapping the Energy Arc card (`P3`):** shared-element expansion (`SPRING_CARD`) grows the card container and `09:00 – 12:00` header into `B5` (`Recommended slot`).
- **Tapping a tile or CTA:** lip press: the face moves down `LIP_PX` and the lip disappears in `PRESS_MS` (linear), with a light haptic tap (`expo-haptics` `ImpactFeedbackStyle.Light` on native). No scale.

### B2 · Quick Check-in sheet (`P2`)
- **Presentation:** opens as a Liquid Glass-topped bottom sheet (`borderCurve: 'continuous'`, radius `38`) over a `0.94`-scaled, softly dimmed Home screen (`SPRING_SHEET`).
- **Swipe to dismiss:** vertical pan gesture on the sheet header/grabber tracks the finger 1:1 downward (rubber-band damped `0.25×` upward). Dismisses when dragged `> 110 px` or velocity `> 750 px/s`; otherwise snaps back with `SPRING_SHEET`.
- **Scale dots (`1`–`7`):** tapping a dot scales it to `1.14` (`SPRING_SNAPPY`) and shifts the bee's glow intensity live. Digits stay steady via `tabular-nums`.

### B2 / B4 · Optimistic save & Undo toast (`P4`)
- **Optimistic save (`B2`):** tapping **Save** closes the sheet immediately, updates the Home `AM` / `PM` pill to green (`✓`), and posts `POST /api/me/check-ins` in the background. If the request fails, show the `E2` recovery banner with the preserved draft and an idempotent **Try again** button.
- **Undo toast (`B4` skip):** tapping **Skip for today** returns to Home right away and slides up a floating dark toast (`SPRING_SHEET`) above the Liquid Glass tab bar with a 5 s progress bar and an **Undo** pill (`UNDO_TOAST_MS`). Tapping **Undo** restores the task immediately and cancels the skip request.

### B2 · Full-screen check-in feedback panel (`P5`)
- **Commit → panel → Continue:** tapping **Save** locks the scales (opacity `0.55`) and slides a barium panel up from the bottom (`PANEL_IN`) with "Saved!" and a **Continue** button in the same position as **Save**. Continue moves to `B3` or Home with the step transition (`STEP_MS`, `STEP_SHIFT_PX`).
- **Failure:** if the save fails, the panel turns sodium with the `E2` copy ("Saved on this phone") instead of "Saved!". The draft is kept.
- The Home quick sheet (`P2`) keeps the optimistic close and Undo toast (`P4`); the panel is for the reminder-opened full screen only.

### Question screens (`A2`–`A5`, `B3`, `C3`, `P6`)
- **Layout:** compact header (110 px bee + one-line bubble), one question per screen, `62` px option rows with `12` gaps, footer with a `2` px divider and the button `20` px below it.
- **Continue disabled** (`#efe6d2`, no lip) until an option is chosen; selecting runs `SELECT_FILL` then `SELECT_BORDER` in the section colour.
- **Steps:** forward slides the new screen in from `+200 px` with a fade, Back from `-200 px` (`STEP_MS`, ease-in-out).

### K1–K3 · Skeleton loading
- **Never a spinner.** Render `Skeleton` mirroring the incoming screen's cards, dots, or honeycomb (`TIMING_SKELETON_MS` pulse between section tint and `#fffdf6`).

---

## 4. iOS 26/27 Liquid Glass & accessibility rules

1. **Navigation layer only:** apply Liquid Glass translucency (`expo-blur` / native glass material) strictly to floating chrome — the floating capsule tab bar, circular back buttons, and Lock Screen controls. Keep all content cards solid `#ffffff` with high-contrast carbon ink (`#3b2817`) for WCAG 2.2 AA (`≥ 4.5:1`).
2. **Reduce Motion (`useReducedMotion()`):**
   - Disable bee idle float, arc stagger, shake animations, and shared-element geometry morphs.
   - Replace screen and sheet springs, step slides (`STEP_MS`) and the feedback panel overshoot (`PANEL_IN`) with a `140 ms` opacity cross-fade (`TIMING_REDUCED_MS`). The lip press stays (it is a `4` px state change, not motion through space).
   - Stop `Skeleton` pulse (static tint fill).
   - Keep `SetupProgress` static (no progress-bar animation, per `onboarding-research-flow.md`).
3. **Reduce Transparency:** when iOS Reduce Transparency is enabled, fall back the floating capsule tab bar and back button to opaque `#ffffff` with a `1.5 px` `#e4d5b3` border.
4. **Touch targets and gesture alternatives:** every swipe-to-dismiss sheet includes a `44×44 pt` `✕` button, and Undo toasts stay reachable by VoiceOver with `accessibilityLiveRegion="polite"`.
