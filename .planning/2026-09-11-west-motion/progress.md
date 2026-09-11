# Progress

## 2026-09-11
- Read the animate skill and recipes, the shared reveal system, the West page, global tokens, JourneyCard, and the trek/coast and itineraries motion plans. The West page imported no reveal system, so nothing entered or revealed.
- Ports 3000–3002, 3230 and 3240 belong to other sessions; my dev server is on 3231. The first baseline run hit 3230 (same working tree, dev server); inspect.mjs on 3231 reproduced the 320px overflow.
- Baseline (reduced motion, 320–1920px): findings listed under Responsive in task_plan.md. Element screenshots show the fixed header and unloaded lazy images mid-section; those are capture artefacts, not page bugs.
- Two other interactive sessions are busy in this repo (South and North). Messaged both before touching reveal.css, reveal.ts and global.css. South had already fixed `.split`, so I skipped that edit. North reuses `wide` and has added `[data-frame]` photos inside `drawn`, an `--ease-in-out` token, and one decode-wait block covering photo, plate, wide and drawn frames.
- Implemented: `plate` and `wide` variants and waits (reveal.css, reveal.ts); West page per task_plan.md. Counts: 8 text blocks, 17 photo frames (3 of them JourneyCard media), 1 plate, 2 wide.
- `npm run check`: 40 files, 0 errors, 0 warnings, 0 hints (after each reveal.ts change).
- verify-motion run 1: all checks passed. Feel check on 0.25× screenshots: `wide` interpolates (clip-path sampled frame by frame, inset factor 0.87 → 0.03 over about 600ms). The plate's depth drew below the fold, because the 40% wait fired while only the surface showed.
- Plate at 75%: see the Errors table. Final cause: a clip-path on the observed element caps its intersection ratio, so the mask moved to the plate's child.
- verify-motion final run: all 23 checks passed. Covered: hero entrance and reveal restraint; plate pending at 20% and 60%, revealed by 85%, settled; the tall-plate fallback at 1600×500; `wide` pending inset matching the content column at 1440/1920/390, then opening fully; approach frames in order; no stuck masks or unloaded images after full scrolls at 1440 and 390; hash jump to Katavi; both arrow leans; reduced motion and no-JS; layout at 320/390/700/768/1000/1024/1280/1440/1920 (no overflow, panorama ≥220px, 2 or 4 approach columns, chimps flush on tablets, Katavi rows, 1/2/3 journey columns, Mahale columns within 35px, Katavi 16:9 on phones); no page errors.
- Screenshots reviewed: plate early and late at 0.25× (the depth sounds down in view, reaching the basin floors); panorama and Katavi mid-open; phone approach two by two; Katavi 3:2 stack; balanced Mahale columns at 1440; two-column journeys at 768.
- `npm run check`: 0 errors, 0 warnings, 0 hints. `npm run build`: 104 pages (build.log). No trailing whitespace in the changed files.
- The North session reports home, coast, trekking, itineraries and Save the Mountains still settle after a full scroll-through at 1440 against the shared files (its run, not mine).
