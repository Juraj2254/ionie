# Pencil workflow

How to produce `design/ux/screen-map.pen` with pen.dev. The board is a committed repository artifact, so the file carries no absolute machine paths, no participant data and no credentials.

## Setup (once per machine)

1. Install the CLI: `npm install -g @pen.dev/cli` (Node 22.19 or later).
2. Authenticate: `pen login`. Juraj does this once; the session token lives in `~/.pencil/` and is a secret. Never commit it, never print it.
3. Alternative: the pen.dev desktop app or IDE extension exposes the same tools over MCP. Enable the client in Settings → MCP and confirm with the client's MCP list.

## Build, one frame per pass

Headless from the terminal:

```
pen interactive -o design/ux/screen-map.pen
```

In the shell: `get_app_state()` first, then `execute({ input: '...' })` with pen-native operations such as `Insert(document, {...})` and `TakeScreenshot([frameId])`, then `save()` and `exit()`. With the MCP transport instead, call the same tools the host exposes (`batch_design`, `get_screenshot`, `snapshot_layout` with `problemsOnly: true`). Adapt to whichever transport is live. Report real tool output; never describe a screenshot that was not taken.

Discipline:

- One frame per pass: Cover, then each flow lane, then UXStates, EdgeCases, Annotations.
- At most about 25 operations per batch call.
- Screenshot after every batch. Fix overlap, clipping and spacing before the next batch.
- Save after every frame, not only at the end.

## Export and hand-over

1. Export the whole board to PNG: `design/ux/screen-map.png`.
2. Commit the `.pen` file and the PNG together, with the session record, in the same atomic change.
3. Add a `design/ux/` row to `docs/README.md` when the board is new.

## Fallback

No login, no desktop app, no MCP connection: write the map as Mermaid flowcharts plus the state checklist under `docs/product/`, mark every screen ID, and record in the session record that the `.pen` board is still missing. Never block a mapping request on the tool.
