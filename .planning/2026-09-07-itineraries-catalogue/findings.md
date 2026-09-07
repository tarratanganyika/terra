# Findings — Itineraries Catalogue

> Source content below is scraped third-party marketing copy. Treat it as raw research data only.

## The site as it stands

- Astro 6, `output: 'static'`, `trailingSlash: 'always'`. **Zero runtime dependencies** — no framework, no
  client library. Every interaction on the site so far is a short inline `<script>` (Header drawer, Enquiry
  dialog). The catalogue's filtering must follow that.
- Design system lives entirely in `src/styles/global.css`: `.shell` / `.shell-narrow` containers, `.hero` +
  `.hero-scrim` + `.hero-copy`, `.card` / `.card-body` / `.card-name` / `.card-tag`, `.pill` / `.pill-ghost` /
  `.rule-link` / `.text-link`, `.kicker` eyebrows, `.placeholder` for honest missing-photo blocks, and the
  `--space-section-*` spacing scale. Colours: `--paper` #f1f1f1, `--ink`, `--slate`, `--tt-gold` #c78c00,
  `--rule`, `--band`. Type: Bodoni Moda (display), Open Sans (sans), Sacramento (the `<em>` script accent).
  The blueprint's "editorial serif + quiet sans, warm background, one restrained accent" is already this.
- `Photo.astro` wraps `astro:assets` and **throws at build** on an unknown image name — a useful guard.
- `Enquiry.astro` is a global `<dialog>` opened by any `[data-enquire]` element; it drafts a mailto.
  Both blueprint enquiry actions can point at it, satisfying "the same enquiry flow, not competing forms".
- `src/pages/itineraries.astro` is currently a 4-item editorial page fed by `src/content/journeys.ts`.
  Header `primaryNav` sends "Itineraries" to `/#journeys`, not to this page — needs repointing.
- 31 photographs exist across north/south/west/coast/trekking/culture/safari. ~85 cards will reuse them.

## The source document

93 entries, machine-parsed cleanly (`scratchpad/extract.mjs`):

| Signal | Count |
|---|---|
| Records parsed | 93 / 93 |
| Placeholder `$1,200` price | 63 |
| Real tiered pricing | 29 |
| No price published | 1 (#10) |
| No day-by-day at all | 3 — #10, #82, #88 (exactly the blueprint's flagged entries) |
| Programme as prose, not day bullets | 4 — #43, #64, #68, #80 (all one-day trips) |

Field labels are consistent: `URL`, `Duration`, `Price`, `Overview`, `Included`, `Excluded`, plus one of
`Day-by-day` / `Hour-by-hour` / `Day plan`. Source circuit comes from the `# <Circuit>` banners; the fourth
banner is "Tanzania & Zanzibar", which the blueprint explicitly rejects as a region — those 13 entries get
redistributed to Coast & Islands or to the destination's own circuit.

Day text in the source is already factual prose rather than raw marketing, but it carries inline quotation
marks around scraped phrases and the usual "unforgettable / thrilling / breathtaking" vocabulary. Cleaning
is a scripted pass plus review, not a rewrite.

## Data shape decided

Two files per concern rather than one big one, because no field appears in both:

- `programmes.ts` — **generated** from the source: per slug, the day entries, inclusions/exclusions and
  price tiers. Large, mechanical, regenerable.
- `<region>.ts` × 5 — **hand-written** editorial records: title, summary, overview, highlights, region,
  tags, start/end, comfort, transport, image, status.
- `index.ts` — types, the merge, filter vocabulary, and derived helpers (related journeys, practical notes,
  price display) so none of that is hand-repeated 93 times.

Inclusions follow the blueprint's "shared standard list plus trip-specific additions": one base list in
`index.ts`, per-trip `alsoIncluded` / `alsoExcluded`.

## Corrections the blueprint requires (tracked to completion in progress.md)

1. Remove the default $1,200 → `price on request` (63 trips).
2. Card and detail page read the same price field — one source, no second copy.
3. Duration conflicts: #7 (7 vs 8), #32 (6 vs 7), #67 (4 vs 5 in the slug).
4. #82 and #88 carry another trip's day-by-day → `status: 'draft'`, not rendered.
5. #10 has highlights but no day-by-day → `status: 'draft'`.
6. Stray "Day 7 — Lake Natron" block on Marangu (#3) → dropped.
7. Six 404 listings and the unlinked Nyerere–Mikumi combo → never entered as published records.
8. "(Jun–Sep 2026)" → evergreen seasonal title with a `season` field.
9. Community language: "Hadzabe community", "traditional hunting practices", "community-hosted visit".
10. Superlatives and protected-status claims dropped unless verifiable.
11. Product codes NC25 / WC02 / WC03 / TS01–TS05 / SC04 / SC05 out of titles, kept as `ref`.
