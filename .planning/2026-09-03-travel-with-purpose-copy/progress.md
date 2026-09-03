# Progress: Travel With Purpose copy

## Session 1 — 2026-09-03

**Planning only. No code changed.**

### Reconnaissance

- Found the section already exists: `src/content/home.ts` § 8
  `travelWithPurpose`, rendered by `CtaBand` `cinematic` via
  `HomepageEditorial.tsx:96`. Heading and CTA in the brief already match disk;
  only `body` changes.
- Found two gates that hard-forbid the supplied copy:
  `verify-homepage-contract.mjs:267–272` and `measure-purpose.mjs:1001–1006`.
  Both encode credibility rules R1 (no funding mechanism) and R3 (support, not
  ownership), written when the only evidence was KINAPA's 54-slide deck.
- Found the length constraint is measured, not stylistic: 46 words was already
  unscrimmable at 390px (509px of ink in an 844px frame, 70% of the frame's
  light removed). Supplied copy is 56 words (measured; planning first estimated
  ~72 by eye), 2.24× what ships.
- Read `CtaBand.tsx` in full. `CinematicScreen` already anchors its gradient to
  the copy block, so a longer block darkens more photograph by construction.

### Decisions taken (user, before planning)

- **D-1** — the booking contribution and Terra's co-ownership are both
  established. Gates invert rather than the copy hedging.
- **D-2** — the copy moves into a contained panel over the photograph, so
  contrast stops depending on frame area.

### Files created

- `.planning/2026-09-03-travel-with-purpose-copy/task_plan.md` — 6 phases
- `.planning/2026-09-03-travel-with-purpose-copy/findings.md` — §1–§6
- `.planning/2026-09-03-travel-with-purpose-copy/progress.md` — this file

Active plan pointer moved to `2026-09-03-travel-with-purpose-copy`
(was `2026-09-01-homepage-credibility-fixes`, which is closed).

### Next

Phase 1 — invert the R1/R3 assertions in both gates, run, record the red.

## Session 1 — execution

### Phase 1 ✅ — credibility contract inverted

- `scripts/verify-homepage-contract.mjs` — the purpose check now pins
  `portion of every booking`, `our project`, `CAI Bergamo`, `TANAPA|KINAPA`, and
  still forbids `what we have done`. Was: required `our ambition` +
  `a project we support`, forbade `portion of every`.
- `scripts/measure-purpose.mjs` — `r1_ambitionWording`, `r3_projectWeSupport`,
  `forbidden_fundingClaim` retired; `funding_bookingContribution` and
  `ownership_ourProject` added. `r3_partnersNamed`, `forbidden_whatWeHaveDone`
  and `forbidden_communityActivity` kept — **R2 stands**.
- **Discovery:** `measure-purpose.mjs` is an *instrument*, not a gate. It reports
  these flags and asserts nothing, so this rename changes its report only.
- **Gate met:** `HOMEPAGE CONTRACT GATE: FAIL — 1 of 20`, the red one naming the
  old copy as evidence. 19 green.
- **Error:** broke `measure-purpose.mjs` with backticks in a comment inside the
  probe's template literal. Logged in `task_plan.md`. Fixed, `node --check` clean.

### Phase 2 ✅ — copy landed

- `src/content/home.ts:1054–1056` — the user's two paragraphs verbatim, curly
  apostrophe in `mountain’s` to match the file's convention (57 other prose
  strings use it).
- § 8 docblock rewritten: R1 and R3 marked **retired** with the evidence
  argument, R2 marked **standing and now more load-bearing**. The compression
  history (103 → 46 → 25 words) kept under a superseded-by-D-2 header.
- `src/app/components/fixtures.ts` — ⚠ the fixture's job is to be *longer* than
  what ships. The shipped copy overtook it, so it is now the shipped copy plus a
  third overflow paragraph.
- **No change** to `save-the-mountains.ts` — that is open input I-1.
- **Gate met:** `HOMEPAGE CONTRACT GATE: PASS — 20 checks`, `tsc --noEmit` clean.

### Phase 3 ✅ — the copy panel

- `src/components/CtaBand.tsx` `CinematicScreen` — the three-stop
  `linear-gradient` background and `--scrim-lead` / `--scrim-pad` are gone. The
  `data-over-media="purpose"` element now carries its own ground:
  `bg-[color-mix(in_srgb,--theme(--color-brown-deep)_var(--panel-alpha),transparent)]`
  with `rounded-card` and its own padding.
- Panel keeps `HOME_WIDE_CONTAINER` so its edges align with every other moment
  on the page (Phase 10's shared frame). Photograph reads above (`pt-[18vh]`),
  below (`pb-[10vh]`) and in the 5% side gutters.
- `18vh` / `10vh` survive as layout inset and no longer set any gradient.
- Two-column `nav:grid-cols-[1.05fr_1fr]` retained; its justification changed
  from economic (scrim area) to editorial, and the docblock says so.
- `--panel-alpha: 92%` is **provisional** pending Phase 4's derivation.
- **Gate met:** `npm run build` ✓ compiled, TypeScript ✓, 10/10 static pages.
  `npm run lint` clean (1 pre-existing warning in `verify-phase15.mjs`).

### Phase 4 ✅ — panel alpha derived

- `node scripts/derive-scrim.mjs` → brown-deep over `kilimanjaro-ascent.jpg`,
  whole file, needs **0.81** (p5 9.41 at the 9.22 floor). Band cases gave
  0.77–0.78 but a band describes a gradient's region and there is no gradient.
- **`--panel-alpha: 86%`** = 0.81 + the build's usual 0.05.
- `PURPOSE_CASES` in `derive-scrim.mjs` cut from five band cases to two
  whole-file panel cases, with the reasoning written above them.
- Panel is **not** opaque — 0.81 is well under the ≥0.95 the plan set for going
  solid, so the photograph still reads through it.
- **Gate met:** `CONTRAST GATE: PASS — 257 runs across 4 verified routes`.

### Phase 5 ✅ — measured, after fixing the instrument twice

| width | body lines | words | panel painted | worst p5 | floor |
|---|---:|---:|---:|---:|---:|
| 390 | 13 | 56 | 77.5% | **10.72** | 9.22 |
| 768 | 8 | 56 | 56.2% | **11.39** | 9.22 |
| 1440 | 8 | 56 | 49.3% | **11.41** | 9.22 |
| 1800 | 8 | 56 | 49.6% | **11.46** | 9.22 |

- `CREDIBILITY funding=true ours=true partners=true` at all four widths.
- **No clipping at 390** — section grew to 1052px against an 844px viewport.
- ⚠ **Word count correction:** planning estimated *"~72 words"* by eye; the
  instrument counts **56**. Corrected in every file that stated it. Still 2.24×
  the 25 that shipped, so no argument changes.
- ⚠ **Two instrument bugs found and fixed** — `measure-purpose` reported worst
  p5 **1.11** against a 9.22 floor on a page `verify-contrast` passes. (1) the
  profile hid the panel along with the type; (2) `COPY BANDS` sampled full-width
  strips including the undarkened side gutters. Findings §11.
- 6B's "2–3 short lines" budget retired with its reasoning; the stale
  `ink top … (in the ramp)` line suppressed when there is no gradient.

### Phase 6 ✅ — swept

- All 31 `verify-*` scripts run into `gate-sweep-2026-09-03.txt`.
- **First sweep found two reds neither planned nor expected**, and both were the
  scrim-area proxy in a *third* and *fourth* location:
  - `verify-homepage-journey` — the 48-word `HOMEPAGE_COPY_BUDGET.purpose`,
    justified in its own comment by scrim cost. Raised to 75 with a different
    justification (panel share of a phone screen).
  - `verify-phase10-wide-container` — asserted the section is *exactly* one
    viewport. `CinematicScreen` is `min-h-screen` so it can grow. Relaxed to a
    floor, which still catches the real defect.
- **Final sweep is byte-identical to the 2026-09-02 baseline.** No gate that was
  green is now red; the six pre-existing reds are unchanged.

### Not done, deliberately

- **No commit.** The user did not ask for one, and this checkout is shared with
  another session's uncommitted work. A four-commit split with explicit paths is
  written into `task_plan.md` under "How to commit this".
- **`save-the-mountains.ts` untouched** — open input I-1.
