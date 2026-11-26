# ionie landing

Static one-pager landing page for <https://ionie.io>. Vercel serves `public/` as is, with no install or build step (`vercel.json`). The app lives separately at <https://app.ionie.io> (`apps/mobile`).

- `public/index.html` + `public/styles.css`: progressive-enhanced semantic HTML and styles mirroring `design/brand/tokens.css` ("Energy Levels": Cosmic Latte, Carbon, Regolith, Stardust, Sodium, Xenon, Potassium, Barium; Baloo 2 + Nunito; WCAG 2.2 AA).
- Hero: live ray-traced glass slab logo ([ADR 0013](../../docs/architecture/decisions/0013-glass-slab-logo.md)), mounted by `src/page.tsx` (and still built standalone as `public/assets/logo.js` from `src/logo.tsx` for `design/brand/logo/render.mjs`).
- Interactive islands (`src/page.tsx` → `public/assets/page.js` + `page.css`, bundled locally with esbuild and committed):
  - `src/CheckInDemo.tsx` using Construct Design `GlowSlider` (`src/components/construct/GlowSlider.tsx`) for an interactive 1–7 morning/afternoon check-in demo that computes ionie's deterministic slot rule live.
  - Construct Design `ReadingLight` (`src/components/construct/ReadingLight.tsx`) for the atomic emission-levels story alongside the five real emission colour swatches.
  - Construct Design `PowderLight` (`src/components/construct/PowderLight.tsx`) WebGL sodium 589 nm lamp behind the closing scene.
- `public/screens/{slot,pattern,week}.webp`: optimised WebP stills of real app screens (`B5`, `C1`, `C2` from `design/ux/mockups/`).
- `public/logo.svg`, `icon.png`, `apple-touch-icon.png`, `og-image.png`: silhouette and settled stills from `design/brand/logo/render.mjs`.

Rebuild after editing `src/`: `corepack pnpm --filter @ionie/landing build`.
Preview locally: `python3 -m http.server 8087 --bind 127.0.0.1 --directory apps/landing/public`.
