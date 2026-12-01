# Task Plan: Restyle the site on the Escapora template

## Goal
Every page uses Escapora's design system (Poppins, pills, 10px cards, warm bands, dark photo bands, night footer), with the Terra logo, gold accent and real catalogue content; homepage follows Escapora's section order.

## Next Step
Done. Awaiting user review; nothing committed for the restyle.

## Current Phase
Complete

## Phases

### Phase 1: Discovery
- [x] Measure Escapora (findings.md)
- [x] Read every page/component
- [x] Commit catalogue work first (8cb594f)
- **Status:** complete

### Phase 2: Global system
- [x] Poppins 300/400/500/600 woff2 self-hosted; drop Bodoni, Sacramento, Open Sans
- [x] Tokens: white page, vista band #f9f5f4, ink #1e1e1e, night footer #1c0600, radius 10/100, Escapora type scale
- [x] em = gradient gold text (dark-gold on light, bright-gold on dark; ≥3:1 for large text)
- [x] Pills, kicker, text-link, cards, hero (centred copy), page-intro (centred)
- **Status:** complete

### Phase 3: Chrome
- [x] Header: transparent on hero, dark when stuck/solid; links right next to Enquire pill; sentence case
- [x] Footer: night-rider, Escapora columns, no rules
- [x] Enquiry dialog: underline inputs, pill submit
- **Status:** complete

### Phase 4: Homepage in Escapora order
hero (centred, white pill + WhatsApp) → about + 3-photo collage + ✓ list → stats (journeys/parks/lodges/since) → two collections as wide cards (vista band, ✓ park lists) → Why Tanzania dark photo band (8 items, numbered discs) → journeys grid (Escapora package cards) → seasons (vista band) → "Tanzania is beyond" 6 tall park cards (replaces Manifesto) → CTA photo band
- **Status:** complete

### Phase 5: Interior pages
JourneyCard → package card; itineraries, journey, parks, park, when-to-go, travel info, story, contacts, 404, photo credits adjusted to the system.
- **Status:** complete

### Phase 6: Verify
- [x] astro check, build, npm run verify
- [x] Screenshots 1440 + 390 of every route vs Escapora
- [x] verify-contrast / verify-site-consistency (update stale selectors only if needed)
- **Status:** complete

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Keep Terra gold, not Escapora orange | Told user logo + gold stay; they said proceed |
| No announcement bar, reviews, prices, newsletter | Site has no offers/reviews/prices/newsletter; no fake content |
| Manifesto → "Explore destination" 6 park cards | Same six places + photos, in the template's form |
| Collections → Escapora wide destination cards, stacked not carousel | Only two items; carousel JS not worth it |
| Drop body watermark logo | Escapora pages are plain white |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| chrome-devtools MCP "Target closed" | 1 | Used project Playwright headless instead |
| verify-contrast.mjs serves out/ (stale Next export) | 1 | Ran verify-site-consistency against preview :4400 instead |
| Gate encoded old type spec + removed components | 1 | Updated to Escapora spec (H2 64, labels 15/500), dropped stale interactions |
