# Progress Log: Site-wide contrast uplift

## Session 1 — 2026-08-27

### Context restored
- Prior plan `.planning/cultural/` reported complete (53/53 cultural gate, 15
  prior phase gates green, `contrast-audit.mjs` passing 27 pairings).
- Root `task_plan.md` / `progress.md` / `findings.md` hold the full four-page
  rebuild history (Phases 0–15). Left untouched; this task gets its own plan
  directory.
- New plan created: `.planning/2026-08-27-contrast-uplift/`, now the active plan.

### Recon done
- Located nomad archive, Terra tokens, and the two existing contrast gates.
- Tallied nomad's palette; confirmed Playwright + chromium + sharp available.
- Found a latent defect in `contrast-audit.mjs` (hand-copied palette, stale
  token names) — scheduled into Phase 3.

### Decisions taken from the user
- Scope: **site-wide** (tokens + all four pages).
- Nomad's role: **contrast relationships**, Terra's palette preserved.
- Floor: **match nomad's measured ratios**, whatever they are.

### Next
Phase 1 — build `scripts/measure-nomad.mjs`, capture nomad's per-role floor,
capture Terra's current baseline, write the gap table.

### Phase 1 complete — both sides measured
- Built `scripts/measure-nomad.mjs` (reuses `CONTRAST_PROBE`; renders the
  archived home.html offline with the network blocked). 49 runs on CSS grounds,
  37 photo-ground sections excluded and reported via their overlay rules.
- Two false starts on that script, both recorded in the Errors table.
- Built `scripts/measure-terra.mjs`. Fresh `npm run build`, then all four routes
  probed: 178 runs, plus pixel-sampled over-media runs per route.
- Findings written up in full in `findings.md`.

### Phase 2 — proposal ready, awaiting user review
Five changes proposed, every one using an existing Terra token. Hero and banner
display titles deliberately excluded (Terra already beats nomad there).


### Phases 3, 4, 5 complete — the uplift ships
- **RED:** new `verify-contrast.mjs` failed 119/243 runs across three tiers.
- **GREEN:** 239/239 runs at or above nomad's floor.
- Four defects found only by measuring the rendered page, all recorded in
  `findings.md` under "Corrections made during implementation".
- Lint clean (1 pre-existing warning), production build clean.
- Screenshots of all four routes at 1440 and 390 reviewed.

### Known-red gates that are not this work
Phases 4, 5, 7, 9, 10, 14 fail on copy and link assertions owned by the
concurrent global-navigation redesign (`src/content/site.ts`, and the hero
tagline in `src/content/home.ts`). Every contrast assertion inside them passes.
Left red deliberately.
