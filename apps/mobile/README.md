# ionie app

Expo SDK 58 / React Native 0.88, TypeScript, Expo Router. Routes in `src/app/`, components in `src/components/`. UI copy is English; research items stay Croatian.

Current screen: energy check-in (two 1–7 scales). It validates with `@ionie/contracts` but does not send yet; sign-in comes first. Full status: [developer guide §3](../../docs/developer-guide.md#3-screens-and-flow).

## Run

From the repository root:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm mobile                                            # scan the QR in Expo Go (SDK 58)
corepack pnpm --filter @ionie/mobile exec expo start --tunnel   # phone not on the same network
corepack pnpm --filter @ionie/mobile web                        # browser on :8081
```

## Web deployment

`vercel.json` builds the backend bundle, then the web export into `dist`, in region fra1. `api/index.js` loads the server-only bundle from `.server/api.cjs` (generated, ignored). The Vercel project `ionie-app` deploys `main` of `Juraj2254/ionie` to <https://app.ionie.io> ([ADR 0006](../../docs/architecture/decisions/0006-deployment.md)).

## Check

```sh
corepack pnpm check
corepack pnpm --filter @ionie/mobile exec expo install --check
corepack pnpm --filter @ionie/backend build:vercel
EXPO_NO_DOTENV=1 corepack pnpm --filter @ionie/mobile export:web
```

Add Expo modules with `npx expo install <package>`. Read [AGENTS.md](AGENTS.md) before touching Expo APIs.
