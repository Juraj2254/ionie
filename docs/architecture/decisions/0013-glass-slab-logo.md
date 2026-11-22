# 0013. Ray-traced glass logo (ReactDrops Glass Slab Logo)

- Status: Accepted
- Date: 2026-11-22

## Context

Juraj asked to recreate the ionie logo in the style of the ReactDrops component "Glass Slab Logo" (`glass-slab-logo`, v0.1.0) and to apply it everywhere the logo appears. The component turns a silhouette into a stack of tinted glass discs and ray traces it in WebGL 2. It handles refraction, Fresnel reflection, total internal reflection and absorption, with a lit card behind the stack. Sampling is progressive and stops once the image settles. It respects reduced motion and pauses when hidden (IntersectionObserver, page visibility). It is a DOM/WebGL React component, not React Native.

Until now the logo appeared in two kinds of places. The landing hero showed a 96 px `icon.png`. Static icons covered the app icon, favicon, home-screen shortcut, Android adaptive layers and the landing og-image (Lilac flame, `design/app-icons/glass/`).

## Decision

1. **Silhouette:** `apps/landing/public/logo.svg` is the Lilac flame mark drawn flat: the particle with eye cut-outs, the tilted orbit and the electron. A gap separates the orbit from the particle so each glass disc keeps the depth order.
2. **Component vendored, not installed from a registry at build time:** the registry files (`npx shadcn@latest add https://reactdrops.dev/r/glass-slab-logo.json`) live unchanged in `apps/landing/src/components/`, with the licence text in `LICENSE-reactdrops.txt`. The repo has no `components.json`, so the files were copied by hand from the registry item.
3. **Live on the landing:** `apps/landing/src/logo.tsx` mounts the component on every `[data-glass-logo]` element. The palette is `#a8ecff #62c6ff #3f8cff #5a5cff #9a6bff`, the logo is 40 discs, the card sits on the Cosmic Latte background and the box is up to 520 px high. esbuild bundles it into `public/assets/logo.js` and `logo.css`. The bundle is committed, so Vercel still serves `public/` without a build step.
4. **Stills everywhere else:** app icons and og-images cannot run WebGL. `design/brand/logo/render.mjs` renders the same bundle in headless Chromium (SwiftShader), waits until the image has settled and writes every icon file. The Android themed (monochrome) layer stays the flat silhouette in white. `design/app-icons/glass/export.mjs` no longer writes the shipped icons.

## Consequences

- The landing loads React 19 and the renderer: about 310 kB of JavaScript, minified. The hero is empty until the module runs. Without WebGL 2 the component falls back to the flat silhouette.
- The ReactDrops Component License 1.0 allows use in end products, including browser-delivered JavaScript. It forbids redistributing the component as a reusable asset (component libraries, templates or kits). Keep the repository private, or exclude `apps/landing/src/components/` before publishing anything open source. Keep the licence header in the source files.
- The glass-disc look adds gradients and depth. That still contradicts the flat Duolingo-like brand rules in `design/brand/tokens.css`, the same open point the Lilac flame icon raised. The cool xenon-to-lilac palette also moves away from the warm sodium accent.
- A 192 px icon with 40 discs reads as stripes. If the small icons look noisy on a phone, render them with fewer discs (`data-slabs`).
- The Expo app does not show the logo in any screen yet. If a screen needs it later, use an Expo DOM component (`'use dom'`) on native. That needs `react-native-webview` and an update to this record.
