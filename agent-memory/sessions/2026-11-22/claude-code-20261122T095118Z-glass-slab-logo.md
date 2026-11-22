---
date: 2026-11-22T09:51:18Z
agent: claude-code (claude-opus-5-5)
base_ref: 645fd1f
request: Install the ReactDrops Glass Slab Logo, recreate the ionie logo in that style and apply it everywhere the logo appears
---

# Request

Juraj asked to install the ReactDrops component "Glass Slab Logo" with the palette `#a8ecff #62c6ff #3f8cff #5a5cff #9a6bff` at 520 px height. He also asked to recreate the ionie logo in that style and use it wherever the logo appears.

# Changes

- `apps/landing/src/components/`: the registry files for `glass-slab-logo` 0.1.0, unchanged (with `liquid-glass-logo` and `soap-bubble` helpers it imports), plus `LICENSE-reactdrops.txt`. The repo has no shadcn `components.json`, so the files were copied by hand from the registry item.
- `apps/landing/public/logo.svg`: the flat silhouette of the Lilac flame mark. A gap separates the orbit from the particle; a first version without the gap read like a teapot in glass.
- `apps/landing/src/logo.tsx`, `build.mjs`, `package.json`: a React island mounted on `[data-glass-logo]` (data attributes for background, intro, scale and slabs), bundled with esbuild 0.28 into the committed `public/assets/logo.{js,css}`.
- `apps/landing/public/index.html`: the hero shows the live glass logo (up to 520 px high, 56svh on small screens) instead of the 96 px icon.
- `design/brand/logo/render.mjs`: renders settled stills of the same bundle in headless Chromium with SwiftShader. It writes all 12 icon files of the app and the landing; the monochrome layer is the flat white silhouette. `design/app-icons/glass/chrome.mjs` accepts extra flags.
- Docs: ADR 0013, tech-stack row, decisions index, docs README, developer guide (icon section, deployed URLs, change log), landing README, glass icon README, MEMORY.

# Decisions

- The landing keeps no build on Vercel: the bundle is committed.
- Icons are stills; the live component runs only where a web page shows the logo (the landing). The app has no in-screen logo yet; a future one would use an Expo DOM component.
- The landing passes `backgroundColor` Cosmic Latte so the card blends with the page (the user's snippet had none, which defaults to white), and uses 40 slabs instead of the default 17 for legibility.

# Skills used

- None.

# Validation

- `corepack pnpm check`: 9/9 tasks successful.
- Landing checked in Playwright at 1280×720: the glass renders, settles, no console errors (only GPU ReadPixels perf warnings).
- `node design/brand/logo/render.mjs <playwright chromium>`: all 12 files written; icon.png and icon-192.png inspected visually.

# Remaining work

- Check on a real phone whether the 192/180 px icons look noisy with 40 discs; if they do, render the small icons with fewer slabs.
- The UX mockups (`design/ux/`) still draw the old mark. They were claimed by another thread during this change.
- Brand conflict (flat tokens vs glass, cool palette vs sodium) stays open for Juraj.
