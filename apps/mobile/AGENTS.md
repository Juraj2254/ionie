This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## React rules

Agents write all of this app's code. These rules close the React traps agents fall into most often. Lint enforces every rule marked *(lint)*, and `corepack pnpm check` fails on any lint warning. Why: [ADR 0010](../../docs/architecture/decisions/0010-agent-safe-react.md).

1. **The React Compiler memoizes for you** (`experiments.reactCompiler` in `app.json`). Do not write `useMemo`, `useCallback` or `memo` *(lint)*. If a library really needs a stable reference, disable that one line and give the reason.
2. **Derive, don't sync.** Compute values from props and state during render. Never copy state into other state with an effect *(lint: `set-state-in-effect`)*.
3. **Effects only talk to the outside world**: subscriptions, timers, native APIs. Handle a user action in its event handler, not in an effect that watches state.
4. **Declare components at module level**, never inside another component *(lint: `static-components`)*.
5. **Render is pure.** Do not mutate props, state or module variables, and do not read or write `ref.current` during render *(lint: `immutability`, `globals`, `refs`, `purity`)*.
6. **Hooks at the top level, complete dependency arrays** *(lint: `rules-of-hooks`, `exhaustive-deps`)*.
7. **Reanimated shared values use `.get()` and `.set()`, never `.value`** *(lint: `ionie/reanimated-get-set`)*. Read them inside worklets and animated styles, not in render.
8. **Function components only** *(lint)*.
9. **State stays local** (`useState`) until two screens need it. No state, data-fetching or form library without an ADR.
10. **Small files.** One screen per route file in `src/app/`; reusable parts in `src/components/`.

Never silence a React lint error to make `pnpm check` pass. Fix the code, or stop and explain why the rule does not fit.

## Read the source, not your memory

When you are unsure how a React, React Native, Expo or Reanimated API behaves, read the installed package before writing code: `apps/mobile/node_modules/<package>/` holds the exact version this app runs, with its types (`*.d.ts`) and source. Then use the versioned Expo docs above. References:

- Rules of React: https://react.dev/reference/rules
- React Compiler: https://react.dev/learn/react-compiler and https://docs.expo.dev/guides/react-compiler.md
- Reanimated with the compiler: https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue/ ("React Compiler support")
