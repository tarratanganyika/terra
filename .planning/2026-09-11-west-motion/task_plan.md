# West page motion and responsive polish

## Goal
Bring /destinations/western-tanzania/ up to the landing, itineraries and trek/coast motion standard and fix its phone and tablet rough edges, without the Save the Mountains look (a fade-up on nearly every kicker, paragraph and list item). Leave changes uncommitted; add no dependencies.

## Design
Motion follows the page's own argument, and most of it belongs to pictures.
- Hero copy enters on load (shared `.hero-copy` rule, active once the page imports reveal.css).
- 01 Tanganyika: the depth plate waits with only the surface showing (its top 40%), then the water column sounds down to the basins. New shared `plate` variant: downward unmask on the plate's child, no scale, `--reveal-from` for what already shows. It waits for 75% in view, so the depth draws where it can be seen.
- Full-bleed frames (Mahale panorama, Katavi) start as framed pictures inside the content column and open out to the page edges; the picture holds still. New shared `wide` variant, waiting for 40% in view like `drawn`.
- Photographs, plates and full-bleed frames reveal only once their image has decoded.
- Every other photograph and placeholder uses the shared `photo` unmask. The four Mahale approach frames arrive left to right in one viewport (shared 60ms steps), which is the page's "you are getting closer".
- Text: chapter blocks rise once, whole: water copy, Mahale opener with its copy, Gombe copy, Kigoma copy, Katavi head with its copy, the closing line, journeys heading, CTA. Arrivals, captions and the lede hold still.
- Link arrows (all western journeys, next: the coast) lean the way they lead on hover, fine pointers only.

## Responsive (from baseline)
- 320px: 4px overflow from the shared `.split` 300px minimum column → fixed in global.css (landed from the South session).
- Mahale panorama placeholder collapses to 55–102px (its height rule targets `.shot`) → height applies to whatever the frame holds.
- 700–800px: chimp pair stays right-aligned with a 112–180px gap (`justify-content` where `align-items` was meant).
- 700px: Katavi tiles sit two plus a stranded third → three across down to 641px; phones stack 3:2 frames instead of three full squares.
- 700–768px: journey cards 201–224px wide in three columns → two columns ≤1000px, one ≤700px (matches trek and the card's `sizes`).
- Phones: the four approach frames stack to 1,413–1,769px → keep them two by two.
- 1100px+: Mahale copy columns unbalanced (break-inside: avoid leaves paragraph one alone) → let the columns balance.
- Phones: the Katavi wide frame is a 146px strip at 24:9 → 16:9 at ≤640px.
- `sizes` corrected where frames render wider or narrower than declared (Kigoma aircraft at tablet, harbour, railway, Gombe beach, chimps on phones).

## Tasks
- [x] Baseline: overflow and fragile layout, section screenshots.
- [x] Shared reveal extension (`plate`, `wide`, waits, decode wait).
- [x] West page markup and styles.
- [x] verify-motion.mjs, Astro check, build.
- [x] Review screenshots (mid-reveal and settled); record evidence.

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| Feel check: the plate's depth draws below the fold (the 40% wait fires when only the surface shows) | 1 | Plate waits for 75% in view; reveal.ts gains a .75 threshold and a fallback for elements too tall to reach their wait. |
| Plate stays pending at 85% in view | 1 | Observer threshold list left at [0, .4] (caught by the North session): fixed. Still pending. |
| same | 2 | Traced: served script current, image complete, and the observer reports a ratio of exactly 0.4, never more. Cause: the pending clip-path on the observed element caps its ratio at the unclipped 40%. Fix: mask the plate's child and observe the unclipped wrapper. |
| verify: "Next: the coast" arrow reads `none` on hover | 1 | A fresh-page probe shows the 4px lean works, so the test's sequencing was at fault. Each link now gets its own page and waits for the transform. |

## File boundaries
- src/styles/reveal.css, src/scripts/reveal.ts: shared. The North session also edits both today (drawn frames, the decode wait block); the South session fixed `.split` in global.css.
- src/pages/destinations/western-tanzania.astro.

## Noted, not changed
- On phones the depth plate's labels are too small to read (the image is 342px wide at 390px). A horizontally scrolling plate is a design decision, not polish.
- Four "image needed" placeholders remain: the Mahale panorama and three approach frames (content).
