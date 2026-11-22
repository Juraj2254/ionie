# Documentation index

Start here to find any document in this repository. Everything is English (language rule in [`AGENTS.md`](../AGENTS.md)). Every new document gets a row here.

## Product

| Document | Use it for |
|---|---|
| [product/requirements.md](product/requirements.md) | What ionie must do: FR1–FR12, product decisions, known risks |
| [product/pilot-study.md](product/pilot-study.md) | The 17-day pilot the app must implement: calendar, time windows, recommendation rules v1, instrument text, data and deletion, code status |
| [product/accessibility-first-sprint.md](product/accessibility-first-sprint.md) | Seven-day iOS submission plan: accessibility contract, daily workstreams, test matrix and release gates |
| [product/onboarding-research-flow.md](product/onboarding-research-flow.md) | Low-friction onboarding, truthful progress, answer storage, usage events and bounded System One UX/CX evaluation |
| [product/screen-map.md](product/screen-map.md) | Complete screen and user-flow map (lanes A–F), core flow, edge-case recovery paths and bounded offline System One (Jev) candidates |
| [product/duolingo-pattern-study.md](product/duolingo-pattern-study.md) | Measured Duolingo spacing, motion timings, interaction patterns and copy length, and how ionie maps them |
| [product/motion-and-interactions.md](product/motion-and-interactions.md) | 10 iOS interaction rules evaluation, Reanimated 4 motion tokens, screen-by-screen choreography, Liquid Glass and Reduced Motion rules |
| [product/expansion-roadmap.md](product/expansion-roadmap.md) | Post-pilot expansion plan: universal calendars (`.ics`, Google, Apple, Outlook) and iOS Home Screen Widget + Apple Screen Time "Energy Shield" |

## Build the app

| Document | Use it for |
|---|---|
| [developer-guide.md](developer-guide.md) | Living rules: product constraints, architecture, API, screens, FR status, recommendation logic, data, accessibility, React rules, checklist, change log |
| [architecture/tech-stack.md](architecture/tech-stack.md) | Technology per area with resolved versions, what matches and differs from the hackathon, risks, rejected options |
| [architecture/decisions/](architecture/decisions/README.md) | One record per technical decision (0001–0013) |
| [../apps/mobile/README.md](../apps/mobile/README.md) | Run the Expo app on a phone or in the browser, web export |
| [../apps/mobile/AGENTS.md](../apps/mobile/AGENTS.md) | Expo instructions and React rules for agents |
| [../apps/backend/README.md](../apps/backend/README.md) | Run and configure the Hono API, tests, Vercel bundle |
| [../apps/landing/README.md](../apps/landing/README.md) | The static landing page on ionie.io |
| [../packages/README.md](../packages/README.md) | Shared contracts, decisions and tokens |
| [../supabase/](../supabase/) | Schema, RLS policies, migrations |

## Research and brand

| Document | Use it for |
|---|---|
| [../research/market-overview.md](../research/market-overview.md) | Market and competitor research (not audience research) |
| [../research/competitors/](../research/competitors/) | Competitor screenshots |
| [../analysis/focuzed-teardown.md](../analysis/focuzed-teardown.md) | Teardown of the closest competitor, Focuzed |
| [../research/brand-story.md](../research/brand-story.md) | ionie "Energy Levels" brand story |
| [../research/newsletter-tooling.md](../research/newsletter-tooling.md) | Newsletter tooling for after the pilot: Brevo, listmonk, SES, React Email, GIF rules, costs, metrics |
| [../research/hosting-domains.md](../research/hosting-domains.md) | Settled hosting and domain setup |
| [../design/brand/tokens.css](../design/brand/tokens.css) | Canonical brand tokens |
| [../design/ux/](../design/ux/README.md) | Local Excalidraw screen and user-flow board (`src/spec.js`, `screen-map.excalidraw`, `screen-map.png`) |
| [../design/app-icons/](../design/app-icons/) | App icon source and exports |
| [../design/app-icons/glass/](../design/app-icons/glass/) | Glass icon, widget and idle-loop exploration (not shipped) |
| [../design/reels/bible.md](../design/reels/bible.md) | Reel series rules; one folder per video |

## Project memory

| Document | Use it for |
|---|---|
| [../agent-memory/MEMORY.md](../agent-memory/MEMORY.md) | Durable project facts for every agent |
| `../agent-memory/sessions/` | One record per atomic change |
| [../agent-memory/active/README.md](../agent-memory/active/README.md) | Live claims of agents working in the shared folder right now (git-ignored) |
