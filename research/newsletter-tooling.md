# Newsletter tooling — open-source options for later

**Status:** recommendation for the chapter 4 plan, nothing set up. Checked 15 Nov 2026 (GitHub activity and licences via the GitHub API, features from project sites). Re-check versions before building.

**Scope:** creative, animated newsletters to landing-page subscribers after the study, plus the weekly energy summary (FZ8) as a retention e-mail. Not Gmail, open source where it matters.

## Recommended stack

| Layer | Tool | Licence | Why |
|---|---|---|---|
| Lists, campaigns, analytics | **[listmonk](https://listmonk.app)** (`knadh/listmonk`, ★24k, v7.0.0-beta.2 on 10 Nov 2026) | AGPL-3.0 | Single binary + Postgres. Visual drag-and-drop builder, WYSIWYG, Markdown and raw HTML. Single and double opt-in. Subscribers can export or delete their own data. Campaign analytics (bounces, top links). Transactional API. Multi-SMTP queues with rate limiting |
| Delivery | **Amazon SES** as the SMTP relay behind listmonk | proprietary service | $0.10 per 1,000 e-mails ([pricing](https://aws.amazon.com/ses/pricing/)). Running our own outbound mail server costs weeks in IP reputation and blocked port 25 for no thesis value |
| Address `hello@ionie.io` (inbound) | **[Forward Email](https://forwardemail.net)** (`forwardemail/forwardemail.net`) | MPL-2.0 (one file BSL) | Free forwarding for a custom domain, open source, to any inbox you choose |
| Building the e-mail | **[React Email](https://react.email)** (`resend/react-email`, MIT) using `packages/ui-tokens` | MIT | Same React/TypeScript and brand tokens as the app; renders to HTML that listmonk sends. Templates live in Git, so agents can build them |
| Animation | **Remotion** (already in the stack) → **[gifski](https://gif.ski)** or ffmpeg → GIF | Remotion: source-available, free for individuals and companies up to 3 employees (not OSI open source). gifski: AGPL-3.0 | Reuse the brand reels as short GIF loops |
| Local testing | **[Mailpit](https://mailpit.axllent.org)** (`axllent/mailpit`) | MIT | Catches test sends locally; shows HTML, plain text, headers and a spam/HTML check |
| Client support reference | [caniemail.com](https://www.caniemail.com) | — | What CSS each mail client supports |

Estimated running cost: a small VPS for listmonk at about €4–6/month (assumption, check the provider), plus SES at roughly $0.20/month for 500 subscribers getting one e-mail a week. The domain is the only other cost.

## Alternatives considered

| Tool | Licence | Verdict |
|---|---|---|
| [useSend](https://github.com/usesend/useSend) (★4.8k, beta) | AGPL-3.0 | Open-source Resend alternative on SES: transactional + marketing, opens/clicks, SMTP, inbound. Needs Postgres and Redis. Good choice if one tool should also send the app's sign-in codes; still beta |
| [Plunk](https://github.com/useplunk/plunk) (★5.6k) | AGPL-3.0 | Similar all-in-one; less mature campaign editor than listmonk |
| [Keila](https://github.com/pentacent/keila) (★2.3k) | AGPL-3.0 | Simple newsletter tool; smaller community |
| [Ghost](https://github.com/TryGhost/Ghost) (★56k) | MIT | Best if the plan includes a blog: posts and newsletters in one. Heavier than needed for e-mail only |
| [Mautic](https://github.com/mautic/mautic) | GPL-3.0 | Full marketing automation in PHP; overkill for a pilot |
| [Postal](https://github.com/postalserver/postal), [Stalwart](https://github.com/stalwartlabs/stalwart) | MIT / AGPL-3.0 | Self-hosted mail servers. Rejected: deliverability work, not thesis work |
| Visual-only editors: [EmailBuilder.js](https://github.com/usewaypoint/email-builder-js) (MIT, last push Feb 2026), [GrapesJS](https://github.com/GrapesJS/grapesjs) (BSD-3), [Mosaico](https://github.com/voidlabs/mosaico) (GPL-3.0) | — | Only needed if listmonk's own builder is not enough |
| Code frameworks: [MJML](https://github.com/mjmlio/mjml), [Maizzle](https://github.com/maizzle/framework) | MIT | Equivalent to React Email; React Email wins because the app is React |

## Rules for creative, animated e-mails

1. **Animation means GIF (or APNG).** CSS and JavaScript animation is unreliable in e-mail clients. Outlook for Windows shows only the first GIF frame.
2. **The first frame carries the message.** Someone who sees only the still image must understand the e-mail.
3. **Keep each GIF under about 1 MB, at most 3 loops, never infinite.** E-mail clients mostly ignore "reduce motion", and accessibility is the product's leading constraint.
4. **Every image has alt text; text is real text, not baked into images.** Screen readers and image-blocking clients depend on it.
5. **Contrast and dark mode:** brand colours from `design/brand/tokens.css` must keep WCAG AA contrast on light and dark backgrounds.
6. **Language:** brand newsletters are English (language rule in `AGENTS.md`); anything sent to research participants is Croatian.

## Rules that protect the study and the law

1. **Study consent is not newsletter consent (GDPR).** Newsletters need their own opt-in (double opt-in in listmonk), an unsubscribe link and a `List-Unsubscribe` header in every e-mail.
2. **No marketing e-mail to participants during the 14-day study.** It would mix with the effect of the recommendation, like gamification (PLAN O1). After the study, the final message may offer a separate newsletter opt-in.
3. **The weekly energy summary (FZ8) is part of the software solution**, not marketing. If it is sent by e-mail during the study, it belongs to the intervention and is described in chapter 3.

## Metrics for chapter 4.6

- **Click rate** is the main metric. **Open rate** is inflated by Apple Mail Privacy Protection, which pre-loads images, so report it only with that caveat.
- Unsubscribe rate, bounce rate and complaint rate. SES reviews senders whose rates rise too high, so the plan should target low single-digit bounce and near-zero complaints.
- UTM tags on every link, so newsletter clicks show up next to the other channels.

## Setup order, when it is time

1. DNS for `ionie.io`: SPF, DKIM (SES) and DMARC records; MX to Forward Email.
2. listmonk on a small VPS with its own Postgres. Keep it separate from the research database in Supabase so subscriber data and participant data never mix.
3. SES: verify the domain, leave the sandbox (request production access).
4. React Email templates in the repo, previewed with Mailpit; GIFs rendered from Remotion through gifski.
5. Signup form on the landing page → listmonk double opt-in list.
