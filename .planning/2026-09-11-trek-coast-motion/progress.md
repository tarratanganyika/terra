# Progress

## 2026-09-11
- Read the animate skill, the shared reveal system, both pages, CoastAtlas, ZanzibarHistory, JourneyCard, the itineraries motion plan and verify script, and the regression scripts that touch these pages (scripts/verify-rebuild.mjs, .planning/2026-09-10-coast-rebuild/verify.mjs).
- Ports 3000–3002 belong to other sessions; started a dedicated dev server on 3210.
- Baseline (reduced motion, 320–1920px): no horizontal overflow on either page. Neither page imported the reveal system, so the trek hero copy did not enter and nothing revealed.
- Trek findings: on a 390px phone the route list is 594px tall, so a tap changes a detail that only peeks in at the bottom of the screen; detail height jumps up to 129px (390, 768) and 37px (1440) between routes; route rows have no hover state; at 764–1011px the four facts sit three plus one stranded.
- Coast findings: hero deck reads "connectedby" at ≤1100px (its hidden `<br>` has no space); Pangani's photo follows its text on phones while every other row leads with the photo; in-page choice links use ↗ though the page uses ↗ for external links and ↓ for in-page ones; the sources disclosure uses the browser's default triangle; the Pemba image is still a visible "image needed" placeholder (content, not changed).
- Implemented the shared `drawn` variant and 40% wait, trek page, coast page, CoastAtlas and ZanzibarHistory changes per task_plan.md.
- `npm run check`: 40 files, 0 errors, 0 warnings, 0 hints. `git diff --check`: clean.
- Regression, coast rebuild verify (piped copy writing to browser/regression-coast): passed at 320/390/768/1440/1800 (no overflow, no broken images, rail and map navigation, enquiry, no-JS).
- Regression, scripts/verify-rebuild.mjs: fails at line 118 ("Only one experience shows at a time"). Not from this pass: index.astro lines 255–256 (landing-motion, uncommitted) keep panel 0's media at opacity 1 and visible as the crossfade base layer, so `isVisible()` is true by design. A piped copy without that one assertion passed: 12 pages × 3 viewports, 144 links, 5 static assets, 0 failures, including the trekking route swap.
- verify-motion first run: test bug (scrolled Kilwa to 200px; the rail counts a chapter current only past ~163px). Fixed the offset.
- verify-motion second run: trek checks, coast entrance, restraint, atlas, spine, rail, sources and Pangani passed at 1440; the shore photograph stayed masked. Its lazy image never starts loading (currentSrc empty after 6.6s), so `decode()` never settles.

## 2026-09-11 (resumed)
- Dev server on 3210 had stopped; restarted it.
- Probe (scratchpad probe-shore.mjs, 1440): reproduced; 11/12 photo reveals settle, shore (top 6426) stays pending with no request. Injecting `clip-path:none` on pending photos lets it load and reveal. So the pending mask blocks Chrome's lazy load for that image, and reveal.ts waits on `decode()` for a load that never starts: a circular wait.
- Hypothesis for why only the shore: `.shot` images are block and fill the frame, so their bottom edge touches the zero-height clip and still count as intersecting; the shore image is inline, and the baseline gap keeps it clear of the clip. Disproven: forcing the shore image to `display:block` still leaves it pending at 1440 and 390. The shore also stays pending at 390 as shipped.
- Fix in shared reveal.ts: when a photo frame arrives with an incomplete image, set `loading = 'eager'` before `decode()`. The frame is on screen by then, so eager is accurate, and the load no longer depends on the browser seeing through the mask. This covers every page that uses photo reveals. Why `.shot` images escape the problem is left unexplained; the fix doesn't rely on it.
