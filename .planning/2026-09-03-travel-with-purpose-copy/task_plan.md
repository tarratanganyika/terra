# Task Plan: Travel With Purpose copy

## Goal

Land the user's supplied Travel With Purpose copy on the homepage **verbatim**,
and change the two things that currently make that impossible: two gates that
forbid the funding claim, and a scrim treatment that prices copy in darkened
photograph.

The section already exists — `src/content/home.ts` § 8, rendered by
`CtaBand`'s `cinematic` variant through `HomepageEditorial.tsx:96`. Heading and
CTA in the brief already match what ships. **Only the body changes.**

Target copy, verbatim:

> Kilimanjaro is a water tower under pressure. Its forests feed the rivers, the
> rivers feed the farms — and its glaciers are retreating.
>
> A portion of every booking supports Save the Mountains and Their Cultural
> Heritages, our project with CAI Bergamo and TANAPA/KINAPA to protect the
> watershed, sustain coffee-farming communities, and keep the mountain's
> cultures thriving.

Branch: `terra-asilia-redesign`. All homepage copy stays in
`src/content/home.ts`; `src/app/page.tsx` contains no strings.

## Next Step

**Nothing, without the user.** All six phases are closed and every gate that was
green before this work is still green. Two things are the user's call:

1. **The work is uncommitted.** It sits in a working tree shared with at least
   one other session, so nothing was staged. See "How to commit this" below.
2. **Open input I-1** — whether `save-the-mountains.ts` moves to the same
   co-ownership register the homepage now uses.

## Current Phase

**All six phases complete.** The user's copy ships verbatim, on a panel, with
every contrast measurement clearing its floor by a margin:

| | 390 | 768 | 1440 | 1800 |
|---|---:|---:|---:|---:|
| worst p5 over the panel | **10.72** | **11.39** | **11.41** | **11.46** |
| floor | 9.22 | 9.22 | 9.22 | 9.22 |

Final sweep is **byte-identical to the 2026-09-02 baseline** — no gate that was
green is now red, and the six pre-existing reds from the global-navigation
redesign are unchanged.

## Decisions

| # | Decision | Consequence |
|---|---|---|
| D-1 | **The funding commitment and Terra's co-ownership are both established.** The user is the primary source; the R1/R3 rules were a hedge written when the only evidence was KINAPA's own 54-slide deck. | The gates invert: `portion of every booking` and `our project` become **pinned**, not forbidden. `a project we support` and `our ambition` stop being required. |
| D-2 | **The copy takes a contained panel over the photograph**, not the block-anchored full-frame gradient. | Contrast stops depending on how much frame the copy crosses, so the full copy costs nothing at 390. The photograph keeps the screen; the panel is what the copy sits on. |
| D-3 | *(follows from D-2)* The panel ground is `brown-deep`, the same colour the gradient already uses. | No new token, and `derive-scrim.mjs` already carries `BROWN_DEEP` for this file. Alpha is derived in Phase 4, not guessed. |
| D-4 | Gates change **before** content, in their own phase. | Repo convention (`test: define manifesto full-width contract` → `fix: widen homepage manifesto section`). A red gate that names the target is the specification. |

## Phases

### Phase 1: Re-specify the credibility contract
**Status:** ✅ complete

Invert D-1 in both gates. Nothing else changes; the run is expected to go red.

- [x] `scripts/verify-homepage-contract.mjs:267–272` — replace the
      `our ambition` + `a project we support` + `!portion of every` assertion
      with one that pins `portion of every booking`, `our project`, `CAI Bergamo`
      and `TANAPA/KINAPA`
- [x] `scripts/measure-purpose.mjs:1001–1006` — retire `r1_ambitionWording`,
      `r3_projectWeSupport` and `forbidden_fundingClaim`; add
      `funding_bookingContribution` and `ownership_ourProject`. Keep
      `r3_partnersNamed`, `forbidden_whatWeHaveDone` and
      `forbidden_communityActivity` — D-1 settles the funding and the ownership,
      not KINAPA's practice (R2 stands).
- [x] Write the *why* into both files' comments, naming D-1 and its source of
      authority, so the next reader does not restore the hedge from the deck
- **Gate:** ✅ `HOMEPAGE CONTRACT GATE: FAIL — 1 of 20`, the one red being
      `Travel With Purpose states the booking contribution and the partnership`,
      printing the old copy as its evidence. 19 others green. `measure-purpose`
      passes `node --check`. **`measure-purpose` is an instrument, not a gate** —
      it reports the credibility flags and asserts nothing, so renaming them
      changes its report and no verdict.

### Phase 2: Land the copy
**Status:** ✅ complete

- [x] `src/content/home.ts` § 8 `travelWithPurpose.body` — the two paragraphs
      above, verbatim, including the em dash and the curly apostrophe in
      `mountain's`
- [x] Rewrite the § 8 docblock: the R1/R3 derivation it carries is now history,
      and the compression argument (103 → 46 → 25 words) is superseded by D-2.
      Keep the history, mark what D-1 and D-2 replaced.
- [x] `src/app/components/fixtures.ts:290` — ⚠ **not** a match. The fixture's
      job is to be *longer* than what ships, so the cinematic screen is tested
      growing rather than clipping. The shipped copy overtook it, so the fixture
      is now the shipped copy **plus a third paragraph** to rebuild the margin.
- [x] Confirm register consistency with `src/content/save-the-mountains.ts:132`
      (`A project we support, in partnership with…`) — the deep page says
      *support* where the homepage will now say *our project*. Flag as **I-1**
      if the user wants the deep page moved too; do not change it unasked.
- **Gate:** ✅ `HOMEPAGE CONTRACT GATE: PASS — 20 checks`. `npx tsc --noEmit`
      clean. Contrast at 390 is untested and expected bad — Phase 3's subject.

### Phase 3: The copy panel
**Status:** ✅ complete

Replace `CinematicScreen`'s block-anchored gradient with a contained panel.

- [x] `src/components/CtaBand.tsx` `CinematicScreen` — the copy wrapper's
      `linear-gradient` background becomes a bounded panel ground on the
      `data-over-media="purpose"` container. `--scrim-lead` / `--scrim-pad` and
      the three-stop gradient come out.
- [x] The panel is inset from the section edges at every width so the photograph
      reads around it — it must not become a full-bleed bar, which is the
      gradient again with harder edges.
- [x] Two-column `nav:grid-cols-[1.05fr_1fr]` row is retained inside the panel;
      the copy column's `max-w-[46ch]` stays.
- [x] Rewrite the `CinematicScreen` docblock. The derivation it carries (0.83,
      the 62–100% / 34–100% bands, the block-anchored gradient) is the argument
      **for** D-2 — the recorded conclusion was already *"the copy was the
      constraint, not the gradient"*. Keep it as the reason, mark it superseded.
- **Gate:** ✅ `npm run build` compiled + TypeScript clean, 10/10 static pages.
      `npm run lint` clean (1 pre-existing warning, `verify-phase15.mjs`).
      Panel keeps `HOME_WIDE_CONTAINER`, so its edges align with every other
      moment (Phase 10's shared frame); photograph reads above via `pt-[18vh]`,
      below via `pb-[10vh]`, and in the 5% side gutters. ⚠ **A narrower panel is
      a one-line change** if the user wants more photograph — swap the container
      for its own `max-w`. Alignment with the page frame is why it was not.

### Phase 4: Derive and pin the panel alpha
**Status:** ✅ complete

⚠ The panel is still `data-over-media`, so it still answers to `verify-contrast`'s
**9.22 `read-over-photo`** floor — `purpose` is not in `DISPLAY_BLOCKS`
(`verify-contrast.mjs:69`).

- [x] `scripts/derive-scrim.mjs` — the five `Travel With Purpose` entries
      (`:254–258`) are bands of the frame and no longer describe the treatment.
      Replace with panel entries: the alpha needed over the *worst* region the
      panel can land on, not the region it happens to land on today.
- [x] Ship the derived alpha plus this build's usual 0.05 margin, and record
      both numbers. **0.81 derived (p5 9.41 at the 9.22 floor) → `--panel-alpha:
      86%` ships.** Band cases retired: 62-100% gave 0.78, 34-100% gave 0.77,
      but a band describes a gradient's region and the panel has none.
- [x] Decide and record whether the panel is opaque. **It is not** — the
      derivation landed at 0.81, well under the ≥0.95 threshold the plan set for
      going solid, so the panel stays translucent and the photograph still reads
      faintly through it.
- **Gate:** ✅ `CONTRAST GATE: PASS — 257 runs across 4 verified routes`.
      Per-marker p5 comes from `measure-purpose` (Phase 5), not from this gate —
      it prints only failures plus a summary.

### Phase 5: Re-measure
**Status:** ✅ complete

- [x] `node scripts/measure-purpose.mjs` at 390 / 768 / 1440 / 1800
- [x] The **"approximately 2–3 short lines" budget (6B) no longer applies** — it
      was a scrim-area proxy, and a panel decouples lines from darkened frame.
      Retire it explicitly in the script's comment rather than letting it fail
      quietly; replace with what actually still matters: does the panel plus copy
      overflow the viewport at 390, and does the section still grow rather than
      clip.
- [x] Record `bodyLines`, `bodyWords`, `bodyInkTopFrac`/`BottomFrac` and
      `paintedBoxPctOfSection` before and after, at all four widths — findings §10
- [x] ⚠ **Unplanned: fixed two instrument bugs** that made `measure-purpose`
      report a worst p5 of 1.11 against a 9.22 floor on a page `verify-contrast`
      passes. Both were the instrument measuring the wrong thing after the ground
      moved under it, not page defects. Findings §11.
- **Gate:** `measure-purpose` green. No clipping at 390. `bodyWords` = **56**.
      ⚠ Planning estimated *"~72 words"* by eye; the instrument counts 56. Still
      2.24× the 25 that shipped, so every argument built on the number holds —
      but the figure itself was wrong wherever this plan first stated it.

### Phase 6: Sweep and document
**Status:** ✅ complete

- [x] Full homepage gate sweep — all 31 `verify-*` scripts, not just the ten listed: `verify-homepage-contract`, `-components`,
      `-composition`, `-credibility`, `-final`, `-journey`, `verify-contrast`,
      `verify-phase4`, `verify-phase9`, `verify-navigation`
- [x] ⚠ **Six gates are already red** from the global-navigation redesign
      sharing this checkout (prior plan, findings §16.1). Diff against
      `.planning/2026-09-01-homepage-credibility-fixes/gate-sweep-2026-09-02.txt`
      so pre-existing red is not reported as a regression from this work.
- [x] Write the before/after numbers into `findings.md` — §7–§12
- [ ] **Commit — deliberately NOT done.** The user did not ask for a commit, and
      this checkout is shared with at least one other session carrying unrelated
      uncommitted work. Staging broadly here would sweep up someone else's
      changes. The suggested split is under "How to commit this" below.
- **Gate:** ✅ sweep is **byte-identical** to
      `.planning/2026-09-01-homepage-credibility-fixes/gate-sweep-2026-09-02.txt`.
      Saved as `gate-sweep-2026-09-03.txt` in this plan directory.

### ⚠ Unplanned work this phase turned up

Two gates went red that the plan did not anticipate, and **both were the same
mistake in a third and fourth location**: a word count standing in for scrim
area. Neither was a defect in the page.

| gate | red | why | fix |
|---|---|---|---|
| `verify-homepage-journey` | `Travel With Purpose copy is within its 48-word budget — 65 words` | `HOMEPAGE_COPY_BUDGET.purpose` was justified in its own comment as *"every extra line is another line the scrim has to pay for"* | raised to **75** with a **different** justification — the panel's share of a phone screen — and a note saying the real gate is `measure-purpose`'s `painted %` at 390 |
| `verify-phase10-wide-container` | `390: Travel With Purpose keeps its height` | asserted the section is **exactly** one viewport. `CinematicScreen` is `min-h-screen` **so that it grows**; equality held only while the copy was 25 words | relaxed to a **floor** (`>= viewport`), which still fails the real defect — a section that lost its screen |

## How to commit this

Four commits, gates before the code they describe, per D-4:

1. `test: pin the booking contribution in the purpose contract`
   — `scripts/verify-homepage-contract.mjs`
2. `content: state the booking contribution on the homepage`
   — `src/content/home.ts`, `src/app/components/fixtures.ts`
3. `fix: move Travel With Purpose copy onto its own panel`
   — `src/components/CtaBand.tsx`, `scripts/derive-scrim.mjs`
4. `test: measure the panel, not the scrim it replaced`
   — `scripts/measure-purpose.mjs`, `scripts/verify-phase10-wide-container.mjs`,
     `src/types/content.ts`

⚠ Stage these paths **explicitly**. `git add -A` in this checkout would sweep in
another session's unrelated work.

## Open inputs

| # | Needs | Blocks |
|---|---|---|
| I-1 | Whether `save-the-mountains.ts:132` moves from *"a project we support"* to the co-ownership register too | Nothing here. Raised in Phase 2, deep page left alone unless answered. |

## Errors Encountered

| Error | Attempt | Resolution |
|-------|---------|------------|
| `SyntaxError: missing ) after argument list` at `measure-purpose.mjs:815` after the Phase 1 edit | 1 | My new comment used **backticks** for code spans. That block lives inside `purposeProbeSource`, a template literal evaluated in the browser, so the first backtick closed the string. Rewrote the comment without backticks and left a note in it saying why. ⚠ The same trap applies to `${...}` anywhere in that probe source. |
