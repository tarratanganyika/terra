# Task Plan — Itineraries Catalogue

## Goal

Build the two-layer itineraries system on the Terra Astro site, exactly as specified in
`kanuth-itineraries-page-blueprint.md`, sourced from `kanuth-adventures-itineraries.md`:

1. A catalogue at `/itineraries/` — hero, experience shortcuts, journey finder, filtered grid, one planning CTA.
2. Detail pages at `/itineraries/<slug>/` — breadcrumb hero, at a glance, why this journey, day by day,
   stay & travel, included/excluded, practical info, one enquiry block, related journeys.

User decisions (2026-09-07):
- Scope: catalogue **and** detail pages for every publishable trip.
- Voice: rewritten as Terra Tanganyika's own journeys, not Kanuth verbatim.
- Route: the catalogue replaces the existing editorial `/itineraries/` page.
- "follow the blueprint" — where my design proposed deviating, the blueprint wins.

## Next Step

Nothing outstanding. Uncommitted — the user commits when they are ready.

## Current Phase

All phases complete

## Phases

### Phase 1 — Extract the 93 records
**Status:** complete

Throwaway parser reads `kanuth-adventures-itineraries.md` into structured JSON: number, source title,
duration, url, price tiers, overview, day entries, included, excluded, inline notes, source circuit.
Output is inspected for parse gaps, then becomes the seed for the committed data files.

### Phase 2 — Classify and correct
**Status:** complete

Apply the blueprint's taxonomy and correction lists to every record:
- `primary_region` — one catalogue home each; Zanzibar-only → Coast & Islands; Zanzibar-start safaris →
  the destination's circuit with "Starts in Zanzibar" metadata; multi-circuit → Across Tanzania; #78
  Wami-Mbiki out of Western.
- `experience_tags`, `start_location`, `comfort_level`, `transport_mode`, `season`.
- Corrections: drop the placeholder $1,200 (→ price on request), fix duration conflicts on #7/#32/#67,
  hold #82/#88/#10 and the six 404s as draft, drop year-specific naming, drop product codes from titles,
  modernise community language, drop unverified superlatives.
- Presentation families for the near-identical variants (Meru, Ngorongoro Highlands, Saadani, Nyerere, Ruaha).

### Phase 3 — Write the data files
**Status:** complete

`src/content/itineraries/{northern,southern,western,coast,across}.ts` plus `index.ts` (types, merged
array, filter vocabulary, helpers). Hand-written in Terra's voice: titles, `card_summary` (one unique
20–30 word sentence each), `overview`, `highlights`. Day text cleaned rather than rewritten.
Each record maps to a photograph from `src/assets/images`; honest `.placeholder` where nothing fits.

### Phase 4 — Catalogue page
**Status:** complete

Rebuild `src/pages/itineraries.astro` per blueprint §Recommended catalogue page. Twelve cards rendered
initially with the remainder in a `<template>` (blueprint: do not render all 93 at once), sticky filter
bar, six experience shortcuts, result count, clear filters, recommended/duration sort, one closing CTA.
Vanilla JS only — the site ships no framework.

### Phase 5 — Detail pages
**Status:** complete

`src/pages/itineraries/[slug].astro` with `getStaticPaths`, nine sections per blueprint §Recommended
individual itinerary page. Print stylesheet behind "Download itinerary". Related journeys: shorter,
longer, and a similar style elsewhere — never the current trip.

### Phase 6 — Wire up and verify
**Status:** complete

Repoint header nav, retire/redirect the old journeys content, `npm run check`, `npm run build`,
`npm run verify` where it applies, and a browser pass at phone/tablet/desktop.

## Decisions Made

| Decision | Why |
|---|---|
| One committed `.ts` file per region, seeded by a throwaway script | Data is the artifact; no build-time parsing of a doc the README calls reference material, no overlay to keep in sync |
| Twelve cards in the DOM, rest in a `<template>` | Follows the blueprint's "do not render all 93 at once" while keeping one card template and a no-JS baseline |
| Deep rewrite of titles/summaries/overviews/highlights; day text cleaned only | That is what a visitor reads while deciding; ~600 day entries of logistics prose is a separate pass |
| "Download itinerary" is print-to-PDF | Keeps the blueprint's action without building a PDF pipeline |
| Cards past the twelfth carry `hidden` rather than living in a `<template>` | Twelve render, the rest cost nothing (lazy images inside `display:none` are never fetched) and every detail page keeps a crawlable inbound link. A `<template>` would have met the letter of the rule and left 78 pages unlinked. |
| Mobile filters open as a fixed bottom sheet, and the body is never scroll-locked | Inside the sticky bar they ate a third of the screen; locking the body lost the reader's scroll position |

## Errors Encountered

| Error | Attempt | Resolution |
|---|---|---|
