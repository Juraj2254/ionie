# 0009. Brevo for newsletters

- Status: Accepted (newsletter); proposed for transactional e-mail
- Date: 2026-11-15
- Decided by: Juraj

## Context

The chapter 4 plan includes a newsletter (e-bilten) as a retention tactic after the study. Options compared in `research/newsletter-tooling.md`: Brevo only, listmonk with Brevo SMTP, listmonk with Amazon SES, and Pardot. Juraj wants creative, animated newsletters to lists with the least setup, and did not want to send from Gmail.

## Decision

- **Brevo** (hosted, EU company, not open source) is the newsletter platform: lists, double opt-in signup, drag-and-drop or custom-HTML editor, campaigns and analytics. No own server.
- Free plan for the pilot: 300 e-mails a day, up to 100,000 contacts, Brevo logo in each e-mail (third-party sources, Oct–Nov 2026; re-check brevo.com/pricing before budgeting).
- Sender domain `ionie.io`: Brevo's verification, DKIM and DMARC records go into Vercel DNS. Sender address `hello@ionie.io`; replies forwarded with Forward Email (MX + TXT in Vercel DNS).
- Landing signup posts to Brevo's contacts API from a server-side function (or Brevo's embedded form), so the API key never reaches the browser. The key lives in Vercel environment variables only.
- Templates: React Email HTML pasted into Brevo's "code your own" editor, or Brevo's own editor; GIFs from Remotion via gifski. Rules for animation and accessibility in `research/newsletter-tooling.md`.

## Rules that stay in force

- No marketing e-mail to study participants during the 14-day study; study consent is not newsletter consent (GDPR).
- Brand newsletters are English; anything to participants is Croatian.

## Open (proposed, needs Juraj's confirmation)

- Use Brevo's SMTP relay also as the custom SMTP for Supabase Auth one-time codes (ADR 0004) and for e-mail reminders (ADR 0005). It would close the "Supabase built-in e-mail limit" risk before recruiting. Transactional e-mails count toward the same 300-a-day free limit: 50 participants × (codes + 2 reminders) fits, but must be checked against real volumes.

## Consequences

- Rejected: Pardot (enterprise pricing, Salesforce-bound); listmonk kept as the open-source fallback if list ownership or volume cost matters later.
- Setup steps when the newsletter starts: Brevo account → add domain `ionie.io` → copy its DNS records into Vercel → verify → add sender → signup form on the landing page.
