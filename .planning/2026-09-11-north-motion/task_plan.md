# North page motion and responsive polish

## Goal
Bring /destinations/northern-tanzania/ up to the coast and trekking motion standard and fix its phone and tablet rough edges, without the Save the Mountains look (a fade-up on nearly every element). Leave changes uncommitted; add no dependencies.

## Design
Motion marks arrivals, and where the page describes a direction, the motion takes it.
- Hero copy enters on load (shared `.hero-copy` entrance). The intro lede, tables, lists, captions and kickers hold still.
- Chapter openers (h2 blocks) rise once as whole blocks: atlas copy, the seven chapters, journeys heading, closing call to action.
- Photographs unmask and settle (shared `photo`), placeholders standing in for theirs.
- Page-specific moments, each taken from the page's own words:
  - Atlas, "everything hangs off one line": the rift escarpment draws north to south, then the seven places join in chapter order (01–07) on desktop names and phone markers alike.
  - Serengeti horizon and Mkomazi panorama, "edge to edge": open out to the page edges (West session's shared `wide`).
  - Manyara cross-section, "west to east": the four frames wipe open west to east in sequence.
  - Kilimanjaro ascent, "the strip climbs": frames unmask in climbing order, cultivation to summit, whatever order they scroll in.
- Controls: the rail's gold rule draws under the current place; the strip glides to keep it in view (jumps under reduced motion); link arrows lean the way they lead.

Responsive:
- Kilimanjaro: the Cultivation placeholder collapses to its brief (~80px) at every width. Frames carry the 2:3 ratio. Summit no longer sits alone at ≤800px: it spans the remaining columns.
- Mkomazi panorama collapses to its brief at every width (height rule targets `.shot`, element is `.placeholder`).
- Journeys strand a third card on its own row at 641–1000px: run them as a swipe strip there.
- In-page facts table links use ↗ (external on this site); use ↓.

## Tasks
- [x] Baseline: no overflow 320–1920px; section screenshots at 390/768/1440.
- [x] Shared: `data-frame` order inside `drawn` (reveal.css), frame image wait (reveal.ts), `--ease-in-out` token (after West session's edits landed).
- [x] Page markup, styles and rail script.
- [x] Verify script (motion, restraint, fallbacks, layout), Astro check, regression (2026-09-08 north-polish verify, coast/trek/home settle), build.
- [x] Review slowed screenshots; record evidence.

## Noted, not changed
- Trekking and coast journey grids likely strand a third card at 641–1000px too (same 2-column rule); not checked or changed here.
- Caldera caption wraps to 3–4 short lines at 320–390px beside the offset frames.

## File boundaries
- src/pages/destinations/northern-tanzania.astro (all page changes).
- src/styles/reveal.css, src/styles/global.css: shared, one rule and one token; West session is also editing these.
