# Progress Log

## Session: 2026-09-07

### Current Status
- **Phase:** 1 - Requirements & Discovery
- **Started:** 2026-09-07

### Actions Taken
-

### Test Results
| Test | Expected | Actual | Status |
|------|----------|--------|--------|

### Errors
| Error | Resolution |
|-------|------------|

## Session 1 — 2026-09-07

**Phase 1 — Extract: complete.**
- `scratchpad/extract.mjs` parses all 93 source entries; `scratchpad/generate.mjs` emits
  `src/content/itineraries/programmes.ts` (4,800 lines, generated, regenerable).
- Day text cleaned in the generator via a targeted rewrite table: hype vocabulary, unverified
  superlatives, quotation marks around scraped phrases, and the dated community language
  ("primitive customs", "bushmen", "tribe") are all gone from rendered text. Four residual matches
  remain in *source slug keys only*, which are internal join keys and never rendered.
- 26 journeys carry real tiered pricing; 63 carried the $1,200 placeholder and now carry none;
  4 publish no price at all.

**Phases 2 and 3 — Classify and write: complete.**
- `index.ts` — types, filter vocabulary, standard inclusion/exclusion lists, and the derived
  helpers (`published`, `priceLabel`, `related`, `practical`) so nothing is hand-repeated per trip.
- Five editorial files, 93 records, every source mapped exactly once, no duplicate slugs:
  northern 31 · southern 38 · western 4 · coast 7 · across 13.
- Taxonomy corrections applied: "Tanzania & Zanzibar" dissolved — Zanzibar-only journeys to
  Coast & Islands, Zanzibar-departure safaris to the destination's own circuit with `start: 'zanzibar'`,
  multi-circuit journeys to Across Tanzania, Wami-Mbiki out of the Western Circuit.
- Presentation families in place: Kilimanjaro routes, Mount Meru climbs, Ngorongoro Highlands treks,
  Nyerere journeys, Saadani: bush & beach, Ways into Ruaha, Mikumi from the coast, Udzungwa treks,
  Magoroto forest stays, Mahale journeys, Gombe journeys, Swahili coast history, Zanzibar island stays.
- Three records held as `status: 'draft'` with the reason recorded in `hold`: the Ndutu calving
  safari (no day-by-day published), Zanzibar–Nyerere 3-day and Mikumi-from-Zanzibar-by-ferry
  (both carry another trip's day-by-day).
- One extension to the blueprint's vocabulary: `start: 'mwanza'`, because the Lake Victoria route
  genuinely begins there and none of the five listed start points is honest for it.

**Phases 4, 5 and 6 — Pages, routes and verification: complete.**
- `src/pages/itineraries/index.astro` — the catalogue: hero, six experience shortcuts, sticky journey
  finder (region tabs + five filters + sort + live count + clear), the grid, one closing planning block.
  Roughly 60 lines of vanilla JS; the site still ships no framework.
- `src/components/JourneyCard.astro` — one card template, used by the grid and by related journeys.
- `src/pages/itineraries/[slug].astro` — 90 static pages, nine sections each. Day-by-day is a native
  `<details>` accordion (a timed list for the hour-by-hour day trips, a paragraph for the four prose ones).
  "Download itinerary" opens every day and calls `window.print()` against a print stylesheet.
- `src/content/journeys.ts` and the old `src/pages/itineraries.astro` removed; header nav "Itineraries"
  repointed from `/#journeys` to `/itineraries/`; the homepage journeys section now links to the catalogue.
- `scripts/build-itineraries.mjs` committed with an `npm run itineraries:data` script, so the generated
  file's "regenerate rather than hand-edit" instruction is actually true. README documents the layer.

**Verification**
| Check | Result |
|---|---|
| `npx astro check` | 0 errors, 0 warnings, 0 hints |
| `npm run build` | 103 pages |
| `npm run verify` (project audit, 12 pages × 3 viewports) | 118 links checked, 0 failures |
| Catalogue filters, desktop | 12 of 90 → chimpanzees 7 of 7 → southern 36 → southern+day 7 → southern+day+luxury shows the empty state → show more 24 of 90 |
| Catalogue filters, mobile sheet | filters apply, scroll position kept, no console errors |
| No-JS baseline | 12 cards visible, all 90 detail links present in the HTML |
| All 90 detail pages | h1, programme, ≥3 highlights, ≥10 inclusion rows, related journeys with no self-link, 2+ enquiry triggers, no $1,200, no product codes, no dated community language, no hype vocabulary |

**Not committed.** The user made their own commit (`d77afc5`) partway through this session, which swept
in the then-current `programmes.ts`. Their commit was left untouched; everything since is in the working tree.
