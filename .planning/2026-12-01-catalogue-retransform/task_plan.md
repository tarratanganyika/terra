# Task Plan: Retransform the site using the Terra catalogue (EN/IT PDFs) as roadmap

## Goal
The website follows the catalogue: its collections, itineraries, parks, lodges and practical info, in a direction the user approves.

## Next Step
User reviews the site; commit/deploy only when asked. Open flags: journey 8 Serengeti lodge; unused photo library.

## Current Phase
Phase 5

## Phases

### Phase 1: Requirements & Discovery
- [x] Read both catalogues (EN + IT editions, 80pp) -> findings.md
- [x] Map current site IA
- [x] Why: "catalogue reflects what I actually sell" -> site must sell the 8 catalogue journeys
- [x] Scope: "whole site speaks the same language" = vision, English only -> approach A
- [x] Design written: design.md (self builder-check done)
- [x] User approved design.md ("proceed") with proposed defaults
- **Status:** complete

### Phase 2: Planning & Structure
- [x] Write implementation plan (plan.md, 7 tasks)
- **Status:** complete

### Phase 3: Implementation (plan.md tasks)
- [x] T1 stage assets
- [x] T2 catalogue data + integrity
- [x] T3 itineraries index + cards
- [x] T4 journey page
- [x] T5 parks
- [x] T6 when to go + travel info
- [x] T7 home/story/nav/removals/redirects/verify
- **Status:** complete

### Phase 4: Testing & Verification
- [x] astro check 0 errors; build OK; npm run verify OK; redirects 301 via wrangler dev; browser pass 1440/390/320
- **Status:** complete

### Phase 5: Delivery
- [x] Self-review
- [ ] User review; commit when asked
- **Status:** in_progress

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Catalogue = product source of truth | User: it reflects what they actually sell |
| Approach A: catalogue IA/content, current design system | User: "language means vision", English only |

## Errors Encountered
| Error | Resolution |
|-------|------------|
