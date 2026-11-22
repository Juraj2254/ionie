# Post-pilot expansion roadmap: calendars & Energy Shield

Product expansion plan for ionie **after** the 17-day pilot study (23 Nov – 9 Dec 2026). None of the external integrations below alter the pilot's deterministic recommendation rules or send participant data to third parties during the study.

**Last reviewed:** 2026-11-22. Owner: Juraj.

---

## 1. Two separate feasibility verdicts

Per `AGENTS.md`, pilot feasibility and commercial product feasibility are evaluated separately:

1. **Pilot feasibility (17-day study):** High. The core loop (check-ins → deterministic morning/afternoon slot → adherence → weekly pattern) is live on `app.ionie.io` with zero external OAuth or native entitlement dependencies.
2. **Commercial product feasibility (post-pilot):** High bar. Both calendar-blocking and iOS app-blocking are crowded markets (Sunsama, Motion, Opal, One Sec, Brick, Jomo, ScreenZen, Apple Focus Modes). Framing alone does not win; ionie's real opportunity is **connecting self-reported energy state to concrete protective actions** — protecting peak blocks from distraction and protecting drained states from impulse behaviour.

---

## 2. Universal calendar integration (all calendars)

| Phase | Scope | Calendars covered | Privacy & consent | Status |
|---|---|---|---|---|
| **Phase 1 · Universal `.ics` export** | 1-tap client-side `.ics` download on `RecommendedSlotView` (`B5`). Title defaults to `"Focus time (ionie)"` (no task text). | Apple Calendar, Google Calendar, Outlook, Samsung Calendar | **Zero server transfer**; safe to ship now without changing pilot consent. | **Shipped** (`apps/mobile/src/features/daily/calendar-ics.ts`) |
| **Phase 2 · Google Calendar OAuth (ADR 0012)** | Server-side OAuth in Hono (`calendar.app.created` secondary "ionie" calendar), encrypted refresh token in Supabase, 1-tap write/move/delete. | Google Calendar | Post-pilot only; requires Google OAuth verification and updated privacy policy. | Proposed ([ADR 0012](../architecture/decisions/0012-google-calendar-slot-events.md)) |
| **Phase 3 · Apple & Outlook native sync** | Native `expo-calendar` (iOS EventKit / Android CalendarContract) + Microsoft Graph OAuth for Outlook/Office 365. | Apple Calendar, Outlook | Post-pilot; requires native EAS build for EventKit. | Planned |
| **Phase 4 · Passive energy signals** | Read-only busy minutes and meeting counts into existing nullable `check_ins.calendar_busy_minutes` and `meeting_count` columns. | Google, Apple, Outlook | Separate ADR + explicit read-scope consent. | Schema ready, logic post-pilot |

---

## 3. Experimental flagship feature: Energy Shield (iOS Widget + App Blocking)

### Concept
A Home Screen widget and in-app toggle that lets a user **block any chosen app(s) until midnight (end of day)** in one tap, using Apple's native Screen Time APIs (`FamilyControls`, `ManagedSettings`, `DeviceActivity`).

Two clear real-world use cases powered by one mechanism:
1. **Peak-energy Focus Shield:** During your recommended `09:00–12:00` or `14:00–17:00` slot, one tap shields social media (Instagram, TikTok, X, YouTube) until the end of the workday.
2. **Low-energy Impulse Shield:** When energy is drained (`1`–`3`) or late at night, one tap shields messaging or social apps until tomorrow morning — e.g. stopping yourself from impulsively texting someone or doomscrolling when tired.

### Technical architecture (native iOS)
- **Cannot run in Expo Web or Expo Go.** Requires a native iOS EAS build (`apps/mobile`) with a custom Swift Expo Config Plugin containing:
  1. **`FamilyControls` (`AuthorizationCenter.requestAuthorization(for: .individual)`)** — user picks apps/categories via Apple's privacy-preserving `FamilyActivityPicker` (ionie never sees the user's app list; Apple returns opaque `ApplicationToken`s).
  2. **`ManagedSettings` (`ManagedSettingsStore.shield.applications`)** — applies Apple's system-level shield overlay with custom ionie copy ("Protected until tomorrow — rest your energy").
  3. **`DeviceActivity` (`DeviceActivitySchedule`)** — automatically lifts the shield at `00:00` local time even if the app is closed.
  4. **`WidgetKit` interactive Home Screen widget (`AppIntent`)** — lets the user trigger "Shield until midnight" directly from the iPhone Home Screen without opening the app.

### Honest risks & gates (what must be true for this to work)
- **Apple entitlement gate:** `com.apple.developer.family-controls` (Distribution) requires a manual application to Apple Developer Program (typically 2–6 weeks review). Apply as soon as the paid Apple Developer account and bundle ID are live.
- **No evidence yet (HYPOTHESIS):** Users have not yet been interviewed on whether they want impulse-texting / social-app blocking inside an energy planner. Validate with post-pilot interviews and a landing-page waitlist test before investing in the Swift extension.
- **Market competition:** Opal, One Sec, Brick, Jomo, and ScreenZen already do iOS app blocking. The "block yourself from texting someone" angle is a strong short-form video hook (TikTok/Reels), but retention still depends on connecting the shield to ionie's daily energy rhythm.
- **Android parity:** Android requires `AccessibilityService` or `UsageStatsManager` + overlay permission, which carries strict Google Play policy review; ship iOS first.
