---
date: 2026-11-26T13:42:00Z
agent: antigravity (Gemini)
base_ref: 27d5feed691f8327a00723527873758740c9fc7b
request: Build the full ionie.io one-pager landing page using Construct Design MCP, full ionie branding and logo, CTAs to app.ionie.io, and zero academic or thesis mentions
---

# Request

Build a complete, brand-faithful one-pager landing page for `ionie.io` in `apps/landing` using Construct Design MCP components, ionie's full Energy Levels branding and live Glass Slab Logo, clear CTAs to `https://app.ionie.io`, and strictly consumer product copy with no mention of academic work, thesis, or pilot studies.

# Changes

- `apps/landing/src/components/construct/{GlowSlider,ReadingLight,PowderLight}.tsx`: installed via exact Construct Design MCP curl commands (`"use client"` directive removed for esbuild React bundle; physics, keyboard handling, and reduced-motion branches preserved intact).
- `apps/landing/src/CheckInDemo.tsx`: interactive 1–7 Morning/Afternoon check-in demo built on Construct Design `GlowSlider` tiles that computes ionie's deterministic slot rule live with tabular numbers and the non-judgmental Glow 1–7 scale.
- `apps/landing/src/page.tsx`: single React bundle entry point mounting `[data-glass-logo]` (approved 40-disc ADR 0013 Glass Slab Logo) and the three Construct Design islands (`checkin-demo`, `reading-light`, `powder-light`).
- `apps/landing/build.mjs`: builds both `public/assets/logo.js` (preserved for `design/brand/logo/render.mjs`) and `public/assets/page.js` (+ CSS and `.LEGAL.txt` license files).
- `apps/landing/public/screens/{slot,pattern,week}.webp`: optimised 720 px wide WebP stills (167 KB combined) generated from clean consumer app mockups (`B5`, `C1`, `C2` in `design/ux/mockups/`).
- `apps/landing/public/index.html` & `apps/landing/public/styles.css`: progressive-enhanced semantic one-pager alternating Cosmic Latte, Deep Carbon, and Warm White across five sections (Hero with Glass Slab Logo + floating slot card, Deep Carbon interactive check-in sheet, horizontal-snap iPhone screen showcase, ReadingLight + five real atomic emission swatches, Deep Carbon PowderLight closing scene with ionie bee mascot and minimal footer), with consistent `Open ionie` CTAs to `https://app.ionie.io`.
- `apps/landing/README.md`, `docs/developer-guide.md`, `agent-memory/MEMORY.md`: updated living documentation and durable project memory.

# Decisions

- Kept `apps/landing/public/` 100% static with no Vercel build (`vercel.json` unchanged) by bundling `page.js` alongside `logo.js` locally via esbuild.
- Used progressive-enhanced HTML in `public/index.html` so all headings, descriptions, mockups, and CTAs render immediately without JavaScript.
- Kept `logo.js` standalone so `design/brand/logo/render.mjs` continues working without modification.
- Selected only jargon-free product mockups (`B5`, `C1`, `C2`) and excluded `B2` (contains pilot placeholder box) and `H1` (mentions "Day 6 of 17").
- Tuned `GlowSlider` `hot` prop to burnished sodium ember `#b86900` so white slider text stays WCAG AA legible while the internal radial light bloom still glows sodium `#ffb81c`.

# Skills used

- `repo-sync` — already vendored at `skills/repo-sync/SKILL.md`.
- `browser-automation` — BB runtime skill for live preview verification (not vendored into repo).
- Construct Design MCP (`search_designs`, `get_design`, `design_guide`).

# Validation

- `corepack pnpm --filter @ionie/landing build`: passed (124 ms, zero warnings/errors; `logo.js` 307.5 KB, `page.js` 339.1 KB).
- Headless Chromium visual & DOM verification across `1536x864`, `1440x900`, `1280x800`, `768x1024`, `390x844`, `390x660`, `320x568`: zero horizontal overflow at all widths, CTA visible above fold on 390–1536, interactive GlowSlider keyboard update verified (`09:00 – 12:00` → `14:00 – 17:00`), `prefers-reduced-motion: reduce` verified, two rounds of screenshot inspection completed.
- `corepack pnpm check`: run before commit (see final commit report).
- Copy audit grep for academic/thesis/pilot/research terms across `apps/landing/public/index.html` and `apps/landing/src/`: zero matches.
- Live BB browser preview opened at `http://127.0.0.1:8087/`.

# Remaining work

- Physical mobile device check on iOS Safari and Android Chrome once Vercel deploys `https://ionie.io` from `main`.
