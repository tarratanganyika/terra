# Cultural Page Progress

## 2026-08-21

- Ran session catch-up; no unsynced context was reported.
- Inspected git state, the root planning files, current routes/components, package metadata, recent commits, and cultural references.
- Read the approved homepage design spec and bundled Next.js 16 guidance for routes, images, and metadata.
- Confirmed that no cultural route or cultural research corpus exists yet.
- Created this scoped planning workspace to preserve the FAQ plan.
- Current work: source reconnaissance and design clarification.
- Direct browser opening of the live cultural URL was rejected by the browsing layer before request; changing discovery method instead of repeating it.
- Queried indexed results for the live site. Other Terra pages are current, but no cultural-page result or inspectable DOM was available; source capture remains necessary.
- Sandboxed live-page download failed at DNS resolution; after the elevated retry was interrupted, switched to the user-directed local `old/` source tree.
- Searched `old/` for cultural copy, page data exports, backups, and media. Found cultural photography and Elementor assets, but no page copy/database export in the initial pass.
- Traced page-specific Elementor CSS and backup directories. Neither contains the cultural page; identified four surviving Elementor screenshots for visual inspection.
- Opened all four Elementor screenshots and ruled them out as cultural-page references.
- Visually inspected six local cultural photographs and identified their subject, quality, layout fitness, and contextual risks.
- User approved proceeding with concise source-grounded copy. Began visual layout comparison; direct launcher execution failed due to file permissions.
- POSIX `sh` could not run the Bash-specific companion launcher; switching to the correct interpreter.
- Started the visual companion after sandbox approval and created three cultural-page composition comparisons using local photography.
- User locked the current standard app design and rejected the legacy WordPress/Elementor design. Selected the editorial journey composed from existing current components.
- Reconciled the design against the actual content interfaces and route gates. Confirmed that current types/components fit the whole page and that its CTA can open the existing enquiry modal.
- While mapping the implementation plan, observed a new/existing `site.ts` shared-content extraction not visible in the initial inventory; pausing the plan decision long enough to inspect and preserve that concurrent state.
- Inspected the concurrent diff. It is coherent FAQ Phase 12/13 work; cultural changes will be isolated from it and will use the new shared `site.ts` module.
- Inspected `PageBanner`, enquiry CTA behavior, contrast tooling, and candidate image dimensions. Corrected the spec's banner-alt statement before implementation.
- Derived the cultural banner scrim floor at 0.54; current standard 0.60 passes with margin.
- Ran the pre-implementation baseline: production build and ESLint passed, and the route table confirmed `/cultural/` is absent.
- Wrote and self-reviewed `docs/superpowers/plans/2026-08-21-cultural-page.md`; added a cultural asset manifest requirement after the first consistency pass and removed the last ambiguous shared-type option.
- Added `scripts/verify-cultural.mjs` before production code. Initial runs found sandbox port denial and then a genuinely stale export due to concurrent FAQ edits; rebuilding before validating RED.
- A concurrent build held Next's build lock. Process visibility did not show an owned process in this sandbox, so waiting rather than deleting the lock.
- Three rebuilt exports were invalidated in turn by concurrent FAQ edits (`FaqAccordion.tsx`, `CtaBand.tsx`, `PageBanner.tsx`). Paused rebuild attempts for a longer source-stability window.
- The longer wait still ended with fresh FAQ writes. Added a route-source fail-fast check to establish RED without weakening the full browser contract used after assembly.
- Verified RED with `node scripts/verify-cultural.mjs`: exit 1, 0/2 checks, specifically missing cultural manifest and `src/app/cultural/page.tsx`; no server or syntax failure.
- Added `src/content/cultural.ts`, the four-entry cultural asset manifest, and the 1399x930 Ngorongoro banner asset.
- Verified the copied asset byte-for-byte, manifest JSON/dimensions/bytes, clean ESLint and production build. The gate now passes 6/7 preflight checks and remains RED only on the absent route source.
- Added the string-free `src/app/cultural/page.tsx` assembly. Its first build attempt found the concurrent Next build lock, so verification is waiting for that build to clear.
- The active writer/build persisted. Switching GREEN verification to a consistent `/tmp` workspace snapshot rather than deleting the valid lock or weakening freshness checks.
- User chose to review the final page rather than intermediate design/spec artifacts; proceeding without another review pause.
- Wrote and self-reviewed `docs/superpowers/specs/2026-08-21-cultural-page-design.md`; placeholder, consistency, ambiguity, and scope checks passed.
- The workspace settled long enough for a clean production build; `/cultural/` appears in the Next.js static route table.
- First GREEN attempt passed 33/35 checks. It revealed one incorrect test assumption about center-aligned split sections and one real contrast failure for the optional gold CTA eyebrow.
- Corrected the responsive assertion to measure vertical centers and changed shared CTA eyebrows to white over media. ESLint and the production build passed again.
- Cultural gate passed 35/35, the route-availability gate passed 32/32, and the affected About/shared-CTA regression gate passed 69/69.
- Reused the already-running workspace dev server on port 3000 after ports 3000 and 3001 correctly rejected duplicate Next dev processes.
- Captured and inspected desktop/mobile full-page screenshots. Layout is coherent at both widths; retaking mobile after a real scroll pass so lazy media is present in the final artifact.
- Completed a scroll-loaded mobile capture and inspected the banner/introduction and both cultural chapter transitions at full scale; lazy media, crop, wrapping, spacing, and overlap all pass visual review.
- Inspected the principles, CTA, newsletter, and footer mobile slices at full scale. Visual QA is complete with no remaining layout, crop, contrast, or overlap finding.

## Session: 2026-08-21 (arrangement review)

User supplied a 1912x4968 dev full-page capture of `/cultural/` and asked for a
read on the arrangement. Sliced it into six bands and inspected each at full
scale, then measured section bands, gaps and column geometry off the raw pixels
rather than estimating from the image.

Eight findings recorded in `findings.md` under "Assembled-Page Arrangement
Review". The structural one: four consecutive `bg-paper` sections make a single
2,907px flat field, 59% of the page, where no other page on the site runs more
than two. The cheap one: `principles` uses `layout: 'split'` with no image, so
three cards land in a two-column grid with an orphan hole — `layout: 'stacked'`
is the path the component already documents.

No code changed. Awaiting the user's steer on scope before planning phases.

### Phase 6 — RED (complete)

`derive-scrim.mjs` gained a `focal` option and a cultural CTA entry paired with
its centre-crop control. Reframed crop needs alpha **0.40**, centre crop 0.37,
component ships **0.72** — the reframe is free.

`verify-cultural.mjs` extended with nine assertions. All nine fail, each for its
intended reason, and the browser's own numbers reproduce every measurement taken
off the screenshot:

```
FAIL copy — all 12 required runs render (subtitle + reflowed heading absent)
FAIL ngorongoro ground            rgb(241,241,241) want rgb(255,255,255)
FAIL travel-principles ground     rgb(241,241,241) want rgb(255,255,255)
FAIL no two adjacent sections share a ground   3 adjacent pairs collide
FAIL editorial sections pad 72px  all four measure 96/96
FAIL principles cards one row     3 cards over 2 rows
FAIL banner subtitle              null
FAIL CTA reframed                 50% 50% want 50% 15%
FAIL Ngorongoro heading <=2 lines 3 lines
```

41/50. Phase 7 next.

### Phases 7–9 — GREEN, regression, visual QA (complete)

**Implemented.** `src/lib/section.ts` is new: `SECTION_PADDING` replaces nine
literal copies of `py-16 tablet:py-24` across nine components, and
`SectionGround`/`GROUND_CLASS` back a `ground` prop on `StatementSection` and
`MediaTextSection` that defaults to `paper`. `CtaBand` gained `focalY`. Content
changes: banner subtitle, Ngorongoro heading reflow, `layout: 'stacked'` on
principles. `page.tsx` composes intro paper → Ngorongoro white → Lake Eyasi
paper → principles white, and passes `focalY={0.15}`.

**Two gate defects found and fixed, both by the gate disagreeing with the eye.**

1. `rowsOf` counted distinct rect tops, so a `SplitHeading`'s serif and script
   runs — different metrics, same line box, 5px apart — read as two lines. It
   reported the reflowed two-line heading as three. Now clusters rect centres
   with the computed `line-height` as tolerance.
2. Worse: with that fixed, the **old** copy also passed at 1440. `globals.css`
   scales the root ×1.2 at ≥1800px, so `text-h2` grows 48px → 57.6px in a column
   that keeps its pixel width. The three-line wrap only exists above 1800, and
   nothing in this gate — or any other — had ever looked above 1440. Added a
   1920 measurement, an assertion that the step is genuinely in force, and an
   overflow check at that width.

   Mutation-tested: the old copy passes at 1440 and fails at 1920 with 3 lines.

**Verification**

```
node scripts/verify-cultural.mjs   PASS — 53 checks (was 35)
node scripts/verify-phase1..15     PASS — all fifteen
node scripts/contrast-audit.mjs    PASS — 27 pairings
npm run build / npm run lint       clean
```

The site-wide padding change broke no gate, because no gate pinned vertical
rhythm. That is a coverage gap, not a clean bill of health — the cultural gate
is the first to assert section padding at all.

**Measured result at 1912.** Ink gaps 212/231/239 → **178/173/181** (−16%, −25%,
−24%; the padding itself is −25% and the residue is line leading, which padding
cannot touch). Page height 4968 → 4628. Grounds now
paper/white/paper/white. Principles: 3 cards over 1 row, was 2. CTA
`object-position` 50% 15%, was 50% 50%.

Header appearing mid-page in the full-page captures is a Playwright fixed-element
stitching artifact — verified against viewport captures: header 0–60 at 390 and
0–77 at 1912, h1 at 124/192, no collision.
