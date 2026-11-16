---
date: 2026-11-16T09:40:00Z
agent: claude-code (claude-opus-5-5)
base_ref: dd19044
request: Make ionie.io secure and switch it to HTTPS (Chrome showed "This site doesn't support a secure connection")
---

# Request

Juraj saw Chrome's "not secure" interstitial on ionie.io and asked to secure the site with HTTPS.

# Changes

- `agent-memory/MEMORY.md` — one line: HTTPS is verified, and a FortiGate network blocks the domain as "Newly Registered Domain".

# Decisions

- No configuration change. HTTPS was already correct on Vercel; the warning comes from the local network's firewall.

# Findings

- `npx vercel certs ls`: certificates for `ionie.io`, `www.ionie.io`, `app.ionie.io`, issued 15 Nov 2026, expire in 89 days, auto-renew on.
- From the WSL machine: `openssl s_client` shows certificates issued by a Fortinet CA (FG4H0FT924910345), not Let's Encrypt; `vercel.com` shows its real Let's Encrypt cert. `http://ionie.io` returns HTTP 403 "Web Filter Block Override", FortiGuard category "Newly Registered Domain".
- From outside (SSL Labs API): issuer Let's Encrypt YR1, grade A+ (216.198.79.65) and A (64.29.17.65), HSTS present, max-age 63072000.
- Pilot relevance (recruitment): participants on networks with FortiGuard filtering may not reach `app.ionie.io` in the first weeks after registration.

# Skills used

- `repo-sync` — already vendored.

# Validation

- No code change; `corepack pnpm check` not run.

# Remaining work

- Optional: submit `ionie.io` for recategorisation at fortiguard.com/webfilter (suggested category: Information Technology / Business).
- Before recruitment, test `app.ionie.io` on the university Wi-Fi.

_Restored on 16 Nov 2026 by thread thr_m5vwzn2edc: the product-only commit 27a0aa2 removed this record by mistake. Two lines were reworded to product terms._
