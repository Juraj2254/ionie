# 0007. Brand tokens, fonts and motion

- Status: Accepted
- Date: 2026-11-15

## Context

The brand is ionie, "Energy Levels" (`research/brand-story.md`), with canonical CSS tokens in `design/brand/tokens.css` and fonts Baloo 2 (headings) and Nunito (text), decided 26 Oct 2026. The hackathon kept tokens in a `ui-tokens` package, bundled fonts through `expo-font`, and chose Reanimated 4, React Native Skia, Rive and Remotion for motion.

## Decision

- `packages/ui-tokens` mirrors `design/brand/tokens.css` as TypeScript. The CSS file stays canonical: change it first, then the package.
- Fonts from `@expo-google-fonts/baloo-2` and `@expo-google-fonts/nunito`, loaded with `expo-font` in the root layout. The files are bundled with the app, so no font CDN is called at runtime.
- Motion: **Reanimated 4** (installed). **React Native Skia** and **Rive** (`@rive-app/react-native`) are added only when a screen needs them, with `npx expo install` and a check that they run in Expo Go. **Remotion** for brand videos (English, per the language rule).
- Haptics through `expo-haptics` on native only.

## Consequences

- App icon: V4 "Skok energije" (chosen 26 Oct 2026), copied from `design/app-icons/ios/v4-skok-1024.png` to `apps/mobile/assets/icon.png` and used as the web favicon. Android adaptive layers and the presence states in `design/app-icons/v4-stanja/` are not wired yet.
- Gamification is out of scope during the pilot ([requirements](../../product/requirements.md#product-decisions)); motion must not reward streaks.
