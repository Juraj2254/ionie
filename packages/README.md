# Packages

Shared TypeScript used by more than one app. Packages never import from `apps/`.

| Folder | Content | Status |
|---|---|---|
| `contracts/` | Zod schemas: check-in, daily task, adherence, WHO-5, usage events, API errors | Implemented and tested |
| `decisions/` | Pilot-study schedule (FR12) and recommendation logic, pure and tested | Schedule done; slot logic pending, legacy R1–R7 engine still present |
| `ui-tokens/` | Brand colours, glow scale, fonts, shape, touch and motion values from `design/brand/tokens.css` | Implemented |
