# Trekking and coast motion and responsive polish

## Goal
Bring /mt-trekking/ and /destinations/coast-and-islands/ up to the landing and itineraries motion standard and fix phone and tablet rough edges, without the Save the Mountains look (a fade-up on nearly every kicker, paragraph and list item). Leave changes uncommitted; add no dependencies.

## Design
Motion marks arrivals, not every paragraph.
- Opening copy enters on load: trek hero (`.hero-copy`), coast heading (`data-enter`).
- h2-level chapter openers rise once as whole blocks. h3 blocks, notes, asides, tables and lists hold still.
- Every photograph unmasks and settles: route photos, Meru, doorway, lane, market, shore, reef, mosque, Bagamoyo, Pangani, journey cards. The Pemba placeholder stands in for its photograph.
- Diagrams draw: atlas markers and leaders join in chapter order once the map is 40% in view (new shared `drawn` variant); the Zanzibar timeline spine follows the reader down the eras (scroll-driven where supported, static elsewhere).
- Controls: routes share one cell and the chosen one fades in (no layout shift); route rows gain a hover surface; the coast rail rule draws under the current chapter and the strip glides to keep it in view; the sources disclosure opens to height; link arrows lean the way they lead.

Responsive:
- Phones (≤760px): routes tile two across, so the chosen route's detail sits in view just below.
- 764–1011px: trek facts two by two instead of three plus a stranded fourth.
- Coast hero deck no longer reads "connectedby" where its line break is hidden.
- Pangani's photograph leads its row on phones, like every other row.

## Tasks
- [x] Baseline: overflow 320–1920px (none), screenshots, chooser geometry.
- [x] Shared reveal extension (`drawn` variant, 40% wait).
- [x] Trekking page.
- [x] Coast page, CoastAtlas, ZanzibarHistory.
- [ ] Verify script, Astro check, build, regression scripts (verify-rebuild, coast-rebuild).
- [ ] Review screenshots; record evidence.

## Next Step
Rerun the shore probe with the reveal.ts fix, then the full verify-motion run.

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| verify-motion: coast shore photograph stays masked | 1 | Proposed cause, inline baseline gap: disproven |
| same | 2 | Confirmed cause: the pending mask stops the lazy image loading while reveal.ts waits on `decode()`. Fixed in reveal.ts by loading eagerly once the frame arrives. |

## File boundaries
- src/styles/reveal.css, src/scripts/reveal.ts: shared reveal system (also home, itineraries, Save the Mountains).
- src/pages/mt-trekking.astro, src/pages/destinations/coast-and-islands.astro, src/components/CoastAtlas.astro, src/components/ZanzibarHistory.astro.
