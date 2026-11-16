# ionie — plan your day by your energy

Several short energy check-ins a day reveal a person's energy pattern; ionie then recommends a time slot for the day's most important task. Energy is the central metric, not the clock. Live at [ionie.io](https://ionie.io), app at [app.ionie.io](https://app.ionie.io).

Status: pilot. A 17-day study with real users tests whether planning by energy helps ([`docs/product/pilot-study.md`](docs/product/pilot-study.md)).

## Where things are

| Folder | What |
|---|---|
| [`apps/`](apps/README.md) | The app (Expo: web, Android, iOS), its API (Hono) and the landing page |
| [`packages/`](packages/README.md) | Shared contracts, recommendation rules, brand tokens |
| [`supabase/`](supabase/) | Database schema, RLS policies, migrations |
| [`docs/`](docs/README.md) | Product requirements, pilot study, developer guide, tech stack, decision records |
| [`research/`](research/), [`analysis/`](analysis/) | Market and competitors, brand story, teardowns |
| [`design/`](design/) | Brand, app icons, videos |
| `agent-memory/`, `skills/` | Project memory and skills for AI agents |

Developers start with [`docs/developer-guide.md`](docs/developer-guide.md). Agents start with [`AGENTS.md`](AGENTS.md); several agents share this folder.
