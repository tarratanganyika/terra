# Progress Log — Homepage credibility fixes

Plan: `.planning/2026-09-01-homepage-credibility-fixes/`
Branch: `terra-asilia-redesign` · base commit `29d3f8d`

---

## Session 1 — 2026-09-01 · Planning

### Context restored
Read root `task_plan.md`, `progress.md`, `findings.md`, and the previous active
plan `2026-09-01-shared-wide-container` (complete, Phase 5 delivered).
`session-catchup.py` returned nothing. New isolated plan initialized.

### Reconnaissance — seven brief items checked against source

| Brief item | Verdict |
|---|---|
| Itineraries contradict the message | **Confirmed.** All three `journeys` cards are northern. The docblock at `home.ts:487` already records the southern swap as "blocked on photography, not on merit" |
| Hero headline | **Contested.** `Remarkable Safaris` was approved and frozen 2026-08-31, pinned in five gates. "Tanzania is beyond." is already `manifesto.lead` one screen below |
| WhatsApp | **Approved shape already exists** (decision E, 2026-08-04: a plain `wa.me` link). Only the number is missing — the repo has one Italian number and no `+255` |
| Social proof | **Barred by decision AH** until sourced quotes exist. The only quote-shaped string on the project is the old lorem slide |
| A map | **Nothing exists.** No asset, no component, no geo dependency |
| Lean into Tanganyika | **Confirmed gap.** Named three times, explained never. ⚠ "Deepest on earth" is false — Baikal is deeper |
| Chapter numbering | **Content is consistent** 01→04 in order. The render is unverified; measuring it is Phase 1 |

Full detail in `findings.md`. Notable unblocking find: `hipo-at-mahale.jpg`
(`img.hippo`) is the one place-accurate photograph on disk with zero uses.

### Four decisions taken by the user

Itinerary → **Ruaha–Nyerere**, photograph to be supplied (not the already-unblocked
Mahale–Mafia route). Hero → **leave alone**. WhatsApp → **Tanzanian number to be
supplied**. Testimonials → **build the component, hold for real quotes**.

Two further decisions taken on the evidence: the map is a hand-authored inline
SVG driven by `destinations.chapters`, and the Tanganyika line ships as "deepest
in Africa / second-deepest on earth" rather than the brief's false superlative.

### Files created
- `.planning/2026-09-01-homepage-credibility-fixes/task_plan.md` — 9 phases
- `.planning/2026-09-01-homepage-credibility-fixes/findings.md` — 8 sections
- `.planning/2026-09-01-homepage-credibility-fixes/progress.md` — this file

No source files touched. Nothing built, nothing verified yet.

### Blocked on
**I1** a Ruaha/Nyerere photograph · **I2** the `+255` WhatsApp number ·
**I3** sourced traveller quotes. None blocks Phases 1, 2, 6, 7 or 8.

---

## Session 1 (cont.) — I1 supplied and inspected

User supplied `ruaha.png` and `nyerere.png` in the plan's `asset/` directory.
Both opened and viewed; dimensions read from the PNG IHDR.

**`ruaha.png` 1420×947 — accepted.** Baobabs, dry grass, two lionesses, impala,
escarpment. Unmistakably southern; suits the 16/9 card crop. Below the other
three journey photographs (1521/1571/1600) but never under-resolved for a slot
that peaks at 1382 device px.

**`nyerere.png` 678×452 — rejected on resolution.** Giraffe and zebra in green
miombo. Smaller than every photograph on the project and under-resolved at every
breakpoint. Not needed — the card carries one photograph, and `northern-camping`
already sets the precedent of a three-region card on a one-region frame.

**New blocker I1b: licence.** `scripts/intake-supplied.mjs` exists because
decision K held five user-supplied PNGs out of the build on this exact question
in August. Both files match that profile — web-display PNGs, no metadata. Per
that precedent nothing has been converted, renamed or moved into
`public/assets/`; both files remain in the plan directory.

Plan updated: I1 closed, I1b opened, decision A rewritten, Phase 3's photograph
step replaced with the concrete `intake-supplied` route.

---

## Session 2 — 2026-09-01 · Phase 1 executed

### Built and measured
`npm run build` clean (Next 16.2.12, 10 static routes, exit 0). Read
`node_modules/next/dist/docs/01-app/02-guides/static-exports.md` — the build
model the gates' server helper depends on.

New instrument `scripts/measure-credibility-baseline.mjs` (read-only; serves
`out/`, measures, writes to the plan dir). Four widths → `assets/baseline.json`
+ 16 PNGs. Then a throwaway 18-width sweep (`sweep-chapter-order.mjs`) and a
320px overflow probe (`probe-320.mjs`), both kept in the plan dir.

### The chapter-numbering verdict: **no defect**

`01→02→03→04` ascends in visual reading order at 390/768/1440/1800 and at all
18 swept widths from 320 to 2560; reading order equals DOM order at every one.
Confirmed in `assets/baseline-1440-destinations.png`.

The brief's reading is explained but not vindicated: tile **area** deliberately
does not track chapter number at the wide layouts — at 1440, chapter 04 (223k)
is larger than chapter 03 (158k). That 5/7 asymmetry is what
`verify-homepage-journey` exists to protect, so making size track number would
create the four-equal-cards failure. Phase 8 flips to its second branch: pin
the ordering, change nothing.

### The itinerary contradiction: confirmed on screen

`beyond-iconic` ("Neither is the whole country") at y=2121, and at y=5751 three
cards carrying six region names, all six northern. Screenshotted as the
before-state for Phase 3.

### Two findings that moved later phases

1. **`verify-phase4` (1/29) and `verify-navigation` (4/8) are already red** —
   the uncommitted global-navigation redesign sharing this checkout renamed the
   nav parents, and both gates still pin the old 19 labels. Not this plan's to
   fix. But Phase 3's gate said *"`verify-navigation` still passes"* and its
   href step relied on that gate's set comparison, which now resolves to an
   empty nav set. Both restated: compare against `site.ts` directly, and require
   *"fails no differently than at baseline"*.
2. **320px overflows by 25px** on the footer email `info@terratanganyikasafaris.com`
   (299px, unbreakable). Below the plan's narrowest width, so out of scope —
   but Phase 4 adds to that same contact list and must not assume a
   minimum-width defence.

Corrected mid-phase: the first overflow probe counted off-canvas-left elements
and named the closed nav drawer. Off-canvas-left does not grow `scrollWidth`;
right-edge overhang only is the correct measure, and it names the email.

### Gate baseline (working tree)
PASS — `verify-homepage-final` 40, `verify-homepage-contract` 20,
`verify-phase10-wide-container` 92/92, `verify-homepage-journey` 136,
`verify-homepage-assets` 17.
FAIL — `verify-phase4` 1/29, `verify-navigation` 4/8 (both pre-existing).

### Files
Added `scripts/measure-credibility-baseline.mjs`; plan-dir artefacts under
`assets/`. **No file under `src/` was touched** — `git status` shows the same 59
modified files as at session start.

### Still blocked on
**I1b** licence for `ruaha.png` · **I2** the `+255` number · **I3** sourced quotes.
None blocks Phase 2.

---

## Session 3 — 2026-09-01 · Phase 2 executed

### Built
`scripts/verify-homepage-credibility.mjs` — 595 lines, port 3252, four plan
widths. Six groups of assertions, one per brief item this plan acts on. Region
classification is read from `journeys.cards[].regions` (the array, not the
rendered `·`-joined string); chapters, contacts and the map's expected ids are
read through `lib/load-content.mjs`, so no expectation is typed twice.

### Run: **FAIL — 20 of 53**, and all 20 are intended

Phase 3 owns 1 · Phase 4 owns 11 · Phase 6 owns 4 · Phase 7 owns 4. Full table
in findings §11.1. The named contradiction reads back as
`all northern — great-migration [north/north] · kilimanjaro-lemosho [north/north]
· northern-camping [north/north/north]`, which is the brief's first item stated
as a failing assertion.

The 33 passes are the pins: chapter order at four widths, rendered journey ids
matching content, no third-party script or iframe, the lake named, no false depth
claim, no overflow, zero failed requests.

⚠ 53 is the count **while the map is absent** — the four per-width map
assertions are nested under "the region map renders" and are not evaluated
without a subject. Phase 6 takes the total to 69.

### The gate's own defect, found and fixed before it could bite

Testing the two **arrival-green** predicates directly — a RED run only exercises
the checks that fail — showed `DEPTH_FALSE` matching *"the second-deepest lake on
earth"*, which is decision F's **approved** wording. Phase 7 would have failed
for writing exactly what the plan told it to write, four phases from the cause.
Fixed with `(?<!second[-‑\s])`; re-verified that all three false phrasings still
flag and both true ones clear. The reading-order pin was negative-tested the same
way on the real 1440 geometry: as shipped green, 03/04 swapped red, top row
reversed red. Findings §11.2.

### One finding that changes Phase 4

`SiteHeader.tsx:371` filters its contact strip to `kind === 'phone'` and only
renders it at ≥1800px, and `NavDrawer` is a **sibling** of `<header>`, not a
child. A `whatsapp` kind added to `header.contacts` never appears in the header
bar; the drawer and the footer are the only places it renders. The gate's
rendered checks target those two. Also latent: `ContactLine`'s glyph is
`kind === 'phone' ? PhoneIcon : MailIcon`, so an unfiltered WhatsApp entry would
draw a mail icon — unreachable today, cheap to close in Phase 4. Findings §11.3.

### Phase 6's markup contract is now fixed by the gate
`[data-region-map]` › `[data-map-region="<chapter id>"]` in `destinations.chapters`
order, each carrying its chapter name; an inline `<svg>` with zero `img` and zero
`iframe` inside; a `<figcaption>` or an accessible name on the svg. Findings §11.4.

### Pre-existing gates: identical to baseline
PASS — `verify-homepage-final` 40, `verify-homepage-contract` 20,
`verify-phase10-wide-container` 92/92, `verify-homepage-journey` 136,
`verify-homepage-assets` 17.
FAIL — `verify-phase4` 1/29, `verify-navigation` 4/8 (both pre-existing, §10.5).
`npx eslint scripts/verify-homepage-credibility.mjs` clean.

### Files
Added `scripts/verify-homepage-credibility.mjs`. **No file under `src/` touched.**

### Still blocked on
**I1b** licence for `ruaha.png` — this now blocks Phase 3's intake step, which is
the next phase. **I2** the `+255` number · **I3** sourced quotes.

---

## Session 4 — 2026-09-02 · Phase 5 recovered from disk and verified

### The session started by finding the work already done

`/pwf proceed` resumed on a plan whose `progress.md` stopped at Phase 2, but
`src/components/PullQuote.tsx`, `scripts/verify-pullquote.mjs`, the `Testimonial`
type and the `/components` fixture were all on disk, written 09-01 at 23:29–23:33
— **two hours after the last progress entry (21:12)**. A previous session built
Phase 5 and never logged it.

The response was to verify rather than rebuild. Re-running work that may already
be correct is how a plan file and a working tree drift a second time.

### Verified, not asserted

```
npm run build                        clean, 10 routes
npm run lint                         0 errors (1 pre-existing warning, verify-phase15.mjs:99)
node scripts/verify-pullquote.mjs    PASS — 22 checks
```

All six of Phase 5's checklist items are satisfied on disk, including the one
that is a note rather than code — *"record where it will sit relative to
`trustedAndRecognised`"* — answered in the `PullQuote` docblock under **"Where it
goes when I3 lands"**: moment 8, immediately above `trust`, the slot the deleted
reviews section left, with the reasoning for why not below the strip and not
above `travel-purpose`.

The gate's most interesting check is the one that proves a *type* rather than
markup: it compiles a `Testimonial` literal missing `provenance` in a temp
directory and asserts `tsc` rejects it (`TS2741`), with the same literal plus
`provenance` as a positive control — so the negative is the field, not a broken
probe. A structural read of the source would only have asserted that a `?` is
absent from a line.

### Homepage untouched — measured, not assumed

Phase 5's contract is half *"ships nothing"*, so "the homepage is unchanged" is a
claim that needs output behind it:

```
verify-homepage-final           PASS —  40
verify-homepage-contract        PASS —  20
verify-phase10-wide-container   PASS —  92/92
verify-homepage-journey         PASS — 136
verify-homepage-assets          PASS —  17
verify-manifesto-width          PASS —  60/60
verify-homepage-composition     PASS —  76
verify-homepage-credibility     FAIL —  20 of 53  ← identical to baseline
```

The credibility gate failing *the same 20* matters as much as the seven passes:
Phase 5 owns none of those 20 (Phase 3 owns 1, Phase 4 owns 11, Phase 6 owns 4,
Phase 7 owns 4), so an unchanged red count is the correct result, not a
regression to explain.

### Files
No file written under `src/` this session. `task_plan.md` and `progress.md`
synced to disk state.

### Still blocked on
**I1b** licence for `ruaha.png` (Phase 3 intake) · **I2** the `+255` number
(Phase 4 going live) · **I3** sourced quotes (Phase 5 going live — the component
is built and waiting).

**Phase 6 is next** and needs no user input except one open placement decision
the plan deliberately left to the user: the map with `destinations`, or under
`beyondTheIconic`.

---

## Session 5 — 2026-09-02 · Phase 6: the Four Tanzanias map

**Status:** Phase 6 complete. Credibility gate **FAIL — 16 of 69**, down from
20 of 53. All 20 map checks green at four widths.

### Two decisions went to the user; the rest was measurement

**Placement** — with `destinations`, in the head row (not under
`beyondTheIconic`). **Size** — 376px at desktop, which meets the enforced height
budget at 1440 and overruns the unenforced one at 1800. Both are recorded in the
plan's decisions table with what was traded away.

### What the gates could not see

The first map satisfied all twenty checks and looked like a **heart**. It drew
Lake Victoria as a notch out of the northern border; the border is a straight
line along 1°S with the lake inside it. The rewrite projects every outline point
from real lon/lat through one linear map, and the proportions then come out right
without any survey data.

That is the third time this build has recorded the same failure shape — the
chapter-tile scrim and the flamingos were the other two. A DOM contract can pin
what a map is made of. It cannot pin whether the map looks like the country.

### The height budget was the whole design problem

The moment answers to 1.5vh and had 240px of headroom at 1440 and **90px at
1800**. The first size that fit every width was 252px, and at 252px against a
64px heading the map read as a corner decoration — which is the gap Phase 6
exists to close. Three sizes were priced for the user; the middle one was taken.

Two of the three levers that bought the fit cost nothing: `items-start` instead
of `items-end` (top-aligned, the heading already clears the gallery by the map's
own height, which is what makes the row's padding removable) and `nav:pb-4`
instead of `pb-10`. The labels survived the size cuts because SVG `fontSize` is
in **user units** — the drawing can shrink without the type shrinking with it.

### Negative-tested here, not deferred to Phase 9

Four mutations, each rebuilt and run against the real gate: reverse chapter order
(**8** checks — order and labels are not independent), no name label (4), a raster
`img` inside the figure (4), no text alternative at all (4). Both components
confirmed byte-identical afterwards; the gate returned to 16 of 69.

### Two recorded overruns, both unenforced and neither hidden

390 is 1.59vh and **768 is 2.26vh** — the worst number here, and it was already
1.86vh before this phase because the gallery alone is 1430px there. No moment on
this page has a tablet budget. Recorded rather than acted on; inventing one
inside Phase 6 would be a change to nine other moments. Findings §13.3.

The 390/768 rows were first written from arithmetic and then re-measured before
being committed to the record — the estimates were 58px and 59px high.

### Verification

```
npm run build                        clean, 10 routes
npm run lint                         0 errors (1 pre-existing warning)
verify-homepage-credibility          FAIL 16/69  ← 20 map checks green
verify-homepage-final                PASS  40
verify-homepage-contract             PASS  20
verify-phase10-wide-container        PASS  92/92
verify-homepage-journey              PASS 136
verify-homepage-assets               PASS  17
verify-manifesto-width               PASS  60/60
verify-homepage-composition          PASS  76
verify-pullquote                     PASS  22
contrast-audit                       PASS  42 pairings, 0 undocumented failures
```

**Files:** `src/components/RegionMap.tsx` (new), `src/components/ChapterMosaic.tsx`.
Plan-dir artefacts: `measure-destinations.mjs`, `measure-head.mjs`, `shoot-map.mjs`,
`assets/map-*.png` at four widths.

### Still blocked on
**I1b** licence for `ruaha.png` · **I2** the `+255` number · **I3** sourced quotes.

**Phase 7 is next** — copy only, no user input needed, and it flips the last 4
failures this plan can reach unaided.

---

## Session — 2026-09-02 · Phase 7, part 1: Lake Tanganyika

### The gate's four Phase-7 failures are closed

`verify-homepage-credibility` **FAIL 16/69 → FAIL 12/69**. The four that flipped
are `<width>: Lake Tanganyika is described where it is named, not merely named`
at 390 / 768 / 1440 / 1800. The remaining 12 are Phase 3 (1) and Phase 4 (11) —
both blocked on user input (I1b, I2), so this is the floor this plan can reach
unaided.

### The copy, and what it cost

`experienceGrid.items[0].body`, `src/content/home.ts`:

    - A forested shore on Lake Tanganyika, reached by boat, and the trek
      starts where the beach ends.                                     (17w)
    + A forested shore on Lake Tanganyika, our namesake and second-deepest
      on earth; the trek starts where the beach ends.                  (19w)

`HOMEPAGE_COPY_BUDGET.experienceBody` is 20, so the namesake clause and the
depth claim (five words together) had to be paid for. `reached by boat` was the
clause the rest of the sentence already covers — a forested shore whose beach a
trek starts from is not somewhere anyone drove to.

**Findings §5 said this body was 21 words. It was 17.** The gate counts
whitespace tokens of `[data-experience-body]` alone (`PROSE_WORDS`, links
stripped), and that element holds the body string and nothing else — the 21
count must have included `location` and `title`. Had it been believed, the
sentence would have looked one word *over* budget before any edit, and the
obvious response would have been to cut first and add second. Corrected in
findings §14.1.

### Why "second-deepest on earth" and not "deepest in Africa"

Both clear `DEPTH_TRUE` and decision F approves either. `second-deepest on
earth` is three words where `the deepest lake in Africa` is five, and on a body
with three words of headroom that difference is the whole edit — it is what let
`A forested shore` and the closing image survive. It is also the larger true
claim, which is the brief's point.

Re-checked against the gate's own patterns before building: `DEPTH_TRUE` true,
`DEPTH_FALSE` false (the `(?<!second[-\s])` lookbehind doing exactly the job
§11.2 added it for), `/lake tanganyika/i` still present so the naming check that
was already green stays green.

### Verification

```
npm run build                        clean, 10 routes
verify-homepage-credibility          FAIL 12/69   ← was 16/69
verify-homepage-journey              PASS 136     ← the word budget
verify-homepage-composition          PASS  76
verify-homepage-final                PASS  40
verify-homepage-contract             PASS  20
verify-homepage-assets               PASS  17
verify-manifesto-width               PASS  60/60
verify-pullquote                     PASS  22
verify-phase10-wide-container        PASS  92/92
```

### Part 2 is blocked on a copy decision, not on work

Kitulo and Pangani cannot simply be appended to `manifesto.examples`. Measured,
not assumed — findings §14.2. The run has **437px of free space on its second
line at 1241px**, and two examples written at the register of the other six cost
**~590px**. Appending them sets the run on **three lines at 1241**, which
`verify-manifesto-width` fails on a contract that landed two days ago
(`d3136a5`, `a5d02bd`, `2a1a346`). Three options priced and put to the user.

---

## Session 6 — 2026-09-02 · the map deleted, and a concurrent edit found

**Status:** Phase 6 reverted at the user's request. Gate **FAIL — 16 of 53**.

### The map is gone

*"delete the map i don't like its positioning"*. `RegionMap.tsx` deleted,
`ChapterMosaic.tsx` restored to its pre-phase form, no references left in `src/`
or `scripts/`.

The revert was checked by measurement, not by inspection: the destinations moment
is back to **1070 / 1678 / 1110 / 1260px** at 390 / 768 / 1440 / 1800 — the Phase
1 baseline exactly. Gate total 69 → 53.

The component was copied to `RegionMap.tsx.removed` in this plan directory before
deletion. It was never committed, so nothing else held a copy. The objection was
to placement rather than to the map, and the head row was the only position with
free width — so if it is wanted back somewhere else, the file is there and
findings §13.3 has the height arithmetic that constrains where it can go.

### The count didn't move, and that is the interesting part

16 of 53 before this session's work and 16 of 53 after. Different sixteen:

| owner | was | now |
|---|---:|---:|
| Phase 3 — itinerary | 1 | 1 |
| Phase 4 — WhatsApp | 11 | 11 |
| Phase 6 — map | 0 | **4** ← reverted |
| Phase 7 — Lake Tanganyika | 4 | **0** ← landed elsewhere |

### `home.ts` was edited by another hand at 11:55

Not by this session. The Mahale body now carries the lake — *"our namesake and
second-deepest on earth"* — which is Phase 7's first task, to decision F's
wording, with `reached by boat` dropped to stay inside the 20-word budget.

Verified rather than assumed: false-depth check green at four widths,
`verify-homepage-journey` still 136 including word budgets, "described where it
is named" resolving to `experiences`. **Accepted as landed, not redone** —
rewriting correct work is what cost this plan a session already (§12.1).

Caught because a revert produced 16 failures where the baseline had 20, and the
four missing ones were not the four I had removed.

### Verification after the revert

```
npm run build                        clean, 10 routes
npm run lint                         0 errors (1 pre-existing warning)
verify-homepage-credibility          FAIL 16/53
verify-homepage-final                PASS  40
verify-homepage-contract             PASS  20
verify-phase10-wide-container        PASS  92/92
verify-homepage-journey              PASS 136
verify-homepage-assets               PASS  17
verify-manifesto-width               PASS  60/60
verify-homepage-composition          PASS  76
verify-pullquote                     PASS  22
contrast-audit                       PASS  42 pairings, 0 undocumented failures
```

### Next
Phase 7's remaining half — Kitulo and Pangani into `manifesto.examples`, inside
the 65-word budget (currently 46). No gate covers it beyond that budget.
Then Phase 8 (a pin) and Phase 9 (delivery). **I1b · I2 · I3 still open.**

## Session — 2026-09-02 · Phase 7, part 2: Kitulo and Pangani — **phase complete**

### The user's read was right about the width they read it at

*"It is two lines and can be added with no problem."* True from about 1400px up.
A sweep of the full-measure band found the rest: with both examples written at
the register of the other six, the run sets **three lines from 1241 to ~1390**
— a band containing **1280 and 1366**, two of the commonest laptop widths, and
entirely invisible at the width a desktop review happens at. Findings §14.4.

So the instruction was carried out — both places ship — and the wording is what
absorbed the constraint rather than the decision being sent back.

### What shipped

```
Kilimanjaro in snow / Lake Natron pink with flamingos /
Mahale chimpanzees at the shore / Ruaha wild and almost empty /
Kitulo in flower / Udzungwa rainforest into cloud /
Pangani at the river mouth / Mafia the forgotten reef
```

Three edits, and only the third is to copy that was already approved:
`Kitulo in flower`, `Pangani at the river mouth`, and `Mafia reef the mainland
forgot` → `the forgotten reef`.

**Mafia's line is what paid, and its position is the reason.** Mafia is last, so
its length comes off line two directly. Tightening `Mahale` instead — the same
number of characters, mid-run — bought **nothing at 1241**, because shortening a
middle example only moves the wrap points. Measured both ways before choosing.

Result: **two lines at all 18 widths from 1241 to 2560**, 56px clear at the
tightest. `Kitulo in flower` also earns an echo of `Kilimanjaro in snow` at the
head of the run.

### The staged fixture had to move too

`verify-homepage-components` asserts the count on `/components`, not on `/`, so
changing the assertion to eight failed against a six-example fixture. The
fixture's own docblock says it exists to hand the section *longer* copy than
ships — so a fixture one example shorter than the page stresses a shape the page
no longer has. `fixtures.ts` gained `The Kitulo Plateau` and `Pangani dhows
where the river meets the sea`, both deliberately longer than what ships.

Both `=== 6` assertions became `=== 8` rather than `>= 6`. A floor would let a
ninth example append itself silently, and the run has about six characters of
slack left.

### ⚠ One probe lied, and the arithmetic caught it

The first separator-padding measurement injected `before:px-2` into the class
string. Nothing in this repo spells that utility, so Tailwind never generated it
and the probe measured separators with **no padding at all** — inflating the
saving by exactly 7 × 24px. It showed up as a column claiming more free space
than the change could produce. Re-measured with a real `li::before` stylesheet.
Findings §14.5.

### Verification

```
npm run build                        clean, 10 routes
npm run lint                         0 errors, 1 warning (pre-existing, verify-phase15)
verify-manifesto-width               PASS  60/60   ← the constraint
verify-homepage-components           PASS  33
verify-homepage-contract             PASS  20
verify-homepage-journey              PASS 136      ← word budgets
verify-homepage-composition          PASS  76
verify-homepage-final                PASS  40
verify-homepage-assets               PASS  17
verify-pullquote                     PASS  22
verify-phase10-wide-container        PASS  92/92
verify-homepage-credibility          FAIL  16/53   ← Phase 3 (1) · Phase 4 (11) · map revert (4)
verify-run-lines (plan dir)          PASS  two lines, 18 widths 1241–2560
```

**Files:** `src/content/home.ts`, `src/app/components/fixtures.ts`,
`src/components/ManifestoSection.tsx`, `scripts/verify-homepage-contract.mjs`,
`scripts/verify-homepage-components.mjs`, `scripts/verify-homepage-journey.mjs`.
Plan-dir artefacts: `price-examples.mjs`, `price-eight.mjs`, `sweep-run-width.mjs`,
`verify-run-lines.mjs`, `shoot-manifesto.mjs`, `assets/manifesto-{1241,1366,1536}.png`.

### Next
**Phase 8** — pin the chapter ordering (a pin, not a fix). Then Phase 9.
**I1b · I2 · I3 still open**, and Phase 6's map is reverted by request.

---

## Session — 2026-09-02, Phase 8: the chapter-ordering pin

### What this phase was, and was not

Not a fix. Phase 1 had already measured the numbering at 18 widths from 320 to
2560 and found it ascending in visual reading order at every one, so the brief's
seventh item does not reproduce. The plan's own conditional therefore resolved to
its second branch: **pin it so it cannot regress unobserved, and explain to the
client what they were probably looking at.**

### The gap the pin closes

Three ways the numbering can break. Only one of them was covered.

| how it breaks | covered before today |
|---|---|
| the content is renumbered or reordered in `home.ts` | only indirectly, and only at four widths |
| the template stops printing `chapter.number` | yes |
| a layout change reorders tiles on screen without touching the DOM | **no** |

`ChapterMosaic` fills four fixed slots from `destinations.chapters` **by index**,
and the numbers are typed by hand beside the ids — nothing paired the two. And
`--breakpoint-nav` is 1241px, where the mosaic goes from a two-column stack to a
twelve-column, two-row grid: the plan's widths (390 / 768 / 1440 / 1800) sample
each layout twice and never once look at the boundary. Phase 7 had already made
that lesson concrete elsewhere — the manifesto's three-line band lived entirely
between 1241 and ~1390, invisible at any width a desktop review happens at.

### What shipped

```
scripts/lib/chapter-order.mjs          new — readingOrder / ascends / numberingIssues
scripts/verify-homepage-credibility.mjs  +5a content pin, +5b eight widths, docblock
src/components/ChapterMosaic.tsx       docblock: "The numbers are not a size ranking"
.planning/…/client-notes.md            new — plain-language answer for the client
.planning/…/negative-mosaic-pin.mjs    new — 15 fixture mutations
```

`readingOrder` existed **twice** before — in the gate and in the plan-dir sweep.
Two copies of a predicate is how a gate ends up agreeing with itself about a page
that changed. Pure and DOM-free is also what let the negative tests feed it
fixtures rather than mutate the site.

`PIN_WIDTHS = [320, 541, 769, 1240, 1241, 1280, 1366, 2560]` — both sides of the
`nav` edge, the upper side of the two other declared breakpoints (the plan widths
already sit below both), the two commonest laptop widths, and the ends of Phase
1's range. **Ordering only.** 320 overflows by 25px on the footer email, which is
out of this plan's scope, and a sweep that quietly added hygiene assertions at
eight new widths would widen the plan's contract without anyone deciding to.

### ⚠ The negative test found something worth keeping

15 mutated fixtures against the predicates — reordered, renumbered, gaps, unpadded
numbers, duplicate ids, a fifth chapter, swapped rows, swapped tiles, a backwards
stack. All 15 behaved. Then one end-to-end mutation of the real site: `west` and
`coast` swapped in **declaration order with their numbers left alone**, rebuilt
and run. **16 failures → 29** — the content check, the four plan widths and all
eight pin widths. Reverted; back to 16.

And one check correctly stayed **green**: *"the printed numbers match
`destinations.chapters`, in order"*, reporting `01 north · 02 south · 04 coast ·
03 west`. That is right — it asserts the screen agrees with the data, and on the
mutated page they agreed with each other while both were wrong. **It is not an
ordering check and cannot be used as one.** Building the pin by extending that
check to more widths was the obvious cheap move, and it would have bought eight
widths of coverage for a defect class it cannot see.

### For the client

`client-notes.md`: the numbering is correct at every width measured; what the
brief most likely saw is that tile **area is not monotonic with number** at the
wide layouts — at 1440 the tiles run 01 (397k px²) → 02 (195k) → 04 (223k) → 03
(158k), so 04 is bigger than 03 and 03 is the smallest thing in the gallery. That
asymmetry is the section's argument against the four-equal-cards grid it replaced,
and `verify-homepage-journey` enforces it. Making size descend with number is a
composition change, not a bug fix — offered as their call. The same paragraph is
now in `ChapterMosaic`'s docblock, where the question occurs to a reader.

### Verification

```
npm run build                        clean, 10 routes
npm run lint                         0 errors, 1 warning (pre-existing, verify-phase15)
verify-homepage-credibility          FAIL 16/62   ← was 16/53; +9 checks, 0 new failures
  · content pin                        ok
  · 12 widths ascending                ok  (4 plan + 8 pin)
negative-mosaic-pin (plan dir)       15/15 predicates behave
end-to-end mutation                  16 → 29 failures, reverted to 16
verify-homepage-journey              PASS 136     ← mosaic measures identically
```

The 16 remaining failures are unchanged and unowned by this phase: Phase 3 (1, on
I1b), Phase 4 (11, on I2), and the reverted map (4).

### Next
**Phase 9 — delivery.** ⚠ It must expect **62** credibility checks, not the 69 in
its own checklist: 69 assumed the map, which was reverted, and Phase 8 added nine.
78 only if the map is ever restored. Still owed there: negative tests for the
WhatsApp and Lake Tanganyika groups, the after-screenshots diffed against Phase 1,
and the write-up. **I1b · I2 · I3 remain open.**

---

## 2026-09-02 — Phase 9: delivery

**Phase 9 complete.** The plan's nine phases are closed: five shipped, two are
blocked on the user, one was reverted at their request, and this one measures
the result.

### The sweep

31 gates, run serially. **24 green, 7 red.** `npm run build` clean at 10 routes;
`npm run lint` 0 errors and the one pre-existing warning.

Only one red gate is this plan's — `verify-homepage-credibility`, **FAIL 16 of
62**, and 62 is the number the plan predicted rather than the 69 in Phase 9's own
checklist. The 16 are 1 on I1b, 11 on I2, and 4 on the reverted map.

⚠ **§10.5 recorded two pre-existing red gates; the sweep found six.** That is not
a regression — §10.5 only ran two of them. All six carry the same two messages
(the 19 approved nav labels, and four drawer submenu toggles where three are
present) and all six belong to the global-navigation redesign sharing this
checkout. Recorded, not repaired: the standing decision.

### Before and after, measured

`measure-credibility-baseline.mjs --out after`, diffed field by field against
Phase 1. **The only thing that moved is Phase 7**, and it moved in both
directions: `manifesto` +30 at 390 and 768, **−30 at 1440 and −31 at 1800**. The
run went six examples to eight, so it is a line taller on a phone and a line
*shorter* on a desktop, because tightening `Mafia`'s line to buy the room took
back more than the two additions cost. `experiences` +30 at 390 is the Lake
Tanganyika clause wrapping once at phone width.

`mosaic` and `journeys` are identical to baseline at all four widths once the `y`
cascade is subtracted — the map revert, measured rather than asserted.

### The two negative-test groups Phase 9 owed

**WhatsApp — tested for satisfiability first, which is the right test for a red
check.** A red check has already been seen to fail; what it has never been seen
to do is pass. Phase 4 was built as a throwaway on a placeholder number, run,
mutated three ways, and every file restored byte-for-byte (md5 verified).

```
as shipped                          FAIL 16/62    11 WhatsApp failures
M1  throwaway implementation        FAIL  5/62    all 11 green ← satisfiable
M2  Italian number in the href      FAIL  6/62    only the +255 check
M3  footer entry dropped            FAIL 10/62    only the footer's 1 + 4
M4  api.whatsapp.com/send href      FAIL  6/62    only the wa.me check
```

M2 and M3 vindicate two design calls the plan argued for on paper: the split
between "the entry exists" and "the number is Tanzanian" (I2 moves one check, not
eleven), and the drawer and footer being independently observed. **M4 is the one
to carry into Phase 4**: the rendered probe accepts `api.whatsapp.com`, `WA_HREF`
does not, so that form would look reachable on screen and still fail the gate —
on one check, with the href printed.

**Lake Tanganyika — four mutations, and N2 is why the group is written the way it
is.**

```
N1  depth clause removed            FAIL 20/62    the 4 described; names green
N2  N1 + descriptor moved to
    beyondTheIconic                 FAIL 20/62    still the 4 described
N3  "the deepest lake on earth"     FAIL 24/62    4 false-claim + 4 described
N4  name removed from both moments  FAIL 24/62    4 names + 4 described
```

After N2 the page names the lake **and** carries the descriptor, in different
moments. A page-wide `includes` would have gone green. It stays red, reporting
*"named in experiences, plan, described in none"* — so the same-moment scoping is
load-bearing and not decoration. N4 exists only because no run had ever seen the
*names* check fail; it was green at baseline and green through N1–N3, which is
the definition of an untested check.

### Restored, and re-verified

Every mutated file restored from a pre-mutation snapshot and md5-checked;
rebuilt; gate back to **FAIL 16 of 62**, identical to before the mutations. Lint
0 errors.

### What ships, and what does not

**Shipped:** the credibility gate itself (62 checks); `PullQuote` with a required
provenance field and 22 checks, staged and deliberately not on the homepage; Lake
Tanganyika described where it is named, in the true form; Kitulo and Pangani in
an eight-example manifesto run that holds two lines at all 18 widths 1241–2560;
the chapter-ordering pin at twelve widths in three places; and `client-notes.md`
explaining the numbering question in plain language.

**Not shipped, with owners:** the itinerary swap (**I1b** — the licence for
`ruaha.png`); WhatsApp (**I2** — the `+255` digits, and M1 proves all 11 checks
go green the moment they land); a traveller quote (**I3**); and the region map,
removed at the user's request with the component preserved at
`RegionMap.tsx.removed`.

**Recorded, not acted on:** decision B. The brief asks for a new hero headline.
`Remarkable Safaris` was approved and frozen on 2026-08-31 and is pinned in five
gates, and the brief itself defers the tagline to the client.

### ⚠ Still uncommitted

None of this plan's work is committed, and the checkout is shared with at least
one other session.
