# Annotation layers

Four sticky classes on the `Annotations` frame. Every sticky names the screen ID it belongs to (S01–S20). One fact per sticky.

## `failure` — what the person sees when the system fails

Red. Cover at least these sources:

| Source | Scenarios |
|---|---|
| Auth | One-time code expired; wrong code; session token invalid mid-study; sign-in unreachable |
| Backend | Hono returns 5xx; Supabase unreachable; an unapplied migration makes an endpoint fail (open work in `agent-memory/MEMORY.md`); Vercel function cold start delay |
| Network | Offline during a check-in save; offline during onboarding save |
| Rate limits | Code resend or check-in submission limited (limits undefined: `open`) |

State on each sticky what the person sees and where they land. Never draw a failure without the matching `recovery` sticky.

## `recovery` — the way back to the flow

Green. Known recoveries from the product documents:

- Save failed → draft preserved, **Try again**; the app never advances on an optimistic save.
- Expired code → resend path on S02.
- Session expired → S19 sign-in, then straight to the first incomplete section.
- iPhone notification denial or no home-screen install → e-mail link opens the check-in directly.
- Duplicate retry → idempotent; no duplicate row, no double count.

A recovery that the documents do not define is `open`, not invented.

## `jev-candidate` — bounded System One (Jev) assist proposals

Blue. Only the three jobs allowed by ADR 0011 and `docs/product/onboarding-research-flow.md` §7:

1. **P0, synthetic English UX copy review** — semantic risk in screen copy before release (health-claim language, ambiguous actions or errors).
2. **P0, UX issue triage** — classify synthetic or legally cleared, redacted usability notes by stage, type, accessibility barrier and severity.
3. **P1, post-pilot support routing** — route a support request to sign-in, reminders, check-in, accessibility, privacy/withdrawal or other, with human fallback.

Sticky format: `Jev P0: copy review of the save-failed message on S05c`.

Every sticky implies the hard bounds:

- No energy slot, no well-being inference, no participant scoring (ADR 0008).
- No choosing, rewording, translating or skipping research items; Croatian instruments stay verbatim.
- No screenshots for an accessibility judgement (TypeSafe marks image support not production-ready).
- No raw pilot answers, WHO-5 content, e-mail addresses, task text or identifiable notes as input.
- Adoption requires the ADR 0011 gate: a synthetic human-labelled evaluation first. The sticky proposes; it never ships.

## `open` — unresolved decisions

Yellow. Everything Juraj has not decided: Karolinska frequency outside measurement days, the exact three demographic items, code resend limits, the S20 post-pilot state, the wording of a recommendation without a task. An `open` sticky keeps the board honest: it shows the gap instead of a guess.
