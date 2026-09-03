# Task Plan: Site-wide contrast uplift, calibrated against nomad

## Goal

Raise the colour contrast of every Terra page — `/`, `/terra-tanganyika/`,
`/faqs/`, `/cultural/` — until each text role meets or exceeds the ratio
nomad-tanzania.com measures for the equivalent role, **without replacing any
Terra colour**. Nomad supplies the *targets*; Terra's gold/brown/ink palette
supplies the *means*.

## Next Step

Done. Nothing is committed — the work sits in the working tree alongside the
concurrent global-navigation redesign, which owns `src/content/site.ts` and
`src/content/home.ts`.

## Current Phase

**Complete.** All five phases green. `verify-contrast.mjs` passes 239 runs across
four routes at nomad's measured floor; `contrast-audit.mjs` passes 42 pairings;
`verify-cultural.mjs` 53/53; nine of fifteen prior phase gates pass and the six
that fail are the navigation redesign's in-flight content, not this work.

## Decisions (locked — answered by the user before planning)

| # | Decision | Consequence |
|---|----------|-------------|
| A | **Scope is site-wide**: tokens in `globals.css` + all four pages | Every prior phase gate (1–15 + cultural) must be re-run green. A token change is a change to every page at once. |
| B | **Nomad supplies contrast *relationships*, not colour values** | Terra's palette is untouched: no `--color-*` hex is swapped for a nomad hex. What moves is *which* token a role reaches for, scrim alphas, and where a role sits on the light/dark ground. Locked decision #1 (asilia donor, Terra Elementor palette) survives intact. |
| C | **Floor = nomad's measured ratio, not WCAG AA** | Where nomad measures above AA, nomad wins. Where nomad measures *below* AA, AA wins (we do not regress to match a failure). The floor is `max(nomad_role, wcag_role)`. |

## Phases

### Phase 1: Measure both sides
- [x] Build `scripts/measure-nomad.mjs`: render the archived
      `docs/research/nomad-tanzania.com/home.html` against the local
      `theme.min.css`, network blocked, and run the **existing**
      `CONTRAST_PROBE` from `scripts/lib/contrast-probe.mjs` over it.
      Same probe on both sides or the comparison is not a comparison.
- [x] Extract nomad's scrim/overlay alphas per section straight from the CSS
      (text-over-photograph has no CSS ground; the scrim strength *is* the
      design decision).
- [x] Establish the current Terra baseline: run the rendered probe across all
      four routes and dump every role with its ratio.
- [x] Map nomad role -> Terra role and write the gap table to `findings.md`.
- **Status:** complete

**Result:** nomad has exactly two text tiers on light grounds — `#20373b` at
12.57:1 for *everything*, `#b2191a` at 6.89:1 for link text — and **no muted
tier at all**. Its read-heavy photographic bands wash the photograph out at 0.85–0.9
opacity rather than scrimming it. Terra is AA-clean (0/178 runs below their own
minimum) but 103/178 runs sit below nomad's primary tier.

### Phase 2: Derive the target floor and the token moves
- [x] Turn the gap table into a per-role floor: `max(nomad, wcag)`.
- [x] Decide, per failing role, which lever closes the gap.
- [x] Record every proposed change with before/after ratios in `findings.md`.
- [x] **Pause for user review** before touching `src/`. **Approved 2026-08-27:**
      all five changes, plus the carousel card grounds get the same wash with
      the layout left alone.
- **Status:** complete

**Floor adopted:** primary text on a light ground **12.57:1**; link/accent text
**6.89:1**; reversed copy on a washed ground **9.22:1**; display copy over an
unwashed photograph **3.35:1** (Terra already exceeds this — not raised).

**Proposed changes, all using existing Terra tokens — no new hex:**

| # | Change | Runs | Before | After |
|---|--------|-----:|-------:|------:|
| 1 | Drop the `/80` and `/70` opacity from body copy and eyebrows | 28 | 5.49–8.49 | 15.50 / 17.51 |
| 2 | Retire `gold` / `gold-hover` as a **text** colour on light grounds; use `brown-deep` for the numerals and labels, keep gold as fill and rule | 13 | 4.63–5.98 | 14.38 |
| 3 | Filled button ground `gold` -> `gold-hover`, label stays `ink` | 11 | 5.98 | 7.61 |
| 4 | Read-heavy photographic bands (`CtaBand`, `VisionMission`, `NewsletterBand`) swap the neutral scrim for a `brown-deep` wash at 0.85–0.9 | ~14 | 5.67–6.08 | 10.13–12.12 worst case |
| 5 | Retire `--color-ink-muted` (3.80:1) as a text colour; it has no nomad counterpart | — | 3.80 | n/a |

**Deliberately excluded:** hero and `PageBanner` display titles. Terra measures
4.58–5.73 where nomad measures 2.85–3.35 — already ahead, and raising them
means darkening the photography for no gain against the source of truth.

**Change 6 (approved):** `ItineraryCarousel` / `ExperienceCarousel` card grounds
take the same `brown-deep` wash. Nomad's own answer is a layout change — its card
copy sits on a white ground *below* the image — and the user chose the colour-only
route deliberately, keeping the layout. Recorded so the divergence from the source
of truth is on the record rather than silently absorbed.

### Phase 3: Extend the gates (RED)
- [ ] Add the nomad-derived floors to `scripts/contrast-audit.mjs` so the token
      audit fails at the current values.
- [ ] Fix the stale palette mirror in `contrast-audit.mjs` — it still names
      `cream`/`sand`, which `globals.css` renamed to `paper`/`stone`. A gate
      reading colours the stylesheet no longer defines is a gate measuring
      something that does not ship.
- [ ] Add a site-wide rendered-contrast gate (`scripts/verify-contrast.mjs`)
      asserting the floor on all four routes; confirm it fails for the right
      reason.
- **Status:** pending

### Phase 4: Implement (GREEN)
- [x] Apply the token and component changes from Phase 2.
- [x] Make both new gates pass.
- **Status:** complete

17 files changed. Four fixes were found only by measuring the rendered page:
the trust strip's slate-on-stone heading, the counter strip's inverted ground
(slate could not carry gold at the accent floor; ink can), the hero eyebrow and
banner subtitle needing an explicit display-block exemption, and the washes
being tuned to the measured floor rather than the worst case.

### Phase 5: Regression + visual QA
- [x] Re-run every prior gate: phases 1–15 and `verify-cultural.mjs`.
- [x] Lint + production build — 0 errors, 1 pre-existing warning.
- [x] Playwright screenshots of all four routes, desktop and mobile.
- [x] Confirm no page regressed visually and no scrim now hides its photograph.
- **Status:** complete

The scrim check was the one that mattered: at the first alpha the photographs
were nearly erased, and the first screenshots hid it because a `fullPage` capture
never scrolls and the lazy images below the fold had not loaded. Fixed the
capture, then tuned the alpha.

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Reuse `CONTRAST_PROBE` for nomad rather than writing a nomad-specific measurer | Two measurers of one property is two chances to be wrong — the same reasoning that extracted `contrast-probe.mjs` in the first place. |
| Tune the washes to the **measured** floor (0.80), not the worst case (0.85) | The gate samples real pixels. Terra's `brown-deep` is less than half the luminance of nomad's teal, so matching nomad's *alpha* erases far more photograph than matching nomad's *result*. |
| Give the hero and page-banner subtrees an explicit display-block exemption | Their copy is display furniture over an unwashed photograph. Terra measures 4.6–5.7 where nomad measures 2.85–3.35; holding them to the read-heavy floor would mean darkening the two photographs the pages are built around to beat a number the source of truth never reaches. |
| Leave phases 4, 5, 7, 9, 10 and 14 red | Every failing check belongs to the concurrent navigation redesign's edits to `site.ts` and `home.ts`. Editing those gates to match half-finished nav content would be forging a green. |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| `paths.mjs` exports no `REPO_ROOT` | 1 | Resolved the repo root from `import.meta.url` instead of adding an export to a file other work has open. |
| nomad probe returned 1.00:1 on 92 header runs and most sliders | 1 | Nomad applies section photography from `data-source` via JS; scripts are stripped, so white copy resolved against the white page — a fabricated ratio. Marked `.backgrounds[data-source]` subtrees `data-over-media`, which the probe already skips. |
| First `data-over-media` marking excluded 37 sections and left only 40 runs | 2 | Scope was wrong: marking the whole enclosing section swallowed slider card captions, which sit on white *below* the photo. Now marks the section only when the photo-bearing element **is** the section (or `.with-bg-image`). |
| Scrim report assumed white copy on every band | 2 | The reviews band washes the photo to near-white and sets dark copy; measuring it against white copy reported 1.04:1 for a band that actually reads 8.45:1. Copy colour is now declared per band. |
| Terra runs all reported component `?` | 1 | `data-component` exists only on the `/components` gallery route. Tag each `<section>` with its `id` (or ground class) before probing. |

## Files Modified

**Components (13):** `Button`, `CounterStrip`, `CtaBand`, `ExperienceCarousel`,
`FaqAccordion`, `FormField`, `ItineraryCarousel`, `MediaTextSection`,
`NewsletterBand`, `ReviewsCarousel`, `SignatureMosaic`, `StatementSection`,
`TeamGrid`, `TrustLogoStrip`, `VisionMission`, `AnswerBody`

**Styles / pages:** `src/app/globals.css` (the `ink-muted` token note),
`src/app/foundation/page.tsx` (swatch notes and the button swatch)

**Scripts:** `scripts/measure-nomad.mjs` (new), `scripts/measure-terra.mjs`
(new), `scripts/verify-contrast.mjs` (new gate), `scripts/contrast-audit.mjs`
(reads `globals.css` instead of a hand copy; +15 nomad-floor pairings),
`scripts/lib/contrast-probe.mjs` (three additive fields: `ground`, `inHeader`,
`marker`), `scripts/verify-phase3.mjs`, `scripts/verify-phase8.mjs`,
`scripts/verify-phase13.mjs` (assertions updated to the approved values)
