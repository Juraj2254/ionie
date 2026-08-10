# Landing page — `energo-lp`

Unbranded structural skeleton for the recruitment one-pager. WordPress block theme.

**What this is:** layout, design-token system, section scaffolding, and a working Supabase signup form.
**What this is not:** brand, colour, logo, or final copy. Every visible string is a bracketed placeholder.

The page exists to build a contact list before Croatian students scatter in mid-August — see `research/audience-research.md` §8. It is the recruitment instrument for the empirical study, not marketing decoration.

---

## Why it is greyscale

The brand name is undecided. `research/audience-research.md` §7 shortlists **Napon / Ritam / Zenit** and recommends testing them with an Instagram story poll before committing to any design system.

So the skeleton commits to none. `theme.json` carries a `primary` token holding black. When the name lands, changing that one value is the entire brand application — no markup touched.

---

## Structure

```
energo-lp/
├── theme.json          ← the design system. Start here.
├── style.css           WP header comment, nothing else
├── functions.php       enqueue + pattern category (~90 lines)
├── templates/          front-page, page, index
├── parts/              header, footer
├── patterns/           one file per page section
└── assets/
    ├── css/custom.css  form styling only
    └── js/signup.js    Supabase insert
```

One section = one pattern file. Sections are reordered by editing `templates/front-page.html`; nothing else needs to change.

## Where to make which change

| Change | File |
|---|---|
| Colour, type scale, spacing, layout width | `theme.json` — **never** hardcode in markup |
| Section copy | the matching `patterns/*.php` |
| Section order, add/remove a section | `templates/front-page.html` |
| Form fields | `patterns/signup.php` + `assets/js/signup.js` + the SQL |
| Anything else | probably `theme.json` |

---

## Setup

### 1. Supabase

Run [`supabase/waitlist.sql`](supabase/waitlist.sql) in the SQL editor of the project the MVP will use.

Read the comments in it before running. The security model — anon can INSERT and nothing else — is what keeps the participant email list private while the anon key sits publicly in the page source.

### 2. wp-config.php

Credentials stay out of this repository:

```php
define( 'ENERGO_SUPABASE_URL', 'https://YOUR-PROJECT.supabase.co' );
define( 'ENERGO_SUPABASE_ANON_KEY', 'YOUR-ANON-KEY' );
define( 'ENERGO_CONSENT_VERSION', '2026-07-v1' );
define( 'DISALLOW_FILE_EDIT', true );
```

Bump `ENERGO_CONSENT_VERSION` **every time the consent wording changes.** Ethics approval is still open; if the committee requires different text later, this is the only way to tell which participants agreed to what.

### 3. Install

Upload the `energo-lp/` folder to `wp-content/themes/` and activate. Then:

- **Settings → Reading** → set a static front page (the theme's `front-page.html` takes over)
- Create a `/privatnost/` page — the footer already links to it
- Replace `PLACEHOLDER@example.com` in `parts/footer.html`

### 4. Hosting isolation

This install shares a cPanel account with a live client site (see `CLAUDE.md`). The risk was accepted knowingly; these are the mitigations that make it a reasonable bet:

- Own directory, never inside the other site's docroot
- **Own database and own DB user**, non-default table prefix — a WP compromise then cannot read the neighbour's tables
- Auto-updates on for core, themes, plugins
- **Zero plugins.** The Supabase form is what makes this achievable; plugins are how most WP sites actually get compromised
- `DISALLOW_FILE_EDIT`, strong credentials, no `admin` username

---

## Working on the block markup

Block markup is HTML comments carrying JSON that must match each block's registered schema exactly. Mismatch produces *"This block contains unexpected or invalid content"* in the editor.

**Rules that keep this from happening:**

1. Stay inside the vocabulary already used here: `group`, `columns`, `heading`, `paragraph`, `buttons`, `list`, `quote`, `html`. No third-party blocks.
2. For anything more complex than the existing patterns, work the other direction — build it in the Site Editor, *Copy all blocks*, paste into the pattern file.
3. Paste every changed pattern into the editor and confirm no validation warning **before** committing.

Rule 3 is the one that matters. It is a ten-second check that catches the failure mode entirely.

---

## Verification

- [ ] Theme activates, no PHP notices, Site Editor opens clean
- [ ] **Every pattern inserts with no "unexpected or invalid content" warning**
- [ ] Global styles in the Site Editor show the greyscale tokens — confirms `theme.json` is driving rendering
- [ ] 375 / 768 / 1280 with no horizontal scroll
- [ ] Form submits; row appears in Supabase with the right values
- [ ] **RLS both directions:** with the anon key in the browser console, an INSERT succeeds and a SELECT returns nothing
- [ ] Submitting with the honeypot filled stores no row
- [ ] Croatian diacritics (č ć ž š đ) survive page → submit → stored value
- [ ] Lighthouse mobile ≥ 90

---

## Before the first real email is collected

Non-negotiable, and none of it is in the skeleton yet:

1. **Consent text finalised** and the privacy page live. Placeholder text is in `patterns/signup.php`.
2. **Data controller named** — a real person and contact address.
3. **Mentor asked about ethics approval.** `research/audience-research.md`:374 lists this as open with the longest lead time of anything outstanding. If Algebra Bernays requires sign-off, the consent wording may have to match it.

## Copy still to write

Every bracketed placeholder. Two constraints on whoever writes them:

- **Register.** CLAUDE.md's terminology rules (*programsko rješenje*, no anglicisms, third person) govern **the Croatian academic text only**. Landing copy is colloquial by design — that is the whole point of the cultural-specificity argument in §8. Do not let a well-meaning consistency pass academicise this page.
- **No clinical claims.** No detecting, diagnosing, or treating burnout, depression, or fatigue (`research/audience-research.md`:219). This binds public copy at least as hard as it binds the app.

The `"Umoran sam, ljut i tužan"` headline candidate flagged at `research/audience-research.md`:94 is a real quote from a named student via Civilno društvo. Using it requires attribution or anonymised-sentiment framing.
