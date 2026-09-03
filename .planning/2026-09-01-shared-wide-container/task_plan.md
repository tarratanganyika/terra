# Phase 10 Plan: Shared Wide-Screen Container Correction

## Goal

Use the current rendered outer width and x-position of `Beyond the Iconic` as
the single homepage-body container at 1440px and 1800px, while leaving Hero and
Footer unchanged and preserving the existing mobile/tablet composition.

## Next Step

Delivery complete. Preserve the independent evidence bundle and report the
known, unchanged navigation-contract failures separately from Phase 10.

## Current Phase

Phase 5 — Delivery

## Approved Design

The user's Phase 10 brief is the approved design. This is a corrective geometry
pass, not a redesign. One reusable homepage-body container rule will replace
section-specific wide-screen width systems. Internal readable measures,
asymmetry, crops, typography, spacing, and cinematic backgrounds remain unless
the common outer alignment exposes a specific regression.

## Phases

### Phase 1: Baseline and root cause

- [x] Read the applicable Next.js 16.2.12 guide before changing app code.
- [x] Inspect the homepage composition and every section's current outer-width rule.
- [x] Build the current source so browser measurements match the working tree.
- [x] Measure `Beyond the Iconic` and every interior section at 1440 and 1800.
- [x] Capture pre-change screenshots at 390, 768, 1440, and 1800.
- [x] Record 3–5 ranked, falsifiable root-cause hypotheses.
- **Status:** complete

### Phase 2: Regression gate — RED

- [x] Add a focused Playwright gate for the shared outer alignment.
- [x] Assert Hero and Footer remain explicit full-width exceptions.
- [x] Assert no horizontal overflow at all four required widths.
- [x] Run the gate against the current page and observe the intended wide-screen failures.
- **Status:** complete

### Phase 3: Minimal shared-container implementation — GREEN

- [x] Introduce or reuse exactly one shared homepage-body wide-container rule.
- [x] Apply it to Tanzania is Beyond, Beyond the Iconic, Four Tanzanias,
      Experiences, Why Travel With Us, Journeys, Travel With Purpose content,
      recognition, and Plan My Journey.
- [x] Preserve intentional internal composition offsets and readable measures.
- [x] Leave Hero and Footer implementation untouched.
- [x] Re-run the focused gate until it passes.
- **Status:** complete

### Phase 4: Visual and technical verification

- [x] Capture and review full-page screenshots at 390, 768, 1440, and 1800.
- [x] Verify Beyond the Iconic preserves its image/text hierarchy and crop inside
      the new wrapper required by Phase 10.
- [x] Verify Natron crop/flamingos, mosaic hierarchy, alternating experiences,
      Mahale anchor, journey cards, Kilimanjaro cinematic height, and quiet close.
- [x] Run relevant homepage, typography, contrast, lint, type, and build gates.
- [x] Re-run known navigation-affected gates and distinguish pre-existing failures.
- **Status:** complete

### Phase 5: Delivery

- [x] Re-read every Phase 10 requirement and record evidence or an explicit gap.
- [x] Update findings and progress with measurements, screenshots, changed files,
      commands, exit codes, errors, and resolutions.
- [x] Report only fresh verified results.
- **Status:** complete

## Decisions Made

| Decision | Rationale |
|---|---|
| Use the current `Beyond the Iconic` outer geometry as the reference | Explicit decisions AM and 10C |
| One shared rule, not per-section caps | Required by 10A and prevents another divergent width pass; unused legacy aliases were removed in the final audit |
| Hero and Footer stay full viewport width | Explicit decision AN |
| Preserve inner readable measures and cinematic backgrounds | The task changes outer alignment, not section design |
| Keep this phase in an independent planning directory | Requested by the user; preserves the completed premium-polish record |
| Shared rule is `mx-auto w-[90%] max-w-[1440px]` | 1296px at 1440 and 1440px at 1800: fluid before the cap, substantial, symmetric, and no longer near-full-bleed at 1800 |
| Beyond keeps its 60/40 internal split inside the shared frame | Preserves its approved hierarchy while obeying the new no-viewport-bleed instruction |
| Manifesto copy retains readable inner measures but its image uses the shared frame | The outer frame is shared; line length is an intentional internal constraint |

## Errors Encountered

| Error | Attempt | Resolution |
|---|---:|---|
| Findings update could not find a `## Resources` anchor | 1 | Re-anchored to the existing `## Issues Encountered` heading |
| `jq` unavailable for JSON filtering | 1 | Use Node's built-in JSON parser instead |
| Sandboxed `next build` panicked while PostCSS tried to create a process and bind a port (`EPERM`) | 1 | Re-run the same required build outside the sandbox; the failure is an explicit permission boundary, not a source error |
| One patch tried to delete and add `src/lib/section.ts` in the same operation | 1 | `apply_patch` rejects multiple operations on one path; edited the file in place and removed the unused legacy exports with a bounded final patch |
| Homepage journey gate failed 3/136 | 1 | Re-pinned the split to its shared container and tightened desktop reasons spacing by 20px; rerun passed 136/136 |
| Legacy navigation-dependent matrix still fails | 1 | Reproduced the same pre-existing shared-menu/link contract mismatch; kept it out of this corrective width pass and recorded exact counts |
