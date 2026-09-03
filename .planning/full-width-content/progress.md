# Progress: Full-width editorial content

## 2026-09-01

- Read the applicable workflow skills.
- Inspected project-level planning state and working-tree status.
- Recorded the visual width invariant from the supplied reference.
- Located the target in `src/components/ManifestoSection.tsx`.
- Confirmed the narrow photograph is caused by an explicit desktop `w-[90%]`
  layered on top of the shared homepage container.
- Read the relevant installed Next.js CSS and Image guides.
- Inspected the existing rendered-width regression gate.
- Logged the unavailable ImageMagick utilities and switched diagnostic methods.
- User limited scope to the manifesto section only; the shared homepage frame
  will remain unchanged.
- Revised the design target: the six-place list is one line on desktop, with
  responsive wrapping on narrower viewports.
- Found an existing project dev server on port 3000 and preserved it; the
  attempted second server exited without changing project state.
- Escalated the local browser measurement after the sandbox blocked Chromium;
  corrected the first evaluation's missing explicit viewport argument.
- Measured the examples' natural one-line width at 1241, 1440, 1545, and 1800;
  confirmed that width, type size, and separator spacing must change together.
- Wrote, self-reviewed, staged in isolation, and committed the approved design
  as `8fb2447`.
- Applied the user's exact post-review desktop acceptance criterion to the spec.
- Self-reviewed and committed that clarification as `e9086f5`, with no other
  files staged.
- Wrote and committed the implementation plan as `4946733`.
- Confirmed the workspace is a normal checkout on `terra-asilia-redesign`,
  reused installed dependencies, and ran a clean baseline `npm run lint`.
- The first combined patch could not match planning text that had already been
  advanced, but it did create the focused test file; no source file changed.
- Found that the target component and legacy gate are untracked user work;
  excluded both from task commits to avoid claiming unrelated file contents.
- Tightened the focused test to assert the destination list's frame and
  computed `white-space: nowrap` directly.
- No application code has been changed.

## 2026-09-01 — Phase 4 and 5 (implementation)

- Resolved which plan was live: `.active_plan` still pointed at
  `2026-09-01-homepage-credibility-fixes`, but HEAD's commits were this plan's
  spec, this plan's files were the most recently touched, and the credibility
  plan's next phase is blocked on input I1b. Proceeded here.
- Found that a parallel session had committed `4946733`, a 344-line
  implementation plan for this same phase, mid-session. Read it and adopted it
  as authoritative rather than continuing with an independently written gate.
- Reconciled the gate to that plan's contract, port (3262) and
  `MANIFESTO_BASE_URL` switch, keeping two deliberate deviations (below).
- **RED:** 36/57. All 21 failures at ≥1241px, each one of the four things the
  spec changes. Every narrow-screen and neighbour check passed. Committed the
  failing contract alone as `7a66342`.
- **GREEN:** 57/57 after changing only `ManifestoSection` — `MANIFESTO_CONTAINER`,
  the one-line run, and an accurate `sizes`. Committed as `2a1a346`.
- Moved the three superseded manifesto assertions in
  `verify-phase10-wide-container.mjs` to their own expectation instead of
  deleting them; still 92/92. Committed as `4fa3614`.
- **Regression caught in verification, not shipped:**
  `verify-homepage-composition` went 2/76, with 469px of document overflow at
  1440 and 633px at 1800 — on `/components/homepage` only. Root cause was the
  design's own shape, not a mistake in the frame: the clamp is tuned to the six
  phrases `home.ts` ships, and the staged route exists to hand every section
  copy *longer* than it ships with. `nav:overflow-x-auto` makes the run own its
  overflow; on the shipping copy it fits to the pixel and never engages.
  Committed as `a5d02bd`.
- Re-ran everything: manifesto 57 · composition 76 across both routes ·
  wide-container 92 · final 40 · contract 20 · journey 136 · assets 17 ·
  lint 0 errors · build clean.
- Captured and read the manifesto at 1440 and 1800. One line, all four elements
  on the 20px gutters, bottom crop intact. The nav labels visible over the
  heading are a fixed-header compositing artefact of element-capture, not a
  layout defect.
- `git diff HEAD~4 HEAD --stat` is exactly the three files the plan's file map
  named, and the pre-existing dirty tree is untouched.

## 2026-09-01 — User-directed shared-container revision

- User superseded the 20px frame: the manifesto must keep
  `HOME_WIDE_CONTAINER`.
- Revised focused gate RED at 45/57; all 12 failures were the old custom frame.
- Removed `MANIFESTO_CONTAINER`; focused gate GREEN at 57/57 with the run still
  compact and unwrapped.
- User then prioritized normal page typography and allowed a second line.
- Revised typography gate RED at 54/60, failing only `nowrap` and compact font
  checks at 1241 / 1440 / 1800.
- Removed nowrap, overflow containment, fluid font override, tracking override,
  and fluid separator spacing. The list retains `text-body`, drops only its
  desktop 68ch cap, and wraps naturally.
- Focused gate GREEN at 60/60: two lines, 18px at 1241/1440, 19px at 1800,
  exact shared frame, no local or page overflow.
- Updated the design record and marked the original implementation plan as
  superseded.
- Fresh completion pass: lint 0 errors (one pre-existing warning), production
  build clean, focused gate 60/60, shared-frame gate 92/92, composition gate
  76/76, and final homepage gate 40/40.
- Captured and inspected the final manifesto at 1440px: shared alignment,
  normal-size two-line destination copy, photograph crop, and closing copy are
  intact. Fixed navigation appearing over the element capture is the existing
  sticky-header capture behavior, not section overflow.
- Committed only the five scoped files as `d3136a5` (`fix: keep manifesto on
  shared content frame`); unrelated working-tree changes remain untouched.
