# 0005. Check-in reminders at 10:00 and 16:00

- Status: Proposed
- Date: 2026-11-15

## Context

FZ3 and FZ9 require two daily reminders (10:00 and 16:00) and a reminder for the recommended slot. Participants use the web build (ADR 0001). The hackathon (its ADR 0020) sent Web Push from a stateless Vercel route with `web-push` and VAPID keys, but never chose a scheduler, so it could only send reminders a few seconds ahead. Web apps cannot schedule local notifications.

## Decision (proposed)

- **Web Push** with VAPID and the `web-push` library, as in the hackathon: a service worker in `apps/mobile/public/sw.js` shows the notification; the backend sends it.
- Unlike the hackathon, the backend **stores push subscriptions** in Supabase, because the server must send at fixed times without the phone asking.
- A scheduler calls `POST /api/cron/reminders`. Candidate: **Vercel Cron**. Check the Hobby plan limits (runs per day, timing precision within the hour) before accepting, or use an external scheduler.
- E-mail fallback for iPhone participants who do not add the app to the home screen.
- `expo-notifications` local reminders remain the path for native builds.

## Consequences

- The study cannot start until this is accepted and tested on Android Chrome and an iPhone home-screen app.
- Notification timing affects the Karolinska T0/T1 comparison (same time slots); log the actual send time.
