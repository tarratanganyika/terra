# Progress

## 2026-09-11
- An earlier session left baseline.mjs and a partial run (390, 768; no 1280, no plan). Resumed from there.
- Read the animate skill and recipes, the shared reveal system, the south page, Photo, JourneyCard, global tokens, the itineraries and trek-coast plans and verify scripts, and Save the Mountains (the look to avoid).
- Ports: 3240 belongs to another session. Started a dedicated dev server on 3230.
- Baseline (reduced motion, 320–1920px; later widths may include my first markup edits, which don't change layout):
  - 320px scrolls sideways: `.split` (global, minmax 300px), `.mikumi` and `.saadani` (minmax 280px) are wider than the 272px content column.
  - Mikumi: at 641–1000px the two floodplain photos sit in a half column (zebra 118–174px wide); on desktop the frames have uneven heights.
  - Uluguru and Saadani go two-up from about 600px, with body text in 261–345px columns.
  - The page imported no reveal system: no hero entrance, nothing revealed.
  - Content, not changed: `wami-river-boat.jpg` is a satellite view of a river plume, but its alt says "wooded banks on both sides". The rail only exists at ≥1440px; the north page now uses a sticky horizontal strip.
- Implemented per task_plan.md. Responsive: Mikumi stacks at ≤1000px and its frames share one height; Uluguru and Saadani stack at ≤800px. Shared: global `.split` minimum is `min(100%,300px)`. The West session announced the same change and was told it had landed.
- verify-motion first run: all checks passed. Review found blank photographs in the 834/1024 Mikumi and 320 atlas layout shots (reduced motion, so no masks). Probe (834, both motion settings): geometry right (470×294 and 304×294), both images load, decode and paint; the shots fired before the lazy images painted. The script now waits for `decode()` before layout shots, and slow frames count from the unmask instead of the scroll.
- Mikumi and Saadani `sizes` now describe the new layout (the zebra asked for 100vw at 834px; now 40vw and a 480w file).
- The West session added shared `plate`/`wide` variants and widened the 40% wait; `photo` and the default rise are unchanged. Told them reveal.ts only waits for decode on `photo`, so a lazy `plate` may unmask before its image loads.
- Final: `npm run check` 40 files, 0 errors/warnings/hints; `git diff --check` clean; `npm run build` 104 pages; verify-motion passed: hero order; 9 whole-block rises, no fragments, no photograph outside a reveal; masks open left to right (atlas, aerial, waterline), top down (falls), upward (rest); atlas mid-wipe with no scale; waterline frames trail left to right; everything settles at 1440 and 390; hash arrival exposes Udzungwa; rail follows at 1536; arrows lean on hover; reduced motion and no-JS conceal nothing; no horizontal scroll and the intended column counts at 320–1920px; floodplain frames share a height with the zebra ≥180px wide; North, West, trekking and Save the Mountains `.split` fit at 320px; no page errors.
- Screenshots reviewed: atlas, waterline (1440, 390) and falls at one fifth speed; Mikumi at 834 and 1024; atlas at 320.
- The West and North sessions then changed shared reveal.ts: `plate` and `wide` wait for decode, thresholds are [0, .4, .75], and `plate` waits for 75% in view. Read it: `photo` and the default rise still reveal at first intersection with the same decode wait. Re-ran verify-motion: all checks passed.

## Noted, not changed
- `giraffe-mikumi.jpg` is 503×217, so it is upscaled wherever it runs wider than that (phones, and tablets now that Mikumi stacks). Needs a larger original.
- `wami-river-boat.jpg` alt text describes wooded banks; the image is a satellite view of a river plume.
- The place rail exists only at ≥1440px; the north page uses a sticky horizontal strip at every width.
