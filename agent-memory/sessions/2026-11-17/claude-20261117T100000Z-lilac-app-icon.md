---
date: 2026-11-17T10:00:00Z
agent: claude-code (claude-opus-5-5)
base_ref: 58b72ad
request: Pick one glass icon for the test version and set it everywhere, including the phone home-screen shortcut
---

# Request

Juraj asked the agent to choose one of the glass icons for the test version of the app, set it everywhere, and make it the icon when the app is added to a phone's home screen.

# Changes

- `design/app-icons/glass/`: `export.mjs` (writes the chosen icon to every target), `chrome.mjs` (CDP helper, now shared with `render.mjs`), export modes in `glass.mjs` (`layer` all/norim/bg/glyph, `glyphScale`), README updated.
- `apps/mobile/assets/`: new `icon.png`, `favicon.png`, Android adaptive foreground/background/monochrome.
- `apps/mobile/app.json`: adaptive icon layers and PNG favicon.
- `apps/mobile/public/`: `index.html` web template (manifest, apple-touch-icon, standalone tags), `manifest.webmanifest`, 180/192/512/maskable icons.
- `apps/landing/public/`: new `icon.png`, `apple-touch-icon.png`, `og-image.png`; `index.html` links them.
- `docs/developer-guide.md` §3 *App icon and home-screen shortcut*, change-log row, Last reviewed. `agent-memory/MEMORY.md` icon line.

# Decisions

- Lilac flame: closest to Juraj's reference video, and its potassium purple continues the V4 icon testers already know.
- The maskable icon drops the rounded-square rim, because Android masks it into a circle.
- The home-screen shortcut opens standalone; iOS needs this for Web Push later (ADR 0005).

# Skills used

- None.

# Validation

- `corepack pnpm check`: 9/9 tasks passed.
- `expo export --platform web` to a temp folder: `index.html` carries the manifest, apple-touch-icon and apple tags; manifest served as `application/manifest+json`; the app rendered in headless Chrome.
- Exported PNGs checked by eye (sizes and opacity via `file`).

# Remaining work

- Check on real phones after the deploy: iPhone Safari → Share → Add to Home Screen; Android Chrome → Add to Home screen. iOS caches old touch icons, so remove an old shortcut first.
