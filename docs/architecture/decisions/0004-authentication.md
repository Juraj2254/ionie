# 0004. Authentication through the backend

- Status: Proposed
- Date: 2026-11-15

## Context

FR1 needs participant registration and sign-in with consent. Supabase Auth is already configured, with "Confirm email" turned off (the RLS test depends on that). ADR 0003 keeps Supabase keys off the client. The hackathon planned an own account with an e-mail one-time code; it never implemented sign-in.

## Decision (proposed)

- E-mail one-time code through **Supabase Auth**, proxied by two backend routes: `POST /api/auth/code` (send) and `POST /api/auth/verify` (returns access and refresh token).
- The app stores the session with `expo-secure-store` on native and `localStorage` on web, and sends `Authorization: Bearer <token>` to `/api/me/*`. Refresh goes through `POST /api/auth/refresh`.
- Consent (`consents` table, versioned text) is recorded in the same flow before the first check-in.

## Consequences

- Accept this record and implement it before any participant data is collected.
- Supabase's built-in SMTP sends only a few e-mails per hour; recruiting 50 participants needs a custom SMTP sender.
