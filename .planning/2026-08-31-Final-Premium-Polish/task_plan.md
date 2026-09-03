# Terra Tanganyika Homepage — Final Premium Polish Implementation Plan

> **For agentic workers:** Execute this plan phase by phase.
> Do not redesign the homepage architecture again.
> The current composition is approved; this pass is for scale, hierarchy,
> spacing, image treatment, CTA restraint, and final visual consistency.
>
> Keep progress in `progress.md` and research/visual findings in `findings.md`.

---

## Goal

Take the current Terra Tanganyika homepage from a good editorial layout to a
premium, confident Tanzania travel experience.

The page must feel:

- cinematic where emotion matters;
- editorial where storytelling matters;
- restrained where trust/proof matters;
- spacious without feeling empty;
- photographic without becoming a slideshow;
- premium without copying Nomad Tanzania.

The central brand idea remains:

**Tanzania. The Whole Book.**

Supported by:

**Travel With Purpose**

with:

**Save the Mountains and Their Cultural Heritage**

as the named initiative.

---

## Governing design principle

> Every screen should have one dominant idea.
> Use fewer words, but give the important words more visual authority.
> Use larger photographs, but do not turn the page into a sequence of full-screen
> images.
> Warm off-white remains the visual ground.
> Gold is an accent and primary-action colour, not decoration.

The current homepage architecture remains:

1. Hero
2. Tanzania is Beyond
3. Beyond the Iconic
4. Four Tanzanias
5. Three Experiences
6. Three Journeys
7. Why Terra Tanganyika
8. Travel With Purpose
9. Traveller proof
10. Recognition
11. Final Plan My Journey CTA
12. Footer

---

## Current Phase

**Phase 9 is complete, and the plan is finished.** All ten phases (0–9) report
complete. The homepage is verified whole, at four widths, by 20 passing gates and
by eye.

**The one new instrument is `verify-homepage-final` — 40 checks**, holding
exactly the 9A/9B/9D/9E/9F items no existing gate made. Where a claim was already
owned elsewhere it is not repeated; each block names the neighbouring gate, so
the division stays legible rather than drifting into a second copy that rots.

⚠ **Its first run failed 5 of 39, and all five were the gate's own.** The story
selector named an attribute that does not exist; the intro was compared to the
full-bleed section when decision AI names the *experience container*, which it
matches exactly; and the four chapter tiles were called gold CTAs when they are
`bg-ink` backing plates — the predicate keyed on paint where 9D's claim is hue.

⚠ **A sixth check passed for the wrong reason and nearly survived.**
`querySelector('p')` returns the `EXPERIENCES` eyebrow, so "the prose keeps a
readable measure" measured a one-word label and reported green. It fell out only
because the four failures beside it forced the paragraph to be looked at
directly. **A green check is not evidence that the right thing was measured** —
the most expensive lesson of this phase, and the cheapest to forget.

**`verify-navigation` was crashing, not failing, and the crash was this plan's.**
`item.cta.href` on an experience item that has had no `cta` since Phase 7 — the
destination half of that very expression had been corrected, with a comment
explaining precisely this, and the half beside it was missed. **20 checks below
the throw had never run, for three phases.** It now completes at 8.

| | before | after |
|---|---|---|
| gates passing | 18 | **20** |
| `verify-navigation` | throws at check 5 | **completes, 8 checks** |
| isolated review shots | 3 moments × 4 widths | **9 moments × 4 widths + closing + footer** |
| `baseline.json` | stale since Phase 0 | **re-derived, Phase 0 preserved** |
| horizontal overflow, 4 widths | 0 | **0** |
| page height, 1440 → 1800 | 8731 → 9800 | **8834 → 10285** |
| unchecked Phase 9 items | 76 | **0** |

**The page grew while losing a section, and that is the wide-screen work.**
`destinations` +139/+344px and `experiences` +256/+570px at 1440/1800 — decisions
AH and AI doing what they were written for. `hero`, `beyond-iconic` and
`travel-purpose` are unchanged to the pixel, which is decision AE holding.

⚠ **Six gates still fail, and they are one defect in one file that is not this
plan's.** `src/content/site.ts` holds the pre-redesign menu where every gate
expects the approved one. It belongs to the global navigation redesign sharing
this branch; this plan's non-goals exclude the navigation architecture. §14.1.

---

## Next Step

**Nothing in this plan.** Phases 0–9 are complete and the homepage is delivered.

The single next action belongs to the **global navigation redesign** plan on this
branch: bring `src/content/site.ts` to the approved menu — `DESTINATIONS`,
`EXPERIENCES` and the `Northern Tanzania` label set — which should turn
`verify-navigation`, `verify-phase4`, `-5`, `-7`, `-9` and `-10` green together.

⚠ **Re-run all six afterwards rather than trusting the count.** Until Phase 9,
four of `verify-navigation`'s eight checks had never executed at all, so its
history of "4 failures" was never a measurement.

# Non-goals

This pass does **not** include:

- rebuilding the homepage from scratch;
- changing the global navigation architecture;
- building destination detail pages;
- building experience detail pages;
- rebuilding the Save the Mountains deep page;
- adding a hero carousel;
- adding more homepage sections;
- adding more destinations or journeys;
- adding a newsletter;
- inventing customer testimonials;
- changing the Terra Tanganyika colour identity;
- using generic stock photography where a place-specific image is required.

---

# What “done” means

- The homepage architecture remains unchanged.
- Section headings have enough visual authority at desktop width.
- Important editorial headings render approximately **48–64px desktop**.
- Hero headline renders approximately **72–96px desktop**.
- Body copy remains approximately **17–19px**.
- Eyebrows remain approximately **11–13px uppercase**.
- Photography is larger than the current implementation where required.
- No major photograph looks like a small card floating in empty space.
- Four Tanzanias becomes one substantial visual destination mosaic.
- Experience stories remain editorial and asymmetric.
- Journeys remain exactly three.
- Reasons remain exactly three.
- Travel With Purpose remains the only major dark cinematic body moment.
- Gold-filled buttons are used sparingly.
- No placeholder or fabricated review appears in production.
- Recognition logos remain visually secondary.
- The final CTA feels like a strong ending rather than another content section.
- Desktop and mobile screenshots show clear visual hierarchy at first glance.

---

# Approved visual rhythm

| # | Moment | Mode | Dominant idea |
|---|---|---|---|
| 1 | Hero | Cinematic | Tanzania. The Whole Book. |
| 2 | Manifesto | Editorial statement | Tanzania is beyond. |
| 3 | Beyond the Iconic | Editorial | The familiar icons are only the beginning |
| 4 | Four Tanzanias | Gallery | North / South / West / Coast |
| 5 | Experiences | Editorial | Three uncommon ways to meet Tanzania |
| 6 | Journeys | Gallery | Three ways to begin |
| 7 | Why Terra | Editorial strip | Why travel with Terra |
| 8 | Travel With Purpose | Cinematic | Save the Mountains |
| 9 | Reviews + recognition | Editorial close | Trust |
| 10 | Plan My Journey | Editorial close | Start a conversation |

The middle of the page should continue to read:

**Editorial → Gallery → Editorial → Gallery → Cinematic**

No slideshow-like sequence should return.

---

# Phase 0: Current-page visual baseline

**Status:** complete

- [x] Capture full-page screenshots at:
  - 390px
  - 768px
  - 1440px
  - 1800px
- [x] Record current rendered height of each homepage moment.
- [x] Record current heading sizes.
- [x] Record current image dimensions and image/container ratios.
- [x] Identify all gold-filled buttons.
- [x] Identify all text-arrow actions.
- [x] Record sections where whitespace exceeds the visual importance of the content.
- [x] Record any section whose image appears visually smaller than its copy block.
- [x] Confirm there are no unexpected grey background bands.
- [x] Confirm no duplicate photography appears within neighbouring moments.

Evidence: `findings.md` §2 (the measured record), §3 (weaknesses W1–W9), §4
(what is already correct), §5 (decision points D-1…D-4).
Artefacts: `assets/baseline-{390,768,1440,1800}.png`, `assets/baseline.json`.
Instruments: `scripts/measure-baseline.mjs`, `scripts/report-baseline.mjs`.

### Gate

`findings.md` must identify the actual visual weaknesses before CSS/component
changes begin.

Do not solve visual problems by guessing at new global values.

---

# Phase 1: Typography and spacing hierarchy

**Status:** complete  
**Depends on:** Phase 0

The current layout is structurally correct but some important statements are
still visually undersized.

Evidence: `findings.md` §6. Artefacts: `assets/type-rhythm.json`,
`assets/phase1-{390,768,1440,1800}.png`.
Instrument: `scripts/measure-type-rhythm.mjs`.

## The ladder, after this phase

Measured, all four widths, ink on the built export:

| width | hero | display | h2 | statement | body | eyebrow |
|---|---:|---:|---:|---:|---:|---:|
| 390 | 52 | 48 | 40 | 44 | 18 | 12 |
| 768 | 60 | 52 | 40 | 44 | 18 | 12 |
| 1440 | **72** | **64** | **52** | **44** | 18 | 12 |
| 1800 | 86.4 | 76.8 | 62.4 | 52.8 | 19 | 13 |

Strictly descending at every width. It was not before: the hero tied with the
manifesto at 1440 and 1800 and lost to it at 390 and 768.

## Type targets

- [x] Hero:
  - desktop target: **72–96px** — 72 at 1440, 86.4 at 1800.
  - mobile readable without awkward single-word wrapping — 52px, two lines,
    0px overflow measured against its own container at 390.
- [x] Major section headings:
  - desktop target: **48–64px** — six at 52, and the manifesto brought from 72
    into the band at 64. The two still outside it are owned elsewhere:
    `reasons` at 24 (D-1, Phase 6A) and the `reviews` placeholder at 24 (W1,
    Phase 7A).
- [x] Editorial statements:
  - desktop target: **40–56px** — 44 at 1440, 52.8 at 1800. Already in band;
    W9 withdrawn.
- [x] Body:
  - **17–19px** — 18, and 19 above 1800.
- [x] Eyebrows:
  - **11–13px uppercase** — 12, and 13 above 1800.
- [x] Keep the script typeface as accent only — one run, on
  `Preserve the Stories.`; the typography gate holds the smallest script run at
  28px and rejects an all-script heading.

## Priority headings

Specifically re-check:

- `Tanzania. The Whole Book.`
- `Tanzania is beyond.`
- `Two places, and then the rest of it`
- `Four Tanzanias, and they are not alike`
- `Three that ask more of you`
- `Three ways to start`
- `Three reasons, and none of them is the price`
- `Save the Mountains.`
- `Tell us where you want to wake up.`

- [x] Increase heading scale only where hierarchy requires it — **no heading was
  enlarged.** The one hierarchy defect was fixed by bringing the oversized
  heading down, which is the same correction and costs the page no height.
- [x] Do not globally enlarge every heading — no shared token's value changed.
- [x] Tighten excessive gaps between eyebrow → heading → body — **measured, no
  violation.** 12–18px eyebrow → heading and 18–46px heading → body across
  every moment; nothing to act on. §6.3.
- [x] Keep more generous gaps between major homepage moments — `trust → plan`
  raised from 69px to 93px at 1440. The other three closing boundaries are
  correct as they are or belong to Phase 7A. §6.2.
- [x] Check line length — 39–84 characters; the two widest (`experiences` intro
  84ch, `plan` body 83ch) are single blocks under their own heading, not running
  prose.
- [x] Avoid headings breaking into visually weak 4–5 line stacks on desktop —
  worst at 1440 is two lines; worst at 390 is three.

### Gate — passed

At 1440px, every primary homepage idea should be identifiable within approximately
one second of looking at its section.

- **Heading clipping: none.** 0 clipping runs at all four widths, measured as
  text ink against its own container rather than as document width.
- **Horizontal scrolling: none.** 0px overflow at all four widths.
- **Type collision: none.** The ladder descends strictly at every width. The one
  collision the fix could have introduced — `--text-display-sm` meeting
  `--text-statement` at 44px inside the manifesto — is why that token is 48px
  and not 44.
- **Identifiable at a glance:** `assets/phase1-1440.png` against
  `assets/baseline-1440.png`. The hero now leads the manifesto by 8px at 1440
  and by 4px at 390, where it previously lost by 20px.

⚠ The full-page screenshots render the sticky header at its scroll offset, so it
appears part-way down the page over the manifesto. That is a capture artefact of
`fullPage`, not a layout defect.

---

# Phase 2: Hero final polish

**Status:** complete  
**Depends on:** Phase 1

The hero concept is approved.

Approved content:

**Eyebrow**
`TERRA TANGANYIKA`

**Headline**
`Tanzania. The Whole Book.`

**Supporting line**
`Serengeti and Zanzibar are just the beginning.`

Evidence: `findings.md` §7. Artefacts: `assets/hero.json`,
`assets/hero-{rest,scrolled}-{390,768,1440,1800}.png`,
`assets/hero-crop-{390,768,1440,1800}.jpg`.
Instrument: `scripts/measure-hero.mjs`.

One shipped change: `object-cover` → `object-cover object-[30%_center]` on the
hero image. Nothing else on the page moved.

## Actions

- [x] Keep exactly one hero photograph — one `<img>`, no carousel returned.
- [x] Keep the giraffe hero if its full-resolution source is visually strong —
  kept. 1920×1080, exact 16:9, and both giraffes read whole at 1440 and 1800.
  Its weakness was never resolution; it was the crop.
- [x] Re-check focal-point crop at all four breakpoints — **the one real defect,
  and a severe one.** At the default centre position a 390px phone showed 26% of
  the frame, landing *between* the two giraffes: both heads outside the window,
  a headless torso on screen. Fixed with `object-[30%_center]`. §7.1, W10.
- [x] Ensure giraffes are not obscured by navigation or text — 0% of the subject
  falls under the header at any width, before or after the recrop; after it, the
  left giraffe's head is 100% visible at every width and clear of the copy.
- [x] Increase headline authority where space permits — **withdrawn** (D-5). No
  violation: 72px sits inside the plan's own 72–96px band, and every display
  token sits at its band floor by design with the ≥1800 root zoom spanning the
  band. §7.6.
- [x] Keep exactly two actions — two, measured.
- [x] `EXPLORE TANZANIA` remains the gold primary — filled `rgb(217, 162, 26)`,
  classified by computed fill rather than by `variant`.
- [x] `PLAN MY JOURNEY` continues as restrained text-arrow — `rgba(0, 0, 0, 0)`.
- [x] Remove any unnecessary miniature labels near the CTA group — none exist;
  the only small run in the block is the eyebrow, above the `h1`.
- [x] Re-check hero overlay/scrim after final crop — **re-derived, unchanged.**
  `derive-scrim.mjs` could not crop horizontally and had been solving the hero
  over all 1920 columns; taught to take a measured window, it reports 0.61 for
  the header band and 0.50–0.51 for the copy band at every width. The shipped
  0.66/0.62 gradient clears all six. §7.2.
- [x] Header must visually disappear into the hero rather than form a heavy bar —
  **already satisfied; Phase 1's observation withdrawn.** At scroll 0 the header
  measures `rgba(0, 0, 0, 0)` with no shadow at all four widths. The bar is the
  scrolled state, and it is what keeps the nav legible once the scrim moves off
  under it. Phase 1 read a `fullPage` capture artefact. §7.3.

### Gate — passed

Hero must communicate Tanzania, premium travel and Whole Book positioning before
the visitor reads any body copy.

- **Tanzania:** now true at every width. It was not true at 390 or 768 before
  this phase — an unidentifiable patterned torso communicates nothing, and the
  phone is where it failed hardest.
- **Premium travel:** one photograph, no motion, one gold action, generous
  measure. Unchanged and already correct.
- **Whole Book positioning:** the `h1` leads the page at every width, which is
  Phase 1's F1 fix holding.
- **Exactly one gold-filled hero action:** measured, not read off a class name.

⚠ Screenshots for this gate are **viewport captures at scroll 0**, not
`fullPage`. `fullPage` scrolls in order to stitch, which latches the sticky
header — it cannot be used to judge a fixed element or an `h-screen` section.

---

# Phase 3: Manifesto + Beyond the Iconic refinement

**Status:** complete  
**Depends on:** Phase 1

Twelve items. **One real defect (W11), ten already satisfied, one re-derived to
no headroom and withdrawn by the user (D-6).** Measured by `scripts/measure-editorial.mjs` →
`assets/editorial.json`; the pre-change state is kept at
`assets/editorial-before.json`. `findings.md` §8.

---

## 3A — Tanzania is Beyond

Keep this section compact.

Recommended content shape:

### Tanzania is beyond.

Snow on Kilimanjaro. Flamingos on Lake Natron. Chimpanzees on Lake Tanganyika.
Wild Ruaha, flower-filled Kitulo and whale sharks in Mafia.

[Large Lake Natron photograph]

### 947,300 km² of stories.

Come for the safari. Stay for everything else.

### Actions

- [x] Keep one photograph only — one `img` in the section at every width.
- [x] Let the Natron image occupy more visual width than the body copy — **W11,
  and the one shipped change of this phase.** The figure was `w-[90%]` and the
  copy is `max-w-[1280px] px-[5%]`; a percentage padding resolves against the
  *section*, so below 1280px those are the same expression and the ratio was
  **exactly 1.000** at 390 and 768. Full-bleed below `tablet` brings it to
  **1.111**, which is the ratio Beyond the Iconic already used in its collapsed
  state. 1440 and 1800 do not move. §8.1.
- [x] Keep the flamingos visible in the crop — all four bird bands **100%
  visible at all four widths**, the union at 44.9% of the rendered frame height.
  ⚠ The airborne bird has **12 source pixels** of headroom above the crop; it is
  the first subject any ratio or anchor change would lose, and the only one that
  would go alone. §8.2.
- [x] Remove unnecessary explanation — 41 words against a budget of 65. Nothing
  here is what "unnecessary" describes. §8.3.
- [x] Give `947,300 km² of stories.` stronger scale — **re-derived; withdrawn by
  the user (D-6), no change.** 44px is in the 40–56 band, and the
  ×1.2 root zoom at ≥1800 caps the desktop token at 46.67, so the largest
  in-band raise is +4.5%. What the measurement did surface is that the statement
  sets in the **body sans** under a **display serif** lead — a design decision,
  not a defect repair, and the user closed it without acting. §8.4.
- [x] Keep supporting line substantially smaller than the statement — 18/44 =
  **0.41**. §8.3.
- [x] Avoid turning the examples into cards, columns or chips — `display: block`,
  no grid template, no per-item fill/border/radius/shadow, one x-origin at 390.
  §8.3.

---

## 3B — Beyond the Iconic

The current asymmetric structure is approved.

- [x] Preserve approximately **55–65% image share** on desktop — **60.0%** at
  both 1440 and 1800.
- [x] Increase image vertical presence slightly if the current composition feels
  too shallow — **it does not.** 576px at 1440 and 720px at 1800 is 80% / 80.6%
  of the moment and 64% / 72% of the viewport. No change.
- [x] Let the image approach/bleed toward the page edge — gap **0px** to the
  left edge at every width, and to both edges below `tablet`.
- [x] Keep the copy column concise — 27–54ch.
- [x] Keep only one text-arrow CTA — exactly one, classified by computed fill
  rather than by its `variant` string.

Current heading may remain:

`Two places, and then the rest of it`

Alternative, only if copy approval allows:

`Two icons. And then the rest of Tanzania.`

Do not change this heading automatically during the visual pass.
**It was not changed.**

### Gate — passed

Manifesto and Beyond the Iconic must remain visually distinct:

- manifesto = declarative;
- Beyond the Iconic = explanatory.

Neither should look like a normal card.

- **Not a card, measured.** Both sections compute to the page ground with own
  fill `false`, no border, no radius, no shadow, at all four widths — as does
  every structural child. The only radius in either moment is the manifesto
  figure's 6px, on a photograph with nothing behind it, and it now applies from
  769px up only.
- **Distinct, and the numbers say how.** Manifesto: stacked full-width blocks,
  64px serif lead, 44px statement, **no action at all**. Beyond the Iconic:
  an `864px 576px` asymmetric grid, 52px heading, two paragraphs, **exactly one**
  text-arrow. §8.6.

⚠ The section captures hide the fixed header with `display: none`.
`visibility: hidden` **does not work** — a fixed element keeps its compositing
layer in an element screenshot even with computed `visibility: hidden` on itself
and its children. Third instance in this plan of *the capture not showing the
state the code set*. §8.7.

---

# Phase 4: Four Tanzanias — destination mosaic

**Status:** complete
**Depends on:** Phases 1–3

Twelve items. **Two shipped changes, eight already satisfied, two reported as
defects by an instrument bug rather than by the page.** Measured by
`scripts/measure-mosaic.mjs` → `assets/mosaic.json`; the pre-change state is kept
at `assets/mosaic-before.json`. `findings.md` §9.

## Approved content

- CHAPTER 01 — The North
- CHAPTER 02 — The South
- CHAPTER 03 — The West
- CHAPTER 04 — The Coast

## Actions

- [x] Increase the mosaic's total desktop footprint approximately **35–50%
  visually** — **+46.0% at 1440**, inside the band, and **+107.7% at 1800**.
  The two shipped changes and the decision behind them are below. §9.9.
- [x] Preserve one asymmetric composition — four spans, four areas, and the tile
  aspects preserved **to three decimal places** (north 1.863 → 1.858 at 1440).
  §9.9.
- [x] Keep The North as the dominant tile — largest at every width; **1.78×** the
  next largest at 1440 and 1800, against the 1.5× `verify-homepage-journey`
  asserts. §9.2.
- [x] Do not use four equal cards — area spread **98%** of the mean. Four equal
  cards is 0%. §9.2.
- [x] Overlay only: chapter number; region name — exactly **2 runs, 4 words** per
  tile, all sixteen tile-widths. §9.2.
- [x] Do not add paragraph descriptions to tiles — `paragraphsBeyondLabel` **0**
  everywhere. §9.2.
- [x] Do not add yellow buttons inside tiles — **0 gold actions**. ⚠ The first
  run reported "filled actions 4": the tile's `<a>` carries `bg-ink`, the
  placeholder ground the photograph loads over, so it computes as filled while
  painting nothing. The item names a **colour**, and the classifier had been
  asking about fill. §9.1.
- [x] Ensure all four photographs have compatible contrast treatment — identical
  scrim on all four; the spread is the photographs, not the treatment. Every run
  clears its floor at every width, the 12px label included (**10.76** worst
  against 9.22). §9.3, re-measured after the change in §9.10.
- [x] Ensure every tile has visible keyboard focus — reached by **Tab**, all four
  at all four widths, `matches(':focus-visible')` **true** in all sixteen, ring
  `2px solid ink` at 4px offset. ⚠ The first run reported all four **missing**;
  the walk had started past the mosaic. §9.1.
- [x] Make the mosaic visually important enough to balance its surrounding
  whitespace — the gallery is **71%** of its section at 1440 (was 67%) and
  **70.6%** at 1800 (was 63.1%), and it is now the widest photographic element on
  the page rather than 500px narrower than the figure above it. §9.4, §9.9.
- [x] On mobile, preserve hierarchy rather than simply stacking four identical
  full-width cards — **not four identical cards**: three tile shapes at 390/768,
  four at `nav`+. ⚠ The South and The West *are* the same tile below `nav`, so
  the phone has three levels of hierarchy and the desktop four. Recorded and not
  changed — the item's failure shape is not what ships, and the phone
  arrangement is a composition change this pass is a non-goal for. §9.7, §9.11.

### The two shipped changes

Both in `src/components/ChapterMosaic.tsx`, plus one number in a gate.

1. **The container stops shrinking.** `mx-auto max-w-[1280px] px-[5%]` →
   `mx-auto w-[90%] max-w-[1280px] nav:w-[95%] nav:max-w-[1600px]`. The old rule
   capped the box at 1280 while the percentage padding kept resolving against the
   **viewport**, so content width *narrowed* as the screen widened — 1136px at
   1440, **1100px** at 1800. That is W11's percentage-padding trap with the
   opposite consequence, and it made the mosaic **the only photographic moment on
   the page that got smaller on a bigger screen** (0.57 → 0.40 screenfuls).
   Raised as **W12**. §9.4.
2. **The gallery states a ratio, not a height.** `nav:h-[680px]` →
   `nav:aspect-[1136/680]` — exactly the shape the literal produced at 1440, so
   the approved composition scales instead of letterboxing.

**Decision D-7, closed by the user: Option 2.** Phase 4's 35–50% target and the
shipped `verify-homepage-journey` assertion *"the chapter gallery is at most
1.2vh on desktop"* could not both hold — 1.2vh left the gallery **66px** of
height headroom at 1440. The budget moved to **1.5vh**, the number the manifesto
already carries and the moment the mosaic had to overtake. Three options priced
in §9.6; the moment now measures 1.28vh at 1440 and 1.36vh at 1800, with margin.

⚠ Below a 1280px viewport the container swap is arithmetically a **no-op** —
390 is byte-identical, 768 differs by 1px on two tiles from sub-pixel rounding.

### Target impression

The visitor should feel:

> "Tanzania contains four different worlds."

not:

> "Here are four links."

### Gate — passed

The mosaic must be one of the three strongest visual moments on the page.

⚠ **"Strongest" is not a measurement, so the phase defined it and recorded the
denominator.** `mosaic.json` ranks all eleven moments two ways at every width —
by photographic mass (rendered image area ÷ one viewport) and by rendered height
— because they disagree and the disagreement is informative.

| Rank of `destinations` by photographic mass | 390 | 768 | 1440 | 1800 |
|---|---:|---:|---:|---:|
| before | 3rd | 1st | **4th** | **5th** |
| after | 3rd | 1st | **3rd** | **3rd** |

`hero` and `travel-purpose` are 1.00 screenfuls by construction — both are
full-viewport photographs and the plan's own rhythm names them the two cinematic
moments — so the gate is a contest for **third**, and third was held by
`manifesto`. It is now held by the mosaic at every width. By rendered height the
moment was already 3rd everywhere and still is. §9.5, §9.9.

# Phase 5: Experiences + Journeys

**Status:** complete  
**Depends on:** Phase 4

---

## 5A — Three experiences

Keep exactly three.

Current editorial pattern is approved:

image / text  
text / image  
image / text

Priority:

1. Mahale
2. Ruaha
3. Mafia

- [x] Increase image scale.
- [x] Make Mahale the visual anchor of the sequence.
- [x] Target approximately 60/40 or similarly asymmetric compositions.
- [x] Preserve different image/text relationships between stories.
- [x] Avoid identical card dimensions.
- [x] Keep one sentence of body copy.
- [x] Use location eyebrow + editorial title.
- [x] Keep titles with curiosity and personality.

Examples already heading in the correct direction:

`Chimpanzees, on foot.`

`Wild, and almost empty.`

`The reef the mainland forgot.`

- [x] Keep only one `DISCOVER ALL EXPERIENCES →` action after the complete sequence.

### Gate

The section must feel like three magazine features, not three tourism products.

---

## 5B — Three journeys

Keep exactly three.

Current heading:

`Three ways to start`

is approved.

- [x] Increase journey photography.
- [x] Reduce visual density of metadata.
- [x] Remove unnecessary labels.
- [x] Use:
  - duration;
  - region;
  - title;
  - one sentence;
  - text-arrow action.
- [x] No price.
- [x] No repeated gold CTA pills.
- [x] Cards may align as three columns but should have generous image presence.
- [x] Preserve sufficient whitespace between journeys.

Suggested item hierarchy:

`10 DAYS · NORTH`

### Journey title

One short sentence.

`Explore journey →`

### Gate

Journeys may look like cards, but must look more like editorial travel stories
than ecommerce products.

---

# Phase 6: Why Terra + Travel With Purpose

**Status:** complete — 15 of 15 items; **D-1 and D-9 both closed**  
**Depends on:** Phase 5

Evidence: `findings.md` §11. Artefacts: `assets/purpose-before.json`,
`assets/purpose-w11.json`, `assets/purpose-6b-gradient.json`,
`assets/purpose-{reasons,travel-purpose}-{390,768,1440,1800}.png`.
Instrument: `scripts/measure-purpose.mjs`.

---

## 6A — Why Terra Tanganyika

Current heading:

`Three reasons, and none of them is the price`

is approved.

The section currently lacks enough visual authority.

Keep three principles:

### Local, deeply.

People who understand Tanzania beyond the obvious.

### Built around you.

No two journeys need to tell the same story.

### Travel with purpose.

Travel that respects the landscapes, communities and heritage that make Tanzania
extraordinary.

### Actions

- [x] Increase principle-heading size. `text-body` → `text-h3`: 18 → 24px at
      1440, 19 → 28.8 at 1800. `title/body` **1.00 → 1.33** (1.52 at 1800) —
      they were their own body's size at every width. §11.4.
- [x] Increase horizontal/vertical spacing. `py-8/10` → `py-10/12`, `pt-5` →
      `pt-6`, `pb-5` → `pb-6`, `gap-6/10` → `gap-8/10/nav:12`. Column gap 40 →
      48 at 1440. Tuned against the budgets rather than chosen — a larger set
      was measured first and cost more than the pair budget had at 1800. §11.4.
- [x] Use subtle separators if needed. **Not needed, measured:** the column gap
      is a 13% channel at 1440 and the existing top hairline is 1.33:1 against
      linen. A rule per column is the first of the four card properties this
      strip is forbidden. §11.4.
- [x] Do not add decorative icons. Zero marks and zero non-empty pseudo-element
      content, enumerated rather than looked up. §11.1.
- [x] Do not turn the three principles into boxed cards. Zero of three, tested
      on fill, border, radius and shadow separately. §11.1.
- [x] Keep this as a supporting editorial strip beneath journeys. `gapAbove` 0px,
      same ground above and below, 44.6% of the journeys' height. §11.1.
- [x] **Not on the checklist:** W11's fourth occurrence repaired. Content width
      1136 → 1368 at 1440 and 1100 → **1600** at 1800, which is what paid for
      the two items above. It had already broken the 0.35vh strip cap at 1800
      (382 of 350), live and invisible to a gate that runs at 1440. §11.3.

### Gate

The section must be readable and meaningful without competing with the destination
or experience photography.

---

## 6B — Travel With Purpose

This remains the only major dark cinematic homepage moment.

Approved hierarchy:

**TRAVEL WITH PURPOSE**

# Save the Mountains.

**Preserve Their Cultural Heritage.**

Short evidence-bounded copy.

`DISCOVER THE INITIATIVE →`

### Actions

- [x] Keep one Kilimanjaro photograph. One `img`, `kilimanjaro-ascent.jpg`. §11.1.
- [x] Keep the cinematic full-width treatment. 1.00vh and 100% of the viewport
      width at all four widths, image fills 100% of the section, **2nd on the
      page by photographic mass**. §11.1.
- [x] Reduce overlay copy to approximately 2–3 short lines. **D-9, closed with
      option 2:** 38 words → 25. Body lines **5 → 3 at every desktop width** and
      7 → 5 at 390. The evidence bound stayed; `for the region`, `World Heritage
      site` and the possessive went. All three Travel With Purpose contract
      checks still pass. §11.7.1.
- [x] Remove secondary explanations that belong on the deep page. Already done by
      the 103 → 46 word cut; the run inventory shows eyebrow, heading, two body
      paragraphs and one action, and nothing else. §11.1.
- [x] Keep exactly one text-arrow action. One action, `kind: text-arrow`, zero
      filled and zero gold — asked both ways. §11.1.
- [x] Re-check the gradient so it supports text without muddying the whole
      photograph. **The band was wrong in both directions at once** and at 390
      could not fit in the frame at all. Re-anchored to the block it serves.
      Light removed: 46.8 → **40.6%** at 1440, 56.6 → **51.1%** at 768. §11.5–6.
- [x] Maintain strong mountain visibility. Top third now **untouched at 768,
      1440 and 1800** (768 was −5.6%). ⚠ 390 is −40.9% and capped by D-9 — the
      copy block is 60% of the phone frame. §11.6.
- [x] Do not imply community photography/activity that the image does not show.
      Probed on the rendered text; no first-person community activity. §11.1.
- [x] Preserve all existing evidence/credibility rules. R1, R3 and both partners
      present; all three forbidden patterns absent. §11.1.

### Gate

Travel With Purpose should feel like the beginning of another story, not a CSR
banner and not a sales block.

---

# Phase 7: Wide-screen composition corrections

**Status:** complete — 3 sub-phases, 3 decisions (AE, AF, AG), 1 gate corrected

⚠ **Only one of the three named defects was the one that was actually there.**
7A's bleed was already correct at every width — figure left `0`, 60.0vw, in the
55–65 band, with no wrapper painting a band beside it — and eleven of its
fourteen actions arrived satisfied. Its real defect was on the *copy* side, where
`pr-[5vw]` agreed with nothing and changed sign between the two widths: **−36px
inside the grid at 1440, +10px outside it at 1800**. 7B's composition was
entirely correct (2 rows, 4 distinct areas, dominance 1.8, x-origin delta 0) and
only its *cap* was wrong. 7C's introduction was already a sibling of the story
list in the DOM — a structural check passed at every width while the defect was
plainly visible on screen.

**W11's fifth occurrence, wearing the cap instead of the padding.** D-7 replaced
`max-w-[1280px] px-[5%]` with `nav:w-[95%] nav:max-w-[1600px]` in four
components; that fixed the *mechanism* and left the *number* too small. 95% of
1800 is 1710, so the 1600 cap binds from 1685px up and the share falls again —
**95% → 88.9%** across the four grid moments, against a 92–96% target. Raised to
**1824** (decision AE), where two independent constraints agree: 95% of 1920, and
the cap at which the widest story-copy column reaches 68.6ch, inside the 55–75ch
band (2000 would leave it at 75.4).

| | 1440 | 1800 |
|---|---:|---:|
| destinations / experiences / itineraries / reasons | 95% → **95%** | 88.9% → **95%** |
| beyond-iconic copy ink vs grid right edge | −36px → **0** | +10px → **0** |
| experiences intro as share of its container | 55.6% → **100%** | 47.5% → **100%** |
| experiences heading | 760px → **1368** | 760px, 2 lines → **1710, 1 line** |
| intro→story-1 gap vs story→story gap | 48 vs 64 → **72 vs 64** | 58 vs 77 → **86 vs 77** |

**The class list is now one constant.** `EDITORIAL_CONTAINER` in
`src/lib/section.ts`, because a cap that has to move for four components at once
is a value, not an idiom — a per-section cap staggers adjacent moments' left
edges by 55px at 1800.

**The hero is unchanged and now measured to be.** Its fingerprint — five copy
strings, both action labels, the photograph's file and resolved cover window,
section height, copy block box — is byte-identical before and after at all four
widths. `verify-homepage-contract` moved to the approved `Remarkable Safaris`
copy, which the Phase 7 guardrail directs explicitly.

⚠ **The instrument lost two runs to its own faults, both the same shape**: it
measured **border boxes** where the question was about ink. The copy column's
border-box right edge is always the viewport width (the gutter is padding), so
the first run reported the paddings as misalignment; and the intro wrapper's
bottom edge is its own `pb`, so the intro→story gap came back as four zeroes from
a real 48px gap. Both corrected; both recorded in the probe.

⚠ **The 30px budget reserve is spent.** `pb-20` on the introduction put the
experiences moment at 1937px against `verify-homepage-journey`'s 1935px cap —
the reserve Phase 5 left for "one line of an h3" doing exactly what its comment
says it is for. The budget was **not** raised: Phase 5 bought that headroom for
*photography*, and spending it on padding is not the same purchase. `pb-18` buys
the ordering the item asks for at +24px and leaves **6px**, which is not a
reserve. Phase 8 and 9 must re-derive rather than assume room.

**Depends on:** Phase 6

This phase corrects three composition defects that remain visible in the current
homepage even though the underlying sections and content are approved.

This is **not** another redesign.

The content, order and visual modes remain unchanged.

The defects are:

1. `Beyond the Iconic` does not convincingly bleed its photograph to the left
   viewport edge.
2. `Four Tanzanias` becomes visually constrained/broken on wide screens instead
   of expanding with the viewport.
3. `Three that ask more of you` does not read as a full section introduction;
   its heading and intro are visually constrained above the first story rather
   than owning the complete experiences container.

## Phase 7 guardrail — Hero is frozen

The current hero is **approved exactly as it is** and is outside the scope of
Phase 7.

Approved hero content and treatment:

- eyebrow: `TERRA TANGANYIKA`
- headline: `Remarkable Safaris`
- supporting line: `Beyond Serengeti and Zanzibar.`
- primary action: `EXPLORE TANZANIA`
- secondary action: `PLAN MY JOURNEY →`
- current giraffe photograph and crop
- current text placement, overlay treatment, CTA hierarchy and hero height

### Hero rules for Phases 7–9

- [x] Do **not** replace `Remarkable Safaris` with `Tanzania. The Whole Book.`
- [x] Do **not** rewrite `Beyond Serengeti and Zanzibar.`
- [x] Do **not** change the hero photograph.
- [x] Do **not** alter the approved crop/focal position unless a regression is
      introduced by unrelated code.
- [x] Do **not** resize or reposition the hero copy as part of wide-screen
      corrections elsewhere on the page.
- [x] Do **not** change the two hero actions or their hierarchy.
- [x] Shared layout/token changes made for 7A–7C must be checked to ensure they
      do not unintentionally modify the hero.
- [x] If a verification gate still expects `Tanzania. The Whole Book.`, update
      that gate to the intentional approved hero copy rather than changing the
      hero implementation.

### Hero gate

At 390, 768, 1440 and 1800 the hero must remain visually equivalent to the
approved current state. Phase 7 passes only if the three target composition
fixes are achieved **without changing the hero**.

---

## 7A — Beyond the Iconic: true left-edge editorial bleed

Current composition:

- large landscape image;
- copy to the right;
- asymmetric editorial split.

The composition itself remains approved.

### Problem

On desktop/wide screens the photograph still reads as though it belongs to an
inner content container.

The intended treatment is:

> photograph begins at the **viewport's left edge**;
> copy remains aligned to the site's editorial grid.

The image should feel intentionally cropped by the browser edge, not like a
large card placed inside the page.

### Actions

- [x] Keep `Beyond the Iconic` as an independent editorial moment.
- [x] Preserve approximately **55–65% viewport-width image share** on desktop.
- [x] Make the photograph's left edge resolve to the actual viewport edge:
      `left = 0`, not to the inner page container.
- [x] Keep the copy column aligned to the normal site content grid.
- [x] Do not make the text full bleed.
- [x] Preserve the asymmetric image/copy relationship.
- [x] Remove any inherited outer `max-width`, horizontal padding or wrapper
      margin that prevents the image from touching the viewport edge.
- [x] Do not solve the problem using a negative margin whose value only works at
      one breakpoint.
- [x] Prefer an explicit editorial layout where:
      - media belongs to the viewport;
      - copy belongs to the content grid.
- [x] Preserve the existing image crop unless the new rendered geometry exposes
      a subject-crop problem.
- [x] Re-derive image width and crop at:
      - 390
      - 768
      - 1440
      - 1800
- [x] Below the editorial desktop breakpoint, stack:
      - image first;
      - copy second;
      - image may become full viewport width.
- [x] Keep exactly one text-arrow CTA.
- [x] Do not introduce a background band, border, radius or card treatment.

### Desktop geometry target

At `1440px` and `1800px`:

- image left edge: **0px from viewport**
- image width: approximately **55–65vw**
- copy remains within readable measure
- no visible unused page gutter appears to the left of the photograph

### Gate

The section must read as:

`[FULL-BLEED IMAGE FROM LEFT EDGE]  [EDITORIAL COPY]`

not:

`margin [large image] [copy] margin`

Manual screenshot approval is required at 1440 and 1800 because a DOM width
check alone cannot establish whether the bleed visually reads correctly.

---

## 7B — Four Tanzanias: restore wide-screen authority

Approved content remains:

- CHAPTER 01 — The North
- CHAPTER 02 — The South
- CHAPTER 03 — The West
- CHAPTER 04 — The Coast

Approved composition remains:

- one asymmetric mosaic;
- North dominant;
- four distinct photographic areas;
- no descriptions;
- no buttons inside tiles.

### Problem

On wide screens the section currently appears to break or stop expanding.

The page becomes wider while the destination composition remains visually
constrained, producing too much unused horizontal space and weakening one of
the homepage's most important visual moments.

The mosaic must grow with the viewport rather than appearing like a fixed
desktop component inside a large empty canvas.

### Actions

- [x] Keep exactly one four-tile mosaic.
- [x] Keep all four chapters.
- [x] Preserve The North as the dominant photographic area.
- [x] Preserve asymmetric tile proportions.
- [x] Remove any container rule that causes the composition to become
      proportionally narrower as the viewport becomes wider.
- [x] Do not use the normal prose `max-width` for this photographic section.
- [x] Give the destination moment its own **wide editorial container**.
- [x] Target approximately **92–96% viewport width** on large desktop.
- [x] Keep only a deliberate outer page gutter.
- [x] Do not cap the mosaic at a width that becomes visibly narrow at 1800px.
- [x] Scale height through aspect ratio / grid geometry rather than a fixed
      desktop pixel height.
- [x] Preserve a coherent two-row composition at wide desktop.
- [x] Ensure no tile drops, wraps or creates a visually broken third row at
      1440 or 1800.
- [x] Keep all four tile edges aligned to one intentional grid.
- [x] Align the section eyebrow and heading with the mosaic's left edge.
- [x] Do not allow the heading to use one narrow container while the mosaic uses
      another unrelated x-origin.
- [x] Keep overlay copy limited to:
      - chapter number;
      - chapter name.
- [x] Keep overlay contrast treatment consistent across all four photographs.
- [x] Keep keyboard focus visible.

### Wide-screen target

At 1440 and 1800:

The section should visually read approximately as:

┌────────────────────────────────────────────────────────────┐
│ FOUR TANZANIAS...                                          │
│                                                            │
│ ┌───────────────────────────────┬────────────────────────┐ │
│ │                               │                        │ │
│ │ THE NORTH                     │ THE SOUTH              │ │
│ │                               │                        │ │
│ ├───────────────────┬───────────┴────────────────────────┤ │
│ │ THE WEST          │ THE COAST                          │ │
│ │                   │                                    │ │
│ └───────────────────┴────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘

The composition should almost fill the page width.

It should **not** read as:

        ┌──────── small fixed gallery ────────┐
        │                                     │
        └─────────────────────────────────────┘

inside a very wide blank page.

### Responsive target

#### 1800px

- gallery remains visually expansive;
- no excessive side dead space;
- no fixed-width appearance.

#### 1440px

- same composition;
- proportional geometry;
- no breakpoint jump.

#### 768px

- preserve four readable destinations;
- hierarchy may simplify.

#### 390px

- mobile composition may stack/rearrange;
- do not force desktop geometry onto phone.

### Gate

At both 1440 and 1800:

- the mosaic must occupy at least ~90% of the intended wide editorial region;
- it must not become proportionally narrower as the viewport increases;
- all four destinations must remain part of one coherent gallery;
- the section must remain one of the homepage's three strongest photographic
  moments.

Screenshot verification is mandatory.

---

## 7C — Experiences: full-width section introduction

Current content:

**Eyebrow**

`EXPERIENCES`

**Heading**

`Three that ask more of you`

**Intro**

`The Serengeti is the easy answer. These take longer to reach and are the reason
people come back.`

Then:

1. Mahale
2. Ruaha
3. Mafia

### Problem

The heading and introductory paragraph currently feel constrained to the
content structure used by the first experience.

They should introduce the **whole experiences moment**.

The visitor should first receive one clear section-level idea:

> Three that ask more of you.

and only then enter the three stories.

### Required structure

The component should conceptually become:

EXPERIENCES

# Three that ask more of you

The Serengeti is the easy answer. These take longer to reach and are the
reason people come back.

────────────────────────────────────────

[ Mahale story ]

[ Ruaha story ]

[ Mafia story ]

DISCOVER ALL EXPERIENCES →

The introduction belongs to the **section**, not to Story 1.

### Actions

- [x] Move the eyebrow, heading and introductory paragraph into a dedicated
      section-intro wrapper above all experience stories.
- [x] Make that intro wrapper span the entire experience container:
      `grid-column: 1 / -1` or structural equivalent.
- [x] Do not place the heading inside a 40% or 60% story column.
- [x] Align the intro with the section's primary editorial x-origin.
- [x] Keep the actual paragraph at a readable measure rather than stretching
      text to the full viewport width.
- [x] The **wrapper spans the full container**; the prose itself may remain
      approximately 55–75ch.
- [x] Give the heading enough visual authority to read as the parent of all
      three stories.
- [x] Preserve:
      - Mahale;
      - Ruaha;
      - Mafia.
- [x] Preserve the alternating image/text story rhythm below it.
- [x] Keep Mahale as the visual anchor.
- [x] Keep one `DISCOVER ALL EXPERIENCES →` action after Story 3.
- [x] Do not repeat the eyebrow or parent heading inside any individual story.
- [x] Ensure the first experience has clear breathing room below the intro.
- [x] Do not create a separate background block for the introduction.

### Desktop target

The top of the moment should read as one clear editorial introduction:

EXPERIENCES

Three that ask more of you
─────────────────────────────────────────────────────────────
The Serengeti is the easy answer. These take longer to reach
and are the reason people come back.

                    ↓

              EXPERIENCE 01

not:

                 Three that ask
                 more of you
                 paragraph
[ image ]         Experience 01...

### Gate

At 1440 and 1800:

- intro wrapper width = full experiences content region;
- heading is not constrained to either story column;
- story 1 begins beneath the section introduction;
- all three stories clearly belong to the same parent section.

At mobile:

- heading and paragraph stack normally;
- no extra horizontal overflow;
- no artificial two-column intro.

---

## Phase 7 whole-phase gate

Capture isolated screenshots of:

1. Beyond the Iconic
2. Four Tanzanias
3. Experiences intro + first story

at:

- [x] 390
- [x] 768
- [x] 1440
- [x] 1800

The phase passes only if:

- [x] Hero remains unchanged from the approved `Remarkable Safaris` state.
- [x] Hero eyebrow, supporting line, photograph, crop and both CTAs remain unchanged.
- [x] Beyond the Iconic photograph truly touches the left viewport edge.
- [x] Beyond the Iconic copy remains aligned to the editorial grid.
- [x] Four Tanzanias expands appropriately at wide desktop.
- [x] Four Tanzanias does not break into an unintended layout.
- [x] Destination heading and mosaic share a coherent x-axis.
- [x] Experiences parent heading spans the full story container.
- [x] Experiences intro is visually separate from Story 1.
- [x] Mahale / Ruaha / Mafia alternating composition remains intact.
- [x] No additional grey/dark bands appear.
- [x] No section gains a card-like wrapper.
- [x] No horizontal page overflow exists.

---

# Phase 8: Closing sequence

**Status:** complete — 3 sub-phases, 2 decisions (AH, AI), 5 gates re-pinned, 1 new instrument

**Depends on:** Phase 7

The closing sequence stays deliberately quieter than the destination and
experience sections.

It consists of:

1. Traveller proof
2. Recognition
3. Plan My Journey
4. Footer

---

## 8A — Traveller proof

### Current problem

The current review area contains placeholder/lorem-style content.

That cannot ship as a customer testimonial.

### Actions

- [x] Remove all placeholder testimonial copy.
- [x] Do not invent a customer quotation.
- [x] Search existing approved project/content sources for a genuine review.
- [x] If one verified review exists:
      - use exactly one strong pull quote;
      - keep author/source attribution;
      - keep the section photograph-free.
- [x] If no genuine approved review exists:
      - omit the quote;
      - do not preserve empty visual scaffolding solely to keep the section.
- [x] Keep the section warm off-white.
- [x] No decorative guest photography.
- [x] No review carousel unless multiple verified testimonials later justify it.

### Preferred structure

TRAVELLER STORIES

“Verified traveller quotation goes here.”

Name / source

### Gate

Nothing presented as a traveller quotation may ship without an approved source.

---

## 8B — Recognition

The recognition section remains supporting proof.

### Actions

- [x] Keep recognition immediately after traveller proof.
- [x] Use one quiet eyebrow/label.
- [x] Keep logos visually small.
- [x] Keep logo treatment consistent.
- [x] Preserve adequate whitespace around each logo.
- [x] Prefer one horizontal strip on desktop.
- [x] Allow clean wrapping on smaller widths.
- [x] Do not enlarge this into a standalone marketing moment.
- [x] Do not add paragraphs explaining every accreditation.
- [x] No photograph.
- [x] No dark background.

### Gate

The visitor should register:

`Terra is recognised / legitimate`

without the section competing with Tanzania photography.

---

## 8C — Final Plan My Journey

Approved direction:

# Tell us where you want to wake up.

Supporting copy:

`On the Serengeti plains? Beneath Kilimanjaro? Beside Lake Tanganyika?
Tell us what draws you to Tanzania and we will shape the journey around it.`

Primary action:

`PLAN MY JOURNEY`

### Actions

- [x] Keep warm off-white background.
- [x] Keep one primary gold action.
- [x] No secondary filled button.
- [x] Give the heading strong editorial scale.
- [x] Keep supporting copy concise.
- [x] Keep text centred only if the current composition benefits from it;
      do not centre purely for symmetry.
- [x] Give the CTA enough vertical breathing room.
- [x] Do not add a background image.
- [x] Do not add a newsletter.
- [x] Footer follows directly after this moment.

### Gate

The final CTA should feel like the answer to the homepage:

`You have seen Tanzania. Now tell us where you want to go.`

It must not feel like another advertisement.

---

# Phase 9: Whole-page verification and delivery

**Status:** complete — 8 sub-phases, 1 new gate (40 checks), 3 instrument
repairs, 0 component or content changes

**Depends on:** Phases 0–8

This is the final whole-page gate.

No visual defect should be deferred from Phase 7 or Phase 8 into this phase.

Phase 9 verifies; it does not redesign.

---

## 9A — Approved homepage order

⚠ **This list was written before decision AH and has been corrected.** It named
twelve items with "Traveller proof" at 9; Phase 8 deleted that section, and the
order below is the one that ships — the same stale-assertion failure Phase 4 hit,
caught here before it stranded a check. `verify-homepage-final` and
`verify-homepage-composition` both pin it.

Verify the rendered order is exactly the approved final order — **ten
`data-home-section` moments**, then the footer:

1. Hero — `Remarkable Safaris`
2. Tanzania is Beyond — `manifesto`
3. Beyond the Iconic — `beyond-iconic`
4. Four Tanzanias — `destinations`
5. Experiences — `experiences`
6. Journeys — `itineraries`
7. Why Travel With Us / Why Terra — `reasons`
8. Travel With Purpose — `travel-purpose`
9. Recognition — `trust`
10. Plan My Journey — `plan`
11. Footer (not a `data-home-section`)

**Note:** `Remarkable Safaris` is an intentional hero-copy decision and must not
be reported as an accidental regression from the previous Whole Book hero copy.

⚠ **Two further plan strings read as defects and are not.** The hero photograph
is `katavi.jpg` — it *is* the approved giraffe treatment, and its alt text says
so. And `EXPLORE TANZANIA` / `PLAN MY JOURNEY →` are a computed `uppercase` and
an SVG icon, not DOM text. §14.3.

---

## 9B — Structural assertions

- [x] Exactly one hero.
- [x] Hero headline is exactly `Remarkable Safaris`.
- [x] Hero eyebrow is exactly `TERRA TANGANYIKA`.
- [x] Hero supporting line is exactly `Beyond Serengeti and Zanzibar.`
- [x] Hero retains `EXPLORE TANZANIA` as primary and `PLAN MY JOURNEY →` as secondary.
- [x] Hero photograph/crop remains the approved current giraffe treatment.
- [x] Exactly one manifesto.
- [x] Exactly one Beyond the Iconic editorial section.
- [x] Beyond the Iconic media touches the left viewport edge at desktop.
- [x] Exactly four destination chapters.
- [x] Four Tanzanias forms one coherent mosaic.
- [x] Exactly three experience stories.
- [x] Experience parent introduction precedes all three stories.
- [x] Exactly three Why Terra / Why Travel With Us principles.
- [x] Exactly three journey items.
- [x] Exactly one Travel With Purpose cinematic section.
- [x] No newsletter.
- [x] No placeholder testimonial.
- [x] No repeated small-card wall.

---

## 9C — Wide-screen assertions

At both `1440px` and `1800px`:

- [x] Beyond the Iconic image reaches the viewport's left edge.
- [x] Four Tanzanias expands with the viewport.
- [x] Four Tanzanias does not look like a fixed-width island.
- [x] Four Tanzanias heading and mosaic align intentionally.
- [x] Experience introduction occupies the parent section width.
- [x] Story content remains readable and does not become excessively wide.
- [x] Reasons/Why Terra width does not shrink proportionally as viewport width
      increases.
- [x] No photographic section becomes smaller on a larger viewport.

---

## 9D — CTA assertions

- [x] Hero has no more than one gold-filled primary.
- [x] Beyond the Iconic uses text-arrow.
- [x] Destination tiles use no gold CTA.
- [x] Experiences use one section-level text action.
- [x] Journey items use text actions.
- [x] Why Travel With Us does not become button-heavy.
- [x] Travel With Purpose uses text-arrow.
- [x] Final Plan My Journey uses one gold-filled CTA.
- [x] Gold remains rare enough to retain hierarchy.

---

## 9E — Palette assertions

- [x] Warm off-white remains the dominant homepage ground.
- [x] No accidental neutral-grey body bands.
- [x] Travel With Purpose remains the only major dark cinematic body moment.
- [x] Footer dark treatment remains separate from body analysis.
- [x] Gold remains action/accent colour.
- [x] No new coloured background introduced simply to separate sections.

---

## 9F — Photography assertions

- [x] Hero subject crop manually approved.
- [x] Lake Natron flamingos remain visible.
- [x] Beyond the Iconic crop remains intentional after left bleed.
- [x] North / South / West / Coast imagery remains place-accurate.
- [x] All four chapter overlays remain readable.
- [x] Mahale remains the experience sequence's visual anchor.
- [x] Ruaha and Mafia crops remain legible.
- [x] Kilimanjaro remains clearly visible in Travel With Purpose.
- [x] No neighbouring moment unnecessarily repeats the same photograph.

---

## 9G — Responsive screenshots

Capture complete screenshots at:

- [x] 390px
- [x] 768px
- [x] 1440px
- [x] 1800px

Also capture isolated screenshots for:

- [x] Hero
- [x] Beyond the Iconic
- [x] Four Tanzanias
- [x] Experiences intro + Mahale
- [x] Why Travel With Us
- [x] Travel With Purpose
- [x] Closing sequence

### Manual review checklist

At every width check:

- [x] hierarchy;
- [x] image crop;
- [x] readable line lengths;
- [x] vertical rhythm;
- [x] section ownership;
- [x] whitespace;
- [x] no accidental dead zones;
- [x] no narrow fixed-width composition on wide screens;
- [x] no card-wall behaviour;
- [x] no unexpected overflow;
- [x] no abrupt dark/light transitions;
- [x] CTA hierarchy remains obvious.

---

## 9H — Technical verification

- [x] Update homepage order assertions to reflect the approved final sequence.
- [x] Update Beyond the Iconic geometry assertion.
- [x] Update mosaic wide-screen geometry assertion.
- [x] Add experience-intro full-span assertion.
- [x] Run homepage journey gate.
- [x] Run homepage composition gate.
- [x] Run homepage component gate.
- [x] Run homepage asset gate.
- [x] Run homepage content-contract gate.
- [x] Run typography gate.
- [x] Run contrast gate.
- [x] Run navigation gate.
- [x] Run every existing phase gate.
- [x] Run `npm run lint`.
- [x] Run `npm run build`.

Record:

- commands;
- exit codes;
- changed files;
- screenshot paths;
- measurements;
- approved exceptions;

in `progress.md`.

---

# Phase 9 final gate

The homepage is finished only when:

1. all relevant automated checks pass;
2. 390 / 768 / 1440 / 1800 screenshots are manually reviewed;
3. the approved `Remarkable Safaris` hero remains unchanged;
4. Beyond the Iconic has a true left-edge bleed;
5. Four Tanzanias uses wide-screen space confidently;
6. `Three that ask more of you` clearly introduces the full Experiences section;
7. no placeholder review remains;
8. Travel With Purpose remains readable without unnecessarily obscuring
   Kilimanjaro;
9. the final CTA leads naturally into the footer.

Do not mark the project complete from automated checks alone.

---

# Additional decisions

| # | Decision | Resolution |
|---|---|---|
| AE | Hero | **Frozen as approved.** Keep `TERRA TANGANYIKA` / `Remarkable Safaris` / `Beyond Serengeti and Zanzibar.` / `EXPLORE TANZANIA` / `PLAN MY JOURNEY →`, plus the current giraffe image, crop, text placement and CTA hierarchy. Do not alter it during Phases 7–9. |
| AF | Beyond the Iconic media | True viewport-left bleed on desktop; text remains on editorial grid. |
| AG | Destination width | Four Tanzanias gets a dedicated wide photographic container, not the prose max-width. |
| AH | Wide-screen mosaic | It must expand with 1440/1800 instead of becoming proportionally smaller. |
| AI | Experience intro | Eyebrow + heading + intro belong to the parent section and span the whole experience container. |
| AJ | Experience prose width | Parent wrapper spans full width; prose itself retains readable measure. |
| AK | Closing sequence | Begins only after the three composition defects are resolved. |
| AL | Final verification | Geometry at 1800 is first-class, not an optional wide-screen check. |