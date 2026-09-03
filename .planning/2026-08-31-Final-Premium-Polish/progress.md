# Progress — Final Premium Polish

## Session 1 — 2026-08-31 · Phase 0 baseline

### Phase 0 — in_progress

Restored the plan. The plan directory held only `task_plan.md`; `findings.md`
and `progress.md` were created here so this plan's record is not mixed into the
root files that belong to the Phase A–C rebuild.

`npm run build` exited 0 (10 static routes) so the baseline measures the current
source rather than a stale export.

### Phase 0 — complete

Built two instruments rather than eyeballing screenshots:

- `scripts/measure-baseline.mjs` — drives the **built export** (`out/`, via
  `lib/server.mjs`, which refuses an export older than `src/`) at 390 / 768 /
  1440 / 1800 and records every moment's height, every heading's size / weight /
  family / rendered line count, every eyebrow, every image's natural and rendered
  size with its share of its moment, every action classified by **computed fill**
  rather than by class name, each ground's Lab chroma, per-moment dead space, and
  image-vs-copy area. Writes `assets/baseline-<w>.png` and `assets/baseline.json`.
- `scripts/report-baseline.mjs` — re-cuts that JSON into markdown without
  re-driving a browser.

Both screenshot sets and the analysis are in `findings.md` §2–§5.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| Run hung indefinitely; chromium alive at 0.1% CPU, no screenshot written after 10 min | 1 | `settle()` awaited `onload` on every image with `complete === false`. `next/image` lazy-loads, and an image the scroll pass moved *past* can be declined by the browser, so it fires neither `onload` nor `onerror` — and `page.evaluate` has no default timeout. Bounded every wait: `networkidle` caught, image wait raced against a deadline, `document.fonts.ready` resolved to a boolean (a `FontFaceSet` does not serialise). |
| 7–8 images undecoded at 3 of the 4 widths after the hang fix | 2 | Scrolling alone does not force a lazy fetch. Now assigns `loading = 'eager'` + `fetchPriority = 'high'` to every image before the scroll pass, and **polls** `complete` to a 30s deadline instead of listening for `onload` (an image that finished before the listener attached fires nothing). All four widths then decoded with zero warnings. Confirmed first that all eight files exist in `out/`/`public/` — a decode race, not a broken asset. |
| `sharp` unresolvable from the scratchpad directory | 1 | Ran the slicing script from the project root instead; `node_modules` resolution is cwd-relative. |

### Findings that change what later phases must do

**W1 is a shipping blocker and was not in the plan's own weakness list.** The
reviews moment ships lorem ipsum under the heading `Trip Advisor Reviews here`,
with the eyebrow `WHAT THE SAY ABVOUT US` (two typos) and an author attribution
on the invented text. It renders at 36px — the largest body type on the page.

**Phase 1 is narrower than it reads.** The type ladder already sits inside three
of its five targets at 1440 (hero 72, section h2 52, body 18, eyebrow 12). The
real work is the two moments that opt *out* of the ladder — `reasons` at h3/24px
and the `reviews` placeholder at h2/24px — plus the editorial-statement tier
(`947,300 km² of stories.` at 36px against a 40–56px target).

**Three of the plan's assertions are already satisfied** and should not be
"fixed": exactly two gold-filled actions page-wide (hero + close, which is
Phase 8's assertion verbatim), no neutral-grey band anywhere (all eleven moments
ground on warm `#fcf6ec`), and no duplicate photography (17 images, 17 files).

**Beyond the Iconic already meets its Phase 3B target** at 60% image width share
(range 55–65%). The three moments the plan asks to enlarge — destinations,
experiences, journeys — are the three lowest measured, so the instruction and
the measurement agree.

**W8 is constrained by an existing gate.** Phase 6B's "reduce to 2–3 short
lines" collides with `home.ts:942`, which records that the current 46-word
wording is what makes evidence rules R1/R2/R3 pass under
`verify-homepage-contract`. Compression there is not free.

Four decision points (D-1…D-4) are recorded in `findings.md` §5 for the user.
None blocks Phase 1.

---

## Session 2 — 2026-08-31 · Phase 1 typography and spacing

### Phase 1 — complete

Built one instrument, made two edits, and withdrew one of Phase 0's own
weaknesses.

**`scripts/measure-type-rhythm.mjs`** — the Phase 1 instrument. It measures every
element that carries type with **no length filter**, plus the two spacing
questions Phase 0 could not answer: the ink-to-ink gap between eyebrow → heading
→ body inside each moment, and the gap between one moment's last visible edge and
the next moment's first. Writes `assets/type-rhythm.json` and
`assets/phase1-{390,768,1440,1800}.png`. Like the baseline instrument it asserts
nothing — Phase 1's gate is a judgement made against these numbers.

### Edits

| File | Change |
|---|---|
| `src/app/globals.css` | `--text-display` / `-md` / `-sm` (64 / 52 / 48px), the tier between hero and h2 |
| `src/lib/utils.ts` | the three tokens registered with `tailwind-merge` |
| `src/components/ManifestoSection.tsx` | `text-hero` → `text-display-sm phone:text-display-md tablet:text-display` |
| `src/components/CtaBand.tsx` | `EditorialClose` takes `SECTION_PADDING` instead of `py-10 tablet:py-12` |

Only two moments changed height: `manifesto` 1230 → 1221px and `plan`
312 → 360px. Both are inside the journey gate's budgets (1350px and 450px).

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| Every inter-moment and intra-moment gap measured 0px | 1 | Measured border box to border box. Every gap on this page is authored as padding on one of the two elements it separates, so the space sits *inside* the preceding box. Switched to **ink extents** — the union of an element's own line rects, via `Range.getClientRects()` — which is also the honest definition, since leading reads as space. |
| Inter-moment gaps still 0px after the ink fix | 2 | The section-level collector still admitted background boxes. Restricted it to elements whose background differs from their **parent's**. Still 0px. |
| Inter-moment gaps still 0px | 3 | Stopped guessing and dumped the actual geometry. `data-home-section` is on an **outer wrapper** whose background is transparent, and the real `<section class="bg-paper">` is its child — so "differs from the parent" admits a box spanning the entire moment. Every one of the eleven moments grounds on the same paper, so the test that works is **differs from the page ground**: only ink, photographs, and the mosaic scrims and dark cinematic band have an edge you can see. |
| `playwright` unresolvable from the scratchpad directory | 1 | Same cause as Phase 0's `sharp` failure, already in that error log — `node_modules` resolution is cwd-relative. Ran the throwaway probe from the project root and deleted it. |

### Findings that change what later phases must do

**W9 is withdrawn, and the reason generalises.** The manifesto statement renders
at **44px**, inside the plan's 40–56px band — not the 36px W9 asserted.
`measure-baseline.mjs:302` filters paragraphs to `length > 60`, which is correct
for measuring prose and silently drops every short editorial line on the page;
the statement is 23 characters. The 36px was `--text-statement-sm` read off the
stylesheet. Phase 3A's "give `947,300 km² of stories.` stronger scale" now has no
measurement behind it and should be re-derived before it is acted on.

**Phase 1's own brief was mostly already satisfied.** Four of its six checklist
items had no violation to fix: eyebrow → heading spacing, line length, heading
line-stacking and the statement tier. The plan's instinct — "do not globally
enlarge every heading" — was right, and the measurement is what stopped a
global enlargement from happening anyway.

**The one real defect was not in the brief.** The hero was never the largest
heading on the page at any width: 52 vs 72 at 390, 60 vs 72 at 768, tied at 1440
and 1800. Fixed by lowering the manifesto, not raising the hero — `--text-hero-sm`
is pinned by a recorded 390px clipping probe that also governs /cultural and
/foundation.

**Phase 6A gains a sharper target.** §5 recorded the `reasons` principle titles
as "~15px bold". They are 18px `text-body font-semibold` — the *same size* as the
body directly beneath them, separated by weight alone. That collision is
independent of whatever D-1 decides about the section's heading level.

**Phase 2 has a header problem waiting.** The 390px screenshot shows the header
resolving into a heavy opaque bar at the foot of the hero, which is the exact
thing Phase 2's last checklist item rules out.

### Gates

| Gate | Result |
|---|---|
| `verify-typography` | **PASS** — 20 checks |
| `verify-homepage-journey` | **PASS** — 136 checks |
| `verify-homepage-composition` | **PASS** — 28 checks |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-contract` | **PASS** — 20 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `npm run lint` | 0 errors (1 pre-existing warning, `verify-phase15.mjs:99` unused `VIS`) |
| `npm run build` | exit 0, 10 static routes |
| `verify-phase10` | **FAIL 1/68** — pre-existing, see below |
| `verify-navigation` | **FAIL + crash** — pre-existing, see below |

**Both failures are the global navigation redesign, not this plan.** Both gates
assert the pre-Phase-2 four-parent menu — *Destinations, Experiences, Travel With
Purpose, About Us* — while `src/content/site.ts` ships *SAFARIS, ITINERARIES,
TRAVEL WITH PURPOSE, ABOUT US*. `verify-navigation.mjs:187` then dereferences the
missing entry and throws. `site.ts` has no uncommitted changes and neither gate
reads anything Phase 1 touched; changing the global navigation architecture is an
explicit non-goal of this plan, so both are left for
`.planning/2026-08-27-global-navigation-redesign`.

---

## Session 3 — 2026-09-01 · Phase 2 hero final polish

### Phase 2 — complete

Built one instrument, made one visual change, taught an old instrument something
it could not previously express, and withdrew two of Phase 2's own items.

**`scripts/measure-hero.mjs`** — the Phase 2 instrument. It resolves
`object-fit: cover` to the **visible source rect in source pixels**, which is
the number no existing instrument could produce (`measure-baseline.mjs` records
an `object-cover` image's rendered box, which is the container). It also writes
that rect out of the source file as a real crop, so the answer can be looked at
rather than only read; reports how much of a declared subject rect survives the
crop and how much of *that* is behind the copy block or under the header; and
shoots the **viewport at scroll 0** rather than `fullPage`.

That last point is the reason it exists at all. Playwright scrolls to stitch a
`fullPage` capture, which latches `SiteHeader`'s `sticky` state and composites
the opaque slate bar at its scroll offset. Both earlier instruments capture that
way, and Phase 1 read the result as a layout defect.

### Edits

| File | Change |
|---|---|
| `src/components/Hero.tsx` | `object-cover` → `object-cover object-[30%_center]`; scrim docblock corrected to the re-derived per-width numbers |
| `scripts/derive-scrim.mjs` | `region()` takes an optional `window` in source pixels — the horizontal crop it could not express; six hero cases at the measured windows; a stale copy-block figure corrected |
| `scripts/measure-hero.mjs` | new |

The only shipped change is one Tailwind utility. Nothing moved in the layout, so
no moment changed height.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| `sharp`/`playwright` unresolvable, `Input file is missing: public/assets/katavi.jpg` | 1 | Third occurrence of the same cause, twice already in this log: `node_modules` and relative paths resolve against the shell's cwd, and an earlier `cd` into the plan directory persists across Bash calls. Absolute paths, and `cd` back to the project root first. |
| `git stash push src/components/Hero.tsx` exited 1, then `git stash pop` reported "No stash entries found" | 1 | Not a lost change. `Hero.tsx` is **untracked** — `git stash push` refuses a pathspec that matches no tracked change without `-u`, and the `&&` chain short-circuited so the rebuild never ran. Confirmed the edit was intact, then did the A/B by copying the file aside and editing it in place. |
| `verify-phase8` / `verify-phase10` refused to run: *"the export in out/ is older than src/"* | 1 | Working as designed — a docblock edit moves the file's mtime, and the staleness guard cannot know a comment changes no output. Rebuilt. Worth keeping: this is the guard that exists because Phase 2 once measured a build that no longer matched its source. |

### Findings that change what later phases must do

**W10, and it is the largest single visual defect found so far.** The hero
`object-cover` crop is *horizontal* — the container is narrower than the 16:9
source at every width — and at the default centre position a 390px phone shows
**26% of the frame, landing between the two giraffes**. Both heads fell outside
it. The phone hero rendered a headless torso: 44% of the subject, none of it
identifiable as an animal. Fixed with `object-[30%_center]`, one value at every
width, which puts one complete giraffe in frame at 390 and 768 and leaves
1440/1800 visually unchanged. `findings.md` §7.1.

**`derive-scrim.mjs` had been deriving the hero over a photograph nobody sees.**
`region()` hard-codes `left: 0, width` and can only crop vertically, so every
hero case measured all 1920 columns. Re-derived over the real windows, the copy
band needs 0.50–0.51 and the header band 0.61; the shipped 0.62/0.66 gradient
clears both, so the recrop needed no scrim change — but the copy band's margin
is 0.11, not the 0.02 the whole-frame number implied. `findings.md` §7.2.

**Phase 1's header observation is withdrawn.** At scroll 0 the header background
measures `rgba(0, 0, 0, 0)` with no shadow at all four widths. The "heavy opaque
bar" is the scrolled state, which is correct and load-bearing for nav contrast.
Phase 1 read a `fullPage` capture artefact — the same artefact its own gate note
flagged one paragraph earlier for a different section. **`fullPage` cannot be
used to judge a fixed element or an `h-screen` section**, and both Phase 0 and
Phase 1 shipped their screenshots that way. `findings.md` §7.3.

**Two items for Phase 8, neither actionable here.** At 390 the crop window is
499 source pixels stretched across 780 device pixels at DPR 2 — a 1.56× upscale
that no `object-position` can fix, and would need a phone-cropped variant of the
file. And `h-screen` is `100vh`, not `100dvh`, so a mobile browser's dynamic
toolbar pushes the CTA group below the fold on first paint; no gate measures
this and Playwright cannot show it. `findings.md` §7.5.

**D-5 resolved by the user: withdrawn.** "Increase headline authority where
space permits" has space but no violation — 72px is inside the plan's 72–96px
band, and every display token sits at or near its band floor by design with the
≥1800 root zoom spanning the band. Both ways to act were priced first: the
global raise also moves the 1.4em script tier onto /cultural's `Experiences`,
and the hero-local override reverses a recorded decision and forces a `max-w`
change to avoid a `Book.` widow at 1800. `findings.md` §7.6.

### Gates

| Gate | Result |
|---|---|
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `verify-typography` | **PASS** — 20 checks |
| `verify-phase3` | **PASS** — 38 checks |
| `verify-phase8` | **PASS** — 40 checks |
| `verify-homepage-journey` | **PASS** — 136 checks |
| `verify-homepage-composition` | **PASS** — 28 checks |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-contract` | **PASS** — 20 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `npm run lint` | 0 errors (same 1 pre-existing warning, `verify-phase15.mjs:99`) |
| `npm run build` | exit 0, 10 static routes |
| `verify-phase5` | **FAIL 2/49** — pre-existing |
| `verify-phase10` | **FAIL 1/68** — pre-existing |
| `verify-navigation` | **FAIL + crash** — pre-existing |

**The three failures are the global navigation redesign, and this time it was
tested rather than argued.** Phase 1 reasoned that they were pre-existing;
Phase 2 reverted the one shipped change, rebuilt, and re-ran `verify-phase5`,
which produced the identical 2/49 failure. All three assert the pre-Phase-2
four-parent menu against the three-parent one `site.ts` ships. Changing the
global navigation architecture is an explicit non-goal of this plan; they belong
to `.planning/2026-08-27-global-navigation-redesign`.

### Artefacts

`assets/hero.json`, `assets/hero-rest-{390,768,1440,1800}.png`,
`assets/hero-scrolled-{390,768,1440,1800}.png`,
`assets/hero-crop-{390,768,1440,1800}.jpg`.

---

## Session 4 — 2026-09-01 · Phase 3 manifesto + Beyond the Iconic

### Phase 3 — complete

Built the fourth instrument, made **one** shipped change, and closed ten of
twelve checklist items on measurement alone. 3B measured clean end to end — the
first sub-checklist in this plan that needed nothing.

Started from the plan's own warning: 3A's *"give `947,300 km² of stories.`
stronger scale"* lost its evidence in Phase 1 (W9 asserted 36px; it renders at
44px, inside the 40–56 band), and the Phase 0 baseline records the manifesto
lead at 72px — a reading Phase 1 invalidated when it moved that heading off
`text-hero`. Nothing in 3A was judged against `assets/baseline.json`.

**`scripts/measure-editorial.mjs`** — the Phase 3 instrument. The number that
mattered is one no earlier instrument produced: the figure's width against the
copy's **content width**. `measure-baseline.mjs` records `widthShare` (image vs
*viewport*, 90% — which reads as generous) and `imageVsCopy` (an *area* ratio
against a box including its own trailing whitespace, 0.21 at 390 — which reads
as a different problem). The instrument's own first answer, ink width, was not
enough either: at 768 it gives 1.04, because the examples run does not fill its
last line. Only the container ratio shows **exactly 1.000**, and only an exact
1.000 identifies the cause as one shared rule rather than two close numbers.

It also resolves `object-cover` to the visible source rect (the `measure-hero`
resolver, deliberately duplicated rather than shared), reports subject survival
per band, probes computed box decoration so "looks like a card" is measured
rather than judged, and measures a character advance instead of assuming 0.5em.

### Edits

| File | Change |
|---|---|
| `src/components/ManifestoSection.tsx` | figure `w-[90%] max-w-[1600px] rounded-card` → `w-full`, with all three moved behind `tablet:`; `sizes` gains a `(max-width: 768px) 100vw` branch |
| `scripts/measure-editorial.mjs` | new |

One Tailwind class list and one `sizes` attribute. Nothing above 768px renders
any differently than it did before this phase.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| `Cannot find package 'playwright'` from a scratchpad test script | 1 | **Fourth occurrence of the same cause in this log**, and the first three are all recorded above. `node_modules` resolves against the *script's* location, not the cwd. Copied the probe into `scripts/` and deleted it afterwards. It is now cheap enough to look up that it should stop being an error. |
| Header still painted across every element screenshot after `visibility: hidden` | 1 | Blamed `transition-all` — `visibility` is a transitioned discrete property, so a screenshot fired inside the 150ms window would show the old state. Set `transition: none` first. A real bug, and not this one: the header still painted. |
| Same, after `transition: none` | 2 | Measured instead of reasoned. Computed `visibility` was `hidden` on the header **and** its children, confirmed inside the same `evaluate`, and the bar still painted. A `position: fixed` element owns a compositing layer that `visibility` does not invalidate in a clipped-viewport capture. `display: none` removes it. Safe because a fixed element contributes no box to the flow — `NavDrawer`'s own docblock says so. |

### Findings that change what later phases must do

**W11 — the manifesto figure and its own copy shared one width rule.** The
figure was `w-[90%]`; the copy is `max-w-[1280px] px-[5%]`. A percentage padding
resolves against the **containing block** — the section — not the padded
element, so below 1280px those two rules evaluate to the same number. Measured
ratio **exactly 1.000 at 390 and 1.000 at 768**: the moment's one photograph was
inset as far as its own paragraph and read as a text-width illustration. Fixed
by full-bleeding below `tablet`, which is the ratio (1.111) Beyond the Iconic
already used one section down. 1440 and 1800 do not move at all, which matters
because 1800 sits at 1.5vh exactly — the plan's ceiling. `findings.md` §8.1.

**The percentage-padding trap is general, and this plan uses `px-[5%]`
everywhere.** Any section pairing `px-[5%]` copy with a `w-[N%]` figure has the
same arithmetic. Phases 4–7 should compare figure width to copy *content* width
rather than to the viewport before concluding a photograph is large enough.

**The Natron crop needed nothing, for the opposite reason the hero did.**
`aspect-[2/1]` over a 1.499:1 source crops **vertically**, so the window is the
full 2048 columns at every width and `object-bottom` spends the discarded rows
on empty sky. All four bird bands are 100% visible at all four widths. ⚠ **The
airborne bird has 12 source pixels of headroom** and is the only subject a ratio
or anchor change would lose *alone* — a gate watching the flock would not see
it. It is declared as its own subject band for that reason. §8.2.

**3A's statement scale is re-derived and effectively fixed by the band.**
`html { font-size: 120% }` at ≥1800 means a desktop token `T` renders `1.2T`, so
keeping 1800 inside the 40–56 band caps `T` at **46.67px**. From 44, that is a
+4.5% raise — invisible. What the measurement did surface is that the statement
sets in `bodySans` under a `displaySerif` lead, which is what W9's prose
described even though its number was wrong. Raised as **D-6** with both options
priced, on the D-5 precedent — **and closed the same session by the user:
withdrawn, no change.** §8.4.

**Two withdrawals in two phases, both the same shape.** D-5 and D-6 were each a
plan item written against a number the baseline never measured, and each was
withdrawn once re-derived. `measure-baseline.mjs` filters paragraphs to
`length > 60`, which makes every short editorial line on the page invisible to
it — so any later item naming a short line's size should be re-derived first.

**A third capture rule, and a companion to Y.** `visibility: hidden` does not
remove a `position: fixed` element from an element screenshot — its compositing
layer survives, even with computed `visibility: hidden` on it and its children.
`display: none` does. Decision AA. §8.7.

### Gates

| Gate | Result |
|---|---|
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `verify-typography` | **PASS** — 20 checks |
| `verify-phase3` | **PASS** — 38 checks |
| `verify-phase8` | **PASS** — 40 checks |
| `verify-homepage-journey` | **PASS** — 136 checks |
| `verify-homepage-composition` | **PASS** — 28 checks |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-contract` | **PASS** — 20 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `npm run lint` | 0 errors (same 1 pre-existing warning, `verify-phase15.mjs:99`) |
| `npm run build` | exit 0, 10 static routes |
| `verify-phase5` | **FAIL 2/49** — pre-existing, byte-identical to Phase 2's record |
| `verify-phase10` | **FAIL 1/68** — pre-existing, byte-identical to Phase 2's record |

The two failures are the four-parent drawer menu asserted against the
three-parent one `site.ts` ships — the global navigation redesign, an explicit
non-goal of this plan. Phase 2 proved they are pre-existing by reverting and
re-running; this phase confirms the failing check names and counts are unchanged.

`verify-homepage-composition` passing matters here specifically: it is the gate
that pins horizontal overflow at 390/768/1440, which is what a `w-full` figure
inside a section could plausibly have broken. 0px at every width.

### Artefacts

`assets/editorial.json`, `assets/editorial-before.json`,
`assets/editorial-{manifesto,beyond-iconic}-{390,768,1440,1800}.png`,
`assets/editorial-{manifesto,beyond-iconic}-crop-{390,768,1440,1800}.jpg`.

### Outstanding

**Nothing.** D-6 was raised and closed in the same session; every other item is
measured, shipped and gated.


---

## Session — 2026-09-01 · Phase 4 measurement

`/pwf proceed with phase 4`. Phase 3 was complete; Phase 4 opened, measured, and
is now held on one decision.

### Built

| File | Change |
|---|---|
| `scripts/measure-mosaic.mjs` | new — the fifth instrument |

Records, per width, per tile: the gallery box separated from the section box and
the heading block; four tile rects with distinct width / height / area counted
separately; every text run *in* a tile; actions classified by **gold**; the scrim
band sampled from rendered pixels **per run**; a real Tab walk; and a whole-page
photographic-mass ranking, which the phase gate needed and did not have.

Artefacts: `assets/mosaic-before.json`,
`assets/mosaic-{390,768,1440,1800}.png`,
`assets/mosaic-crop-{north,south,west,coast}-{390,768,1440,1800}.jpg`,
`assets/mosaic-focus-north-*.png`.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| First run: `focus MISSING: north, south, west, coast` at every width | 1 | **Not a page defect.** Tab resumes from the *sequential focus navigation starting point*, and the pixel sampler had already `scrollIntoView`-ed past the mosaic, so the walk began in `experiences` and never reached a tile. A missing ring and a walk that never arrives are the same output. Fixed by focusing `documentElement` under a temporary `tabindex` and running the walk **before** the samplers. All sixteen tiles now report `focus-visible: true`. |
| First run: `filled actions 4` — read as four buttons in the tiles | 1 | The tile's `<a>` carries `bg-ink`, the placeholder ground the photograph loads over, so it computes as filled while painting nothing. The item names a **colour**; the classifier gained `goldFill`. **0** at every width. |
| Whole-band contrast at 1800 read 8.46 / 8.74 / 8.84 against a 9.22 floor | 1 | Three contrast failures that do not exist. The overlay box is wider and taller than the ink in it. Sampled **per run**, the 12px label is 10.76–12.70 at every width. |
| First D-7 pricing costed both levers and never checked the shipped gate | 1 | `verify-homepage-journey:609` caps the moment at 1.2vh and leaves 66px of headroom at 1440, which changes every number. §9.6 rewritten. |

### Findings that change what later phases must do

**W12 — the mosaic is the only photographic moment on the page that gets
*smaller* as the screen grows** (0.57 → 0.40 screenfuls, 1440 → 1800), and the
cause is not the one W5 named. `mx-auto max-w-[1280px] px-[5%]` caps the box at
1280 while the percentage padding keeps resolving against the **viewport**, so
content width *shrinks* as the viewport grows: 1136 at 1440, **1100** at 1800.
This is W11's percentage-padding trap again, with the opposite consequence — and
`findings.md` §8 already warned that "this plan uses `px-[5%]` everywhere".

**The split is exact.** Every moment that grows from 1440 to 1800 has a figure
that escapes the 1280 container (`manifesto` 0.65 → 0.71, `beyond-iconic`
0.38 → 0.43); every moment that shrinks is inside it (`destinations` 0.57 → 0.40,
`experiences` 0.47 → 0.31, `itineraries` 0.17 → 0.11). Two of the three are
**Phase 5's**, and they will need the same repair.

**The phase gate needs a definition and now has one.** Photographic mass and
rendered height rank the moments differently — the mosaic is 3rd by height at
every width and 4th/5th by photograph above `nav`. Both rankings are on disk per
width for Phases 5 and 8 to re-run.

**`verify-contrast` runs at 1440 only.** Every contrast number at 390, 768 and
1800 is outside every shipped gate. Nothing fails there; nothing would have said
so either.

### Gates

Not yet run — no component has changed. The pre-change record is the deliverable
of this session.

### Outstanding

**D-7 only.** Ten of twelve items are measured and eight are satisfied as they
ship. The two that are not — the 35–50% footprint and the top-three gate rank —
both wait on it.

### Phase 4 — shipped

D-7 answered by the user: **Option 2**.

| File | Change |
|---|---|
| `src/components/ChapterMosaic.tsx` | container `max-w-[1280px] px-[5%]` → `w-[90%] max-w-[1280px] nav:w-[95%] nav:max-w-[1600px]`; gallery `nav:h-[680px]` → `nav:aspect-[1136/680]`; docblock rewritten |
| `scripts/verify-homepage-journey.mjs` | chapter-gallery height budget `1.2vh` → `1.5vh`, with the derivation |
| `scripts/measure-mosaic.mjs` | new instrument |

Two class lists and one number. Below a 1280px viewport the layout is
arithmetically unchanged — 390 byte-identical, 768 differs by 1px on two tiles
from sub-pixel rounding.

| | tile area | screenfuls | section | rank by photo |
|---|---:|---:|---|---:|
| 1440 | 743,663 → **1,085,466** (**+46.0%**) | 0.57 → **0.84** | 1014 → 1153px (**1.28vh** of 1.5) | 4th → **3rd** |
| 1800 | 714,197 → **1,483,652** (+107.7%) | 0.40 → **0.82** | 1078 → 1356px (**1.36vh** of 1.5) | 5th → **3rd** |

Tile aspects preserved to three decimals; 1800's moved *toward* 1440's, so the
two desktop widths now render the same composition. Option 1 would have taken
The Coast to 3.50:1.

### Gates

| Gate | Result |
|---|---|
| `verify-homepage-journey` | **PASS** — 136 checks (incl. the re-derived 1.5vh budget) |
| `verify-homepage-composition` | **PASS** — 28 checks |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-contract` | **PASS** — 20 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `verify-typography` | **PASS** — 20 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `verify-phase3` | **PASS** — 38 checks |
| `verify-phase8` | **PASS** — 40 checks |
| `npm run build` | exit 0, 10 static routes |
| `npm run lint` | 0 errors, 1 warning (the pre-existing `verify-phase15.mjs:99`) |
| `verify-phase5` | **FAIL 2/49** — pre-existing |
| `verify-phase10` | **FAIL 1/68** — pre-existing |

The two failures are the four-parent drawer menu asserted against the
three-parent one `site.ts` ships — the global navigation redesign, an explicit
non-goal of this plan. Failing check names confirmed byte-identical to the
Phase 2 and Phase 3 records.

`verify-homepage-composition` passing matters here specifically: it pins
horizontal overflow at 390/768/1440, which a container swapped from padding to
a percentage width is the obvious way to break. 0px at every width.

⚠ One lint warning was introduced by the new instrument (an unused helper) and
removed before the gate run. The count is back to the one pre-existing warning.

### Outstanding

**Nothing.** D-7 was raised, priced and closed in the same session.

---

## Session — 2026-09-01 · Phase 5 experiences + journeys

Resumed after `/clear`. `task_plan.md`, `progress.md` and `findings.md` read
back; Phase 4 closed with nothing outstanding.

**The phase number was wrong, and it mattered.** The session opened with
"proceed with phase 6". Phase 6 declares `**Depends on:** Phase 5`, and Phase 5
was `not started` — confirmed against the code, not only the plan file:
`FeaturedExperiences.tsx` and `JourneyGallery.tsx` have mtimes older than
Phase 4's `ChapterMosaic.tsx` edit, so nothing had touched them in another
session. Asked. The user chose **Phase 5 first, then Phase 6**.

⚠ Note for anyone reading the component docblocks: `HomepageEditorial.tsx` and
`JourneyGallery.tsx` say "Phase 5 swapped `DestinationGrid` for `ChapterMosaic`"
and "Reasons moved here in Phase 6". Those are the **homepage-nav-redesign**
plan's phase numbers, not this plan's. Two plans in `.planning/` number their
phases independently and the components record the older one.

### Phase 5 — in_progress

Built `scripts/measure-sequence.mjs` — one instrument for two sections, because
eleven of the nineteen items are the same question asked twice. Pre-change record
at `assets/sequence-before.json`, 390 / 768 / 1440 / 1800.

**It ran clean on the first attempt, which had not happened before.** Phases 2, 3
and 4 each lost a run to an instrument bug; all four fixes were carried in rather
than rediscovered — the Tab walk resets the sequential focus starting point and
runs *before* the pixel sampler, the action classifier asks *gold* not *filled*,
element screenshots with the header at `display: none`, `blur()` before the
composition capture. The gold classifier mattered again: `JourneyGallery`'s media
wrapper carries `bg-ink`, so a fill-only classifier would have reported three
filled buttons in a moment whose whole point is that it has none.

### Findings

- **Eleven of nineteen items already satisfied**, with margins recorded (§10.3).
  `itineraries` at 0.17 screen-fulls sitting beside "no price, no gold pills, one
  sentence, exactly five fields" is the phase in one line: the journey moment's
  restraint was right and its scale was not.
- **W13** — `experiences` and `itineraries` were the only moments on the page to
  get *less* photographic from 1440 to 1800 (−7.8%, −8.9%) while every other one
  gained 37–56%. W11's `px-[5%]` trap, third occurrence. §10.2.
- **The badge scrim overflowed at 1800** (+9px past the flat band) — px literals
  under rem type at `wide`. Not on the checklist; not a contrast failure; found
  only because the instrument was told to compare ink reach against flat radius.
  §10.6.
- **The warm-up all six instruments share does not load the page.** §10.8.

### D-8

The phase's own items collided with two shipped budgets — the experience sequence
by **15px** (0.8%) and journeys + reasons by **3px** (0.3%), both derived against
a 1136px container that no longer exists. Priced three ways. User chose
**Option 1**: re-derive both, pricing in Phase 6.

### Phase 5 — shipped

| File | Change |
|---|---|
| `src/components/FeaturedExperiences.tsx` | container `max-w-[1280px] px-[5%]` → `w-[90%] max-w-[1280px] nav:w-[95%] nav:max-w-[1600px]`; `BEATS` sizes 46/39/32 → 54/46/38vw; two docblocks |
| `src/components/JourneyGallery.tsx` | same container repair; scrim gradient px → rem (170/95/130 → 10.625/5.9375/8.125rem); two docblocks |
| `scripts/verify-homepage-journey.mjs` | experience budget 2.1 → **2.15vh**; moment-6 budget 1.1 → **1.2vh**, both with derivations |
| `scripts/measure-sequence.mjs` | new instrument; `loading = 'eager'` warm-up fix |

Two container class lists, one gradient's units, three inert `sizes` strings and
two numbers. Below a 1280px viewport the layout is arithmetically unchanged — 390
byte-identical in both sections, 768 differs by 108px² and 6px² from sub-pixel
rounding.

| | photograph | screen-fulls | rank by photo |
|---|---:|---:|---:|
| experiences 1440 | 613,404 → **900,120** (**+46.7%**) | 0.47 → **0.70** | 5th → **4th** |
| experiences 1800 | 565,533 → **1,229,468** (**+117.4%**) | 0.31 → **0.68** | 6th → **5th** |
| itineraries 1440 | 215,460 → **318,811** (**+48.0%**) | 0.17 → **0.25** | 7th |
| itineraries 1800 | 196,296 → **435,030** (**+121.6%**) | 0.11 → **0.24** | 7th |

Both now grow from 1440 to 1800 (+36.6%, +36.5%) against hero's +38.9% and the
mosaic's +36.7%. No moment on the page shrinks any more.

Side effects, neither of them the change: journey `media%card` **50.1 → 58.9**,
metadata block **187 → 157px** of ink and **6 lines → 5**. Badge scrim overflow
at 1800 **+9 → −10px**, with 390/768/1440 unchanged to the pixel.

### Gates

| Gate | Result |
|---|---|
| `verify-homepage-journey` | **PASS** — 136 checks (incl. the two re-derived budgets) |
| `verify-homepage-composition` | **PASS** — 28 checks |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-contract` | **PASS** — 20 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `verify-typography` | **PASS** — 20 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `verify-phase3` | **PASS** — 38 checks |
| `verify-phase8` | **PASS** — 40 checks |
| `npm run build` | exit 0, 10 static routes |
| `npm run lint` | 0 errors, 1 warning (the pre-existing `verify-phase15.mjs:99`) |
| `verify-phase5` | **FAIL 2/49** — pre-existing |
| `verify-phase10` | **FAIL 1/68** — pre-existing |

⚠ **The pre-existing claim is weaker evidence than Phase 4's was, and here is
why.** Phase 4 confirmed its two failures byte-identical against the Phase 2 and
Phase 3 records. A git baseline was attempted this session and **could not be
taken**: `FeaturedExperiences.tsx` and `JourneyGallery.tsx` are untracked, so
`git checkout` on them is a no-op and the "baseline" build was the changed one.
What stands instead: the counts and check names match Phases 2, 3 and 4 exactly,
and neither failing assertion can be reached by this session's edits — one reads
`NavDrawer`'s parent count from `site.ts` and the other reads hrefs from
`src/content/home.ts`, and neither file was opened.

`verify-contrast` passing matters here specifically: both moments' geometry above
`nav` moved substantially, and the journey badge's scrim changed units.

### Outstanding

**Nothing.** D-8 was raised, priced and closed in the same session.

⚠ Left for later, deliberately:

- **The three experience stories are identical below `nav`** — one distinct
  width, one height, one area, Mahale's anchor ratio 1.00x. A composition change,
  which this pass is a non-goal for. Recorded as a known gap. §10.5.
- **The other five instruments still carry the broken warm-up.** Their geometry
  is sound for the same proven reason, but any of them that crops or pixel-samples
  a moment low on the page is exposed. Not touched: editing a passing instrument
  silently moves the record an earlier phase's evidence rests on. §10.8.
- **`ReasonsSection` still carries `mx-auto max-w-[1280px] px-[5%]`** — W11's
  fourth occurrence, and Phase 6A asks to increase that section's spacing.
- **`verify-homepage-journey` measures at 1440 only.** Moment 6 is 1.18vh at
  1800 after the repair and was 1.12vh before it, so the budget has only ever
  described the 1440 slice. Owner: Phase 8, with `verify-contrast`'s single width.

## Phase 6 — Why Terra + Travel With Purpose

### Phase 6 — complete

Built `scripts/measure-purpose.mjs`, the seventh instrument — one file for two
sections that share **no** checklist items, which is the opposite of Phase 5's
argument for one file and lands in the same place: 6A is an unphotographed strip
on paper, 6B is the loudest thing on the page, and the item that decides whether
either works ("*without competing with the destination or experience
photography*") is a comparison between them.

Pre-change record at `assets/purpose-before.json`, 390 / 768 / 1440 / 1800.

**It lost runs to three of its own faults**, which is the Phase 2/3/4 pattern
returning after Phase 5 broke it. All three are in §11.2, and two of them share a
shape — a wrong number that looks like a right one. `parseFloat('3rem')` is **3**,
so the scrim's overhang above the copy reported 3px instead of 48 at every width,
and a 3px margin is exactly what a hand-tuned gradient might really have had. The
first is the more useful: Tailwind v4 resolves `border-slate/15` to `oklab(…)`, no `rgba()`
parser in `scripts/` reads that, and the summary's `|| 99` / `|| 0` sentinels
printed the resulting null as `ratio 99-0` — **a measurement that never happened
wearing the costume of one**. Compositing now goes through a canvas and the
sentinels are gone.

### Findings

- **Nine of fifteen items already satisfied**, with margins recorded (§11.1).
  Zero icons, zero boxed cards, one photograph, one text-arrow action, and all
  three credibility rules probed on the rendered text rather than the module.
- **W11's fourth occurrence, and the worst on the page** — `ReasonsSection`'s
  content *narrowed* 1136 → 1100px as the viewport widened 1440 → 1800, 78.9% →
  **61.1%** of the screen. §11.3.
- **⚠ It had already broken a shipped budget at a width no gate measures.** The
  strip was **382px against its 350px cap at 1800**, live and invisible, because
  `verify-homepage-journey` runs at 1440 only. §11.3.
- **The principle titles were their own body's size** — `title/body` **1.00** at
  every width. §11.4.
- **The scrim band was wrong in both directions at once**, and at 390 it could
  not fit at all: 580 flat + 290 ramp is **870px of scrim in an 844px frame**, so
  the falloff never completed and the whole photograph was painted at ≥28%.
  **69.6% of the phone frame's light removed, 2 of 24 bands untouched, the top
  third down 38.5%** — against 0% at both desktop widths. §11.5.

### Phase 6 — shipped

| File | Change |
|---|---|
| `src/components/ReasonsSection.tsx` | container `mx-auto max-w-[1280px] px-[5%]` → `mx-auto w-[90%] max-w-[1280px] nav:w-[95%] nav:max-w-[1600px]`; padding `py-8 tablet:py-10` → `py-10 tablet:py-12`, rule `pt-5` → `pt-6`, head `pb-5` → `pb-6`, gaps `gap-6 tablet:gap-10` → `gap-8 tablet:gap-10 nav:gap-12`; principle title `text-body font-semibold` → `text-h3` (24px, and **weight 600 → 400** — deliberate, see the docblock), `pb-2` → `pb-3`, ordinal `align-middle`; two docblocks |
| `src/components/CtaBand.tsx` | `CinematicScreen` scrim moved off the `absolute inset-0` sibling onto the copy wrapper, `--scrim-band:580px`/`nav:400px` → `--scrim-pad:18vh` + `--scrim-lead:3rem` with the ramp derived from the block; one docblock rewritten |
| `src/content/home.ts` | `travelWithPurpose.body` 38 words → **25** (D-9, option 2); one docblock section added |
| `scripts/measure-purpose.mjs` | new instrument; canvas compositing, sentinel removal, scrim found by paint and neutralised by `background-image: none`, custom properties resolved by probe element rather than `parseFloat` |

Two class lists, one gradient's anchor, one type token. **No budget was raised** —
Phase 5 expected the 0.35vh strip cap to be hit first and it was not, because the
container repair paid for the type and the spacing out of recovered width.

**6A**

| | 1440 | 1800 |
|---|---|---|
| content width | 1136 → **1368** | 1100 → **1600** |
| title px | 18 → **24** | 19 → **28.8** |
| title weight | 600 → **400** | 600 → **400** |
| title/body | 1.00 → **1.33** | 1.00 → **1.52** |
| lines per item | 4/5/5 → **4/4/4** | 5/5/6 → **4/4/5** |
| strip | 309 → **305px** | 382 → 388px |
| strip headroom (0.35vh) | +6 → **+10** | −32 → −38 |
| pair headroom (1.2vh) | +87 → **+91** | +19 → +13 |

**6B**

| width | light removed | bands untouched | top third | worst p5 in copy bands |
|---|---|---|---|---|
| 390 | 69.6 → 70.4% | 2 → **3** | −38.5 → −40.9% | **7.33 → 9.83** |
| 768 | 56.6 → **51.1%** | 6 → **8** | −5.6 → **−0%** | 10.57 |
| 1440 | 46.8 → **40.6%** | 8 → **11** | −0% | 10.62 |
| 1800 | 42.2 → **40.6%** | 10 → **11** | −0% | 10.61 |

Flat band above the ink: **+13 / −73 / −68 / −33px** shipped, **−48 / −48 / −48 /
−57.6** now — one constant, taking the `wide` root zoom with everything else.

The mountain is untouched at three of four widths and 1440 goes from a third of
the frame clean to nearly half. **390 was the exception and the reason was D-9**:
the copy block was 509px of ink in an 844px frame, and no gradient carries that
at 0.83 and leaves the frame alone.

### D-9 and D-1 — both closed

**D-9 → option 2**, 38 words → 25. `Kilimanjaro is a water tower under pressure.`
/ `Our ambition is to tie travel to its future — a project we support with CAI
Bergamo and TANAPA/KINAPA.` The evidence bound stayed; `for the region`, `World
Heritage site` and the possessive went. All three Travel With Purpose contract
checks pass. §11.7.1.

**D-1 → no change to the lead.** 6A's item is about the three principle titles
and those are raised; the strip lead stays a 24px `h3` and the recorded `h2` →
`h3` demotion is not reversed. Both alternatives were measured first — a 32px
lead leaves 2px of headroom at 1440 and wraps at 1800, taking the pair to 1233
against a 1200px cap.

**Body lines, the item's own unit: 7 → 5 at 390 and 5 → 3 at every desktop
width.** *"Approximately 2–3 short lines"* met above 768; the 390 residue is the
heading, which takes three lines of its own on a 351px measure.

**The gradient needed no second edit.** The painted box tracked the shorter block
by itself — 88.3 → 81.2% of the section at 390, 54.9 → 48.2% at 1440 — and the
48px overhang held at every width without retuning. That is the anchoring paying
for itself the first time it was tested.

Final, against the page as it entered the phase:

| width | light removed | bands untouched | top third | worst p5 in copy bands |
|---|---|---|---|---|
| 390 | 69.6 → **63.7%** | 2 → **5** | −38.5 → **−20.7%** | 7.33 → **10.71** |
| 768 | 56.6 → **45.9%** | 6 → **10** | −5.6 → **−0%** | 10.57 |
| 1440 | 46.8 → **35.1%** | 8 → **13** | −0% | 10.62 |
| 1800 | 42.2 → **35.3%** | 10 → **13** | −0% | 10.61 |

Both desktop widths now leave **more than half the frame as untouched
photograph**. The moment is 26 words against a 48-word budget.

### Gates

| Gate | Result |
|---|---|
| `verify-homepage-journey` | **PASS** — 136 checks |
| `verify-homepage-composition` | **PASS** — 28 checks |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `verify-typography` | **PASS** — 20 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `npm run build` | exit 0, 10 static routes |
| `npm run lint` | 0 errors, 1 warning (the pre-existing `verify-phase15.mjs:99`) |
| `verify-phase3` | **PASS** — 38 checks |
| `verify-phase8` | **PASS** — 40 checks |
| `verify-cultural` | **PASS** — 53 checks |
| `verify-homepage-contract` | **FAIL 1/20 — pre-existing, not this phase** |
| `verify-phase5` | **FAIL 2/49 — pre-existing** |
| `verify-phase10` | **FAIL 1/68 — pre-existing** |
| `verify-navigation` | **FAIL + TypeError at :187 — pre-existing** |

⚠ **The contract failure is the hero's copy, and the evidence that it is not
Phase 6's is direct rather than inferred.** The check pins decision A's
`Tanzania. The Whole Book.`; the module ships `Remarkable Safaris`. The build
taken **before any Phase 6 edit** already carried `Remarkable Safaris` in
`out/index.html`, and the two files this phase touches are `ReasonsSection.tsx`
and `CtaBand.tsx` — neither can reach `home.hero`. Phase 5 recorded this gate
green at 20 checks, so the hero copy was reverted between that run and this one.
Not fixed here: it is decision A's copy, not a visual-polish call. §11.8.

⚠ **Three more gates fail and none of them is Phase 6's either.** `verify-phase5`
at 2/49 and `verify-phase10` at 1/68 match Phase 5's recorded counts and check
names exactly. `verify-navigation` fails its non-navigating-parents check and
then throws `TypeError: Cannot read properties of undefined (reading 'href')` at
`verify-navigation.mjs:187` — it is not in Phase 5's table, so this run is the
first record of it. **All four failing assertions read `src/content/site.ts`,
`src/content/home.ts` or `NavDrawer`**, and Phase 6 opened none of them: the
whole diff is `ReasonsSection.tsx`, `CtaBand.tsx` and one new script. The subject
matter — drawer submenu parents, `/experiences/` hrefs — belongs to the *global
navigation redesign* plan that shares this branch.

### Outstanding

**Nothing in Phase 6.** All fifteen items are complete and both decisions the
phase raised were closed in the same session.

⚠ Left for later, or for someone else:
- **The pre-existing gate failures above are not Phase 6's and are still open** —
  the hero copy (`verify-homepage-contract`) and the navigation set
  (`verify-phase5`, `verify-phase10`, `verify-navigation`, the last of which also
  throws). All belong to `site.ts` / `home.ts` nav data.
- ⚠ 1800 is 38px over the 0.35vh strip cap, as it was 32px over on arrival.
  `wide` scales type ×1.2 while the viewport height goes 900 → 1000, so every
  rem-built section is ~8% taller in `vh` there. Evidence from two phases now for
  Phase 8's single-width item.
- ⚠ `data-reason` serialises as `data-reason="true"` for all three principles.
  Cosmetic; worth `data-reason={reason.id}` next time the file is open.

---

## Session — 2026-09-01 — Phase 7: Wide-screen composition corrections

**Started.** Context restored from `task_plan.md`, `findings.md` and this file.

### Correction made before any work began

`## Next Step` in `task_plan.md` named **"Phase 7 — Closing sequence"** and
carried D-4's testimonial warning. That is this plan's **Phase 8**. Phase 7 is
the wide-screen composition pass (7A Beyond the Iconic bleed, 7B Four Tanzanias
width, 7C Experiences intro). `Next Step` rewritten; the D-4 warning is restated
under Phase 8 where it belongs.

### Reading of the code before measuring

Three of Phase 7's stated causes look like they may already be repaired, because
W11's fix has now shipped four times:

| Sub-phase | Plan's stated cause | What the code currently does |
|---|---|---|
| 7A | photograph "belongs to an inner content container" | `MediaTextSection` `editorial` layout has **no `max-w`** — `tablet:grid-cols-[60vw_1fr]`, figure in track 1 |
| 7B | container narrows as viewport widens | `ChapterMosaic` already carries D-7's `nav:w-[95%] nav:max-w-[1600px]` |
| 7C | intro constrained to story 1's column | intro is already a sibling `div` above the `<ul>`, not inside a story — but it is `max-w-[760px]`, and 7C asks the **wrapper** to span the container with only the prose held to measure |

⚠ Measuring before editing. The Phase 1–6 pattern is that roughly half of each
checklist arrives already satisfied, and the phase's value is establishing which
half — the other half is where the real defect hides, usually somewhere the
checklist did not name it.


### What changed

Six files, and one of them is new.

| file | change |
|---|---|
| `src/lib/section.ts` | **new** `EDITORIAL_CONTAINER` (cap 1600 → **1824**) and `EDITORIAL_GUTTER_{LEFT,RIGHT}` |
| `src/components/ChapterMosaic.tsx` | onto the shared constant; docblock's "widest photograph" claim corrected |
| `src/components/FeaturedExperiences.tsx` | onto the shared constant; **7C** — intro cap moved to the prose, `pb-12` → `pb-16 nav:pb-18` |
| `src/components/JourneyGallery.tsx` | onto the shared constant |
| `src/components/ReasonsSection.tsx` | onto the shared constant |
| `src/components/MediaTextSection.tsx` | **7A** — editorial copy's outer gutter `5vw` → the grid's own |
| `scripts/verify-homepage-contract.mjs` | hero assertion moved to the approved `Remarkable Safaris` |
| `scripts/verify-homepage-composition.mjs` | **28 → 76 checks**; 1800 added to the overflow loop |
| `scripts/measure-composition.mjs` | **new** — the eighth instrument |

### Results

| | before | after |
|---|---|---|
| destinations / experiences / itineraries / reasons, 1440 → 1800 | 95% → **88.9%** | 95% → **95%** |
| four grid moments share one left edge | 36 / 100 (staggered by cap) | **36 at 1440, 45 at 1800** |
| beyond-iconic figure left | 0 at all widths | 0 at all widths (already correct) |
| beyond-iconic figure share | 60.0vw | 60.0vw (already correct) |
| beyond-iconic copy ink vs grid right, 1440 / 1800 | **−36 / +10px** | **0 / 0** |
| experiences intro, share of container, 1440 / 1800 | **55.6 / 47.5%** | **100 / 100%** |
| experiences heading width, 1440 / 1800 | 760 / 760 (2 lines at 1800) | **1368 / 1710** (1 line at both) |
| intro gap vs story gap, 390 / 768 / 1440 / 1800 | 48v56, 48v56, 48v64, 58v77 | **64v56, 64v56, 72v64, 86v77** |
| mosaic rows / distinct areas | 2 / 4 | 2 / 4 (already correct) |
| horizontal overflow, four widths | 0 | 0 |
| hero fingerprint | — | **byte-identical at all four widths** |

### Gates

| Gate | Result |
|---|---|
| `verify-homepage-journey` | **PASS** — 136 checks |
| `verify-homepage-composition` | **PASS** — **76 checks** (was 28) |
| `verify-homepage-components` | **PASS** — 33 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-homepage-contract` | **PASS** — 20 checks (**was FAIL 1/20**) |
| `verify-contrast` | **PASS** — 258 runs across 4 routes |
| `verify-typography` | **PASS** — 20 checks |
| `verify-newsletter-absence` | **PASS** — 20 checks |
| `verify-phase3` | **PASS** — 38 checks |
| `verify-phase8` | **PASS** — 40 checks |
| `verify-cultural` | **PASS** |
| `npm run build` | exit 0, 10 static routes |
| `npm run lint` | 0 errors, 1 warning (the pre-existing `verify-phase15.mjs:99`) |
| `verify-phase5` | **FAIL 2/49 — pre-existing** |
| `verify-phase10` | **FAIL 1/68 — pre-existing** |
| `verify-navigation` | **FAIL + TypeError at :187 — pre-existing** |

⚠ **The three failures are identical to Phase 6's record** — same counts, same
check names. They are drawer submenu toggles, `/experiences/` hrefs and nav
order/labels, every one of which reads `src/content/site.ts`, `home.ts`'s nav
data or `NavDrawer`. Phase 7's diff opens none of those files: it is
`src/lib/section.ts`, five components, two gates and one instrument.

`verify-homepage-contract` **left** that list. Phase 7's guardrail says outright
that a gate still expecting `Tanzania. The Whole Book.` should move to the
approved hero copy rather than the hero changing, so it did — and the rewrite
keeps three properties that stop it becoming tautological: the eyebrow asserted
as itself, `tagline` still asserted absent, and the Whole Book line asserted
*absent from the hero*, so the revert fails loudly if it is ever undone without
the guardrail being revisited.

### Errors encountered

| Error | Attempt | Resolution |
|---|---|---|
| `ReasonsSection.tsx: Cannot find name 'EDITORIAL_CONTAINER'` | 1 | The file had no `@/lib/section` import to extend — the regex found none and the fallback branch inserted after a `@/lib/utils` import the file also lacked. Added the import explicitly. |
| `SyntaxError: Unexpected identifier 'top'` in the instrument | 1 | A backtick inside a comment in `HELPERS`, which is a template literal — it ended the string. Rewrote the comment without backticks and left a warning in it. |
| Instrument reported 7A misaligned by 36 / 100px **after** the fix | 1 | It was measuring the copy column's **border box**, whose right edge is always the viewport width because the gutter is padding. The numbers were the paddings. Probe now records content edges. |
| Instrument reported `gapToStory1: 0` at all four widths | 1 | Same mistake, second shape: the breathing room lives in the wrapper's own `pb`, which is inside its box. Probe now measures from the introduction's last ink. |
| `verify-homepage-journey` FAIL 1/136 — experiences 1937px of 1935px | 1 | `pb-20` spent 32px of the 30px reserve Phase 5 left. **Budget not raised** — that reserve was bought for photography, not padding. `pb-18` (+24px) buys the same ordering and leaves 6px. |
| New source check FAIL — "5 occurrences of 1824px" | 1 | It counted the docblock prose arguing for the cap, and flagged the invalid `calc((100vw-1824px)/2)` the docblock quotes *as the form to avoid*. Comments are stripped before matching now. |

### Decisions

- **AE** — the editorial grid's cap 1600 → **1824**, applied to all four sections
  that share it, and the class list moved into `EDITORIAL_CONTAINER`. Two
  independent constraints agree on the number. §12.7.
- **AF** — 7C moves the `max-w-[760px]` from the intro wrapper to the paragraph;
  `pb-16 nav:pb-18` reverses the gap ordering. No separator rule. §12.8.
- **AG** — 7A's copy column takes the grid's own gutter instead of `5vw`. §12.9.

### Outstanding

**Nothing in Phase 7.** All three sub-phases and the whole-phase gate are
complete, and all three decisions were closed in the same session.

⚠ Left for later, or for someone else:
- **The three pre-existing navigation gate failures are still open** and are not
  Phase 7's. All belong to `site.ts` / `home.ts` nav data / `NavDrawer`.
- ⚠ **`reviews`, `trust` and `plan` are at 75% of the viewport at 1440 and 60% at
  1800** — the worst W11-family instance left on the page, and Phase 8's to
  decide. Measured and recorded rather than fixed, because whether the close
  *should* be as wide as the editorial run is a composition question that phase
  owns.
- ⚠ **The experiences height budget has 6px of headroom, not 30.** Phase 7 spent
  the reserve. Re-derive rather than assume.
- ⚠ Above ~1921px the grid's share falls again, by design — an uncapped `w-[95%]`
  would put the Mafia copy column at 133ch on a 2560px screen. Bounded and
  deliberate; recorded so it is not rediscovered as a defect.
- ⚠ The manifesto figure keeps its own `w-[90%] max-w-[1600px]`, so at 1800 the
  mosaic (1710) is now **wider** than it. Deliberate; `ChapterMosaic`'s docblock
  no longer claims otherwise.
- ⚠ `data-reason` still serialises as `data-reason="true"` for all three
  principles. Cosmetic, carried from Phase 6, and the file was open again this
  session without it being fixed.

---

## Session — 2026-09-01 — Phase 8 opened

**Phase 8 set to `in_progress`.** No component opened yet: the phase's own Next
Step says D-4 is raised before building, not after, and the search that decides
D-4's branch has now run.

### 8A source search — complete, negative

Six approved sources swept (findings §13.1). One quotation-shaped string exists
anywhere on the project: the live site's lorem slide, `"Turpis id pellentesque
…"`, attributed to `Benson` / `TRAVELER`, under the heading `Trip Advisor
Reviews here`. The nearest genuine artefact is the about page's `25+ Reviews`
counter — a claim that reviews exist, not a review.

⚠ **No verified traveller quotation exists**, so 8A's second branch is live:
omit the quote, and do not keep empty scaffolding to preserve the section. That
deletes a moment from the close, which is a composition decision the user owns.

### Carried into the phase, measured rather than rediscovered

`reviews` / `trust` / `plan` share a fixed `max-w-[1080px]`: **75%vw at 1440,
60%vw at 1800**, against 95%/95% for the four editorial moments above them. The
close's *inset doubles* (180px → 360px) while the grid's does not — §13.2. The
trust strip is the sharpest case because it is a `justify-between` row, so its
container width is its composition.

### Both decisions answered, and both built

The user chose **delete the section** for D-4 and **a fluid narrow close** for
the width. Everything below followed.

### What changed

**8A — traveller proof, deleted.** `src/components/ReviewsCarousel.tsx` removed,
the `reviews` export removed from `home.ts` and from `fixtures.ts`, the
`/components` gallery entry removed, and the section removed from
`HomepageEditorial`, `app/page.tsx` and the staged `components/homepage` route.
`ReviewsContent` and `Review` **stay** in `types/content.ts`, because
`HomePageContent` archives the pre-redesign page and that page had reviews —
their docblock now says so and warns against writing a new component against
`slides: Review[]`, since 8A's structure for a verified review is one pull quote.

**AI — `CLOSE_CONTAINER` in `src/lib/section.ts`**, `min(100%,max(75%,1080px),1440px)`
plus `px-[5%]`, taken by `TrustLogoStrip` and `CtaBand`'s `EditorialClose`.

**8B — the recognition strip's padding is asymmetric now**: `pt-5 pb-12
tablet:pt-6 tablet:pb-16`. Everything else in 8B's action list was already
satisfied and is now measured rather than asserted — 1 row, 3 logos at 52px,
48/57.6px apart, flush to the content edge, 0 photographs, 0 `h2`s, 0.16vh.

**8C — the plan CTA takes the plan's approved supporting copy**, 24 words for 29.
Scale and centring were both *kept*, on measurement rather than preference —
§13.4 records the ratios and the one-line ceiling that rules out going bigger.

**`scripts/measure-close.mjs`** — the ninth instrument, for the y-axis:
ink-to-ink gaps across every boundary, the recognition strip as a row, the CTA's
runs as shares of their container, and photographs counted as JPEGs so the three
`.png` marks do not read as a budget breach.

**Copy budget `close`: 105 → 45.** The old number reserved a quarter of itself
for a lorem quote that no longer exists. Shipped copy is 35 words.

### Gates

| gate | result |
|---|---|
| `verify-homepage-journey` | **PASS 136** |
| `verify-homepage-composition` | **PASS 76** (order + "follows reviews" re-pinned) |
| `verify-phase3` | **PASS 37** (`ReviewsCarousel` entry removed) |
| `verify-phase4` | **28/29** — the one failure is navigation, pre-existing |
| `verify-homepage-contract` | PASS 20 |
| `verify-homepage-assets` / `-components` | PASS 17 / 33 |
| `verify-newsletter-absence` / `verify-typography` | PASS 20 / 20 |
| `verify-contrast` | PASS — 253 runs across 4 routes |
| `verify-phase2` / `-phase6` / `-phase8` | PASS 37 / 39 / 40 |
| `next build`, `tsc --noEmit`, `eslint` | clean |

⚠ **The pre-existing failing set is five gates, not the three Phase 7 recorded** —
`verify-phase5` 2/49, `verify-phase7` 1/43, `verify-phase9` 1/36,
`verify-phase10` 1/68, `verify-navigation` (throws at `:187`), plus one check in
`verify-phase4`. Every failing assertion names nav labels, drawer submenu toggles
or `/experiences/` hrefs. Phase 8's diff opens none of `site.ts`, `NavDrawer` or
the nav data. Phase 7 named three because it did not re-run `verify-phase7`,
`verify-phase9` or `verify-phase4`.

### Errors encountered

| Error | Attempt | Resolution |
|---|---|---|
| `ReferenceError: textRuns is not defined` in the new instrument | 1 | The helpers were a template-literal string `eval`'d at the top of three separate `page.evaluate` calls. `const` inside a direct `eval` is scoped to the eval's own declarative environment and never reaches the caller, so all three call sites saw nothing. Collapsed into a **single** `page.evaluate` with the helpers as ordinary closures — which is the shape the docblock already claimed ("the DOM is walked once") and needs no `eval` at all. |
| The instrument reported `photos=3` for a close whose photograph budget is zero | 1 | The three accreditation logos. `verify-homepage-journey` had already established the distinction and the test — every photograph in the 14-image budget is a `.jpg` and every mark is a `.png` — so the instrument now applies the same filter and reports `images` and `photographs` separately. |
| ⚠ **The instrument reported the last logo 18px short of its container's right edge, and the "fix" shipped before the number was checked** | 2 | The 18px was `72 − 54`: the difference between the real padding and an assumed one. `px-[5%]` is a **percentage padding**, which CSS resolves against the *containing block* — the full-width `<section>` — so it is 5% of the **viewport** (72px at 1440, 90px at 1800), not 5% of the 1080px box. A `tablet:justify-end` was written, shipped and was a no-op. Reverted, the docblock claim deleted, and the instrument now records the **content box beside the border box** so the subtraction cannot be made by hand again. ⚠ This is Phase 7's border-box mistake in a third disguise — and the same discovery made the *repair* bigger than the plan thought: the close's ink was 936 → 900 → 824px as the screen grew, so the defect was 50%, not the 60% §12.1 recorded. |
| `verify-phase4` failed 5 checks after the deletion | 1 | Four were the deletion's (the verbatim reviews strings, the section-order entry, the carried-defect list, and the `planJourney` body pin, which changed with 8C's copy). The fifth and sixth were **not**: the hero pin still expected decision A's `Tanzania. The Whole Book.` — Phase 7's guardrail applied to a gate it had missed — and the nav labels, which are the navigation plan's. Fixed the first five; left the nav one, named. |
| The `decision F` check asserted the three reviews defects **render** | 1 | All three lived in the deleted section, so it could only fail. Inverted rather than deleted, and the inversion is careful: decision F forbids *silently rewriting* the user's wording, and a deletion under a named source gate is not that — so the check now asserts the strings are absent **from the page and from the content layer**, which is what distinguishes a removal from a section that survived with its typos tidied up. |

### Decisions

- **AH** — the traveller-proof section is deleted, not emptied, and takes the
  component and the content export with it. §13.1, §13.5.
- **AI** — `CLOSE_CONTAINER` = `min(100%,max(75%,1080px),1440px)` + `px-[5%]`;
  cap derived as 75% of 1920, the same reference AE used for 1824. §13.2, §13.5.

### Outstanding

**Nothing in Phase 8.** All three sub-phases, all three gates and both decisions
are closed.

⚠ Left for Phase 9, or for someone else:
- **The five pre-existing navigation gate failures**, listed above. Not Phase 8's,
  and the count is larger than the one Phase 7 recorded — re-run rather than
  inherit.
- ⚠ **The recognition strip's label sits 509px from its first logo at 1440 and
  717px at 1800**, a consequence of widening the container under a
  `justify-between` row. Accepted deliberately — the two ends anchoring to the
  close's x-origin is what makes it read as a band — but recorded so it is not
  rediscovered as a defect. If it ever stops reading as one thing, group the
  label with the logos; do not narrow the container back.
- ⚠ **The final CTA's approved copy opens on the Serengeti**, which the hero and
  the manifesto both set aside. Deliberate and argued in `home.ts` and §13.4 —
  the manifesto says *just the beginning*, not *the wrong answer* — but it is the
  one copy change in this phase that a reader might reasonably question, so it is
  flagged rather than buried.
- ⚠ **`assets/baseline.json` is still stale.** Re-derive in Phase 9.
- ⚠ **The experiences height budget still has 6px of headroom.** Untouched, not
  restored.
- ⚠ `data-reason` still serialises as `data-reason="true"` for all three
  principles. Cosmetic, carried from Phase 6, now for the third session running.

---

## Session — Phase 9: whole-page verification and delivery

**Status: complete.** 8 sub-phases (9A–9H), 1 new gate, 3 instrument repairs,
0 component or content changes. Phase 9 verifies; nothing on the page was
redesigned.

### What was built

**`scripts/verify-homepage-final.mjs`** — the tenth gate, 40 checks, holding
exactly the 9A/9B/9D/9E/9F items no existing gate makes. Where a claim is
already owned elsewhere it is *not* repeated; each block names the gate that owns
the neighbouring assertion, so the division stays legible instead of drifting
into a second copy that rots.

**Three instrument repairs**, all of which changed what could be *known*:

1. ⚠ **`verify-navigation` was crashing, not failing.** `item.cta.href` on an
   experience item that has had no `cta` since Phase 7 — the destination half of
   that same expression had been fixed, with a comment explaining precisely this,
   and the experience half beside it was missed. The throw meant **20 checks
   below it never ran, for three phases**. It now completes: 8 checks, 4 failing.
2. **`measure-baseline.mjs` gained `--out`**, following `measure-composition`'s
   convention. Phase 8 said "re-derive the stale baseline"; doing that in place
   would have **destroyed the Phase 0 before-state** — the only artefact eight
   phases are measured against.
3. **`measure-composition.mjs` now shoots nine moments, not three**, plus
   `shootRange` for the closing pair as one frame.

### Gates — 20 passing, 6 failing, one root cause

| gate | result |
|---|---|
| **`verify-homepage-final`** | **PASS 40** (new) |
| `verify-homepage-journey` | PASS 136 |
| `verify-homepage-composition` | PASS 76 |
| `verify-homepage-components` / `-assets` / `-contract` | PASS 33 / 17 / 20 |
| `verify-typography` / `verify-newsletter-absence` | PASS 20 / 20 |
| `verify-contrast` | PASS — 253 runs, 4 routes |
| `verify-phase1,2,3,6,8,11,12,13,14,15`, `verify-cultural` | PASS |
| `next build`, `tsc --noEmit` | clean |
| `eslint` | 0 errors (1 pre-existing warning, `verify-phase15.mjs:99`) |
| ⚠ `verify-navigation` | **FAIL 4/8** |
| ⚠ `verify-phase4` / `-5` / `-7` / `-9` / `-10` | **FAIL** 1/29, 2/49, 1/43, 1/36, 1/68 |

⚠ **All six failures are one defect in one file.** `src/content/site.ts` still
holds the pre-redesign menu — `SAFARIS`, `ITINERARIES`, `Northern Circuit` —
where every gate expects the approved `DESTINATIONS`, `EXPERIENCES`, `Northern
Tanzania`. That file is the *global navigation redesign* plan's, sharing this
branch, and this plan's non-goals exclude changing the navigation architecture.
Named and left. §14.1.

### Errors encountered

| Error | Attempt | Resolution |
|---|---|---|
| ⚠ The new gate failed 5 of 39 on its first run | 1 | **All five were the gate's, none the page's.** `[data-story]` does not exist (it is `data-experience`), so an empty selector made the intro-position check vacuously false; the intro was compared to the full-bleed `<section>` when decision AI names the *experience container*, which it matches exactly; and the four chapter tiles were reported as gold CTAs when they are `bg-ink` backing plates — the predicate keyed on *paint*, and 9D's claim is about *hue*. §14.2 |
| ⚠ **A sixth check passed for the wrong reason and nearly survived** | 1 | `querySelector('p')` returns the `EXPERIENCES` eyebrow, not the intro. The "prose keeps a readable measure" check measured a one-word label and reported green. It only fell out because the four failures beside it forced the paragraph to be looked at directly. **A green check is not evidence that the right thing was measured.** Now selected structurally and held to the same 85-character ceiling `verify-homepage-composition` puts on Beyond the Iconic — it measures **75.2**. |
| Two plan strings read as regressions and were not | 1 | The hero photograph is `katavi.jpg` where 9B says "giraffe" — its alt text is "Two giraffes … at Katavi", so the gate pins the file *and* `/giraffe/i` in the alt. And `EXPLORE TANZANIA` / `PLAN MY JOURNEY →` are a computed `uppercase` and an SVG, not DOM text; a `textContent` comparison would have failed a correct page and the obvious repair would have rewritten content decision AE freezes. §14.3 |
| The plan's own 9A list was stale | 1 | It named 12 items with "Traveller proof" at 9, which decision AH deleted in Phase 8 — the same failure mode as Phase 4's stale order assertions. Corrected in `task_plan.md` to the ten shipping moments; caught before it stranded a check. §14.4 |

### Measurements

Baseline re-derived at 390 / 768 / 1440 / 1800 as `baseline-final*`, beside the
Phase 0 `baseline*`. **Horizontal overflow 0 at all four widths.** The page lost
`reviews` and still grew +1.2% at 1440 and +4.9% at 1800 — the growth is in
`destinations` (+139/+344) and `experiences` (+256/+570), which is decisions
AH/AI working. `hero`, `beyond-iconic` and `travel-purpose` are unchanged to the
pixel. §14.5

Type scale measured against the plan's targets: hero **72px**, editorial
**52–64px**, body **18px**, eyebrows **12px** — all inside range. §14.6

### Manual review

36 isolated shots (9 moments × 4 widths), 4 full-page, 1 CTA-to-footer frame; the
final gate's nine items checked by eye, not inferred from green gates. Hero
approved treatment intact; Beyond the Iconic at x=0; the mosaic coherent at 1800
and still asymmetric at 390; the experiences intro owning its section;
⚠ **Kilimanjaro unobscured**; the close handing off to the footer with no abrupt
transition. §14.6

### Outstanding

⚠ **Left for the global navigation redesign plan, not this one:**
- **`src/content/site.ts`'s menu**, the single cause of all six failing gates.
  Fixing it should turn `verify-navigation`, `-phase4`, `-5`, `-7`, `-9` and
  `-10` green together. ⚠ Re-run all six after: until this phase, four of
  `verify-navigation`'s eight checks had never executed.

⚠ **Recorded, deliberately unfixed — Phase 9 verifies, it does not redesign:**
- The **footer's social-media copy** is awkward English under a heading promising
  links that are not rendered — but it is carried **verbatim from the
  extraction**, so decision F is why it stands. A copy decision, not a defect.
- **Mafia Island's photograph** shows a beach camp where its line is about whale
  sharks. Place-accurate, so decision B holds; the picture illustrates the
  accommodation rather than the claim.
- The **recognition strip's label-to-logo gap**, reviewed by eye and confirmed to
  read as a band. Phase 8's accepted trade, not rediscovered as a defect.
- ⚠ **The experiences height budget still has 6px of headroom** (1929 of 1935 at
  1440). Carried untouched from Phase 7 for the third session.
- ⚠ `data-reason` still serialises as `data-reason="true"`. Cosmetic, carried
  from Phase 6, fourth session running.
