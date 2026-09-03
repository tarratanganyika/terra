# Task Plan: Full-width editorial content

## Goal

Keep the homepage's “Tanzania is beyond.” manifesto section on the existing
shared homepage frame, while making its destination examples use normal body
typography and wrap to at most two lines without overflow.

## Next Step

Commit only the scoped shared-container/body-type revision.

## Current Phase

Phase 6 — user-directed shared-container revision — complete.

## Constraints

- Preserve the user's existing dirty working tree.
- Follow the installed Next.js documentation before changing application code.
- Diagnose the width constraint before proposing or implementing a fix.
- Use a failing automated layout assertion before production changes.

## Phases

### Phase 1: Context and root-cause investigation — **Status:** complete
### Phase 2: Design options and approval — **Status:** complete
### Phase 3: Written spec and implementation plan — **Status:** complete
- [x] Spec committed as `8fb2447`
- [x] User review returned an authoritative acceptance criterion
- [x] Clarification committed as `e9086f5`

### Phase 4: Test-first implementation — **Status:** complete
- [x] Added `scripts/verify-manifesto-width.mjs` at 390 / 768 / **1240** / 1241 / 1440 / 1800
- [x] RED confirmed: 36/57, all 21 failures at ≥1241 and all on the spec's subject
- [x] Committed the failing contract alone — `7a66342`
- [x] Changed `ManifestoSection` only: `MANIFESTO_CONTAINER`, one-line run, `sizes`
- [x] GREEN confirmed: 57/57 — `2a1a346`
- [x] Moved the three superseded manifesto rows in `verify-phase10-wide-container.mjs`
      to their own expectation rather than deleting them — `4fa3614`, still 92/92

### Phase 5: Responsive verification — **Status:** complete
- [x] `npm run lint` — 0 errors (1 pre-existing warning in `verify-phase15.mjs`)
- [x] `npm run build` — clean, 10 routes
- [x] **Caught a regression:** `verify-homepage-composition` failed 2/76 with
      469px / 633px of document overflow on `/components/homepage`. Fixed by
      `nav:overflow-x-auto` — `a5d02bd`. See Errors.
- [x] All gates green: manifesto 57 · composition 76 (both routes) ·
      wide-container 92 · final 40 · contract 20 · journey 136 · assets 17
- [x] Visually confirmed the rendered result at 1440 and 1800
- [x] Four isolated commits; the pre-existing dirty tree is untouched

### Phase 6: Shared-container/body-type revision — **Status:** complete
- [x] RED: 45/57 when the focused gate required `HOME_WIDE_CONTAINER`
- [x] GREEN: 57/57 after removing the manifesto-specific frame
- [x] RED: 54/60 when the focused gate required normal body typography
- [x] GREEN: 60/60 with natural two-line wrapping at 18px / 19px
- [x] Restore all three manifesto rows to the shared expectation in Phase 10
- [x] Fresh build and broader regression gates
- [x] Visual inspection at 1440px
- [x] Final scoped commit — `d3136a5`

## Errors Encountered

| Error | Attempt | Resolution |
|---|---:|---|
| `identify` / `convert` are not installed | 1 | Do not repeat; use the available image viewer or browser geometry instead |
| Starting a second Next dev server failed because PID 89262 already serves this repo on port 3000 | 1 | Reuse the existing port-3000 server; do not stop the user's process |
| Local Chromium launch was blocked by the filesystem sandbox | 1 | Re-ran the read-only measurement with approved escalation |
| Browser evaluation referenced Node's `width` loop variable without passing it into the page context | 1 | Pass viewport width as the explicit `evaluate` argument on the next run |
| A screenshot script in the scratchpad could not resolve `playwright` — ESM resolves from the file's own location, not the cwd | 1 | Write the temp script inside the repo, run it, delete it; do not retry from outside the project |
| `verify-homepage-composition` FAIL — 469px overflow at 1440, 633px at 1800, on the staged route only | 1 | Root-caused, not silenced: `/components/homepage` deliberately carries copy *longer* than shipping, and `whitespace-nowrap` had nothing to contain it. `nav:overflow-x-auto` makes the run own its overflow |
| `git diff HEAD~4 --stat` reported 62 files — it compares a commit to the **working tree**, which here is full of unrelated pre-existing work | 1 | Use `git diff HEAD~4 HEAD` for a commit-to-commit review. The plan's `git diff HEAD~3 --check` carries the same flaw |
| A combined planning/test patch could not match planning text that had already advanced | 1 | The test file was created; inspected current planning state and applied a planning-only update |

## Decisions

- Scope is the manifesto section only, not the whole homepage and not other
  routes.
- Preserve the existing narrow-screen edge-to-edge photograph treatment.
- The six-place inline list may render on two lines at desktop widths so it can
  keep the normal page body size without overflow.
- Initial desktop geometry is recorded in commit `8fb2447`; the user's exact
  acceptance criterion was added in follow-up commit `e9086f5`.
- The latest user review supersedes the temporary 20px-frame criterion. From
  1241px, heading, examples, photograph, and closing copy continue to use
  `HOME_WIDE_CONTAINER`; the list drops only its 68ch cap and wraps naturally.
- The existing `verify-phase10-wide-container.mjs` keeps the manifesto's three
  frame assertions in the same shared expectation as neighboring sections.
- The user selected direct inline execution. The normal checkout is already on
  `terra-asilia-redesign`; dependencies are present and baseline lint passes.
- The scoped files are now tracked by the earlier implementation commits; stage
  only the five files in this revision and leave the wider dirty tree untouched.
