# ionie planning board (phase 0)

A planning board drawn before the first screen, on a local Excalidraw, using the same process as `Healthcare-Hackaton/prototip/v0-ekrani`. It holds no screens yet. It covers six topics: the idea, the role of AI, onboarding, accessibility, the user's time, and the decisions Juraj must make.

The board content is **Croatian on purpose**: it is written for transfer into thesis chapter 2.3 (see the language rule in `AGENTS.md`). This README is English.

## How to open

Double-click [`ploca.html`](ploca.html) or drag it into Chrome or Edge. The whole board is one file, with no npm and no server. From WSL: `explorer.exe ploca.html` in this folder. The handwriting font loads from the internet; offline, the board uses a fallback font.

[`plan.excalidraw`](plan.excalidraw) is an export of the same board and also opens on excalidraw.com. [`PLOCA.md`](PLOCA.md) is the same content as a document, for reading and for transfer into the thesis.

## Development

```sh
cd design/wireframe
npm install
npm run dev     # http://127.0.0.1:5181
npm run check   # validate the plan and rebuild PLOCA.md
npm run ploca   # check + rebuild ploca.html
```

The board is drawn from [`src/plan.js`](src/plan.js), the single source of truth. Manual edits on the board are kept in the browser until `plan.js` changes. Menu → "Ponovno iz specifikacije" resets the board to `plan.js`. After changing `plan.js`, run `npm run ploca`.

## Labels (Croatian on the board)

| Label | Meaning |
|---|---|
| IZ IZVORA (blue) | Stated in a repository file; the source is named |
| ODLUČENO (green) | Already decided or already in code |
| PRIJEDLOG (yellow) | Recommendation awaiting Juraj's decision |
| PRETPOSTAVKA (purple, dashed) | No evidence; the card says how to test it |
| NE (grey) | Rejected, with the reason |
| ODLUČI (orange) | Decision needed before the first screen |

White cards with arrows are steps. Each step carries the seconds it takes the user, the requirement it serves (FZ in `thesis/PLAN.md` §3) and an accessibility rule.

## What the validator checks (`npm run check`)

- every IZ IZVORA and ODLUČENO card names a source, and that file exists
- every PRETPOSTAVKA says how it will be tested
- every ODLUČI outside lane 6 is listed in lane 6
- every step has seconds, a requirement and an accessibility rule
- the time budget adds up from step seconds ([`src/budget.js`](src/budget.js)): one energy check-in at most 15 s (FZ2), the whole study at most 15 minutes per participant

## Next phase

Once decisions D1–D3 are made, screens and flow join the same app as a separate spec (`src/spec.js`), as at the hackathon.

![Whole board](slike/0-cijela-ploca.png)
![AI](slike/2-ai.png)
![Onboarding](slike/3-uvodenje.png)
