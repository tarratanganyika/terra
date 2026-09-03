# Homepage Editorial Refinement Implementation Plan

> **For agentic workers:** Execute this plan phase by phase. Before changing any
> Next.js application or component code, read the relevant guide in
> `node_modules/next/dist/docs/`; this repository's Next.js version has breaking
> API, convention, and file-structure changes. Keep progress in `progress.md`
> and research in `findings.md`.

**Goal:** Rebuild the homepage as a concise, premium visual journey through
Tanzania: fewer but larger photographs, stronger typography, a warm-white
ground, and an intentional cinematic/editorial/gallery rhythm.

**Architecture:** `src/components/HomepageEditorial.tsx` remains the single
server-side composition root. Content stays in `src/content/home.ts`, contracts
stay in `src/types/content.ts`, and focused presentation components own the
seven primary moments plus the closing sequence. Small equal-card collections
are replaced by one asymmetric chapter gallery, one three-story editorial
experience sequence, and one restrained three-journey gallery.

**Tech stack:** Next.js App Router, React Server Components with existing client
leaf components where interaction is necessary, TypeScript, Tailwind/CSS design
tokens, `next/image`, and the repository's Node verification scripts.

---

## Goal and governing brief

Design the homepage as **a visual journey through Tanzania**, not a collection
of equally weighted sections and cards.

> Every screen carries one dominant idea. Use fewer photographs, but make them
> much larger. Use less copy, but make the important words much bigger. Maintain
> a consistent warm-white ground and use full-bleed photography for deliberate
> cinematic transitions.

The implementation must preserve three distinct modes:

1. **Cinematic** — full-width image or image-led statement with very large type.
2. **Editorial** — one large image and concise copy with asymmetric whitespace.
3. **Gallery** — two to four substantial photographic tiles; never a wall of
   small equal cards.

The seven primary moments are:

1. Hero
2. Compact manifesto
3. Beyond the Iconic
4. Explore Tanzania — four chapters (decision X restored the coast)
5. Three experience stories
6. Three journeys
7. Travel With Purpose

Reviews, recognition, and the final CTA form a compact closing sequence rather
than three more full sections. The newsletter was removed site-wide by the
user's Phase 8 instruction.

**Predecessor:** `.planning/2026-08-27-homepage-nav-redesign/`. Its Phases 0–4
remain historical context, and its Phase 5 (`/travel-with-purpose/save-the-mountains`)
is untouched. This plan refines only the predecessor's homepage output.

### Non-goals

- Building the `/destinations/` or `/experiences/` route trees.
- Building `/gallery/`.
- Producing a hero video.
- Inventing review copy or unsupported conservation/community claims.
- Building the Save the Mountains deep page.
- Refactoring unrelated shared components or routes.

## What “done” means

- The homepage follows the ordered mode sequence described below; the middle of
  the page is exactly **Editorial → Gallery → Editorial → Gallery → Cinematic**.
- The seven primary moments plus compact close measure **8–10 viewport heights
  on desktop** and **10–12 on mobile**, before the footer.
- The approximate 70/20/10 direction remains a guardrail: by dominant section
  treatment, **65–80% warm off-white, 10–25% full-bleed photography, and 5–12%
  dark cinematic treatment**. Neutral-grey bands do not appear in the homepage
  body.
- Hero uses one photograph, the manifesto one, Beyond the Iconic one, chapters
  four, experiences three, journeys three, and Travel With Purpose one:
  **14 homepage photographs maximum**, down from 26. Reviews, final CTA, reasons,
  and recognition add no photographs.
- Hero has exactly one `h1`; every later primary moment has one `h2`-level idea.
  Gallery and story items may use `h3`; “one dominant idea” is not misinterpreted
  as “only one heading or image.”
- The four chapters share one asymmetric gallery, not four viewport screens.
- The three experiences share one editorial sequence, not three identical
  full-bleed screens and not a small-card grid.
- Journeys show exactly three large photographic cards with minimal copy.
- There is no run of consecutive photographic screens that can read as a
  slideshow.
- All copy remains in `src/content/*.ts`; components hold no page strings.
- Yellow/gold is reserved for the primary CTA. Secondary actions render as
  ink/slate text links with arrows and pass the repository contrast floors.
- All existing verification gates pass, including contrast and typography, and
  the new homepage-journey gate passes at 390, 768, 1440, and 1800 pixels.
- No claim outruns its evidence. “947,300 km²” must be sourced or reworded before
  it can become the manifesto's largest statement.

## Questions and superseding answers

Q1–Q5 retain the answers recorded earlier. Q6–Q8 were over-literal readings
that produced a slideshow-like 13-screen plan; the user's 2026-08-30 alignment
request supersedes them. Q9–Q10 make the corrected interpretation explicit.

| # | Question | Operative answer |
|---|---|---|
| **Q1** | Restore “Tanzania. The Whole Book.” and chapter numbering? | **Yes, both.** CHAPTER 01–04 became 01–03 under decision V. |
| **Q2** | What replaces Kitulo and whale sharks without clean photography? | **Use Udzungwa and Lake Tanganyika where needed; keep both rights-cleared swap opportunities documented.** |
| **Q3** | Keep `reasons` and `newsletter`? | **Yes, compressed into the close; neither gets a standalone screen.** |
| **Q4** | Which warm off-white? | **Use measured W2 linen `#fcf6ec` with warm partner `#ebe2d9`.** |
| **Q5** | Where do chapter descriptions live? | **Destination pages only; no hover-only copy.** |
| **Q6** | Which multi-item compositions survive? | **Two deliberate galleries: the asymmetric chapter mosaic (four tiles again since decision X) and three journeys. Experiences become a three-story editorial sequence. Small equal-card grids go.** |
| **Q7** | Does charcoal survive in the homepage body? | **Only as the dark photographic treatment for Travel With Purpose; no standalone charcoal bands. Footer charcoal remains outside the body budget.** |
| **Q8** | What is the length target? | **8–10 desktop viewport heights and 10–12 mobile, enforced before delivery.** |
| **Q9** | Does Beyond the Iconic remain independent? | **Yes. It is the quiet 55–65% image / concise-copy editorial moment after the manifesto.** |
| **Q10** | Is the 70/20/10 direction still meaningful? | **Yes, as a measured range rather than an exact pixel ratio: warm white must remain dominant and photography must not become the page's ground.** |

Nothing is blocked. Phases 0–7 are complete; Phase 8 is in progress.

## Current phase and next step

**Current phase: Phase 8 — in progress.** Phases 0–7 are complete. Phase 1 put the
site on W2 linen (`#fcf6ec` / `#ebe2d9`). Phase 2 set the editorial scale: hero
52/60/**72**/86.4, h2 40/**52**/62.4, the new `--text-statement` 36/**44**/52.8,
body **18** (pinned 19 above 1800) and the eyebrow unchanged at 12 (pinned 13
above 1800). Phase 3 shipped the cinematic hero. Phase 4 collapsed the manifesto
from **8.06 viewport heights to 1.37** and gave Beyond the Iconic its 60vw
editorial shape. Phase 5 replaced `DestinationGrid` with `ChapterMosaic` — one
asymmetric four-tile gallery at **1.13vh**. Phase 6 replaced `ExperienceGrid`
and `ItineraryCarousel` with `FeaturedExperiences` and `JourneyGallery`, and
moved the reasons strip under the journeys at **0.34vh**.

**Phase 7 finished the page.** Travel With Purpose is a full viewport of
`kilimanjaro-ascent.jpg` under a derived bottom band — **1.00vh exactly**, the
only dark moment on the page, one text-arrow action, 47 words. The close is four
warm-white sections carrying **no photographs**: reviews as one pull quote with
the recognition strip attached at **0.57vh** for the pair, and Plan My Journey
with the newsletter strip at **0.47vh**. `CtaBand` and `NewsletterBand` grew
`variant` props rather than being rewritten, because four other routes still
render their photographic shapes. The user's Phase 8 instruction now supersedes
that reuse decision and removes the newsletter section from every page.

**The page now measures 9.25vh at 1440, 9.58 at 1800, 10.07 at 768 and 11.58 at
390** — inside both targets, and the mobile number is the one Phase 8 should
watch: it was 12.09 until the pull quote was stepped down on measure.

The journey gate is **138 checks** and green on both routes. **The 24 gates stand
at 18 pass / 6 fail — 8 failing checks, unchanged from Phase 6.** Every one
belongs to the uncommitted global navigation redesign in this worktree: `SAFARIS`
where they expect `DESTINATIONS` and `EXPERIENCES`, and four homepage
`/experiences/…` links not in the approved set `src/content/site.ts` derives.
`npm run build` and `npm run lint` exit 0 (one pre-existing unused-variable
warning in `verify-phase15.mjs`).

**Next step:** Phase 8 — the whole-page gate. Complete
`scripts/verify-homepage-journey.mjs` with the ordered-mode sequence, the
per-moment image budget, the rendered-height measurement at four widths and the
palette-share measurement, then run every gate and capture the screenshots.

Four things Phase 7 learned that Phase 8 should carry:

1. **Measure the page, not the moment.** Every Phase 7 moment passed its own
   budget while the mobile page sat at 12.09vh against a 12 ceiling — a 36px pull
   quote costing 806px at 390 wide. Phase 8's whole-page measurement is the
   instrument that finds this class of thing, and it should run at all four
   widths from the start rather than at 1440 first.
2. **A gate's first red run tests the gate.** Three of Phase 7's own assertions
   were wrong before any component changed: a chapter tile counted as a filled
   CTA, a fixture's deliberate defect failed a type pin, and three accreditation
   logos counted as photographs. All three were fixed on the RED run, which is
   the only run where a wrong assertion is cheap.
3. **A CSS transform can rewrite copy.** `label-ui` uppercases, and every other
   eyebrow on this page is already uppercase in the content layer, so the class
   had never changed a rendered string until Phase 7 put a title-case one in it.
   `verify-phase4` reads `innerText` and caught it as a missing section.
4. **A token without a paired line-height inherits one.** `--text-statement-sm`
   pairs no leading, so a 36px quote was set on a 22px token's ratio. It looked
   right and was an accident.

## Approved rhythm and height budget

The table describes top-level homepage moments. Attached strips carry supporting
information and are included in the parent moment's height.

| # | Moment | Mode | Dominant idea | Desktop budget |
|---|---|---|---|---:|
| 1 | Hero | **Cinematic** | *Tanzania. The Whole Book.* | 1.0vh |
| 2 | Compact manifesto | **Cinematic statement** | *Tanzania is beyond.* | 1.5vh |
| 3 | Beyond the Iconic | **Editorial** | Tanzania beyond the familiar circuit | 0.9vh |
| 4 | Four chapters | **Gallery** | Tanzania as four distinct regions | 1.2vh |
| 5 | Three experiences | **Editorial** | Three uncommon ways to encounter Tanzania | 2.1vh |
| 6 | Three journeys + reasons strip | **Gallery** | Three journeys visitors can book | 1.1vh |
| 7 | Travel With Purpose | **Cinematic** | Conservation and cultural heritage | 1.0vh |
| 8 | Reviews + recognition strip | **Editorial close** | Guest confidence | 0.6vh |
| 9 | Plan My Journey | **Editorial close** | Begin a conversation | 0.5vh |
| | **Total before footer** | | | **≈9.9vh** |

The opening deliberately uses two different cinematic treatments: an immersive
photographic hero followed by a warm-white, typography-led manifesto. From
Beyond the Iconic through Travel With Purpose, the rhythm is the brief's exact
**Editorial → Gallery → Editorial → Gallery → Cinematic** sequence.

## Palette and image budget

Rendered height is classified by each top-level moment's dominant background
treatment, not by photograph pixel area or the number of DOM sections. The
ranges preserve 70/20/10 as an approximate direction without pretending an
editorial split containing a large inset image has one exact material:

| Treatment | Accepted desktop range | Implementation rule |
|---|---:|---|
| Warm off-white | **65–80%** | One `--color-paper` ground; no neutral-grey or alternating `--color-stone` bands |
| Full-bleed photography | **10–25%** | Hero is the principal undarkened photographic field |
| Dark cinematic | **5–12%** | Travel With Purpose is the only darkened body moment; footer is measured separately |

| Moment | Photograph count |
|---|---:|
| Hero | 1 |
| Manifesto | 1 |
| Beyond the Iconic | 1 |
| Four chapters (decision X) | 4 |
| Three experiences | 3 |
| Three journeys | 3 |
| Travel With Purpose | 1 |
| Reviews / recognition / plan | 0 |
| **Maximum** | **14** |

## File responsibility map

| File | Responsibility under this plan |
|---|---|
| `src/components/HomepageEditorial.tsx` | Ordered composition root and `data-home-mode` / `data-home-section` markers |
| `src/components/Hero.tsx` | **Create:** static server-rendered cinematic hero with one photograph and two actions |
| `src/components/HeroSlider.tsx` | **Delete after both consumers migrate:** the homepage no longer has slider behavior |
| `src/components/ManifestoSection.tsx` | Rewrite the long repeated blocks as one compact cinematic statement |
| `src/components/MediaTextSection.tsx` | Support the 55–65% image editorial treatment used by Beyond the Iconic |
| `src/components/ChapterMosaic.tsx` | **Created:** asymmetric three-chapter gallery with overlay-only labels |
| `src/components/DestinationGrid.tsx` | **Deleted in Phase 5:** superseded equal-card component |
| `src/components/FeaturedExperiences.tsx` | **Create:** three large alternating editorial stories |
| `src/components/ExperienceGrid.tsx` | **Delete after both consumers migrate:** superseded six-item grid |
| `src/components/ItineraryCarousel.tsx` | Restrict homepage rendering to three large journey cards and simplify CTA treatment |
| `src/components/CtaBand.tsx` | **Done in Phase 7, as `variant='cinematic'` and `variant='close'` beside the default `band`.** Not a rewrite: `/faqs`, `/cultural` and `/terra-tanganyika` still render the photographic band |
| `src/components/ReviewsCarousel.tsx` | **Done in Phase 7:** one pull quote on warm white, heading demoted to `text-h3`, both decorative photographs removed |
| `src/components/ReasonsSection.tsx` | Compress to a supporting strip under journeys |
| `src/components/TrustLogoStrip.tsx` | **Done in Phase 7:** heading demoted from `h2` to a `text-small` label so moment 8 carries one heading; logos 60px → 52px |
| `src/components/NewsletterBand.tsx` | **Delete in Phase 8.** The user removed the newsletter from every page, including its component-gallery example; no route consumer remains |
| `src/components/Button.tsx` | **`text-arrow` landed in Phase 3**; Phase 7 added the `focus-visible` ring it never had and swept every call site onto it |
| `src/content/home.ts` | Own all revised copy, chosen assets, order, and the three-item limits |
| `src/types/content.ts` | Narrow chapter and experience contracts so removed card copy cannot survive |
| `src/app/components/page.tsx` | Update component fixtures/showcase for renamed components and contracts |
| `src/app/components/fixtures.ts` | Keep representative long-copy fixtures for clipping tests |
| `src/app/globals.css` | Warm-white palette, restrained type scale, and layout tokens |
| `scripts/verify-homepage-journey.mjs` | **Create:** enforce rhythm, length, palette, image, copy, and CTA budgets |

## Phases

### Phase 0: Recon and corrected composition ✅
**Status:** complete

- [x] Read predecessor plan, homepage composition, content contracts, palette,
      type tokens, assets, and all existing homepage gates.
- [x] Measure the shipped page: manifesto length, section heights, palette share,
      image count, and contrast surfaces.
- [x] Resolve Q1–Q5 and record rights/copy constraints.
- [x] Audit the first re-plan against the seven-moment brief.
- [x] Reject the four-chapter plus three-experience full-screen run because it
      creates the slideshow rhythm the brief warns against.
- [x] Restore Beyond the Iconic as an independent editorial moment.
- [x] Restore the asymmetric chapter gallery and approximate 70/20/10 balance.
- [x] Set a hard ≈9.9vh desktop budget rather than deferring the decision until
      after implementation.

### Phase 1: Establish one warm ground ✅
**Status:** complete · **depends on:** nothing

- [x] Derive three warm off-white candidates for `--color-paper` and its warm
      supporting token.
- [x] Apply and run `node scripts/verify-contrast.mjs` against all three; all
      candidates pass the 274 rendered checks.
- [x] Test a darker gold for text; reject it because the contrast-safe result is
      brown rather than the brand gold.
- [x] Update `src/app/globals.css` to W2 linen: `--color-paper: #fcf6ec` and the
      measured warm partner `#ebe2d9`.
- [x] Migrate the reusable base sections already safe to change: reasons and
      recognition to paper, destinations to paper, and journeys from white to
      paper. Keep `--color-stone` available for other routes.
- [x] Record the remaining background removals with their structural owners:
      Phase 4 removes the manifesto's alternating stone bands; Phase 7 replaces
      the current dark CTA/newsletter bands while retaining the one intentional
      Travel With Purpose treatment.
- [x] Run `node scripts/verify-contrast.mjs`, the build, and the palette-sensitive
      route gates.
- [x] Run the existing 23 verification scripts and record results in
      `progress.md`.

**Gate:** all existing routes pass contrast on W2 and the palette-sensitive
gates pin the new values. Final removal of structural grey/dark body bands is
owned and enforced by Phases 4, 7, and 8.

**Gate result — met, revalidated 2026-08-30 (Session 5).** Build exit 0
(Next.js 16.2.12, 10/10 static pages); all 23 `scripts/verify-*.mjs` exit 0;
`verify-contrast` 274 runs across 4 verified routes at the measured nomad floors;
`verify-cultural` 53/53 and `verify-phase2` 37 checks on the new linen literals;
`contrast-audit` 42 pairings, 9 documented unused, 0 undocumented failures;
`npm run lint` exit 0. `stone text on brown` stays a documented fail at 8.31:1,
so W2 did not launder a known dead end into a pass. Evidence in `progress.md`.

### Phase 2: Set the editorial type scale ✅
**Status:** complete · **depends on:** Phase 1

- [x] Capture the current scale with `node scripts/measure-type-scale.mjs`.
- [x] In `src/app/globals.css`, set responsive bands rather than overshooting the
      brief: hero **72–96px**, cinematic/display **64–96px**, section headings
      **48–64px**, editorial statement **40–56px**, body **17–19px**, and eyebrow
      **11–13px uppercase**.
- [x] Add `--text-statement`; keep `--text-label` in its existing valid band.
      `statement` and `statement-sm` are also registered in `FONT_SIZES`
      (`src/lib/utils.ts`), or `cn()` would drop the new size as a colour.
- [x] Set copy budgets: hero ≤18 words excluding CTAs; manifesto ≤65 words;
      ordinary editorial introductions ≤45 words; gallery overlays contain only
      chapter number and region name; experience and journey bodies are one
      short sentence each. Written as `HOMEPAGE_COPY_BUDGET` in
      `src/types/content.ts` so Phase 8's gate reads literals rather than prose.
- [x] Run `node scripts/measure-type-scale.mjs --compare <before> <after>` using
      the measurement paths produced by the script.
- [x] Reflow-check `/`, `/terra-tanganyika`, `/cultural`, `/faqs`, and
      `/foundation`, because body and heading tokens are global.
- [x] Run `node scripts/verify-typography.mjs`, `node scripts/verify-contrast.mjs`,
      and `npm run build`.

**Gate:** every token stays within the stated band at each breakpoint, and no
heading clips or collides on any checked route.

**Gate result — met (Session 6).** Every banded token sits inside its band at
every breakpoint: hero 72 → 86.4, h2 52 → 62.4, statement 44 → 52.8, body
18 → 19, label 12 → 13. `--compare` reports **30 heading reflows and 0 new
overflows** across 5 routes × 4 widths, and the after-state has **0 heading
overflows and 0 pages scrolling sideways** — the same as the baseline, so no
clipping was traded for the larger type. `verify-phase2`, `verify-typography`
and `verify-contrast` exit 0 on the shipped build; `npm run lint` exits 0.

Two parts of the gate needed a decision rather than an implementation, both
recorded as decisions P and Q below and measured in findings §24 and §25.

**The cinematic/display 64–96px band has no token of its own**, deliberately:
the phase was scoped to one new tier and `--text-hero` already renders 72 →
86.4, inside that band. Phases 4 and 7 set a cinematic display line with
`text-hero` on an `h2` — the same shape `ManifestoSection` already uses when it
holds an `h3` at `text-h2`. Add a `--text-display` tier only if a cinematic
moment needs a size the hero token cannot give it.

Six gates fail for a cause that predates this phase — the uncommitted global
navigation redesign — proven by restoring the old scale, rebuilding, and
re-running them: the failing check names are byte-identical under both scales.
Findings §26. Phase 8 must not read them as its own regressions.

### Phase 3: Moment 1 — hero ✅
**Status:** complete ✅ · **depends on:** Phase 2

- [x] Update `src/content/home.ts`: eyebrow `TERRA TANGANYIKA`, headline
      `Tanzania. The Whole Book.`, subline `Serengeti and Zanzibar are just the
      beginning.`, and exactly two CTAs.
- [x] Narrow `HeroContent` in `src/types/content.ts` to one selected image for the
      homepage; do not leave a dormant four-slide path.
- [x] Create `src/components/Hero.tsx` as a Server Component and migrate
      `HomepageEditorial.tsx` plus `src/app/components/page.tsx`. It has no
      carousel state, timers, controls, or client directive.
- [x] Delete `src/components/HeroSlider.tsx` after both consumers compile against
      `Hero`.
- [x] Render `EXPLORE TANZANIA` as the sole gold primary and `PLAN MY JOURNEY` as
      the text-and-arrow secondary.
- [x] Derive the hero scrim against the selected photograph and actual crop with
      `node scripts/derive-scrim.mjs`; use the repository's measured over-photo
      floor, not WCAG 4.5 alone.
- [x] Update `src/app/components/fixtures.ts` and its component showcase consumer.
- [x] Run the hero-related gates, `node scripts/verify-contrast.mjs`, and
      `npm run build`. Build 0, lint 0, contrast 0; 15/23 gates pass.
- [x] Re-point `scripts/verify-phase3.mjs` off `HeroSlider renders` and onto the
      static `Hero` section: one photograph, two CTAs, zero slideshow controls.
- [x] Re-point `scripts/verify-homepage-contract.mjs`'s hero assertion at the
      `Tanzania. The Whole Book.` copy decision A restores, plus the image and
      CTA-variant budget, and assert the `tagline` field is gone rather than
      dormant.
- [x] `scripts/verify-phase4.mjs` — the section-order needle, the two archived
      hero strings the refinement stopped carrying, and `katavi.jpg` in
      `EXPECTED_SRCS`. Found by the sweep, not by the plan; findings §29.
- [x] `scripts/verify-phase5.mjs` — hero contrast measured once instead of per
      slide, and the advance / dot / pause trio replaced by the property that
      makes them unnecessary. It had been **crashing** at a click on a deleted
      dot, taking 42 unrun checks with it.
- [x] Teach `verify-phase5`'s link check that a fragment resolving to an id on
      the page is a destination. The hero's `#explore-tanzania` is the first
      in-page link the homepage has carried.
- [x] Re-run all 23 gates and confirm the failing set is back to findings §26's
      six navigation gates and nothing else. **17 pass / 6 fail, 10 failing
      checks, every one navigation.**

**Gate:** one hero photograph, exact approved copy, two CTAs maximum, no
carousel controls/timers, and measured over-photo contrast passes.

### Phase 4: Moments 2–3 — manifesto and Beyond the Iconic ✅
**Status:** complete ✅ · **depends on:** Phases 1–2

- [x] Write a failing structural assertion in
      `scripts/verify-homepage-journey.mjs`: manifesto and Beyond the Iconic must
      be two independent `data-home-section` moments. **Created; first run
      12 of 30 red.** The independence assertion itself passed on arrival —
      `HomepageEditorial` already wraps the two separately — so the phase's real
      red was the shape of each moment, not their nesting.
- [x] Rewrite `src/components/ManifestoSection.tsx` as one compact warm-white
      cinematic composition: one text field, one curated photograph, the six
      concise Tanzania examples, and one large closing statement.
- [x] Remove the six repeated text/photo blocks from `ManifestoContent`; replace
      them with fields for the lead, concise example list, closing statement,
      kicker, and one image. **`ManifestoLine` → `ManifestoExample`, which has no
      `image` field at all**, so the six-photograph chain cannot regrow without a
      type change that shows up in review. `image` is no longer nullable.
- [x] Verify `947,300 km²` against an authoritative Tanzania land-area source and
      record that source in `findings.md`. **Verified exactly — findings §30.**
      World Bank `AG.SRF.TOTL.K2` (surface area), country `TZA`, reports
      **947,300** for 2020–2023. The fallback `A whole country of stories.` is
      **not** taken. Kicker ships as specified.
- [x] Keep `beyondTheIconic` as a separate `MediaTextSection` instance.
- [x] Add the editorial layout needed for a **55–65vw desktop image**, concise
      text column, and text-arrow `Explore Tanzania` action. Stack image before
      copy on small screens without shrinking it into a card. **New
      `layout: 'editorial'`; measured 60.0% at 1440, 100% at 390 and 768.**
- [x] Run the new journey gate, `node scripts/verify-homepage-composition.mjs`,
      `node scripts/verify-contrast.mjs`, and `npm run build`. **All four green,
      plus the full 24-gate sweep and `npm run lint`.**

**Gate:** manifesto ≤1.5vh desktop and uses one photograph; Beyond the Iconic is
independent, its image occupies 55–65% of desktop width, and neither renders as a
small card or repeated manifesto chain.

**Gate result — met (Session 7).** Measured at 1440×900 on the built page:

| | before | after | budget |
|---|---:|---:|---:|
| manifesto height | 7,251px · **8.06vh** | 1,230px · **1.37vh** | ≤1.5vh |
| manifesto photographs | 6 | **1** | 1 |
| manifesto copy | 79 words | **46** | ≤65 |
| Beyond the Iconic image share | 37.5% | **60.0%** | 55–65% |
| Beyond the Iconic copy | 119 words | **40** | ≤45 |

**The manifesto alone gives back 6.69 viewport heights** — more than the ~4 the
plan budgeted for it, and more than findings §15 projected. `verify-homepage-journey`
passes **28 checks** across both routes; `verify-homepage-composition` 28;
`verify-contrast` 273 runs; `npm run build` and `npm run lint` exit 0 (one
pre-existing unused-variable warning in `verify-phase15.mjs`).

Two things cost this phase more than the checklist implied, both recorded in full:

**The gate passed before the photograph was right (findings §31).** The first
build measured 1.11vh with one image and 46 words — every assertion green — and
the picture in it was a hazy blue mountain. `natron.jpg` keeps its flock in the
bottom third and the section was cropping the middle band out of it, two lines
under copy reading `Lake Natron pink with flamingos`. That is decision B's exact
failure reached through CSS instead of through a filename, and **no gate in this
repository can see it**: the file, the alt text and the geometry were all
correct. A `max-h-[46vh]` cap was compounding it by clamping the declared 21:9 to
a rendered 1.34:1, so the crop was being tuned against a ratio that was not in
effect. Resolved as `aspect-[2/1]` + `object-bottom`, which is what moved the
section from 996px to 1,230px.

**Ten stale checks across three gates (findings §32).** The suite went 6 gates /
10 checks → 8 / 20 after the rewrite, and every new failure was an assertion
about the composition just replaced. Two of them would have passed while
measuring an empty set — the over-photo contrast check printed
`0 failures` over four photographs where it used to measure ten, and the CLS
image-load probe reported `0 of 0` after being repointed at a gallery-only
attribute while running on the staged homepage. All three gates were rewritten,
not relaxed. **The suite is back to 6 / 10, byte-identical to the Phase 3
baseline, every one navigation.**

### Phase 5: Moment 4 — three-chapter gallery ✅
**Status:** complete ✅ · **depends on:** Phases 1–2

⚠ **Scope changed mid-phase.** The user removed the coast on 2026-08-31 —
decision V — so this moment ships **three** chapters, not four. Every item below
reads as built.

- [x] Add failing journey-gate assertions for one `destinations` gallery, its
      items, and no description/body text in chapter overlays. **24 red, then
      green: the gate is 62 checks.**
- [x] Create `src/components/ChapterMosaic.tsx` and migrate both
      `HomepageEditorial.tsx` and `src/app/components/page.tsx`.
- [x] Use an asymmetric 12-column desktop composition: The North is dominant —
      8 of 12 columns across **both** rows — with The South and The West stacked
      in the remaining 4 on rows of different heights. No equal columns and no
      vertically stacked viewport screens.
- [x] Overlay only `CHAPTER 01`–`CHAPTER 03` and `The North` / `The South` /
      `The West`.
- [x] Narrow `DestinationsContent` to `{ eyebrow, heading, chapters }` with
      `{ id, number, name, image, href }[]`; `tagline`, `body`, `cta` and the
      section `intro` are removed, not deprecated.
- [x] Make every tile a normal link with visible focus treatment. Verified by
      **tabbing**, not by `.focus()`: four presses, three tiles in order, each
      matching `:focus-visible` with a 2px offset ink outline.
- [x] Use a compact asymmetric two-column/stacked mobile layout that stays within
      the mobile height budget.
- [x] Delete `src/components/DestinationGrid.tsx` after both consumers migrate.
- [x] Run the journey, component, composition, asset, contrast, and build gates.
- [x] **Screenshot the rendered moment.** Three defects no gate could see; see
      progress.md and findings §33–35.

**Gate:** exactly one chapter gallery, exactly four substantial images, four
distinct rendered areas with The North at least 1.5x the next, overlay-only
labels, keyboard-reachable links with a visible focus ring, and no chapter body
copy. **All green.**

#### Phase 5 amendment — the coast returns (decision X, 2026-08-31)

Carried in the Phase 6 pass rather than left to Phase 8, because a stale item
count strands assertions in three gates at once and Phase 4 already paid for
learning that (findings §32).

- [x] Restore `coast` to `home.ts` → `destinations.chapters`: `CHAPTER 04`,
      `The Coast`, `img.zanzibar`, `/destinations/coast-and-islands/`.
- [x] Return `ChapterMosaic`'s `SLOTS` to four: **8/4 on row one, 5/7 on row
      two**, so all four areas stay distinct and The North keeps ~1.78x its
      nearest rival. Mobile stacks full / half+half / full over three rows.
- [x] Add the fourth `SAFARIS` child to `src/content/site.ts` so the homepage and
      the menu name the same four places and no new link failure appears.
- [x] Re-pin `CHAPTERS`, the `01`–`04` label regex, the tile/prose counts and the
      mosaic geometry table in `verify-homepage-journey` and
      `verify-homepage-components`.
- [x] Add the fourth chapter to `src/app/components/fixtures.ts`.
- [x] Re-run `derive-scrim.mjs` to confirm 0.86 still clears the coast tile.
      **It does — and the re-run was not a formality.** The North stops spanning
      both rows under four tiles, so its desktop band goes from 752x680 (aspect
      1.11) to 752x404 (aspect 1.86) and keeps different pixels of the same file.
      Fifteen cases over five files; worst case **0.81**, on Mikumi at all three
      sizes and on Lake Tanganyika and the restored Zanzibar at desktop. The
      shipped band is 0.86.

**Amendment result:** journey gate **64 checks green** (was 62), component gate
**29 green**, contract gate **14 green**, build clean. The North measures 1.78x
its nearest rival, as the four-tile arrangement predicted.

⚠ One check failed on the way through and is worth the line: the overlay
contrast check in `verify-homepage-components` went red reporting **`4
photographs, 8 text runs, 0 failures`** against a pinned 3 and 6. Nothing was
wrong with the contrast; the count had moved. A `>= 1` floor there would have
gone green over a gallery it was no longer measuring — findings §32's failure
mode, caught by the pin that was put in precisely to catch it.

### Phase 6: Moments 5–6 — experiences and journeys ✅
**Status:** complete ✅ · **depends on:** Phases 1–2

- [x] Add failing journey-gate assertions for exactly three experience stories
      and exactly three journey cards.
- [x] Create `src/components/FeaturedExperiences.tsx` with three alternating
      editorial stories. Each receives one large photograph, location, title, one
      short sentence, and no filled CTA.
- [x] ⚠ **The three are Mahale, Ruaha and Mafia — not the Mahale / Natron /
      Udzungwa this plan named.** `flamingos-at-lake-natron.jpg` is the
      manifesto's photograph and `udzungwa.jpg` is Beyond the Iconic's, one and
      two moments above; re-using either puts the same picture on screen twice
      inside three viewport heights and spends a budget slot twice. The
      replacements are three of the manifesto's own six examples, each on an
      unused file that is place-accurate by filename *and* alt text. Findings §37.
- [x] Use varied 60/40 and 40/60 image/copy relationships so the sequence does
      not become three identical full-bleed screens or a two-column card grid.
- [x] Put one `DISCOVER ALL EXPERIENCES →` text link after the third story.
- [x] Verify `chimpanzee-at-mahale.jpg` at 1440 and 1800; record an explicit
      measured waiver if its 1552px long edge remains visibly acceptable.
- [x] Delete `src/components/ExperienceGrid.tsx` after both consumers migrate and
      narrow `ExperienceGridContent` to exactly three homepage features carrying
      a `location`.
- [x] Create `src/components/JourneyGallery.tsx` — three large cards on the Nomad
      model: the duration reversed out over the photograph, title, a small-caps
      region line, one sentence, and an `EXPLORE JOURNEY →` text link.
      **Not a modified `ItineraryCarousel`.** This moment's mode is Gallery and a
      carousel is not one; the contract changes shape (duration and regions are
      new, `cta` goes), which is the Phase 5 `ChapterMosaic` situation exactly.
      `ItineraryCarousel` is deleted once the showcase migrates.
- [x] Take the three journeys from `kanuthadventures.com` (decision Y) and carry
      **no price** (decision Z). Point each card at the most specific approved
      path that exists — findings §38 — so `verify-phase5`'s links check gains
      nothing.
- [x] Remove repeated yellow pills from experience and journey items. Keep at
      most one gold primary action for the entire parent moment.
- [x] Compress `ReasonsSection` to a ≤0.35vh supporting strip under journeys.
- [x] Re-pin the `ExperienceGrid` assertions in `verify-homepage-components`
      **in-phase**, not after it. Findings §32.
- [x] Run journey, composition, asset, contrast, typography, and build gates.
- [x] **Screenshot the rendered moments the way a reader arrives at them.**

**Gate:** experiences are three varied feature stories, not cards or three
full-screen slides; journeys are exactly three spacious cards; the combined
desktop budget is ≤3.2vh.

**Result:** the journey gate is **104 checks green** (was 62 before this phase's
41 new assertions and the coast's two). Experiences measure **1.86vh** against
2.1, journeys and the reasons strip **1.09vh together** against 1.1, the pair of
moments **2.67vh** against 3.2, and the strip alone **0.34vh** against 0.35.

**The whole suite is 18 pass / 6 fail — 8 failing checks, down from 10.** Every
one belongs to the uncommitted navigation redesign: `SAFARIS` where five gates
expect `DESTINATIONS` and `EXPERIENCES`, and four `/experiences/…` paths not in
the set `site.ts` derives. That set shrank from six because six carded links
became three stories and one tail. `npm run build` and `npm run lint` exit 0 with
the one pre-existing `verify-phase15` warning.

Five gates carried stale assertions and all five were re-pinned **in-phase**:
`verify-phase3` (the `ItineraryCarousel` behaviour block), `verify-phase4`
(section-order needles, the itinerary trim, decision F's fourth defect, the image
pin list), `verify-phase5` (the carousel machinery, `perView`, the hover sample),
`verify-homepage-composition` (order and selectors) and
`verify-homepage-contract` + `verify-homepage-components`.

Four things this phase learned:

1. **Read the gate's total, not just its failures.** `verify-phase5` did not fail
   14 checks — it threw on a `null` carousel and **36 of its 50 never ran**.
   Second time in this plan for this gate, first time by this route. Findings §39.
2. **A threshold that only just passes may be measuring the implementation.**
   `imageShare >= 0.25` measured 24.8% because three cards in the shared
   container are 357px by construction. Replaced with two derived properties, not
   a smaller number. Findings §40.
3. **Hover has to change the hovered element.** The card moved its photograph and
   its arrow and left the anchor inert; the gate was right and the design was
   weak. The fix improved both.
4. **The screenshot found what four green gates could not**, again: the badge
   scrim ramped past the type it served and washed a quarter of the card. Same
   failure shape as decision W's percentage stops, one phase later.

### Phase 7: Moment 7 and the compact close ✅
**Status:** complete ✅ · **depends on:** Phases 1–2

- [x] Add failing journey-gate assertions for one dark cinematic body moment and
      no photographs in reviews, recognition, final CTA, or newsletter.
      **19 of 138 red before any component changed.**
- [x] Render Travel With Purpose as a full-viewport photograph with a derived
      dark gradient, eyebrow `TRAVEL WITH PURPOSE`, the approved large headline,
      short evidence-bounded copy, and one text-arrow action. **1.00vh exactly.**
- [x] Use `kilimanjaro-ascent.jpg`; do not imply community photography exists.
      Preserve predecessor evidence rules R1/R2/R3. **All three survive the cut
      to 47 words and `verify-homepage-contract` holds them.**
- [x] Derive this moment's scrim against the actual crop and repository contrast
      floor with `node scripts/derive-scrim.mjs`. **brown-deep 0.83, derived at
      both breakpoints; rendered 10.57–11.85:1 against the 9.22 floor.**
- [x] Redesign reviews as one large pull quote on warm white. Preserve the review
      content scope decision; do not invent a real testimonial.
- [x] Attach recognition as a subtle horizontal logo strip beneath reviews.
- [x] Render Plan My Journey as a concise warm-white closing CTA, not another
      photographic screen.
- [x] Compress newsletter to a text/form strip directly above the footer and
      remove `newsletterImage` from the homepage contract.
- [x] Add the `link-arrow` Button variant using ink/slate label text, visible
      focus treatment, and a decorative gold arrow only where contrast permits.
      **The variant existed from Phase 3; this phase added the focus ring it
      never had and swept the call sites.**
- [x] Sweep all homepage CTAs: one gold filled primary maximum per moment;
      secondary actions are text links with arrows. **Two gold pills on the whole
      page — the hero's and the close's — and they bracket it.**
- [x] Run journey, contrast, composition, component, accessibility-relevant, and
      build gates. **All green; the suite is back to its 8 pre-existing
      navigation failures.**

**Gate:** Travel With Purpose is the only dark cinematic body moment; the close
is compact and warm-white; review/recognition/plan/newsletter add no photographs;
all actions pass focus and contrast checks. **Met.**

### Phase 8: Verification and delivery
**Status:** in_progress · **depends on:** Phases 1–7

- [ ] Add failing site-wide assertions, then remove the newsletter section from
      every page, both homepage compositions, the component gallery, shared
      page contracts/content, and `NewsletterBand` itself once no consumers
      remain. Preserve enquiry-field primitives that still have consumers.
- [ ] Complete `scripts/verify-homepage-journey.mjs` so it fails unless:
      - ordered modes are `cinematic`, `cinematic`, `editorial`, `gallery`,
        `editorial`, `gallery`, `cinematic`, `editorial`, `editorial`;
      - the middle sequence is exactly
        **Editorial → Gallery → Editorial → Gallery → Cinematic**;
      - hero has exactly one `h1`; every later top-level moment has exactly one
        `h2`, while item `h3`s remain allowed;
      - image counts match the per-moment budget and total photographs are ≤14;
      - chapters are one asymmetric four-item gallery;
      - experiences and journeys each contain exactly three items;
      - no neutral-grey or standalone charcoal body band exists;
      - filled-gold CTA count is ≤1 per moment;
      - no newsletter section or newsletter form is rendered on any page.
- [ ] Measure rendered height at 390, 768, 1440, and 1800. Fail above **10vh on
      desktop** or **12vh on mobile** before the footer.
- [ ] Measure dominant top-level treatments by rendered height. Fail unless warm
      off-white is 65–80%, full-bleed photography 10–25%, and dark cinematic is
      5–12%. Report exact values alongside the pass/fail result.
- [ ] Run `node scripts/verify-homepage-assets.mjs`.
- [ ] Run `node scripts/verify-homepage-components.mjs`.
- [ ] Run `node scripts/verify-homepage-composition.mjs`.
- [ ] Run `node scripts/verify-homepage-contract.mjs`.
- [ ] Run `node scripts/verify-homepage-journey.mjs`.
- [ ] Run `node scripts/verify-typography.mjs`.
- [ ] Run `node scripts/verify-contrast.mjs`.
- [ ] Run every existing `scripts/verify-phase*.mjs` gate and
      `node scripts/verify-navigation.mjs`.
- [ ] Run `npm run lint` and `npm run build`.
- [ ] Capture full-page screenshots at 390, 768, 1440, and 1800. Verify by eye
      that chapter tiles are substantial, experience treatments vary, no
      slideshow run exists, and dark sections do not arrive abruptly.
- [ ] Update the predecessor plan with a reference to this completed refinement.
- [ ] Record exact commands, exit results, screenshots, modified files, and any
      waivers in `progress.md`.

**Final gate:** all automated checks pass, desktop is 8–10vh, mobile is 10–12vh,
warm white is visibly dominant, the middle follows the approved five-mode
rhythm, and no unresolved visual or evidence exception remains.

## Decisions made

| # | Decision | Resolution |
|---|---|---|
| **A** | Whole Book / chapter numbering | Restore both. Hero uses the Whole Book line; the gallery tiles carry CHAPTER 01–03 (01–04 until decision V). |
| **B** | Missing Kitulo / whale-shark imagery | Use available rights-cleared Udzungwa and Lake Tanganyika material; document future swaps without blocking this pass. |
| **C** | Reasons and newsletter | ~~Keep their content as attached strips; neither becomes a standalone screen or adds photography.~~ **Newsletter half superseded by AE in Phase 8; reasons remains attached to journeys.** |
| **D** | Warm off-white | Use measured W2 linen because all candidates passed and W2 best delivers warmth. |
| **E** | Chapter descriptions | Destination pages only. Homepage overlays contain number and name, with no hover-only information. |
| **F** | Relationship to predecessor | Refine, do not supersede; predecessor Phase 5 stays independently runnable. |
| **G** | Palette scope | In scope because the brief explicitly requires warm off-white and fewer background changes. |
| **H** | Order | Palette and type first; composition afterward; verification last. |
| **I** | Cards and galleries | Small equal-card grids go. One asymmetric chapter gallery and one three-journey gallery remain; experiences become varied editorial stories. This supersedes the sequential full-screen interpretation. |
| **J** | Charcoal | No standalone charcoal body bands. Travel With Purpose may use a dark photographic gradient; footer charcoal remains. |
| **K** | Rhythm | Use Cinematic / Editorial / Gallery modes. Do not enforce “no adjacent warm-white screens”; consistency of ground is desirable. |
| **L** | Palette share | Restore approximately 70/20/10 as a measured range. Reporting alone is insufficient; out-of-range composition fails. |
| **M** | Length | Target ≈9.9 desktop viewport heights and enforce ≤10 before delivery. The former 13-screen budget is superseded. |
| **N** | Beyond the Iconic | Keep it as an independent 55–65% image editorial moment; do not absorb it into the manifesto. |
| **O** | Final CTA | Warm-white and concise. A second full-bleed photographic close would undermine the palette and rhythm. |
| **P** | Where the brief's type bands apply | To the **desktop tokens**, spanned by the ≥1800 root scale. The `-sm` / `-md` steps sit below their band because a 390px viewport gives a 351px container and the display face clips real words above ~56px — measured, findings §24. |
| **Q** | Body and eyebrow above 1800px | **Pinned in px** (19 / 15 / 13) so they do not take the ×1.2 wide-screen zoom. No value of `--text-body` satisfies 17–19px at both steps, and reading size follows the reader rather than the viewport. Findings §25. |
| **S** | `947,300 km²` | **Ships, unrounded.** World Bank `AG.SRF.TOTL.K2` reports exactly 947,300 sq. km for 2020–2023. Surface area is also the right measure for this sentence — three of the six examples it closes over are water. The fallback `A whole country of stories.` is recorded but not used. Findings §30. |
| **T** | The manifesto's six examples | **One inline run, not six of anything.** A list, grid or card row would rebuild the template rhythm the brief objects to, in miniature. `<ul>`/`<li>` markup survives for screen readers; only the visual treatment is inline. |
| **U** | Where the 55–65% image lives | **A third `MediaTextContent.layout`, `editorial`, not a wider `split`.** Everything `split` lays out sits inside `max-w-[1280px] px-[5%]`, which caps an image at ~40% of a 1440px viewport — measured 37.5%. `editorial` leaves the container and bleeds the figure to one page edge. |
| **V** | How many chapters | ~~**Three — north, south and west.**~~ **Superseded by X on the same day.** Recorded rather than deleted: the three-tile mosaic shipped, was measured, and its geometry is what decision X's arrangement is being compared against. |
| **X** | How many chapters, finally | **Four — north, south, west and coast.** The user asked for the coast back on 2026-08-31, hours after removing it. `zanzibar-3.jpg` returns as Chapter 04, the mosaic returns to two rows of two at **8/4 · 5/7**, and the photograph ceiling returns to 14. The scrim needs no re-derivation: findings §33 solved the coast tile at 0.85 and the shipped band is 0.86. The cost is `/destinations/coast-and-islands/` re-entering `verify-phase5`'s links failure, which is why `site.ts` gains the fourth `SAFARIS` child in the same edit — its own docblock already said "these four hrefs", over a list of three. |
| **Y** | Where the journeys come from | **`kanuthadventures.com`, three of its six.** Terra's own extracted six carry no duration, and duration is the metadata this moment was specified to have since the rhythm table was written. Migration, Lemosho and the northern camping safari — the three whose photographs exist, are unused, and name the right place. Findings §36. |
| **Z** | Whether a journey card shows a price | **No.** The reference's prices belong to another operator, so on Terra's page they are a claim with no source — the §30 test, failed. Nomad, which this project has measured itself against since Phase 0, shows **no price anywhere** on its itineraries page and lets duration and region carry the card. Duration and region ship; the price does not; the one sourced season window survives inside the sentence it belongs to. |
| **W** | The chapter scrim's stops | **Pixels, stepping at `nav` (95px / 130px), not percentages.** A percentage stop scales the scrim with the tile; the overlay it serves does not scale at all, so 50% was 130px on one tile and 340px on another. Found by screenshot, not by gate. |
| **AA** | Where the three closing shapes live | **Variants on `CtaBand` and `NewsletterBand`, not new components.** Phases 5 and 6 replaced superseded components outright; these two are not superseded — `/faqs`, `/cultural` and `/terra-tanganyika` all render the photographic band, and `/components` shows it three more times. `variant` defaults to the existing shape, so every other route is untouched by a diff that rewrites the homepage's last three moments. |
| **AB** | Travel With Purpose's overlay | **brown-deep at 0.83 over a bottom band that steps 580px → 400px at `nav`.** Flat over the whole screen the derivation returns 0.85 slate / 0.81 brown-deep, at which point the photograph is gone. The band derives to 0.78 desktop and 0.77 phone; 0.83 is the worse plus this build's 0.05. **Not `ChapterMosaic`'s 0.86** — that number was solved for a 130px label band on four other photographs, and the saving here was never in the alpha but in the area: 38% of the screen instead of 100%. Findings §41. |
| **AC** | Which half of moment 9 keeps the gold | **Plan My Journey.** The rhythm table makes the closing CTA and the newsletter one moment, so two gold pills 100px apart is the one-filled-CTA rule broken inside a single moment. The newsletter's Subscribe becomes `outline-dark`, which is also the honest hierarchy: the page has been walking towards one action since the hero. |
| **AD** | The pull quote's size | **`--text-lead` below `tablet`, `--text-statement-sm` at and above it.** 36px in a 351px phone column is ~17 characters a line — the quote set as eleven lines of four words. The moment passed its own 0.6vh desktop budget at 36px; the cost only appeared in the whole-page mobile total, at 12.09vh against a 12 ceiling. |
| **AE** | Site newsletter | **Remove it everywhere in Phase 8.** The user explicitly superseded Phase 7's attached-strip decision, then clarified that no page should show the newsletter. Remove every route/component-gallery consumer, all newsletter-only contracts and content, and `NewsletterBand`; pin site-wide absence in the gates. Preserve shared form primitives still used by enquiry flows. |
| **R** | Where the copy budgets live | `HOMEPAGE_COPY_BUDGET` in `src/types/content.ts`, not in the content file being measured. Phase 8's gate reads the literals, so a budget raised to fit copy that overran it shows up as a diff instead of a green gate. |

## Errors encountered

| Error | Attempt | Resolution |
|---|---:|---|
| “Most contrast headroom” selected pure white and defeated the warmth goal | 1 | Treat contrast as a pass/fail filter, then choose W2 on warmth delivered |
| Gold-on-paper estimate was too generous | 1 | Measured 2.59:1; keep gold out of small text and use ink/slate for arrow links |
| Q6 preview merged West and Coast | 1 | Keep four distinct chapter items inside one gallery |
| First corrected plan turned four chapters and three experiences into seven consecutive full-screen photographs | 1 | Replace them with one chapter gallery and one varied three-story editorial sequence |
| First corrected plan projected 73% photography and 13.6vh | 1 | Restore palette and length as hard gates: warm-white-dominant 70/20/10 guardrails and ≤10vh desktop |
| Patch tool rejected a same-file delete/add replacement | 1 | Stage the revised plan as `task_plan.md.revised`, verify it, then replace the original |
| Phase 3 shipped without a `progress.md` entry; disk and plan diverged for a day | 1 | 2026-08-31 status pass re-ran build, lint and all 23 gates, then reconciled the plan against the working tree |
| Two gates began failing on the deleted `HeroSlider` and the superseded hero copy | 1 | Diagnosed as stale predecessor assertions, not regressions; added as explicit Phase 3 items rather than left to Phase 8 |
| The stale set was four gates, not two — `verify-phase4` and `verify-phase5` had gained hero failures **inside** an already-red gate, where the exit code hid them | 1 | Read every failing check in all eight gates rather than the gate-level exit codes, and triage each to a cause |
| `verify-phase5` was crashing, not failing: `locator.click` on a deleted slideshow dot timed out after 30s and 42 later checks never ran | 1 | Replaced the click-driven slideshow checks with observation; the gate now completes all 55 |
| The links check read the hero's working `#explore-tanzania` anchor as off-site | 1 | Resolve fragments against the page's ids — stricter than the old rule, since a dangling `#foo` now fails too |
| The compact manifesto passed every gate — 1.11vh, one photograph, 46 words — while rendering a 21:9 centre crop that removed the flamingos the copy names | 1 | `aspect-[2/1]` + `object-bottom`. Caught by screenshotting the rendered moment, which is the only instrument that can see it; findings §31 |
| A `max-h-[46vh]` cap silently clamped the declared 21:9 band to a rendered 1.34:1, so the crop was tuned against a ratio not in effect | 1 | Removed the cap; the aspect ratio decides the height alone |
| The manifesto rewrite stranded 10 assertions across 3 gates — the suite went 6 gates/10 checks → 8/20 | 1 | Rewrote all three in-phase rather than after it. Same class as Phase 3's stale-hero failures; findings §32 |
| Two of those stale checks would have passed while measuring an empty set: `0 failures` over 4 photographs where 10 were expected, and a CLS image probe reporting `0 of 0` | 1 | Kept the exact counts (`sections === 4`) rather than loosening to `>=`, and repointed the CLS probe at `[data-manifesto]`, which exists on the staged homepage — `[data-component=…]` is gallery-only |
| A third check would have passed over an empty set: `chapterImages === 4 && tiles.every(…)` is `true` for zero tiles while the outgoing grid still rendered four photographs | 1 | Tightened on the RED run, before any implementation existed — the length clause is the check |
| Every gate green over a scrim that washed half of the largest photograph on the page | 1 | Percentage gradient stops scale with the tile; the 113px overlay does not. Moved the stops to px on a `--scrim-band` that steps 95→130 at `nav`, and derived the slices from the same number. Findings §33 |
| The hero's `#explore-tanzania` CTA landed the gallery's heading behind the fixed header — unseen since Phase 3 | 1 | `scroll-mt-[60px] nav:scroll-mt-[77px]`, found by clicking the CTA in the screenshot script rather than calling `scrollIntoViewIfNeeded`. Findings §34 |
| `textContent` read `CHAPTER 01The North`, silently under-counting the 5-word overlay budget by one per tile and making `/CHAPTER\s+01\b/` unmatchable in two gates | 1 | Clone the subtree and insert a text node after every element before reading. The regex failed loudly; the budget did not. Findings §35 |
| The section heading still read `Four Tanzanias` over three tiles after decision V | 1 | Caught in the screenshot, not by a gate — no check pairs the heading's number word against the item count |
| Two of Phase 6's three named experience photographs were already spent — `natron` is the manifesto's and `udzungwa` is Beyond the Iconic's, one and two moments above | 1 | Substituted Mahale / Ruaha / Mafia — three of the manifesto's own six examples, each on an unused, place-accurate file. The plan named them before Phase 4 assigned its own; findings §37 |
| `verify-phase5` **crashed again**, on `carousel('safari itineraries')` returning null after `ItineraryCarousel` was deleted. It reported 14 failures of 50 checks and **36 never ran** | 1 | Replaced the nine paging checks with their opposite and deleted `track()`/`CAROUSELS`. Same crash-not-fail shape as findings §29, different route. The tell is the *total*, not the failures — findings §39 |
| Two of the checks that crash had skipped were about this phase's own work: the hover sample and the links check | 1 | Both fixed on their merits once they ran. The card's hover moved its photograph and its arrow and left the anchor inert, which the gate was right to reject |
| `imageShare >= 0.25` measured **24.8%** and the tempting fix was an 8px gap change | 1 | The threshold was measuring the shared container's width, not the property. Replaced with "the photograph spans its card" and "a card is ≥30% of the row" — 357/357px and 31.5%. Findings §40 |
| The journey badge's scrim ramped from 0.86 to 40% by 120px while the badge's far corner sits at 84px, and washed a quarter of the card to serve a 60x60 label | 1 | Flat 0.86 to 95px of radius, clear by 170 — the mosaic's shape on a radial. Decision W's mistake repeated one phase later, and again invisible to four green gates and obvious in a screenshot |
| Phase 7's own RED run reported `destinations:4` for "no moment carries more than one filled CTA" | 1 | The gate was wrong, not the page: a chapter tile is an anchor over `bg-ink`, and the ground test read it as a filled button. Excluded anchors containing an `img` — a CTA never carries a photograph and a gallery tile always does |
| The same RED run failed the newsletter form check on the **staged** route only, at `0 email fields` | 1 | `input[type="email"]` pinned a type the fixture deliberately gets wrong — decision F's "name field collecting email addresses". Counted `input` instead; `verify-phase5` pins the type where it is a defect rather than a fixture |
| "The close adds no photographs" stayed red at 3 after the rewrite | 1 | The three were the accreditation logos. The budget counts **photographs**; the check counted `<img>`. Narrowed to `.jpg`, which is the same distinction `verify-homepage-assets` already relies on when it asserts each intake file is a JPEG |
| `verify-phase4` reported the section order missing `trusted & recognised` | 1 | `label-ui` sets `text-transform: uppercase`, and every other eyebrow on the page is already uppercase **in the content layer** so the class had never changed a rendered string before. This one is title case, and the gate reads `innerText`. Decision F is about not silently rewriting the user's wording; a CSS transform is a quieter way of doing it. `text-small` instead |
| The new `kilimanjaroAscent` alt failed the manifest cross-check | 1 | Written from the photograph rather than copied from `public-assets.json`. The manifest's alt is the one `verify-phase4` requires, and it is also better — it names the porters, which is the reason the file was chosen |
| Every Phase 7 moment passed its own budget and the **mobile page** was 12.09vh against a 12 ceiling | 1 | Found by measuring the whole page rather than the moments, which is the only instrument that could see it — the 36px pull quote cost 806px at 390px wide while passing its own 0.6vh desktop budget. Stepped to `--text-lead` below `tablet` on measure; 11.58vh |
| The quote's leading at and above `tablet` was inherited from the smaller step | 1 | `--text-statement-sm` pairs no line-height of its own, so a 36px quote was leading on a 22px token's ratio. It looked right and was an accident; `leading-[1.25]` states it |
| The heading/count pairing bit a second time: `Three Tanzanias` had to become `Four` in `home.ts`, the fixture **and** `verify-phase4`'s section-order needle | 1 | Still nothing pairs them automatically. The `verify-phase4` needle is the closest thing — it fails if the heading moves without the content |
| Combined planning patch missed the exact findings tail context | 1 | Split the updates by file and reapplied against each file's actual final lines; no partial change was made |
| Sandboxed newsletter-absence gate could not bind `127.0.0.1:3228` (`EPERM`) | 1 | Re-ran the exact gate with localhost binding permission; it passed all 20 checks |
