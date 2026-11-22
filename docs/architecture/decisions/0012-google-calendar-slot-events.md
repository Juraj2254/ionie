# 0012. Google Calendar: write the recommended slot as an event

- Status: Proposed
- Date: 2026-11-22

## Context

Juraj plans to connect Google Calendar so that the slot ionie recommends for the day's most important task (FR5) can go straight into the user's calendar as an event. The settled architecture already says Google Calendar goes through **server-side** OAuth with secrets in environment variables (`research/hosting-domains.md`).

Writing an event sends data to Google. The event carries a time and a title, and the title may contain the task text. During the pilot this is a new data recipient, so the consent text approved for the pilot does not cover it. The instrument freeze was 22 Nov 2026, 20:00, and the pilot runs from 23 Nov to 9 Dec 2026.

Reading the calendar is a separate step. Busy minutes and meeting count would add a passive signal: the schema already has nullable `calendar_busy_minutes` and `meeting_count`. It needs a broader scope and its own review, so this record does not cover it.

## Decision (proposed)

1. **Write only, narrowest scope.** Prefer `calendar.app.created`: ionie creates its own secondary calendar ("ionie") and writes events only there, which the user can hide or delete in one step. Fall back to `calendar.events` (writes to the primary calendar) only if users find a separate calendar confusing. Do not read other events. Verify the scope list in Google's current documentation before implementing.
2. **Server-side OAuth in Hono.** `GET /api/me/calendar/connect` starts the authorization-code flow with PKCE, and `/api/calendar/callback` exchanges the code. The refresh token is encrypted at rest in Supabase with a key from a backend environment variable. The app never holds a Google token.
3. **One explicit tap per event.** The person taps "Add to calendar" on the recommendation. The event is never written automatically. The event title defaults to "Focus time (ionie)". The task text goes into the event only if the person turns that on.
4. **ionie tracks the events it writes.** It stores the Google event id per recommendation, so it can move or delete only its own events and never touches anything else.
5. **Measure it with the typed usage events already in the contract**: `calendar_connect_started`, `calendar_connected`, `calendar_connect_failed`, `calendar_disconnected`, `slot_added_to_calendar` and `slot_calendar_dismissed`, plus `save_failed` with section `calendar_event`. The events carry ids and controlled codes only, never event titles or times beyond the recommendation reference.
6. **Not in the running pilot.** The feature ships after the pilot, or in a later study whose consent names Google as a recipient.

## Consequences

- New service (Google Calendar API, Google Cloud OAuth client). Before the first real user: OAuth consent screen verification for the requested scope, a privacy-policy section on `ionie.io`, a tech-stack update and an accepted version of this record.
- New environment variables: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` and `CALENDAR_TOKEN_KEY`. All are backend-only.
- New tables: `calendar_connections` (encrypted refresh token, scope, connected_at) and `calendar_events` (recommendation_id, google_event_id). RLS gives own rows only.
- Adherence (FR7) stays self-reported. An event in the calendar does not prove the work was done there. "Added to calendar" is a separate behaviour and is analysed separately.
- Objectivity: calendar integration already exists in the market (Sunsama and "some apps" in `research/market-overview.md`), so it does not set ionie apart on its own. It lowers friction for acting on a recommendation; the recommendation is still the product. There is no evidence yet that users want it: `slot_added_to_calendar` against `recommendation_shown` is the first measure.
