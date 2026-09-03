# Progress — Phase 10 Shared Wide-Screen Container

## Session: 2026-09-01

### Phase 1: Baseline and root cause

- **Status:** complete
- Actions taken:
  - Restored root and active planning state and inspected `git diff --stat`.
  - Confirmed the working tree has extensive pre-existing uncommitted work.
  - Created an independent Phase 10 planning directory and activated it.
  - Read the complete local Next.js 16.2.12 CSS guide required by `AGENTS.md`.
  - Mapped the competing width constants and section-specific width rules.
  - Read the complete current implementations of the manifesto, editorial split,
    destination mosaic, and experience sequence before forming the fix.
  - Inspected journeys, reasons, cinematic CTA, close, and the existing
    composition/static-export measurement infrastructure.
  - Located Phase 9's four-width isolated screenshots and composition JSON as
    historical comparison artefacts.
  - Converted the historical 1440/1800 geometry and Beyond the Iconic screenshot
    into explicit findings; confirmed the old viewport bleed conflicts with the
    new Phase 10 rule.
  - Ran a fresh production build. The sandboxed attempt failed at the expected
    local-port permission boundary; the escalated retry compiled, typechecked,
    and exported all 10 static pages.
  - Added `scripts/measure-phase10-wide-container.mjs`, a focused four-width
    border/content-box instrument with clean full-page and rest-state Hero captures.
  - Ran the instrument against the fresh export and wrote `baseline.json`, four
    full-page screenshots, and four rest-state Hero screenshots.
  - Confirmed four conflicting body-width regimes and selected the centred 90vw,
    max-1440px shared frame.
  - Wrote and self-reviewed the Phase 10 design and implementation plan. The
    user's one-shot request is treated as approval to continue without a second
    review pause; no commit was made in the dirty shared tree.
- Files created/modified:
  - `.planning/.active_plan`
  - `.planning/2026-09-01-shared-wide-container/task_plan.md`
  - `.planning/2026-09-01-shared-wide-container/findings.md`
  - `.planning/2026-09-01-shared-wide-container/progress.md`
  - `scripts/measure-phase10-wide-container.mjs`
  - `docs/superpowers/specs/2026-09-01-homepage-shared-wide-container-design.md`
  - `docs/superpowers/plans/2026-09-01-homepage-shared-wide-container.md`

### Phase 2: Regression gate — RED

- **Status:** complete
- Actions taken:
  - Added `scripts/verify-phase10-wide-container.mjs` with wide-screen shared
    frame assertions, narrow-screen preservation checks, Hero/Footer exceptions,
    and composition guardrails.
  - Ran the gate against the unmodified production export. It failed 23 of 92
    checks, all in the intended 1440/1800 frame assertions; all 40 preservation,
    all narrow-screen, all overflow, and all hierarchy checks passed.
- Files created/modified:
  - `scripts/verify-phase10-wide-container.mjs`

### Phase 3: Minimal shared-container implementation — GREEN

- **Status:** complete
- Actions taken:
  - Added `HOME_WIDE_CONTAINER = 'mx-auto w-[90%] max-w-[1440px]'`.
  - Applied it to manifesto lead/image/statement, Beyond's contained 60/40 grid,
    Four Tanzanias, Experiences, Journeys, Why Travel With Us, purpose copy,
    recognition, and final CTA.
  - Preserved Natron and Beyond edge-to-edge behavior below the existing tablet
    breakpoint; left Hero and Footer files untouched.
  - Replaced the old editorial/close systems with the one shared value; the
    temporary compatibility aliases were removed during final source cleanup.
  - Rebuilt the static export and ran the focused gate GREEN: 92/92 checks pass.
- Files created/modified:
  - `src/lib/section.ts`
  - `src/components/ManifestoSection.tsx`
  - `src/components/MediaTextSection.tsx`
  - `src/components/ChapterMosaic.tsx`
  - `src/components/FeaturedExperiences.tsx`
  - `src/components/JourneyGallery.tsx`
  - `src/components/ReasonsSection.tsx`
  - `src/components/CtaBand.tsx`
  - `src/components/TrustLogoStrip.tsx`

### Phase 4: Visual and technical verification

- **Status:** complete
- Actions taken:
  - Captured `final.json`, four final full-page screenshots, and four rest-state
    Hero screenshots.
  - Reviewed the 1440 and 1800 full pages: shared edges are visually coherent;
    Natron/flamingos, mosaic hierarchy, Mahale anchor, purpose cinematic field,
    recognition, CTA, Hero, and Footer remain intact.
  - Reviewed 390 and 768 full pages: existing full-width narrow photography,
    stacked Beyond layout, mosaic asymmetry, story order, and closing rhythm are
    preserved with no visible horizontal regression.
  - Ran `verify-homepage-journey`: initial 133/136. Two failures were stale
    viewport-share assertions for Beyond; one was a real reasons-strip height
    regression (333px vs 315px) exposed by the narrower shared frame.
  - Updated that gate to measure Beyond's 60/40 split inside the shared frame;
    reduced the desktop reasons strip by 20px without changing content or its
    height budget. The rerun passed 136/136 at 313px of a 315px budget.
  - Updated two older geometry gates whose viewport-bleed/95%-share assertions
    were explicitly superseded by Phase 10. Composition passes 76/76 and final
    homepage passes 40/40.
  - Assets passed 17/17, content contract 20/20, components 33/33, typography
    20/20, contrast 253 rendered runs, and newsletter absence 20/20.
  - `npm run lint` exited 0 with one unrelated existing warning in
    `scripts/verify-phase15.mjs`; `npx tsc --noEmit` exited 0.
  - Re-ran the known navigation-dependent matrix. It reproduced the pre-existing
    menu/link-contract failures only: navigation 4/8 failed; Phase 4 1/29;
    Phase 5 2/49; Phase 7 1/43; Phase 9 1/36; legacy About Phase 10 1/68.
  - Removed unused legacy width aliases and their obsolete documentation, then
    rebuilt and reran the focused/composition gates: 92/92 and 76/76.

### Phase 5: Delivery

- **Status:** complete
- Actions taken:
  - Reconciled every Phase 10 checklist item against the final rendered geometry.
  - Refreshed the four full-page and four rest-state Hero captures from the final
    behavior and reviewed the 1800 and 390 captures again.
  - Confirmed the production build exports all 10 static pages and that no live
    legacy homepage width constant remains.

## Test Results

| Test | Input | Expected | Actual | Status |
|---|---|---|---|---|
| Fresh production baseline | `npm run build` (escalated after sandbox EPERM) | Exit 0 and fresh `out/` | Compiled 8.3s, TypeScript 8.2s, 10/10 static pages | PASS |
| Phase 10 measurement script syntax | `node --check scripts/measure-phase10-wide-container.mjs` | Exit 0 | Exit 0 | PASS |
| Fresh four-width baseline | `node scripts/measure-phase10-wide-container.mjs --out baseline` | JSON + 8 screenshots; no overflow | Artefacts written; 0px overflow at 390/768/1440/1800 | PASS |
| Phase 10 gate syntax | `node --check scripts/verify-phase10-wide-container.mjs` | Exit 0 | Exit 0 | PASS |
| Phase 10 RED | `node scripts/verify-phase10-wide-container.mjs` before component edits | Fail only on missing shared desktop frame | FAIL 69/92; 23 intended wide-frame failures | RED CONFIRMED |
| Post-change production build | `npm run build` | Compile, typecheck, export | 10/10 static pages; exit 0 | PASS |
| Phase 10 GREEN | `node scripts/verify-phase10-wide-container.mjs` after component edits | 92/92 | PASS 92/92 | PASS |
| Final four-width measurement | `node scripts/measure-phase10-wide-container.mjs --out final` | JSON + 8 screenshots; 0 overflow | Artefacts written; exact 72..1368 / 180..1620 desktop edges | PASS |
| Homepage journey gate, first post-change run | `node scripts/verify-homepage-journey.mjs` | Identify only superseded assertions or real exposed issues | FAIL 133/136: 2 stale Beyond viewport-share checks; reasons strip 18px over budget | EXPECTED FOLLOW-UP |
| Homepage journey gate, corrected | `node scripts/verify-homepage-journey.mjs` | 136/136 | PASS 136/136; reasons 313/315px | PASS |
| Homepage composition gate | `node scripts/verify-homepage-composition.mjs` | Phase 10 geometry plus prior composition | PASS 76/76 | PASS |
| Homepage component gate | `node scripts/verify-homepage-components.mjs` | Responsive structure, CLS, focus, contrast | PASS 33/33 | PASS |
| Homepage final gate | `node scripts/verify-homepage-final.mjs` | Prior final treatment plus shared Beyond edge | PASS 40/40 | PASS |
| Homepage assets | `node scripts/verify-homepage-assets.mjs` | Asset manifest and dimensions | PASS 17/17 | PASS |
| Homepage contract | `node scripts/verify-homepage-contract.mjs` | Content contract unchanged | PASS 20/20 | PASS |
| Typography | `node scripts/verify-typography.mjs` | Fonts and rendered type behavior | PASS 20/20 | PASS |
| Contrast | `node scripts/verify-contrast.mjs` | All sampled rendered runs clear floor | PASS 253 rendered runs | PASS |
| Newsletter absence | `node scripts/verify-newsletter-absence.mjs` | No newsletter across six routes | PASS 20/20 | PASS |
| Lint | `npm run lint` | Exit 0 | Exit 0; one pre-existing Phase 15 unused-var warning | PASS WITH WARNING |
| TypeScript | `npx tsc --noEmit` | Exit 0 | Exit 0 | PASS |
| Final production build | `npm run build` | Compile, typecheck, export | 10/10 static pages; exit 0 | PASS |
| Focused gate after legacy cleanup | `node scripts/verify-phase10-wide-container.mjs` | 92/92 | PASS 92/92 | PASS |
| Composition after legacy cleanup | `node scripts/verify-homepage-composition.mjs` | 76/76 | PASS 76/76 | PASS |
| Known navigation matrix | navigation + Phases 4/5/7/9/legacy 10 | Reproduce and isolate existing failure | Exact prior menu/link mismatches only | PRE-EXISTING, OUT OF SCOPE |

## Error Log

| Timestamp | Error | Attempt | Resolution |
|---|---|---:|---|
| 2026-09-01 | Findings patch targeted a missing `## Resources` heading | 1 | Re-anchored the next patch to headings present in the independent file |
| 2026-09-01 | `jq: command not found` while filtering historical geometry | 1 | Switched the next read to Node's built-in JSON parser |
| 2026-09-01 | `npm run build` → TurbopackInternalError; PostCSS subprocess could not bind a port (`EPERM`) | 1 | Classified as sandbox restriction; next attempt uses the approved escalated build command |
| 2026-09-01 | `apply_patch` rejected delete+add operations targeting `src/lib/section.ts` in one patch | 1 | Preserved the file, edited it in place, and removed the unused legacy exports in a bounded final patch |
| 2026-09-01 | Homepage journey gate failed 3 checks after Phase 10 | 1 | Updated the 2 superseded geometry expectations; tightened desktop reasons-strip spacing by 20px; rerun passed 136/136 |
| 2026-09-01 | Navigation-dependent legacy matrix remained red | 1 | Reproduced exact existing menu/link-contract failures and left them unchanged because Phase 10 is width-only |

## 5-Question Reboot Check

| Question | Answer |
|---|---|
| Where am I? | Phase 5 — delivery complete |
| Where am I going? | Hand off verified Phase 10 and its independent evidence bundle |
| What's the goal? | Match every body section to Beyond the Iconic's outer geometry |
| What have I learned? | Four width regimes cause the inconsistency; the old Beyond bleed conflicts with Phase 10 |
| What have I done? | Completed RED/GREEN, visual review, broad regressions, and requirement reconciliation |
