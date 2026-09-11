# Progress

## 2026-09-11
- Read the animate skill and recipes, the shared reveal system, both itinerary pages, JourneyCard, journey-finder, global tokens and earlier plan/verify scripts. Save the Mountains puts `data-reveal` on nearly every element; itineraries avoid that pattern.
- Port 3000 is an `astro preview` of dist; started a dedicated dev server on 3210 for checks.
- Baseline (reduced motion): no horizontal overflow at 320–1920px on the catalogue or on day, hour and prose journeys. Found: phone plan dock covering the hero buttons, the "Begin with" heading and the closing buttons; tablet (768px) region tabs clipped short of the screen edge; tablet section headings squeezed beside their notes; "(4–5 hrs)" breaking across lines in day titles; no motion anywhere on these pages.
- Implemented the shared reveal extensions (`data-enter`, photo settle as an animation, six-step stagger, unrendered targets pending), `--ease-drawer`, and catalogue/card/journey page changes per task_plan.md.
- `npm run check`: 40 files, 0 errors, 0 warnings, 0 hints.
- `verify-motion.mjs` on the dev server: all checks passed on the first run. Covered: hero/heading entrance order; masked photos in still card frames; swipe-row tiles waiting for the swipe; filter, "Show more" and hash reveals settling; gold tab rule; dock visibility (hero, mid-page, closing actions, footer); sheet rise, exit, close and focus return; day accordion opening progressively; hour-by-hour page; reduced motion and no-JS showing everything; home hero stagger and Save the Mountains reveals unchanged; layout at 320/390/700/768/1000/1024/1280/1366/1440/1920 (no overflow, edge-to-edge scrolling strip, headings stacking up to 1000px); no page errors.
- Regression: the 2026-09-07 itineraries verify (homepage links, filters, pagination, mountain shortcut, reload, regional links, empty state, mobile dialog focus, history, no-JS) passed at 1440/768/390 against the dev server.
- Day-title ranges measured on one line for every ranged title at 1440 and 390.
- Replaced invisible word-joiner characters with `⁠` escapes; `git diff --check` clean; `npm run build`: 104 pages, built HTML keeps the joined range.
- Screenshots reviewed: slowed row unmask (browser/row-slow-*), phone shortcuts mid-reveal, dock, sheet, tablet finder, journey mid-reveal, day accordion.

## Noted, not changed
- "Best time to travel" on Kilimanjaro climbs describes Serengeti calving (from `bestTime()`); content issue.
- Sticky finder (tabs, six filters, count) takes roughly a third of the viewport on 1280×720 and 1440×900 laptops.
- `.planning/2026-09-11-why-travel-motion/verify-motion.mjs` still expects the removed `data-reveal="row"` hairline variant.
