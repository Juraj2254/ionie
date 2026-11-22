# ionie landing

Static landing page for <https://ionie.io>. Vercel serves `public/` as is, with no install or build step (`vercel.json`). The app lives separately at <https://app.ionie.io> (`apps/mobile`).

- `public/index.html`: content and styles. Colours and fonts mirror `design/brand/tokens.css`; text is Carbon on Cosmic Latte (WCAG AA).
- Hero: the ray-traced glass logo ([ADR 0013](../../docs/architecture/decisions/0013-glass-slab-logo.md)). `src/logo.tsx` mounts the vendored ReactDrops component (`src/components/`, licence in `LICENSE-reactdrops.txt`) on `[data-glass-logo]`. `corepack pnpm --filter @ionie/landing build` bundles it into `public/assets/` (commit the output; Vercel runs no build).
- `public/logo.svg`: the flat ionie silhouette the glass is cut from. `public/icon.png`, `apple-touch-icon.png`, `og-image.png`: stills from `design/brand/logo/render.mjs`.

Preview locally: `python3 -m http.server 8087 --bind 127.0.0.1 --directory apps/landing/public`.

This is the first, minimal version (15 Nov 2026). Messaging is revised once the personas are done.
