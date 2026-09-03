# Findings — Final Premium Polish

> Research and visual measurement for `.planning/2026-08-31-Final-Premium-Polish/task_plan.md`.
> Untrusted third-party content lands here, never in `task_plan.md`.

## Index

| § | Subject |
|---|---|
| 1 | Baseline instrumentation — how Phase 0 measures |
| 2 | Phase 0 baseline: the measured page |
| 3 | The actual visual weaknesses (W1–W9) |
| 4 | What Phase 0 confirms is already correct |
| 5 | Decision points for the user (D-1…D-4, D-6, D-9) — **D-1 and D-9 resolved in Phase 6** |
| 6 | Phase 1: the type ladder and spacing rhythm, measured — **withdraws W9** |
| 7 | Phase 2: the hero crop, the scrim and the header, measured — **adds W10** |
| 8 | Phase 3: the manifesto and Beyond the Iconic, measured — **adds W11, resolves D-6** |
| 9 | Phase 4: the destination mosaic, measured — **adds W12** |
| 10 | Phase 5: the experience sequence and the journey gallery, measured — **adds W13, resolves D-8** |
| 11 | Phase 6: the reasons strip and the cinematic purpose screen, measured — **resolves W11's fourth occurrence, raises D-9** |

---

## §1 — Baseline instrumentation

Phase 0 measures the **built** homepage (`out/index.html`), not the dev server.
`scripts/lib/server.mjs` serves `out/` in-process and refuses to serve an export
older than `src/`, so a baseline can never describe a build the source has moved
past.

`scripts/measure-baseline.mjs` is the instrument. It drives Playwright at
390 / 768 / 1440 / 1800 and writes:

- `assets/baseline-<width>.png` — full-page screenshots
- `assets/baseline.json` — the machine record every table below is derived from

Section identity comes from the `data-home-section` attributes already on
`HomepageEditorial`'s eleven wrappers, so the measurement names the same moments
the plan does.

**Palette reference** (`src/app/globals.css`), needed to classify grounds and
gold-filled actions:

| Token | Value | Role |
|---|---|---|
| `--color-paper` | `#fcf6ec` | warm off-white — the dominant body ground |
| `--color-stone` | `#ebe2d9` | secondary warm surface |
| `--color-gold` | `#c78c00` | accent |
| `--color-gold-hover` | `#d9a21a` | the `primary` button **fill** |
| `--color-ink` | `#161a1d` | body text, and the label on gold |
| `--color-slate` | `#242b30` | headings, dark nav surfaces |
| `--color-brown` | `#523a14` | deep panels |
| `--color-brown-deep` | `#2b1e0a` | copyright bar |

A "grey band" for the Phase 0 check is therefore any section ground whose
rendered colour is a **neutral** (`a*`/`b*` near zero in Lab) rather than one of
the warm tokens above.

---

## §2 — Phase 0 baseline: the measured page

Instrument: `scripts/measure-baseline.mjs` → `assets/baseline.json`, rendered by
`scripts/report-baseline.mjs`. Screenshots at `assets/baseline-{390,768,1440,1800}.png`.
Build: `npm run build` exit 0, ten static routes, measured from `out/`.

Two artefacts of the method, so neither is later read as a defect:

1. **The header appears mid-page in every full-page screenshot.** It is
   `position: fixed`, and a full-page capture paints it at its scroll offset.
   At 1440 it lands across the Beyond the Iconic photograph. Nothing is wrong
   with the page.
2. **`travel-purpose` reports a `paper` ground.** The probe walks up to the
   nearest *painting* ancestor; that moment's dark is a full-bleed `<img>` plus a
   scrim, not a background colour. Its ground row is not evidence about grey
   bands either way — the screenshot is.

### Page totals

| Width | Page height | In viewports | Horizontal overflow |
|---|---:|---:|---:|
| 390px | 10577px | 11.75vh | 0px |
| 768px | 10690px | 11.88vh | 0px |
| 1440px | 8731px | 9.70vh | 0px |
| 1800px | 9800px | 10.89vh | 0px |

### Rendered height of each moment

| # | Moment | 390 | 768 | 1440 | 1800 | 1440 in vh |
|---:|---|---:|---:|---:|---:|---:|
| 1 | `hero` | 900px | 900px | 900px | 900px | 1 |
| 2 | `manifesto` | 975px | 895px | 1230px | 1478px | 1.37 |
| 3 | `beyond-iconic` | 830px | 978px | 720px | 893px | 0.8 |
| 4 | `destinations` | 1070px | 1678px | 1014px | 1078px | 1.13 |
| 5 | `experiences` | 1890px | 2406px | 1673px | 1800px | 1.86 |
| 6 | `itineraries` | 1528px | 1044px | 671px | 737px | 0.75 |
| 7 | `reasons` | 595px | 353px | 309px | 382px | 0.34 |
| 8 | `travel-purpose` | 900px | 900px | 900px | 900px | 1 |
| 9 | `reviews` | 377px | 268px | 381px | 510px | 0.42 |
| 10 | `trust` | 132px | 132px | 100px | 110px | 0.11 |
| 11 | `plan` | 432px | 328px | 312px | 434px | 0.35 |

### Heading sizes (1440px, with 390px in brackets)

| Moment | Tag | Text | 1440 px | [390] | Weight | Family | Lines @1440 |
|---|---|---|---:|---:|---:|---|---:|
| `hero` | h1 | Tanzania. The Whole Book. | **72** | 52 | 400 | displaySerif | 1 |
| `manifesto` | h2 | Tanzania is beyond. | **72** | 72 | 400 | displaySerif | 1 |
| `beyond-iconic` | h2 | Two places, and then the rest of it | **52** | 40 | 400 | displaySerif | 2 |
| `destinations` | h2 | Four Tanzanias, and they are not alike | **52** | 40 | 400 | displaySerif | 2 |
| `destinations` | h3 | The North | **52** | 24 | 400 | displaySerif | 1 |
| `destinations` | h3 | The South | **52** | 24 | 400 | displaySerif | 1 |
| `destinations` | h3 | The West | **52** | 24 | 400 | displaySerif | 1 |
| `destinations` | h3 | The Coast | **52** | 24 | 400 | displaySerif | 1 |
| `experiences` | h2 | Three that ask more of you | **52** | 40 | 400 | displaySerif | 1 |
| `experiences` | h3 | Chimpanzees, on foot | **52** | 24 | 400 | displaySerif | 2 |
| `experiences` | h3 | Wild, and almost empty | **52** | 24 | 400 | displaySerif | 2 |
| `experiences` | h3 | The reef the mainland forgot | **52** | 24 | 400 | displaySerif | 2 |
| `itineraries` | h2 | Three ways to start | **52** | 40 | 400 | displaySerif | 1 |
| `itineraries` | h3 | The Great Migration | **24** | 24 | 400 | displaySerif | 1 |
| `itineraries` | h3 | The long way up | **24** | 24 | 400 | displaySerif | 1 |
| `itineraries` | h3 | Under canvas | **24** | 24 | 400 | displaySerif | 1 |
| `reasons` | h3 | Three reasons, and none of them is the price | **24** | 24 | 400 | displaySerif | 1 |
| `travel-purpose` | h2 | Save the Mountains.Preserve the Stories. | **52** | 40 | 400 | displaySerif | 2 |
| `reviews` | h2 | Trip Advisor Reviews here | **24** | 24 | 400 | displaySerif | 1 |
| `plan` | h2 | Tell us where you want to wake up | **52** | 40 | 400 | displaySerif | 1 |

### Eyebrows (1440px)

| Moment | Text | px | Tracking | Weight |
|---|---|---:|---|---:|
| `hero` | TERRA TANGANYIKA | 12 | normal | 600 |
| `manifesto` | BEYOND SERENGETI AND ZANZIBAR | 12 | normal | 600 |
| `beyond-iconic` | BEYOND THE ICONIC | 12 | normal | 600 |
| `destinations` | DESTINATIONS | 12 | normal | 600 |
| `destinations` | CHAPTER 01 | 12 | normal | 600 |
| `destinations` | CHAPTER 02 | 12 | normal | 600 |
| `destinations` | CHAPTER 03 | 12 | normal | 600 |
| `destinations` | CHAPTER 04 | 12 | normal | 600 |
| `experiences` | EXPERIENCES | 12 | normal | 600 |
| `experiences` | Mahale Mountains | 12 | normal | 600 |
| `experiences` | Ruaha | 12 | normal | 600 |
| `experiences` | Mafia Island | 12 | normal | 600 |
| `itineraries` | ITINERARIES | 12 | normal | 600 |
| `itineraries` | Days | 12 | normal | 600 |
| `itineraries` | Serengeti · Mara River | 12 | normal | 600 |
| `itineraries` | Kilimanjaro · Lemosho Route | 12 | normal | 600 |
| `itineraries` | Tarangire · Serengeti · Lake Eyasi | 12 | normal | 600 |
| `reasons` | WHY TERRA TANGANYIKA | 12 | normal | 600 |
| `reasons` | 01 | 12 | normal | 600 |
| `reasons` | 02 | 12 | normal | 600 |
| `reasons` | 03 | 12 | normal | 600 |
| `travel-purpose` | TRAVEL WITH PURPOSE | 12 | normal | 600 |
| `reviews` | WHAT THE SAY ABVOUT US | 12 | normal | 600 |
| `reviews` | TRAVELER | 12 | normal | 400 |

### Body copy — size and measure (1440px)

| Moment | px | Width | ≈ characters | Sample |
|---|---:|---:|---:|---|
| `beyond-iconic` | 18 | 448px | 50 | Most visitors see the Serengeti and Zanzibar.… |
| `beyond-iconic` | 18 | 448px | 50 | What lies further, quieter and harder to reac… |
| `experiences` | 18 | 760px | 84 | The Serengeti is the easy answer. These take … |
| `experiences` | 18 | 450px | 50 | A forested shore on Lake Tanganyika, reached … |
| `experiences` | 18 | 450px | 50 | Tanzania’s largest park takes a fraction of t… |
| `experiences` | 18 | 548px | 61 | Whale sharks from October, a marine park all … |
| `itineraries` | 18 | 357px | 40 | Timed to the river crossings between June and… |
| `itineraries` | 18 | 357px | 40 | The western approach, and the extra days on i… |
| `itineraries` | 18 | 357px | 40 | Camped in the northern parks rather than driv… |
| `reasons` | 18 | 352px | 39 | Arusha, not a European sales office. The peop… |
| `reasons` | 18 | 352px | 39 | The northern parks are where we start. Half o… |
| `reasons` | 18 | 352px | 39 | No catalogue to pick from. The itinerary star… |
| `travel-purpose` | 18 | 552px | 61 | Kilimanjaro is a water tower for the region a… |
| `travel-purpose` | 18 | 552px | 61 | Our ambition is to tie travel to the mountain… |
| `reviews` | 36 | 936px | 52 | Turpis id pellentesque ac eleifend penatibus … |
| `plan` | 18 | 744px | 83 | No catalogue, no packages, no fixed departure… |

### Images — dimensions and share of their moment (1440px)

| Moment | File | Natural | Rendered | Width share | Area share | Fit |
|---|---|---|---|---:|---:|---|
| `hero` | katavi.jpg | 1920x1080 | 1440x900 | 100% | 100% | cover |
| `manifesto` | flamingos-at-lake-natron.jpg | 2048x1366 | 1296x648 | 90% | 47.4% | cover |
| `beyond-iconic` | udzungwa.jpg | 2333x1360 | 864x576 | 60% | 48% | cover |
| `destinations` | from-serengeti.jpg | 1696x978 | 752x404 | 52.2% | 20.8% | cover |
| `destinations` | zebra-at-mikumi.jpg | 1243x822 | 368x404 | 25.6% | 10.2% | cover |
| `destinations` | lake-tanganyika.jpg | 2048x1502 | 464x260 | 32.2% | 8.3% | cover |
| `destinations` | zanzibar-3.jpg | 1443x960 | 656x260 | 45.6% | 11.7% | cover |
| `experiences` | chimpanzee-at-mahale.jpg | 1552x873 | 646x431 | 44.9% | 11.6% | cover |
| `experiences` | lion-at-ruaha.jpg | 1524x933 | 548x365 | 38.1% | 8.3% | cover |
| `experiences` | mafia-8.jpg | 2133x1423 | 450x300 | 31.3% | 5.6% | cover |
| `itineraries` | image-65.jpg | 1521x1012 | 357x201 | 24.8% | 7.4% | cover |
| `itineraries` | kilimanjaro-forest.jpg | 1600x900 | 357x201 | 24.8% | 7.4% | cover |
| `itineraries` | elephants-at-tarangire.jpg | 1571x933 | 357x201 | 24.8% | 7.4% | cover |
| `travel-purpose` | kilimanjaro-ascent.jpg | 1920x1280 | 1440x900 | 100% | 100% | cover |
| `trust` | logo-tanapa.png | 769x859 | 47x52 | 3.3% | 1.7% | contain |
| `trust` | logo-tato.png | 330x330 | 52x52 | 3.6% | 1.9% | contain |
| `trust` | logo-ttb.png | 600x431 | 72x52 | 5% | 2.6% | contain |

### Every action on the page (1440px), classified by computed fill

| Moment | Kind | Label | Fill | Border | Href |
|---|---|---|---|---|---|
| `hero` | **gold-filled** | Explore Tanzania | gold-hover `#d9a21a` | — | #explore-tanzania |
| `hero` | **text-arrow** | Plan my journey | — | — | — |
| `beyond-iconic` | **text-arrow** | Explore Tanzania | — | — | #explore-tanzania |
| `destinations` | **filled** | CHAPTER 01The North | ink `#161a1d` | — | /destinations/northern-tanzania/ |
| `destinations` | **filled** | CHAPTER 02The South | ink `#161a1d` | — | /destinations/southern-tanzania/ |
| `destinations` | **filled** | CHAPTER 03The West | ink `#161a1d` | — | /destinations/western-tanzania/ |
| `destinations` | **filled** | CHAPTER 04The Coast | ink `#161a1d` | — | /destinations/coast-and-islands/ |
| `experiences` | **text-arrow** | Discover all experiences | — | — | /experiences/ |
| `itineraries` | **text-arrow** | All itineraries | — | — | /itineraries/ |
| `travel-purpose` | **text-arrow** | Discover Save the Mountains | — | — | /travel-with-purpose/save-the-mountains/ |
| `plan` | **gold-filled** | PLAN MY JOURNEY | gold-hover `#d9a21a` | — | — |

**Totals:** gold-filled × 2 · text-arrow × 5 · filled × 4

### Section grounds — is any of them a neutral grey? (1440px)

| Moment | Ground | Token | Lab a* | Lab b* | Verdict |
|---|---|---|---:|---:|---|
| `hero` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `manifesto` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `beyond-iconic` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `destinations` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `experiences` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `itineraries` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `reasons` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `travel-purpose` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `reviews` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `trust` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |
| `plan` | `#fcf6ec` | paper | 0.31 | 5.5 | warm / dark |

### Vertical dead space per moment (1440px)

Padding above and below the union of everything the moment renders.

| Moment | Height | Pad top | Pad bottom | Dead space |
|---|---:|---:|---:|---:|
| `trust` | 100px | 24px | 24px | 48% |
| `reasons` | 309px | 61px | 40px | 32.7% |
| `plan` | 312px | 48px | 49px | 31.1% |
| `reviews` | 381px | 48px | 48px | 25.2% |
| `itineraries` | 671px | 72px | 72px | 21.5% |
| `beyond-iconic` | 720px | 72px | 72px | 20% |
| `destinations` | 1014px | 72px | 72px | 14.2% |
| `experiences` | 1673px | 72px | 156px | 13.6% |
| `manifesto` | 1230px | 72px | 72px | 11.7% |
| `hero` | 900px | 0px | 0px | 0% |
| `travel-purpose` | 900px | 0px | 0px | 0% |

### Image against copy block (1440px)

Ratio of the largest image's area to the area of the moment's prose block.

| Moment | Largest image | Copy block | Ratio | Verdict |
|---|---:|---:|---:|---|
| `itineraries` | 72k px² | 599k px² | 0.12× | ⚠ image smaller than its copy |
| `experiences` | 278k px² | 1642k px² | 0.17× | ⚠ image smaller than its copy |
| `destinations` | 304k px² | 988k px² | 0.31× | ⚠ image smaller than its copy |
| `manifesto` | 840k px² | 1234k px² | 0.68× | ⚠ image smaller than its copy |
| `trust` | 4k px² | 3k px² | 1.17× | image dominates |
| `beyond-iconic` | 498k px² | 146k px² | 3.41× | image dominates |
| `travel-purpose` | 1296k px² | 300k px² | 4.32× | image dominates |
| `hero` | 1296k px² | 182k px² | 7.1× | image dominates |

### Photography reuse

No photograph appears in more than one moment.

---

## §3 — The actual visual weaknesses

The Phase 0 gate asks that `findings.md` identify these *before* any CSS or
component change, and that no visual problem be solved by guessing at a new
global value. Each item below names the measurement it rests on and the phase
that owns it. Nothing here is a proposed value.

### W1 — A placeholder review is live on the page ⛔ **blocker**

`src/content/home.ts:551–568`. Three separate problems in one moment:

| Field | Shipping value |
|---|---|
| `eyebrow` | `WHAT THE SAY ABVOUT US` — two typos ("THE SAY", "ABVOUT") |
| `heading.serif` | `Trip Advisor Reviews here` — an authoring note |
| `slides[0].quote` | 132 characters of **lorem ipsum** |
| `slides[0].author` | `Benson`, role `TRAVELER` — an attribution on invented text |

This is the single most serious finding. Phase 7A rules it out categorically, and
it renders at 36px in the page's largest body type, so it is also one of the most
visually prominent blocks in the closing sequence. Owner: **Phase 7A**.

### W2 — `reasons` has no heading authority, and is the only mis-levelled section

`Three reasons, and none of them is the price` renders **h3 at 24px** at *every*
width — 390 and 1440 alike. Every other section heading is an `h2` at 52px
desktop / 40px mobile. Its three principle headings are ~15px bold.

This is not an accident: `ReasonsSection.tsx:33` records a deliberate earlier
decision — *"an attached strip carrying a second `h2` is a second dominant
idea"*. **This plan's Phase 6A contradicts that decision** ("The section
currently lacks enough visual authority. Increase principle-heading size").
Recorded as **decision point D-1** in §4 rather than resolved here. Owner:
**Phase 6A**.

### W3 — Photography is the minority partner in the three moments that are about photographs

Width share of the largest image, against its own moment, at 1440:

| Moment | Largest image | Width share | Area share | Phase target |
|---|---|---:|---:|---|
| `beyond-iconic` | 864×576 | **60%** | 48% | 55–65% — **already in range** |
| `experiences` (Mahale) | 646×431 | 44.9% | 11.6% | "≈60/40 or similarly asymmetric" |
| `experiences` (Ruaha) | 548×365 | 38.1% | 8.3% | — |
| `experiences` (Mafia) | 450×300 | 31.3% | 5.6% | — |
| `destinations` (North) | 752×404 | 52.2% | 20.8% | mosaic +35–50% footprint |
| `itineraries` (all three) | 357×201 | 24.8% | 7.4% each | "increase journey photography" |

Beyond the Iconic is the only moment already meeting its target, and it is the
one the plan did not ask to enlarge. The three the plan *does* name are the three
lowest. The journey images at 357×201 are the smallest photographs on the page —
below the `trust` logos' own aspect in visual weight — against natural sources of
1521×1012 and better, so the enlargement is available without new assets.
Owners: **Phase 4** (destinations), **Phase 5A** (experiences), **Phase 5B**
(journeys).

### W4 — Four moments render an image smaller than their own copy block

Largest image area ÷ prose bounding-box area, 1440:

| Moment | Ratio |
|---|---:|
| `itineraries` | **0.12×** |
| `experiences` | **0.17×** |
| `destinations` | **0.31×** |
| `manifesto` | **0.68×** |
| `beyond-iconic` | 3.41× |
| `travel-purpose` | 4.32× |
| `hero` | 7.10× |

⚠ **Read the ratio, not the rank.** The denominator is the union bounding box of
a moment's prose, so a moment whose copy is split across a wide row (three
journey columns, three stacked stories) is penalised by the *gap between* its
columns, which is whitespace rather than copy. The number is a screening signal;
the screenshots are the evidence. On the screenshots, `itineraries` and
`experiences` are genuine — the images read as thumbnails beside their text.
`manifesto` is a false positive: its Natron photograph is 90% of the moment's
width and plainly dominant, and the box merely spans heading to kicker.
Owners: **Phase 5A**, **Phase 5B**.

### W5 — The mosaic is undersized against its surrounding whitespace

`destinations` occupies 1014px at 1440 (1.13vh) for four photographs, of which
the dominant tile is 752×404. The composition is otherwise correct and should not
be rebuilt: one asymmetric arrangement ✓, The North dominant ✓, overlay is
chapter number + region name only ✓, no paragraphs in tiles ✓, no gold inside
tiles ✓ (the tiles compute as `ink`-filled links, which is the scrim, not a
button).

At **768 it swells to 1678px** — the largest single jump of any moment at any
width, and 65% taller than the same moment at 1440. That is the tablet
arrangement stacking rather than preserving hierarchy, which is the exact
behaviour Phase 4's last checkbox warns against. Owner: **Phase 4**.

### W6 — Dead space concentrated in the closing sequence

Padding above and below the union of everything a moment renders, ÷ its height:

| Moment | Height | Dead space |
|---|---:|---:|
| `trust` | 100px | **48.0%** |
| `reasons` | 309px | **32.7%** |
| `plan` | 312px | **31.1%** |
| `reviews` | 381px | 25.2% |
| `itineraries` | 671px | 21.5% |
| `beyond-iconic` | 720px | 20.0% |

The plan's phrase is "whitespace exceeds the visual importance of the content".
The three worst are exactly the three moments whose *content* the plan is also
shrinking or strengthening, so the ratio is the symptom: `trust` is 100px tall
and half of it is padding; `reasons` and `plan` are the two moments the plan asks
to give more authority, and both are among the shortest on the page. `plan` at
312px is the page's closing statement and is **shorter than `reviews`**, which is
a placeholder. Owners: **Phase 6A**, **Phase 7B**, **Phase 7C**.

### W7 — Two headings do not match the plan's approved copy

| Where | On the page | Plan's approved text |
|---|---|---|
| `travel-purpose` | `Save the Mountains.` / `Preserve the Stories.` | `Save the Mountains.` / **`Preserve Their Cultural Heritage.`** |
| `plan` | `Tell us where you want to wake up` | `Tell us where you want to wake up**.**` |

Both are copy, not scale. Phase 3B's instruction — *"Do not change this heading
automatically during the visual pass"* — is written about Beyond the Iconic, but
the caution generalises, and the `travel-purpose` script line is load-bearing for
the initiative's name. Recorded as **decision point D-2**. Owners: **Phase 6B**,
**Phase 7C**.

### W8 — The Travel With Purpose overlay carries two paragraphs, not 2–3 lines

Two body paragraphs at 18px/552px wide (≈61 characters each), plus eyebrow, plus
a two-line heading, plus the text-arrow. Phase 6B asks for "approximately 2–3
short lines" and the removal of secondary explanations. The second paragraph
("Our ambition is to tie travel to the mountain's future…") is the one that
carries the CAI Bergamo / TANAPA-KINAPA attribution, and `home.ts:942` records
that this wording is what makes three separate evidence rules (R1/R2/R3) pass and
that `verify-homepage-contract` holds all three. **Compressing it further is
constrained by an existing gate, not free.** Owner: **Phase 6B**.

### W9 — The manifesto statement is the page's weakest large line ~~⛔~~ **withdrawn**

> **Withdrawn in Phase 1 — the number below was never measured.** The statement
> renders at **44px**, inside the plan's 40–56px band, not 36px.
> `measure-baseline.mjs` filters paragraphs to `length > 60` and the line is 23
> characters, so the baseline never saw it; 36px is `--text-statement-sm`, read
> off the stylesheet. See §6.0. Nothing in this weakness requires action.

`947,300 km² of stories.` renders as a **36px `<p>`** (`text-statement`,
`max-w-[20ch]`) directly beneath a 72px `h2`. Phase 3A asks for "stronger
scale". The examples row above it is a dense run-on of six place/detail pairs
separated by slashes at body size — Phase 3A's "avoid turning the examples into
cards, columns or chips" is satisfied, but the line reads as fine print rather
than as the manifesto's evidence. Owner: **Phase 3A**.

---

## §4 — What Phase 0 confirms is already correct

Recorded so later phases do not "fix" them:

- **No horizontal overflow at any of the four widths** (0px, all four).
- **No unexpected grey background bands.** Every one of the eleven moments
  grounds on `--color-paper` `#fcf6ec`, Lab a\* 0.31 / b\* 5.50 — warm, not
  neutral. There is no `stone` band and no neutral in the homepage body.
- **No duplicate photography anywhere on the page**, neighbouring or otherwise:
  seventeen images, seventeen distinct files.
- **CTA restraint is close to the target already.** Exactly **two gold-filled
  actions** on the whole page — hero `Explore Tanzania` and closing
  `PLAN MY JOURNEY` — which is precisely Phase 8's assertion. Five text-arrow
  actions. The four `destinations` tiles classify as "filled" only because their
  scrim is an `ink` background on the link element; they are not buttons.
- **Counts are correct**: three experiences, three journeys, three reasons, four
  chapters, one hero, one manifesto, one cinematic dark moment, no newsletter.
- **Experience alternation is correct** — image/text, text/image, image/text —
  and Mahale is already the largest of the three, so Phase 5A raises scale rather
  than reordering.
- **Journey metadata is already restrained**: duration, region, title, one
  sentence, text-arrow. No price, no gold pill.
- **The script typeface appears once**, on `Preserve the Stories.` — accent only.
- **The type ladder is coherent where it is applied**: h1 72/52, section h2 52/40,
  body 18, eyebrows 12 at every width. The failures are the two moments that opt
  *out* of it (W2, and the placeholder in W1), not the ladder.

### Type against Phase 1's targets

| Tier | Target (desktop) | Measured @1440 | Verdict |
|---|---|---|---|
| Hero | 72–96px | 72 | in range, at the floor |
| Major section headings | 48–64px | 52 | in range |
| Editorial statements | 40–56px | 36 (`manifesto` statement) | **below** — W9 |
| Body | 17–19px | 18 | in range |
| Eyebrows | 11–13px uppercase | 12 | in range |

Phase 1 is therefore **narrower than it looks**: the ladder is mostly on target,
and the work is the two opt-outs plus the statement tier, not a global enlargement.
The plan's own instruction — "Do not globally enlarge every heading" — is the
right reading of this table.

### Prose measure

Body copy runs ≈39–84 characters. The widest is the `experiences` section intro
at 84ch and the `plan` body at 83ch; everything else sits at 39–61ch. Phase 1's
"ordinary prose should not become unnecessarily wide" has no violation to fix at
1440, though the two 80ch+ lines are the ones to watch if measures move.

---

## §5 — Decision points for the user

None of these is a visual-polish call, so none is made here.

**D-1 — `reasons` heading level.** Phase 6A asks for more authority in a section
whose 24px `h3` is a recorded, reasoned earlier decision (a second `h2` would be
a second dominant idea in an attached strip). Raising size without raising level
is possible and is probably what the plan means. Flagged because it reverses a
documented choice.

**D-2 — `Preserve the Stories.` vs `Preserve Their Cultural Heritage.`** The plan
names the initiative as *Save the Mountains and Their Cultural Heritage* and
gives the second line as `Preserve Their Cultural Heritage.`; the page ships
`Preserve the Stories.`. This is the initiative's name, and this pass is
explicitly a visual one.

**D-3 — the three Why Terra principles.** Phase 6A lists them as `Local, deeply.`
/ `Built around you.` / `Travel with purpose.`; the page ships `We are based
here` / `We go past the circuit` / `Every journey is built, not booked`. Same
count, same substance, different voice. Phase 6A's verb is "Keep three
principles", so the safe reading is that the shipped copy stands and only the
typography changes.

**D-9 — the Travel With Purpose overlay copy length, raised and resolved in Phase
6 ✅.** 6B asks for *"approximately 2–3 short lines"*; the moment rendered **5 at
desktop and 7 at 390**, could not be fixed by widening the measure, and the
~24-word target landed exactly on the sentence carrying R1's ambition wording and
R3's partners. It also capped 390's scrim. Three options priced in §11.7 —
**closed on 2026-09-01 with option 2**, 38 words → 25, evidence bound kept and
both gate substrings intact. §11.7.1.

**D-1 — resolved 2026-09-01 with no change to the lead.** 6A's item says
*"principle-heading"*, which is the three titles, and those went 18 → 24px
(`title/body` 1.00 → 1.33). The strip lead stays a 24px `h3`, so the component's
recorded `h2` → `h3` demotion is not reversed and hierarchy comes from face and
role rather than size. Both alternatives were measured first: a 32px lead leaves
2px of headroom at 1440 and wraps at 1800, taking the pair to 1233 against a
1200px cap.

**D-4 — the review.** Phase 7A: *"If no verified review exists, temporarily omit
the quote rather than fake one."* No genuine testimonial exists in the content
layer. Unless one is supplied, W1 resolves by **omission**, which removes the
moment and shortens an already-short closing sequence — relevant to W6.

**D-6 — `947,300 km² of stories.`, raised and resolved in Phase 3 ✅ withdrawn.** 3A asks for "stronger
scale" and there is almost none available: 44px is inside the 40–56 band and the
×1.2 root zoom at ≥1800 caps the desktop token at 46.67, so the largest in-band
raise is +4.5%. The measurement instead surfaced that the statement sets in the
**body sans** beneath a **display serif** lead — a face difference, not a size
one. Acting on it means the serif *plus* a `--text-statement-sm` step below
769px, because at 390 the lead is 48 and the statement 44 and two serif lines 8%
apart is the collision `--text-display-sm` is 48 in order to avoid. Full pricing
in §8.4. It changes one of the plan's nine priority lines, so it was the user's
call on the D-5 precedent — **closed on 2026-09-01 with no change.**

---

## §6 — Phase 1: the type ladder and spacing rhythm, measured

Phase 0's gate says the weaknesses must be named *before* any CSS change, and
that no visual problem may be solved by guessing at a new global value. Phase 1
opened by discovering that one of the weaknesses it inherited was itself a guess.

Instrument: `scripts/measure-type-rhythm.mjs`, artefact `assets/type-rhythm.json`.

### §6.0 — W9 is wrong, and why the baseline could not have caught it

**`947,300 km² of stories.` renders at 44px at 1440, not 36px.** W9 asserted 36
and marked the editorial-statement tier as the one tier below its band. It is not
below its band: 44px sits inside the plan's 40–56px target, and 52.8px at ≥1800.

`measure-baseline.mjs:302` collects paragraphs with
`textContent.trim().length > 60`. That filter is correct for the question it was
asking — it is looking for *prose measure*, and a 20-character line has no
measure worth reporting — but it drops every short editorial line on the page.
The statement is 23 characters, so it was never measured at all. The 36px in W9
is `--text-statement-sm`, the ≤768px token, read off the stylesheet;
`ManifestoSection.tsx:147` uses plain `text-statement`, which is 2.75rem at every
width.

Consequence: **the editorial-statement tier needs no change.** The measured
tiers against the plan's bands at 1440:

| Tier | Target | Measured | Verdict |
|---|---|---|---|
| Hero (`h1`) | 72–96 | 72 | in band, at the floor |
| Major section headings | 48–64 | 52 (×6) | in band |
| Editorial statement | 40–56 | **44** | **in band** — W9 withdrawn |
| Body | 17–19 | 18 | in band |
| Eyebrow | 11–13 uppercase | 12 | in band |

Off-band across all four widths, everything: the hero at 390 (52) and 768 (60),
both below 72 and both deliberate — `globals.css` records the 390px probe that
sets them, and the plan's own hero line asks only that mobile stay readable.

### §6.1 — F1: the hero is never the largest heading on the page ⚠

The one hierarchy defect the ladder actually has, and the baseline's heading
table contains the evidence without drawing the conclusion:

| Width | `hero` h1 | `manifesto` h2 | Result |
|---:|---:|---:|---|
| 390 | 52 | **72** | manifesto is 38% larger than the hero |
| 768 | 60 | **72** | manifesto is 20% larger than the hero |
| 1440 | 72 | 72 | tied |
| 1800 | 86.4 | 86.4 | tied |

`ManifestoSection.tsx:110` sets `text-hero` on an `h2`. The base `h1` rule steps
52 → 60 → 72 across the two breakpoints; **the `text-hero` utility does not step
at all**, so the manifesto holds 72px down to 390px while the hero drops to 52px.
On a phone the second thing on the page shouts louder than the first.

This is what "increase heading scale only where hierarchy requires it" is for,
and it is also a plain band violation: the manifesto is a major editorial section
heading, and 72px is above the plan's 48–64px band for one.

### §6.2 — F2: the closing sequence runs at a third of the page's rhythm

Gap between one moment's last visible edge and the next moment's first, ink to
ink (a paper-coloured box has no edge you can see, so only ink, photographs and
grounds that differ from the page ground count):

| Boundary | 390 | 768 | 1440 | 1800 |
|---|---:|---:|---:|---:|
| hero → manifesto | 68 | 68 | 76 | 91 |
| manifesto → beyond-iconic | 132 | 132 | 148 | 177 |
| beyond-iconic → destinations | 163 | 163 | 148 | 178 |
| destinations → experiences | 132 | 132 | 148 | 178 |
| experiences → itineraries | 141 | 142 | 157 | 188 |
| itineraries → reasons | 120 | 119 | 135 | 163 |
| reasons → travel-purpose | 36 | 36 | **44** | 53 |
| travel-purpose → reviews | 44 | 39 | **47** | 56 |
| reviews → trust | 52 | 52 | **63** | 76 |
| trust → plan | 58 | 58 | **69** | 83 |

The upper page holds a consistent 135–157px at 1440. Everything after the
journeys runs 44–69px. The cause is padding, not layout: the editorial sections
share `SECTION_PADDING` (`py-16 tablet:py-18`, 64/72px) while
`ReviewsCarousel.tsx:98` and `CtaBand.tsx:226` use `py-10 tablet:py-12` (40/48px)
and `TrustLogoStrip.tsx:50` uses `py-5 tablet:py-6` (20/24px).

Two of those four are correct and must stay:

- **reasons → travel-purpose (44px).** `reasons` is an attached strip that
  deliberately shares the journeys' boundary (`ReasonsSection.tsx:38`), and
  `travel-purpose` is a full-bleed dark band whose own top edge is the
  transition. A generous paper gap before a hard cinematic edge would read as a
  mistake.
- **reviews → trust (63px).** Phase 7B wants recognition quiet and attached to
  the proof above it.

One is contingent: **travel-purpose → reviews (47px)** belongs to a moment that
D-4 may delete outright. Left to Phase 7A.

One is Phase 1's: **trust → plan (69px)**. The final CTA is a major homepage
moment — the plan's own "strong ending rather than another content section" —
and it currently has the least breathing room of any moment on the page. Phase
7C asks for exactly this ("Give the CTA enough breathing room"); Phase 1 sets the
spacing, Phase 7C polishes the content.

### §6.3 — What Phase 1 confirms is already correct

Recorded so the remaining phases do not "fix" them:

- **Intra-moment rhythm needs no tightening.** Ink-to-ink at 1440, eyebrow →
  heading is 12–18px in every moment on the page (hero 17, manifesto 17,
  beyond-iconic 14, destinations 14, experiences 14 section and 14 per story,
  itineraries 14, reasons 12, travel-purpose 18). Heading → body is 18–46px
  (hero 24, manifesto 32, beyond-iconic 26, experiences 22 and 18–19 per story,
  itineraries 46, reasons 24, plan 22). Phase 1's "tighten excessive gaps between
  eyebrow → heading → body" has **no violation to act on**. The one large number,
  itineraries' 46px, is the heading clearing the top of the first journey card,
  not slack between two lines of type.
- **No clipping and no horizontal overflow at any of the four widths** — 0 of
  each, measured on text ink against its own container rather than on the
  document width alone.
- **No 4–5 line heading stacks on desktop.** The worst at 1440 is two lines
  (beyond-iconic, destinations, travel-purpose, and the three experience
  titles). At 390 the worst is three (`destinations`, `travel-purpose`).
- **Prose measure has no violation.** 39–84 characters; the two widest are the
  `experiences` intro at 84ch and the `plan` body at 83ch, both single blocks
  under their own section heading rather than running text.
- **The script face still appears once**, on `Preserve the Stories.`

### §6.4 — Observations that belong to later phases, not to Phase 1

- **Item titles equal their own section heading.** In `destinations` the four
  chapter names are `h3` at 52px under an `h2` at 52px; in `experiences` the
  three story titles are `h3` at 52px under an `h2` at 52px. Inside one moment,
  four headings at one size. This is defensible as editorial practice — a
  magazine feature title is as large as the section header — and both moments are
  about to be re-scaled anyway. Owners: **Phase 4**, **Phase 5A**. Not changed
  here.
- **D-1 gains a measurement.** §5 recorded the `reasons` principle titles as
  "~15px bold". They are **18px `text-body font-semibold`**
  (`ReasonsSection.tsx:72`) — the same size as the body directly beneath them,
  separated by weight alone. Whatever D-1 decides about the section's `h3`, the
  title-against-body collision is a separate and more clear-cut problem. Owner:
  **Phase 6A**.
- **`reviews` remains the placeholder** (W1): `h2` at 24px, a 36px lorem-ipsum
  quote, a 28px attribution. Owner: **Phase 7A**, blocker.

---

## §7 — Phase 2: the hero crop, the scrim and the header, measured

Phase 2's checklist is photographic, not typographic, and neither existing
instrument could answer a photographic question. `measure-baseline.mjs` records
an image's *rendered* box, which for an `object-cover` background is the
container — the one number that says nothing about the crop. Both existing
instruments also capture `fullPage`, and Playwright scrolls to stitch one, which
latches `SiteHeader`'s `sticky` state. So Phase 2 opened by building
`scripts/measure-hero.mjs`, which shoots the **viewport at scroll 0**.

Two of Phase 2's ten checklist items turned out to name a defect. One of those
was severe and was not in Phase 0's weakness list. Two others were already
satisfied, one of them by something Phase 1 had recorded as a defect.

### §7.1 — W10: the hero crop decapitated its own subject ⛔ **fixed**

`Hero` is `h-screen` over a 16:9 file, so `object-cover` crops on the gap
between the viewport's aspect and the source's — and the container is *narrower*
than the source at every width, so the crop is **horizontal**. At the default
`50% 50%` the visible window, in source pixels of `katavi.jpg` (1920×1080):

| viewport | window | of frame width | left head | right head | pair |
|---|---|---:|---:|---:|---:|
| 390×844 | x 710–1209 | **26%** | **0%** | **0%** | 44% |
| 768×1024 | x 555–1365 | 42.2% | 100% | **0%** | 69.6% |
| 1440×900 | x 96–1824 | 90% | 100% | 100% | 100% |
| 1800×1000 | x 0–1920 | 100% | 100% | 100% | 100% |

The photograph is two giraffes standing tail to tail, one at x 576–1152 and one
at x 1187–1710. A 499px window centred on the frame lands **between them**. The
phone hero rendered a headless torso and a second animal's flank — 44% of the
subject, and none of it identifiable as a giraffe. `assets/hero-crop-390.jpg` is
the window; the pre-fix `hero-rest-390.png` is what it looked like on the page.

This is the defect the plan's *"re-check focal-point crop at all four
breakpoints"* and *"ensure giraffes are not obscured by navigation or text"*
exist to catch, and neither Phase 0 nor Phase 1 could have caught it: Phase 0
recorded `katavi.jpg` at 1920×1080 rendered at 390×844 and called it full-bleed,
which is true and says nothing.

It also gets **worse on a taller phone**: at 390×932 the window is 452px, 23.5%.

**Fixed with `object-[30%_center]`** — one value, no breakpoint branch:

| viewport | window | left giraffe | left head | right giraffe |
|---|---|---:|---:|---:|
| 390×844 | x 426–925 | 60.6% | **100%** | excluded |
| 768×1024 | x 333–1143 | 98.4% | **100%** | excluded |
| 1440×900 | x 58–1786 | 100% | 100% | 100% |
| 1800×1000 | x 0–1920 | 100% | 100% | 100% |

30 and not more is measured, not rounded: candidate windows were cut out of the
source and compared. At **35%** a sliver of the second giraffe's rear returns at
768; at **38%** the left giraffe's mouth reaches the frame edge at 390. Below 30
the body starts leaving the frame. Above 1440 there is almost no horizontal
overflow left to distribute, so the same value shifts the desktop frame 38px and
changes nothing visible; at 1800 it is inert.

The second animal is now **excluded cleanly rather than amputated**, which is the
composition decision inside the fix: at narrow widths the frame holds one
complete giraffe, and at desktop it holds both.

### §7.2 — The scrim survives the recrop, and had more margin than recorded

`derive-scrim.mjs`'s `region()` **could not crop horizontally**. `left: 0,
width` is hard-coded, and `shown = min(height, width / bandAspect)` collapses to
the full height whenever the band is narrower than the file — which the hero
always is. Every hero case therefore derived over all 1920 columns while a phone
shows 499 of them, and the "conservative phone bound of 0.60" quoted in
`Hero.tsx` was a whole-frame number, not a phone number.

`region()` now takes an optional `window` in source pixels, which is opt-in and
leaves every existing case untouched. Re-derived over the windows above:

| | header band (rows 0–10%) | copy band (rows 44–100%) |
|---|---:|---:|
| 390×844 | 0.61 | 0.51 |
| 768×1024 | 0.61 | 0.51 |
| 1440×900 | 0.61 | 0.50 |
| *whole frame, as derived before* | *0.60* | *0.60* |

The shipped gradient runs 0.66 → 0.62 across the header band and 0.62 under the
copy. **It clears all six numbers, so the scrim is unchanged** — that is the
answer to *"re-check hero overlay/scrim after final crop"*, derived rather than
assumed.

The copy band's real requirement is 0.50–0.51, not the 0.60 the whole-frame
derivation reported, so the shipped 0.62 carries **0.11 of margin rather than
0.02**. The frame's brightest rows are its sky and the copy band never contained
them. Recorded rather than spent: lowering the scrim to 0.56 would still clear
the derivation, but the derivation is an argument and `verify-phase3` /
`verify-phase5` measure the rendered page, and no gate is currently asking for
the change.

### §7.3 — F2: the header already disappears into the hero ✅ **withdrawn**

Phase 1 recorded, from a `fullPage` screenshot, that *"the header resolves into a
heavy opaque bar at the foot of the hero, which is the exact thing Phase 2's last
checklist item rules out."* Measured at scroll 0, at all four widths:

```
header background at rest      rgba(0, 0, 0, 0)      box-shadow: none
header background at scroll 200  rgb(36, 43, 48)     box-shadow: 0 0 5px rgba(0,0,0,.2)
```

The bar is the **scrolled** state, and it is correct: `SiteHeader` latches
`sticky` above 20px so the nav stays legible once the hero's scrim has moved off
under it. A `fullPage` capture scrolls in order to stitch, so it composites that
state at its scroll offset — Phase 1 was reading the same capture artefact its
own gate note had already flagged one paragraph earlier, in a different section
of the page. The checklist item is satisfied and needed no change.

⚠ The general lesson, since it has now cost two phases: **`fullPage` cannot be
used to judge anything about a fixed element or an `h-screen` section.** Both
Phase 0 and Phase 1 shipped their screenshots that way.

### §7.4 — What Phase 2 confirms is already correct

Measured, not assumed, at all four widths:

- **One hero photograph.** One `<img>` in the section; no carousel returned.
- **Exactly two actions**, and the fill classification is computed rather than
  read off a `variant` string: `Explore Tanzania` is filled `rgb(217, 162, 26)`,
  `Plan my journey` is `rgba(0, 0, 0, 0)` with the text-arrow. Phase 2's gate —
  *"exactly one gold-filled hero action"* — holds.
- **No miniature labels near the CTA group.** The only small run in the block is
  the eyebrow, which sits above the `h1` where it belongs.
- **The giraffes are not obscured by navigation.** 0% of the subject falls under
  the header box at any width, before or after the recrop.
- **The copy block clears the gradient's 44% threshold at every width** — 46.6%
  · 60.5% · 62.3% · 61.3%, with **390 binding at 2.6 points of margin**. This is
  the invariant the two-band gradient depends on, and it is the reason Phase 2
  did not raise the phone headline.

### §7.5 — Observations that belong to later phases, not to Phase 2

- **The phone upscales the source.** At 390 the window is 499 source pixels
  across 390 CSS pixels — at DPR 2 that is 780 device pixels from 499, a 1.56×
  upscale, and 2.34× at DPR 3. `next/image` is unoptimized in the static export,
  so the browser gets the 1920px file and the softness is in the crop, not the
  delivery. Not fixable by an `object-position`; it would need a taller-cropped
  phone variant of the file. Owner: **Phase 8**, image assertions.
- **`h-screen` is `100vh`, not `100dvh`.** On a mobile browser with dynamic
  toolbars the hero is taller than the visible area on first paint, which pushes
  the CTA group below the fold by the toolbar's height. Playwright cannot show
  this and no gate measures it. Not raised as a Phase 2 defect because it is a
  behaviour of the container, not of the crop. Owner: **Phase 8**, responsive
  review.
- **Two gold pills share the first screen** — the header's `PLAN MY JOURNEY` and
  the hero's `EXPLORE TANZANIA`. Phase 8's assertion is scoped to the hero
  ("Hero: maximum one gold-filled action") and the hero has one, so this is not
  a violation as written. Recorded because the *screen* carries two, which is
  what decision M is about. Owner: **Phase 8**, CTA assertions.

### §7.6 — D-5: hero headline authority ✅ **resolved — withdrawn**

Phase 2 lists *"increase headline authority where space permits"*. Space does
permit: at 1440 the `h1` sets on one line in 890px of a 1296px measure.

Withdrawn at the user's decision, on the evidence that there is no violation to
fix. 72px is inside the plan's own 72–96px band, and `globals.css` records a
uniform system — each display token sits at or near its band floor and the
≥1800px root zoom (×1.2) spans the band. The hero is not an outlier in it:

| tier | 1440 | band | position |
|---|---:|---|---|
| hero | 72 | 72–96 | floor |
| display | 64 | 48–64 | ceiling |
| h2 | 52 | 48–64 | 25% |
| statement | 44 | 40–56 | 25% |

The two ways to act were priced before the decision. A **global** raise of
`--text-hero` to 80 also moves `--text-script` (the 1.4em `<em>` run inside an
`h1`) from 100.8px to 112px, landing on `Cultural `*`Experiences`* on /cultural,
and would require re-running the 390px clipping probe across three routes. A
**hero-local** 5rem override was the surgical alternative — the hero heading has
no script run — at the cost of reversing `Hero.tsx`'s recorded "no local size
override" and raising its `max-w` 1200 → 1280 to keep 96px off a `Book.` widow
at 1800. Neither was taken.

This is the same shape as Phase 1's W9: an instruction whose premise did not
survive measurement.

---

## §8 — Phase 3: the manifesto and Beyond the Iconic, measured

Instrument: `scripts/measure-editorial.mjs` → `assets/editorial.json`, with the
pre-change state preserved at `assets/editorial-before.json`. Section captures
at `assets/editorial-{manifesto,beyond-iconic}-{390,768,1440,1800}.png`, and the
resolved Natron crop written out of the source at
`assets/editorial-manifesto-crop-<w>.jpg`.

Twelve checklist items across 3A and 3B. **One was a real defect — W11 — and it
is a defect no ratio in the Phase 0 baseline could express.** Ten were already
satisfied. One — 3A's statement scale — was re-derived as the plan's Next Step
required and has no headroom left to spend; it is raised as D-6 rather than
acted on.

### §8.1 — W11: the figure and its own copy shared one width rule ⛔ **fixed**

Phase 3A asks that the Natron photograph *"occupy more visual width than the
body copy."* Measured as the ratio of the figure's box to the copy's **content
width**:

| width | figure | copy content | ratio |
|---|---:|---:|---:|
| 390 | 351 | 351 | **1.000** |
| 768 | 691 | 691 | **1.000** |
| 1440 | 1296 | 1136 | 1.141 |
| 1800 | 1600 | 1100 | 1.455 |

At both narrow widths the picture was **exactly as wide as its own text**, and
that is arithmetic rather than coincidence. The figure was `w-[90%]`; the copy
is `max-w-[1280px] px-[5%]`. A percentage padding resolves against the
*containing block* — the section — not against the padded element, so below
1280px the copy's content width is `100% − 10%` of the viewport and the figure's
is `90%` of the same viewport. **They are the same expression.** The clamp only
separates them once the viewport passes 1280px and `max-w` starts binding.

Rendered, the moment's one photograph was inset exactly as far as the paragraph
above it and read as a text-width illustration rather than as the picture —
351×176 on a phone, with the flock band occupying 33 rendered pixels.

**Why no earlier instrument could report this.** `measure-baseline.mjs` records
`widthShare` (image against the *viewport*, 90% — which looks generous) and
`imageVsCopy` (an **area** ratio against a copy block whose box includes its own
trailing whitespace: 0.21 at 390, which looks like a different problem
entirely). Neither is a width comparison, and the ink-width comparison this
instrument added first is not enough either — at 768 the ink ratio is 1.04,
because the examples run does not fill its last line. **Only the container
comparison shows a ratio of exactly 1.000, and only that number identifies the
cause as one shared rule rather than two numbers that happen to be close.**

**The page already had the right answer forty pixels down.** Beyond the Iconic,
in its collapsed single-column state at 390 and 768, runs its figure edge to
edge against copy at `px-[5%]` — ratio **1.111** at both widths. The fix is to
make the manifesto do the same below `tablet` and leave every width at or above
769px untouched:

```
w-full  →  tablet:w-[90%] tablet:max-w-[1600px] tablet:rounded-card
```

`rounded-card` moves behind the breakpoint with it, for the reason
`MediaTextSection`'s editorial branch already records: a 6px radius on the two
corners that touch the page edge reads as a rendering fault, not as a card.

| width | ratio before | ratio after | figure before | figure after | moment before | after |
|---|---:|---:|---|---|---:|---:|
| 390 | 1.000 | **1.111** | 351×176 | 390×195 | 922px · 1.1vh | 942px · 1.1vh |
| 768 | 1.000 | **1.111** | 691×346 | 768×384 | 873px · 0.9vh | 912px · 0.9vh |
| 1440 | 1.141 | 1.141 | 1296×648 | unchanged | 1221px · 1.4vh | unchanged |
| 1800 | 1.455 | 1.455 | 1600×800 | unchanged | 1467px · 1.5vh | unchanged |

The height budget is 1.5vh and `ManifestoSection`'s docblock records that it is
"the tightest moment in the plan against its ceiling". That warning is about
1800, which measures 1.5vh exactly — and **1800 does not move**, because the
change lives entirely below 769px. The two widths that do move cost 19px and
38px on moments at 1.1vh and 0.89vh. The docblock's argument for a *contained*
photograph is untouched: it is an argument about 1440, where 90% still applies.

### §8.2 — 3A: the flamingos survive the crop at every width, with 12 pixels to spare

`aspect-[2/1]` over a 1.499:1 source is a **vertical** crop — the opposite of
the hero's, and the reason W10 has no analogue here. The container is wider than
the source's ratio at every width, so cover uses the full 2048 columns and takes
1024 of 1366 rows; `object-bottom` spends the discarded 342 on the empty sky.
The window is therefore `2048×1024 @ y=342` at **all four widths**, identical,
and the change in §8.1 did not move it.

Four subject bands, read off the frame rather than off the docblock:

| band | source rect | visible | rendered height 390 → 1800 |
|---|---|---:|---|
| `flying` (the single airborne bird) | 627,354 159×59 | 100% | 11.2 → 46.1px |
| `standing` (scattered waders) | 0,800 2048×140 | 100% | 24.0 → 109.4px |
| `dense` (the packed shoreline flock) | 0,936 2048×190 | 100% | 36.2 → 148.4px |
| `reflections` | 0,1126 2048×134 | 100% | 23.0 → 104.7px |

The union of the three bird bands is 100% visible and occupies **44.9% of the
rendered frame height** at every width. Nothing to act on.

⚠ **The one number a later phase must not step on: the flying bird has 12
source pixels of headroom.** It sits at y=354 and the window's top edge is
y=342. Any change to the ratio (a taller crop takes fewer rows), to the anchor,
or to `object-position` decapitates the frame's only isolated subject first, and
it would go without any of the other three bands moving — so a gate watching
"are the flamingos visible" on the flock alone would not see it. It is recorded
as its own band in `SUBJECTS` for exactly that reason.

### §8.3 — 3A: the four remaining items, and why none needs action

- **"Keep one photograph only."** One `img` in the section at every width. ✅
- **"Remove unnecessary explanation."** 41 words across eyebrow, lead, examples,
  statement and kicker, against `HOMEPAGE_COPY_BUDGET.manifesto`'s 65. The
  moment is already 37% under its own budget; there is nothing here that
  "unnecessary" describes. ✅
- **"Keep supporting line substantially smaller than the statement."** Kicker
  18px against statement 44px — **0.41** — at 390, 768 and 1440, and 19/52.8 =
  0.36 at 1800. ✅
- **"Avoid turning the examples into cards, columns or chips."** The `<ul>`
  computes `display: block` with no grid template; no `<li>` carries its own
  fill, border, radius or shadow; the items share **one** x-origin at 390 and
  take 2–3 rows at wider widths, which is inline text wrapping, not columns. The
  `list-none` + `inline` construction is doing what its docblock claims. ✅

### §8.4 — 3A: the statement's scale is re-derived — **D-6 resolved: withdrawn**

The plan's Next Step required this target be re-derived rather than inherited,
because W9 asserted 36px and Phase 1 measured 44px (§6.0). Re-derived on the
shipped build, at all four widths:

| width | lead | statement | kicker | statement ÷ lead |
|---|---:|---:|---:|---:|
| 390 | 48 | 44 | 18 | 0.92 |
| 768 | 52 | 44 | 18 | 0.85 |
| 1440 | 64 | 44 | 18 | 0.69 |
| 1800 | 76.8 | 52.8 | 19 | 0.69 |

**The size has no violation and almost no headroom.** 44px is inside the plan's
40–56px band, and `html { font-size: 120% }` at ≥1800 means a desktop token `T`
renders `1.2T` on a wide screen — so keeping 1800 inside the band caps `T` at
**46.67px**. The largest in-band raise available is 44 → 46, **+4.5%**, which
renders 55.2 at 1800. That is below the threshold at which a size change is
visible at all.

**What the measurement did surface is not a size.** The statement sets in
`bodySans`; the lead sets in `displaySerif`. Every other declarative line on the
homepage is serif. At 44px sans under a 64px serif the line reads as large body
copy rather than as the moment's closing claim — which is what W9's *prose*
described ("reads as fine print") even though its number was wrong.

Two ways to act, priced:

1. **Raise the token.** `--text-statement` 44 → 46. +4.5%, invisible, and it
   moves `ReviewsCarousel` too if `-sm` is touched. Not worth doing.
2. **Change the face, and add the step that change requires.** Setting the
   statement in the display serif gives it the authority the item is asking
   for — but at 390 the lead is 48 and the statement 44, so two serif lines 8%
   apart inside one moment is exactly the collision `globals.css` records
   `--text-display-sm` as being 48 rather than 44 *in order to avoid*. It would
   need `--text-statement-sm` (36px, already defined, already used by
   `ReviewsCarousel`) below 769px, giving a consistent 33–45% step at every
   width instead of today's 8–31%.

Option 2 changes one of the plan's nine priority lines and is a design decision,
not a defect repair. Raised as D-6 rather than acted on, on the D-5 precedent.

**Resolved by the user on 2026-09-01: withdrawn, no change.** The item is closed
on the evidence that there is no violation to fix. Both ways to act were priced
first, and the priced cost is what settled it — option 1 is invisible, and
option 2 buys the desktop line a serif at the price of making the *phone*
statement smaller (44 → 36), which is not what "stronger scale" asks for.

⚠ For a later phase: this is the **second** item in this plan withdrawn after
re-derivation (D-5 was the first), and both had the same shape — a plan item
written against a number the baseline never measured. `measure-baseline.mjs`
filters paragraphs to `length > 60`, so **every short editorial line on the page
is invisible to it**. Any later phase item that names a short line's size should
be re-derived before it is acted on.

### §8.5 — 3B: every item already holds

Nothing in Beyond the Iconic needed changing, and this is the first phase in
this plan where a whole sub-checklist measured clean.

| item | target | 390 | 768 | 1440 | 1800 |
|---|---|---|---|---|---|
| image share, desktop | 55–65% | 100%¹ | 100%¹ | **60.0%** | **60.0%** |
| image bleeds to page edge | — | gap 0 | gap 0 | gap 0 (left) | gap 0 (left) |
| copy column concise | — | 27/28ch | 54/53ch | 34/36ch | 42/41ch |
| exactly one text-arrow CTA | 1 | 1 | 1 | 1 | 1 |
| moment height | ≤1.5vh | 1.0 | 1.0 | 0.8 | 0.9 |

¹ the single-column collapse below `tablet`, which is the intended shape and the
one the manifesto has now been brought into line with (§8.1).

**"Increase image vertical presence slightly if the composition feels too
shallow" — it does not.** The figure is 576px at 1440 and 720px at 1800: **80%
and 80.6% of its own moment's height**, and 64% and 72% of the viewport. There
is no shallowness to correct, and `verify-homepage-journey` already pins the
768px case ("Beyond the Iconic image stays large at 768px — 100.0% wide").

**The heading is unchanged**, as 3B instructs. `Two places, and then the rest of
it` stays; the alternative is not adopted without copy approval.

### §8.6 — The phase gate: measured, not judged by eye

> Manifesto and Beyond the Iconic must remain visually distinct — manifesto
> declarative, Beyond the Iconic explanatory. Neither should look like a normal
> card.

**Not a card, measured as computed decoration.** Both sections: own fill
`false` (both compute to `paper`, the page ground), no border, no radius, no
shadow, at all four widths. Every structural child is `rgba(0,0,0,0)` with the
same absence. The only radius anywhere in either moment is the manifesto
figure's 6px — a rounded *photograph*, with no fill, border or shadow behind it,
and it now applies only from 769px up.

**Distinct, and the numbers say how.** The manifesto is declarative: full-width
stacked blocks, a 64px serif lead, a 44px statement, **no action at all**.
Beyond the Iconic is explanatory: a two-track asymmetric grid (`864px 576px` at
1440), a 52px heading, two body paragraphs and one text-arrow. The manifesto has
no CTA and Beyond the Iconic has exactly one — which is the sharpest
single difference between a declaration and an explanation that hands off.

### §8.7 — Two capture hazards, one of them new

The instrument shoots **element screenshots with the header removed**, and both
halves of that were arrived at by being wrong first.

- **`fullPage` is not used**, per §7.3. Neither of these moments is fixed or
  `h-screen`, so it would not have misled here, but there was no reason to carry
  the hazard.
- **`visibility: hidden` does not remove a `position: fixed` element from an
  element screenshot.** The first version hid the header that way. Computed
  `visibility` was `hidden` on the header *and* on its children — confirmed
  inside the same `evaluate` — and the nav bar still painted across the top of
  every frame. An element screenshot is a clipped viewport capture, and a fixed
  element owns its own compositing layer that `visibility` does not invalidate.
  `display: none` removes it and the frame comes back clean. Safe to use because
  a fixed element "contributes no box of its own to the flow" (`NavDrawer`'s own
  docblock), so nothing below it moves.

There was an intermediate wrong answer too, worth recording because it is the
one that looks right: `SiteHeader` carries `transition-all`, which makes
`visibility` a *transitioned* property, discrete at 50% of 150ms. Setting
`transition: none` first was a real bug fix — it just was not the bug.

**Same family as §7.3 in all three cases: the capture was not showing the state
the code had set.** Every number in `editorial.json` comes from the DOM probe,
which runs before any of this, so no measurement in §8 depends on it.

---

## §9 — Phase 4: the destination mosaic, measured

Phase 4's checklist has twelve items and `scripts/` answered three of them, so
the phase opens the way Phases 2 and 3 did: with a new instrument,
`scripts/measure-mosaic.mjs`, and a pre-change record at
`assets/mosaic-before.json` across 390 / 768 / 1440 / 1800.

The instrument's own docblock says why each measurement exists. What it records
that nothing else does: the gallery box separated from the section box and the
heading block; the four tile rects with distinct-width / distinct-height /
distinct-area counted separately; every text run *in* a tile rather than the two
that are expected; actions classified by **gold** and not merely by fill; the
scrim band sampled from rendered pixels per tile **and per run**; a real Tab
walk; and a whole-page photographic-mass ranking, because the phase gate needs a
denominator it did not have.

### §9.1 — Two of the twelve items were reported as defects by an instrument bug, not by the page

Both were caught by disbelieving the first run, and both are recorded because
the failure shapes generalise.

**Focus.** The first run reported `focus MISSING: north, south, west, coast` —
all four tiles with no keyboard focus at all, at every width. The tiles are
fine. The **walk** was wrong: `Tab` does not resume from the top of the
document, it resumes from the *sequential focus navigation starting point*, and
the pixel sampler that ran first had called `scrollIntoView` on each overlay in
turn, leaving that point past the mosaic. The walk began in `experiences` — the
moment immediately after — recorded fourteen stops to the end of the footer, and
never saw a tile.

⚠ **A missing focus ring and a walk that never reached the element produce the
same output.** `document.body.focus()` does not fix it, because `body` is not
focusable and the call is a silent no-op. Focusing `documentElement` under a
temporary `tabindex="-1"` does, and the walk now runs *before* the samplers.

Corrected, every tile is reached and every tile paints:

| Width | north | south | west | coast | ring |
|---|---|---|---|---|---|
| 390 | tab 7 | 8 | 9 | 10 | `2px solid rgb(22,26,29)` @ 4px offset |
| 768 | 7 | 8 | 9 | 10 | same |
| 1440 | 11 | 12 | 13 | 14 | same |
| 1800 | 12 | 13 | 14 | 15 | same |

`matches(':focus-visible')` is **true** in all sixteen — the property that
settles it, and the one a computed-style read cannot answer. Item ✅.

**Gold buttons.** The first run reported `filled actions 4` at every width. There
is no button in the mosaic. The tile's own `<a>` carries `bg-ink` — the
placeholder ground the photograph loads over — so it computes as filled while
painting nothing the reader ever sees. Classified by fill alone, the answer to
*"do not add yellow buttons inside tiles"* is wrong at every width.

The classifier now asks the narrower question the item actually asks: is the
computed fill within reach of the gold token. **`gold actions 0`** at all four
widths. Item ✅.

⚠ This cuts against a rule three instruments in this plan share — *classify an
action by computed fill, not by its `variant` string* — and it does not overturn
it. Computed fill is still the right instrument; `filled` is just not the right
**question** when the item names a colour. Both numbers are kept.

### §9.2 — Six items were already satisfied, measured

| Item | Measured |
|---|---|
| Preserve one asymmetric composition | Four tiles, four grid spans, no two alike at `nav`+ |
| Keep The North as the dominant tile | Largest at **every** width. 1.52x the next at 390/768, **1.78x** at 1440/1800 — against the 1.5x `verify-homepage-journey` asserts |
| Do not use four equal cards | Area spread **98.3–113%** of the mean. Four equal cards is 0% |
| Overlay only: chapter number, region name | Exactly **2 runs, 4 words** per tile, at all four widths, all sixteen tiles |
| Do not add paragraph descriptions | `paragraphsBeyondLabel` **0** everywhere |
| Every tile has visible keyboard focus | §9.1 |

### §9.3 — Contrast: the four are compatible, and the 12px label clears its floor everywhere

*"Ensure all four photographs have compatible contrast treatment"* is **not** the
question `verify-contrast` answers. That gate asks whether each tile passes its
floor; this item asks whether the four read as one set. A tile at 14:1 and a tile
at 8.5:1 both pass and do not match.

Sampled from rendered pixels, with the tile's own type hidden, per run:

| Width | label 12px (floor **9.22**) | region name (floor 3) | band meanLum spread |
|---|---|---|---|
| 390 | 10.90 – 14.94 | 10.87 – 15.13 | 50.1% of mean |
| 768 | 10.89 – 14.94 | 10.87 – 15.13 | 57.8% |
| 1440 | 10.76 – 12.70 | 10.89 – 13.86 | 46.1% |
| 1800 | 10.88 – 12.18 | 10.83 – 13.68 | 36.4% |

**Every run clears its floor at every width**, the 12px `CHAPTER 0N` included —
which is the run `derive-scrim.mjs` holds to 9.22 and the one that sets the
scrim. Item ✅, with the margin recorded: the worst run on the page is **10.76**
against 9.22, a 17% margin.

⚠ **The whole-band number is not the run number, and reading the wrong one would
have manufactured a defect.** Averaged over the entire overlay box, the 1800
figures are 8.46 / 8.74 / 8.84 for west, coast and north — all *below* 9.22, and
it would have been easy to report three contrast failures. The overlay box is
wider and taller than the ink in it; the band it adds is the part no glyph
crosses. The per-run sample is the honest one.

**The spread is real but it is the photographs, not the treatment.** All four
tiles carry the identical scrim — same `color-mix` at 86%, same ramp, same
`--scrim-band` — so nothing about the *treatment* differs. What differs is what
is under it: `lake-tanganyika.jpg` is the darkest at the crop (meanLum 0.0186 at
768) and `zanzibar-3.jpg` the brightest (0.0343), an 84% difference in band
luminance between the two. Both clear the floor comfortably, and the item says
*compatible*, not *identical*. Recorded rather than acted on.

### §9.4 — ⛔ W12: the mosaic is the only photographic moment on the page that gets *smaller* as the screen grows

This is the phase's real defect, and it is not the one W5 described.

W5 measured the mosaic at 1014px at 1440 and called it undersized against its
whitespace. The height is a symptom. The cause is that **both** of the mosaic's
dimensions are frozen above `nav`:

- `nav:h-[680px]` — a literal height on the grid;
- `mx-auto max-w-[1280px]` on its container.

So from 1241px upward the four photographs are the **same absolute size at every
viewport**. Photographic mass, in screenfuls (rendered image area ÷ one viewport):

| Moment | 1440 | 1800 | |
|---|---:|---:|---|
| `hero` | 1.00 | 1.00 | full-bleed |
| `travel-purpose` | 1.00 | 1.00 | full-bleed |
| `manifesto` | 0.65 | **0.71** | ↑ figure escapes the container |
| `beyond-iconic` | 0.38 | **0.43** | ↑ |
| **`destinations`** | **0.57** | **0.40** | ↓ **−30%** |
| `experiences` | 0.47 | 0.31 | ↓ (Phase 5) |
| `itineraries` | 0.17 | 0.11 | ↓ (Phase 5) |

**The split is exact and it is structural.** Every moment that *grows* has a
figure that escapes `max-w-[1280px]`; every moment that *shrinks* is inside it.
`ManifestoSection.tsx:166` is the pattern — the figure is a sibling of the copy
container at `tablet:w-[90%] tablet:max-w-[1600px]`, so at 1800 it renders
**1600px wide**. The mosaic's gallery renders **1100px** at the same viewport.

> The page's designated **gallery** moment — four photographs, the one section
> whose whole job is *"Tanzania contains four different worlds"* — is 500px
> narrower at 1800 than the single photograph in the editorial section directly
> above it.

Measured gallery box, per width: 351 × 734 (390) · 691 × 1430 (768) · **1136 ×
680** (1440) · **1100 × 680** (1800). It is narrower at 1800 than at 1440,
because `px-[5%]` resolves against the 1280px container and the root zoom at
`wide` scales the padding while the cap does not move.

This also answers *"make the mosaic visually important enough to balance its
surrounding whitespace"* with a number: the gallery is **67%** of its section at
1440 and **63.1%** at 1800, the loss going to a heading block that grows from
190px to 226px while the photographs do not.

### §9.5 — The phase gate needs a definition, and on one reading it currently fails

*"The mosaic must be one of the three strongest visual moments on the page."*
"Strongest" is not a measurement, so the instrument records the two candidate
readings and they disagree:

| Reading | 390 | 768 | 1440 | 1800 |
|---|---:|---:|---:|---:|
| Rank by photographic mass | **3rd** | **1st** | 4th | **5th** |
| Rank by rendered height | **3rd** | **2nd** | **3rd** | **3rd** |

By height it already passes everywhere. By photographic mass it passes below
`nav` and fails above it — which is the same fact §9.4 measures, seen from the
gate.

**The arithmetic of third place.** `hero` and `travel-purpose` are 1.00
screenfuls by construction — both are full-viewport photographs, and the plan's
own rhythm names them the two cinematic moments. They are 1st and 2nd at every
width and should be. So the gate is a contest for **third**, and third is held by
`manifesto`:

| To reach 3rd by photographic mass | needs | in the plan's 35–50% band? |
|---|---:|---|
| at 1440 — pass `manifesto` (839,808 px²) from 743,663 | **+12.9%** | yes, comfortably |
| at 1800 — pass `beyond-iconic` (777,600) from 714,197 | +8.9% | yes |
| at 1800 — pass `manifesto` (1,280,000) from 714,197 | **+79%** | **no** |

⚠ **The plan's own numbers conflict at 1800.** "Increase the mosaic's total
desktop footprint approximately 35–50%" and "must be one of the three strongest
visual moments" are satisfiable together at 1440 and not at 1800. A 35–50% raise
lands the mosaic at **4th** at 1800 — past `beyond-iconic`, behind `manifesto`.

Raised as **D-7**, on the D-5 / D-6 precedent: it changes a stated target, so it
is the user's call rather than the visual pass's. Priced in §9.6 — where a
second conflict turns up that is sharper than this one: the 35-50% target also
collides with a **shipped gate**, `verify-homepage-journey:609`, which holds the
moment to 1.2vh and leaves it **66px** of height headroom at 1440.

### §9.6 — D-7: the footprint target collides with a shipped gate, priced

⚠ **The first pricing of this decision was wrong and is replaced.** It costed the
two levers against the moment ranking and never checked them against
`verify-homepage-journey:609` — *"the chapter gallery is at most 1.2vh on
desktop"*, a **shipped, passing gate** that encodes `ChapterMosaic`'s own
recorded design decision (*"the moment's budget is 1.2 viewport heights"*).

The budget is the binding constraint, and it is tight:

| | section today | 1.2vh budget | headroom |
|---|---:|---:|---:|
| 1440x900 | 1014px (144 pad + 190 head + **680 gallery**) | 1080px | **66px** |
| 1800x1000 | 1078px (173 pad + 226 head + **680 gallery**) | 1200px | 122px |

So the gallery can gain **66px of height at 1440** and no more. Everything past
that has to come from width — and width, on a fixed-height grid, flattens the
tiles, because the rows are `1.55fr / 1fr` inside a stated height.

**Three coherent options, and none of them is free.**

**Option 1 — width only.** `nav:w-[95%] nav:max-w-[1600px]` on the moment's
container, gallery height untouched at 680.

| | width | tile area | rank | dominant tile aspect |
|---|---|---|---|---|
| 1440 | 1136 → **1368** | +20.4% | **3rd** (passes `manifesto`) | 1.86 → **2.25** |
| 1800 | 1100 → **1600** | **+45.5%** | 4th | 1.81 → **2.64** |

Section height does not move at either width, so the 1.2vh gate is untouched.
Cost: the tiles letterbox. The Coast goes to **3.50:1** at 1800 — a banner, not
a photograph.

**Option 2 — proportional, and raise the budget to 1.5vh.** Same container, and
the gallery's literal `nav:h-[680px]` becomes an aspect ratio so height follows
width and the composition keeps its shape.

| | width x height | tile area | rank | aspects |
|---|---|---|---|---|
| 1440 | 1368 x 819 | **+45.0%** | **3rd** | unchanged |
| 1800 | 1600 x 958 | +104.9% | **3rd** (passes `manifesto`) | unchanged |

Section becomes **1.28vh** at 1440 and **1.36vh** at 1800. Cost: it requires
editing `verify-homepage-journey.mjs:609` and `ChapterMosaic`'s docblock. 1.5vh
is not an arbitrary replacement — it is the budget the **manifesto** already
carries, and the manifesto is precisely the moment the mosaic has to overtake
for third place.

**Option 3 — stay inside 1.2vh, keep the aspects.** Width and height both scale,
capped by the budget.

| | width x height | tile area | rank | |
|---|---|---|---|---|
| 1440 | 1246 x 746 | +20.4% | **3rd** | section lands on **exactly** 1080px |
| 1800 | 1297 x 802 | +39.0% | 4th | |

Cost: **+20.4% at 1440 is well under the plan's own 35–50%**, and the section
sits on the gate's threshold to the pixel, which is not a place to leave a
passing check.

**The recommendation is Option 2.** The 1.2vh budget was derived for a mosaic
that was deliberately compact; Phase 4 exists because that mosaic is now *"the
largest remaining visual weakness in the upper homepage"*. A budget that makes
the phase's stated goal arithmetically unreachable is the thing that should
move, and it should move to a number already in use on this page rather than to
one invented to fit. Option 2 is also the only option that reaches third place
at **both** desktop widths and the only one that does not letterbox the
photographs.

⚠ It edits a shipped gate, which is why it is D-7 and not a visual-pass call.

### §9.7 — Two items belong to the tablet arrangement, and W5's real number

*"On mobile, preserve hierarchy rather than simply stacking four identical
full-width cards."* Not four identical cards — but not four distinct tiles
either:

| Width | distinct widths | distinct heights | distinct areas |
|---|---:|---:|---:|
| 390 | 2 | 3 | **3** |
| 768 | 2 | 3 | **3** |
| 1440 | 4 | 2 | **4** |
| 1800 | 4 | 2 | **4** |

Below `nav`, **The South and The West are the same tile** — 170×212 at 390,
340×425 at 768, identical to the pixel, because `SLOTS` gives both
`col-span-1 aspect-[4/5]`. The mosaic has three levels of hierarchy on a phone
and four on a desktop. `verify-homepage-journey` asserts four *distinct areas*;
it evidently does not assert them below `nav`.

**W5's 768 swell, with its cause.** 1678px, **1.64vh** — 65% taller than the same
moment at 1440 and the largest single jump of any moment at any width. The
gallery alone is 1430px of it. The cause is arithmetic: below `nav` the tiles are
sized by **aspect ratio**, so at 768 a full-width tile at `aspect-[7/6]` is 592px
tall on its own, and the column sums to 592 + 425 + 389 + two 12px gaps. The
`nav` breakpoint is 1241px, so 768–1240px — every tablet and small laptop — runs
the phone arrangement at tablet width.

At 768 the moment is **1.23 screenfuls of photograph** and ranks **1st on the
page** by photographic mass. It is not undersized there. It is the opposite.

### §9.8 — Measured, no action, with the numbers a later phase must not step on

- **The overlay outgrows the flat scrim band at every width.** `--scrim-band` is
  a fixed 95px below `nav` and 130px at it; the overlay it exists to cover is
  **type**, which steps at `nav` and again at `wide` where
  `html { font-size: 120% }` scales the runs *and* the padding. Overlay height ÷
  band: 100/95 (+5) at 390 and 768, 137/130 (+7) at 1440, **162/130 (+32)** at
  1800. The type sits partly in the ramp rather than on the solid part — and it
  survives, because the ramp does not clear until `band × 2.3` = 299px and the
  label's top at 1800 is 162px up, 54% of the way. ⚠ **That 54% is the number a
  later change must not step on.** It is the same class of hazard as the
  manifesto's 12-pixel flamingo headroom (§8.2): a single value that a type
  change, not a layout change, would spend.
- **`verify-contrast` runs at 1440 only** (`verify-contrast.mjs:127`). Every
  number in §9.3 at 390, 768 and 1800 is outside every shipped gate. Nothing
  fails there today; the point is that nothing would have said so.
- **The four chapter names are `h3` at 52px under an `h2` at 52px** — §6.4 parked
  this here. Confirmed at 1440 and 1800 (62.4px both at `wide`). Four headings at
  one size inside one moment, which §6.4 already argued is defensible editorial
  practice. Unchanged.
- **Item 12's denominator is now on disk.** The whole-page photographic-mass and
  height rankings are recorded per width in `mosaic-before.json` under
  `byPhoto` / `byHeight`, so Phase 5 and Phase 8 can re-run the same comparison
  rather than re-derive it. `experiences` (0.47 → 0.31) and `itineraries`
  (0.17 → 0.11) shrink from 1440 to 1800 for **the same reason** the mosaic does
  — both are inside `max-w-[1280px]`. Owner: **Phase 5**.

### §9.9 — D-7 resolved: Option 2, shipped and measured

Closed by the user on 2026-09-01: **Option 2 — scale proportionally, budget
1.2vh → 1.5vh.** Two class-list changes in `ChapterMosaic.tsx` and one number in
`verify-homepage-journey.mjs`.

| | container | gallery | tile area | screenfuls | section | rank by photo |
|---|---|---|---:|---:|---|---:|
| 1440 before | 1136 | 1136 × 680 | 743,663 | 0.57 | 1014px · 1.13vh | 4th |
| 1440 **after** | **1368** | **1368 × 819** | **1,085,466** | **0.84** | 1153px · **1.28vh** | **3rd** |
| | | | **+46.0%** | | budget 1350px | |
| 1800 before | 1100 | 1100 × 680 | 714,197 | 0.40 | 1078px · 1.08vh | 5th |
| 1800 **after** | **1600** | **1600 × 958** | **1,483,652** | **0.82** | 1356px · **1.36vh** | **3rd** |
| | | | **+107.7%** | | budget 1500px | |

**+46.0% at 1440 is inside the plan's 35–50% band.** The 1800 figure is more
than double, and that is the shrink being repaired rather than an overshoot:
1800's *baseline* was depressed by the same defect (§9.4), and the moment lands
at **0.82 screenfuls against 1440's 0.84** — the two desktop widths now agree,
where before they differed by 43%.

**The composition is preserved to three decimal places.** This was Option 2's
whole argument and it is worth recording as a measurement rather than a claim:

| Tile | 1440 before → after | 1800 before → after |
|---|---|---|
| north | 1.863 → **1.858** | 1.810 → **1.859** |
| south | 0.912 → **0.913** | 0.881 → **0.912** |
| west | 1.782 → **1.781** | 1.725 → **1.781** |
| east/coast | 2.519 → **2.513** | 2.445 → **2.514** |

1800's aspects moved *toward* 1440's rather than away — the two widths now render
the same composition, which the frozen height never did. Option 1 would have
taken The Coast to **3.50:1** at 1800.

**Below `nav`, nothing moved — to within one pixel.** The swap from
`max-w-[1280px] px-[5%]` to `w-[90%]` is arithmetically a no-op under a 1280px
viewport (W11's equivalence), and the record confirms it: **390 is byte-identical**
across section, gallery and all four tile rects. 768 differs by **1px on two
tiles** — south and west go 425 → 424, because `aspect-[4/5]` over a 339.6px
column resolves to 424.50 from one rule and 424.51 from the other. Gallery height
(1430px) and section height (1678px) are unchanged, so it does not propagate.

**W5's 768 swell is untouched**, deliberately: at 768 the moment is already 1st
on the page by photographic mass and the render reads correctly (§9.7). The
tablet arrangement was not the defect.

### §9.10 — Item 8 re-measured after the change

The tiles are 20–41% taller, so the fixed `--scrim-band` now covers **less** of
each tile — which is the direction that helps:

| Tile | band as % of tile, 1440 | 1800 |
|---|---|---|
| north | 32.2% → **26.6%** | 32.4% → **22.8%** |
| south | 32.2% → **26.6%** | 32.4% → **22.8%** |
| west | 49.9% → **41.3%** | 50.2% → **35.3%** |
| coast | 49.9% → **41.3%** | 50.2% → **35.3%** |

The 12px `CHAPTER 0N` label — the run that sets the scrim — clears its 9.22 floor
at every width after the change: **10.76 – 13.49** at 1440 and **10.76 – 13.35**
at 1800. `verify-contrast` re-run: **PASS, 258 runs across 4 routes.**

⚠ The overlay-versus-band overflow of §9.8 is **unchanged** — still +7px at 1440
and **+32px at 1800** — because it is a property of the type, not of the tile.
The 54% figure stands as the number a later type change must not step on.

### §9.11 — What Phase 4 leaves for later phases

- **`experiences` (0.47 → 0.31 screenfuls) and `itineraries` (0.17 → 0.11) still
  shrink from 1440 to 1800**, for exactly the reason the mosaic did: both are
  inside `mx-auto max-w-[1280px] px-[5%]`, whose content width narrows as the
  viewport grows. The repair is the one shipped here. Owner: **Phase 5**.
- **Below `nav` the mosaic has three levels of hierarchy, not four** — The South
  and The West are the same tile, because `SLOTS` gives both
  `col-span-1 aspect-[4/5]` (§9.7). Not changed: the plan's item is about *"four
  identical full-width cards"*, which is not what ships, and altering the phone
  arrangement is a composition change this pass is a non-goal for.
- **`verify-contrast` runs at 1440 only.** Unchanged, and now more load-bearing:
  the mosaic's geometry above `nav` moved substantially and only the 1440 slice
  of that is gated. Owner: **Phase 8**.

## §10 — Phase 5: the experience sequence and the journey gallery, measured

Phase 5's checklist has nineteen items across two sub-sections and `scripts/`
answered two of them, so the phase opens the way Phases 2, 3 and 4 did: with a
new instrument, `scripts/measure-sequence.mjs`, and a pre-change record at
`assets/sequence-before.json` across 390 / 768 / 1440 / 1800.

One file for two sections, because **eleven of the nineteen items are the same
question asked twice** — image scale, distinctness, run inventory, gold actions.
Two instruments would have meant two probes that have to agree with no gate
making them. The section-specific parts are `EXPERIENCES_PROBE` and
`JOURNEYS_PROBE`; everything either could need is one source string injected
into both.

What it records that nothing else does: the container's **content width**
separated from its box; photograph area separated from section box; the
figure/copy split as a **rendered ratio and a side** rather than as a
`col-span`; a sentence count per body run; ink height rather than box height for
the metadata block; actions classified by gold and not merely by fill; the
journey badge's ink reach against the flat radius of the wash under it; a real
Tab walk; and the whole-page photographic-mass ranking Phase 4 established.

### §10.1 — The instrument ran clean on the first attempt, which is new

Phases 2, 3 and 4 each lost a run to an instrument bug — the stitched header,
the `visibility: hidden` sample, the Tab walk that started past its subject and
the classifier that asked about fill instead of gold. This one reported nothing
that turned out to be false, because all four of those failures were already
written down and their fixes were carried in rather than rediscovered:

- The Tab walk resets the **sequential focus navigation starting point** with a
  temporary `tabindex` on the root, and runs **before** `sampleBand` rather than
  after it. §9.1.
- The action classifier asks *gold*, not *filled*. This mattered here too:
  `JourneyGallery`'s media wrapper carries `bg-ink` as its placeholder ground,
  so a fill-only classifier would have reported three filled buttons in a moment
  whose whole point is that it has none.
- Element screenshots with the header at `display: none`, never `fullPage`.
- `blur()` before the composition capture, so the section is not photographed
  with one item wearing its focus ring.

The one thing that needed care was new: `page.evaluate` serialises the function
it is given, so a probe cannot close over a helper defined beside it. Two probes
needing the same eight helpers is why `sequenceProbeSource` is a string that
both probes are built from with `new Function` — the alternative is two copies
that can disagree, in the one file whose purpose is that they cannot.

### §10.2 — ⛔ W13: both Phase 5 sections were the only moments on the page that got *less* photographic as the screen grew

Phase 4 diagnosed this and handed it on (§9.11). Measured directly, it is worse
than the handoff recorded, because the comparison it was missing is what the
rest of the page does over the same 360px of extra width.

Photographic mass, 1440 → 1800, every moment:

| Moment | 1440 | 1800 | Change |
|---|---:|---:|---:|
| hero | 1,296,000 | 1,800,000 | **+38.9%** |
| travel-purpose | 1,296,000 | 1,800,000 | **+38.9%** |
| destinations | 1,085,466 | 1,483,652 | **+36.7%** |
| manifesto | 839,808 | 1,280,000 | **+52.4%** |
| beyond-iconic | 497,664 | 777,600 | **+56.2%** |
| **experiences** | 613,404 | **565,533** | **−7.8%** |
| **itineraries** | 215,460 | **196,296** | **−8.9%** |

Every photographic moment on the page grows between 37% and 56%. These two
shrink. `experiences` loses its rank to Beyond the Iconic on the way — 5th at
1440, **6th at 1800** — and `itineraries` was already last of the seven at
**0.17 screen-fulls**, the least photographic moment on the page that contains a
photograph at all.

The cause is W11's percentage-padding trap, third occurrence: `mx-auto
max-w-[1280px] px-[5%]` freezes the box at the cap while the padding keeps
resolving against the viewport, so **content width falls as the viewport
rises** — 1136px at 1440, **1100px at 1800**, 61.1% of the screen.

### §10.3 — Eleven of the nineteen items were already satisfied, measured

Recorded because the *margins* are what a later phase can step on, not the
verdicts.

| Item | Measured | Margin |
|---|---|---|
| 5A "Make Mahale the visual anchor" | largest image at both desktop widths | **1.39x** the next largest at 1440, 1.40x at 1800 |
| 5A "Preserve different image/text relationships" | sides left / right / left; three distinct splits | 58.9 / 54.9 / 45.1 |
| 5A "Avoid identical card dimensions" | 3 distinct figure widths, 3 heights, 3 areas | at `nav` and above only — see §10.5 |
| 5A "Keep one sentence of body copy" | 1 / 1 / 1 | 17 / 17 / 14 words |
| 5A "location eyebrow + editorial title" | 3 runs per story, no fourth | — |
| 5A "only one DISCOVER ALL EXPERIENCES, after the sequence" | 1 tail action; **0** filled and **0** gold actions inside the three stories | the 3 counted actions are the story links themselves |
| 5B "Remove unnecessary labels" | 6 runs per card = numeral, `Days`, title, regions, body, arrow | exactly the five things the item names |
| 5B "duration; region; title; one sentence; text-arrow" | all present on all three | body 1 / 1 / 1 sentences |
| 5B "No price" | **0** currency hits in the moment | matches `verify-homepage-journey`'s own assertion |
| 5B "No repeated gold CTA pills" | **0** gold actions in cards | 0 filled, because the classifier asks gold |
| both — keyboard focus | all six items reached by Tab, `:focus-visible` true, **2px** ink outline | 18–23 stops to reach them |

`itineraries` at 0.17 screen-fulls sitting beside "no price, no gold pills, one
sentence, exactly five fields" is the phase in one line: **the journey moment's
restraint was already right and its scale was not.**

### §10.4 — The repair, measured

Phase 4's shipped container, applied to both sections:

```
mx-auto max-w-[1280px] px-[5%]
→ mx-auto w-[90%] max-w-[1280px] nav:w-[95%] nav:max-w-[1600px]
```

| | content width | photograph | screen-fulls | rank by photo |
|---|---:|---:|---:|---:|
| experiences 1440 | 1136 → **1368** | 613,404 → **900,120** (**+46.7%**) | 0.47 → **0.70** | 5th → **4th** |
| experiences 1800 | 1100 → **1600** | 565,533 → **1,229,468** (**+117.4%**) | 0.31 → **0.68** | 6th → **5th** |
| itineraries 1440 | 1136 → **1368** | 215,460 → **318,811** (**+48.0%**) | 0.17 → **0.25** | 7th |
| itineraries 1800 | 1100 → **1600** | 196,296 → **435,030** (**+121.6%**) | 0.11 → **0.24** | 7th |

Both sections now **grow** from 1440 to 1800 — experiences +36.6%, itineraries
+36.5% — against hero's +38.9% and the mosaic's +36.7%. W13 is closed: no moment
on the page shrinks any more.

**Two items were satisfied as a side effect, and neither was the change.** The
journey card is wider, so its title stops wrapping:

- `media%card` **50.1 → 58.9** at 1440 (59.7 at 1800) — 5B "cards may align as
  three columns but should have generous image presence".
- metadata block **187 → 157px of ink, 6 lines → 5** — 5B "reduce visual density
  of metadata", which is the item that would otherwise have been answered by
  deleting something.

Below 1280px the change is arithmetically a no-op and the measurement confirms
it: 390 is byte-identical in both sections (246,402 and 207,903px², unchanged),
768 differs by 108px² and 6px² from sub-pixel rounding.

### §10.5 — Measured, no action, with the numbers a later phase must not step on

- **The three experience stories are identical at 390 and 768.** One distinct
  figure width, one height, one area; splits 50/50/50, all stacked; Mahale's
  anchor ratio is **1.00x**, so the sequence has no visual anchor below `nav`.
  `BEATS` only applies at `nav` and up, and all three photographs are locked to
  `aspect-[3/2]`. This is the same shape as Phase 4's phone-hierarchy item and
  gets the same answer for the same reason: varying the arrangement below `nav`
  is a composition change, and composition is not what this pass is for. Unlike
  Phase 4's version, the plan's item here carries no "on mobile" qualifier, so
  it is recorded as a **known gap** rather than as a misreading.
- **`sizes` is inert.** `next.config.ts` sets `images.unoptimized`, and under it
  `next/image` emits neither `srcset` nor a `sizes` attribute — the probe reads
  `sizes` as `null` in the DOM at all four widths. Every viewport is served the
  full-size original. The `BEATS` values were re-derived anyway (46/39/32 →
  **54/46/38vw**, against a measured 54.2/46.1/38.0) because a number that is
  wrong and unobservable is the kind that is still wrong on the day it starts
  mattering. `JourneyGallery`'s 30vw needed no change: measured 30.2.
- **The two milder splits.** 5A asks for "approximately 60/40 or similarly
  asymmetric". Beat 1 is **58.8/41.2** and holds; beats 2 and 3 are **54.8/45.2**
  and **45.2/54.8**, which are asymmetric but not by much. Unchanged: the
  component's docblock argues the 7/6/5 step is what stops the third story
  reading as a repeat of the first, the three splits are distinct and the sides
  alternate, and both properties `verify-homepage-journey` asserts still hold.
- **`verify-contrast` still runs at 1440 only**, and this phase makes it more
  load-bearing again: both moments' geometry above `nav` moved substantially and
  only the 1440 slice is gated. §10.6 is what that gap actually cost. Owner:
  **Phase 8**.

### §10.6 — ⛔ The journey badge was running off its own scrim at 1800, and no gate could have seen it

Not on the checklist. Found because the instrument was told to measure the
badge's ink reach against the flat radius of the wash under it — the comparison
`ChapterMosaic`'s docblock makes for `--scrim-band` and nothing made here.

The wash was a radial with **pixel** literals: flat 0.86 to 95px, out by 170.
Everything it exists to cover is **rem** — the badge's `left-5 top-4` offsets,
its 24px numeral, its 12px `Days`. At `wide` the page sets
`html { font-size: 120% }`, so the type and its offsets scaled and the wash did
not:

| width | badge ink reach | flat radius | overflow |
|---|---:|---:|---:|
| 390 / 768 / 1440 | 90 / 90 / 91px | 95px | **−4 to −5px** |
| **1800** | **104px** | 95px | **+9px** |

Two properties made it invisible. The geometry is a literal inside a Tailwind
arbitrary-value class rather than a custom property a gate can read, and
`verify-contrast` runs at 1440, where the overflow is negative.

**It never became a contrast failure**, and that is the honest form of the
finding: the band samples **11.13–13.74** against the 9.22 `read-over-photo`
floor at 1800, because these three photographs happen to be dark in that corner.
It was a defect waiting on a lighter photograph, not one on the page.

Fixed by changing the unit, not by adding a breakpoint variant: 10.625 / 5.9375
/ 8.125rem are 170 / 95 / 130px at a 16px root, so the geometry below `wide` is
unchanged **to the pixel** — measured −5/−5/−4, −5/−5/−5, −5/−4/−5 before and
after — and at 1800 the stops become 204 / 114 / 156px and the reach clears by
**−10px**. One unit, no second gradient string, and the wash now scales with the
only thing it was ever measured against.

### §10.7 — ⛔ D-8: the phase's own items collide with two shipped budgets

The same shape as D-7, and this time with two gates and a phase after it.

`verify-homepage-journey` fails 2 of 136 on the repaired page:

| Gate | Result | Over by |
|---|---|---:|
| the experience sequence is at most 2.1vh | 1905px of 1890px (2.12vh) | **15px** (0.8%) |
| journeys and the reasons strip are at most 1.1vh together | 993px of 990px (1.10vh) | **3px** (0.3%) |

Both budgets were derived against a **1136px** container that no longer exists.
The photographs are aspect-locked — 3:2 for the stories, 16:9 for the cards — so
a wider container makes them taller, which is the mechanism the items asked for.

Two facts make this bigger than 18px:

- **Moment 6 has no headroom at any setting.** It was 980px of 990 *before* this
  phase touched it, and the reasons strip alone is 309px of a 315px budget.
- **Phase 6 is explicitly going to make the reasons strip larger** — 6A says
  "increase principle-heading size" and "increase horizontal/vertical spacing".
  A strip at 380px would put moment 6 at ~1060px, **1.18vh**, whichever way this
  phase is resolved.

⚠ And the gate measures at **1440 only**. At 1800 moment 6 is already 1181px =
**1.18vh** after the repair — and it was **1.119vh before it**, so the 1.1vh
budget has only ever described the 1440 slice.

**Resolved: Option 1.** Both budgets re-derived against the shipped container,
with the derivation written into the gate beside each number:

| Gate | was | now | ships at | headroom |
|---|---|---|---:|---:|
| the experience sequence | 2.1vh (1890px) | **2.15vh** (1935px) | 1905px | **30px** |
| journeys + the reasons strip | 1.1vh (990px) | **1.2vh** (1080px) | 993px | **87px** |

2.15 rather than the measured 2.12 because 30px is one line of an `h3` at this
breakpoint, and a budget with no room for a copy edit fails on the next one. 1.2
rather than 1.15 because the number is not being raised for this phase's 3px —
it is raised for Phase 6, whose reasons strip can now grow 309 → ~396px inside
it. `verify-homepage-journey`: **PASS, 136 checks.**

### §10.8 — ⛔ The scroll-then-poll warm-up every instrument shares does not load the page, and it fails silently

Found by asking why only two of the eleven expected crops were on disk.

The warm-up `measure-hero.mjs` established and the four instruments after it
copied — scroll the page in 0.8-screen steps at 60ms, return to the top, then
poll every `img.complete` for up to 30 seconds — leaves **ten images incomplete
at every width**:

`lion-at-ruaha`, `mafia-8`, all three journey photographs, `kilimanjaro-ascent`,
the three trust logos, the footer mark.

Every one is `loading="lazy"` and every one is out of viewport when the poll
runs. Chromium starts a lazy fetch only near the viewport; a 60ms step is too
short for it to finish before the scroll moves on; and `scrollTo(0, 0)` then
parks the page where those images are far out of range. So the poll waits its
**full 30 seconds** for loads the browser will never make, at four widths, and
gives up — 2 minutes of every run, spent to arrive at the state it started in.

**What it costs is narrower than it looks, and the distinction is the finding.**

- **Geometry: unaffected.** Every box comes from `getBoundingClientRect()`, and
  every photograph on this page sits in a CSS-aspect-locked container, so the
  rects are correct whether or not the image decoded. Proven rather than argued:
  after the fix, every number in §10.2 and §10.4 came back **byte-identical**.
- **`naturalWidth` reads 0**, so `coverWindow` cannot resolve and the JPEG crops
  silently do not write. Two of eleven, and nothing said so.
- **Pixel samples: unaffected**, and this was the one worth checking rather than
  assuming, because a *not-yet-painted* photograph samples as its `bg-ink`
  placeholder — dark, and therefore reporting contrast **better** than reality.
  The three journey bands came back at 11.13 / 13.55 / 12.38 with three distinct
  mean luminances; a placeholder would have given one value three times, and a
  much higher one. After the fix: 11.13 / 13.55 / 12.38, to the hundredth.

Fixed by setting `loading = 'eager'` on every image before the poll, which
starts every fetch regardless of viewport — what the scroll was trying to
achieve. It changes no layout, because `loading` is a fetch hint and not a
style. The scroll still runs first, for `Hero`'s slides and anything on an
IntersectionObserver. Run time **2m30s → 26s**, and the poll now names anything
still undecoded instead of absorbing it, so a real 404 stays visible.

⚠ **The other five instruments still carry the original warm-up.** Their
geometry is sound for the same reason this one's was, and Phase 4's crops wrote
because the mosaic is moment 4 and close enough to the top. But any instrument
that crops or pixel-samples a moment low on the page is exposed, and none of
them would say so. `measure-sequence.mjs` has the fix; the rest have not been
touched, because editing a passing instrument silently moves the record a
previous phase's evidence rests on.

---

## §11 — Phase 6: the reasons strip and the cinematic purpose screen, measured

Instrument: `scripts/measure-purpose.mjs`, the seventh. Records at
`assets/purpose-before.json` (baseline), `assets/purpose-w11.json` (container
repair alone, isolated on purpose) and `assets/purpose-6b-gradient.json`
(shipped). Crops and section captures at `assets/purpose-*.{jpg,png}`.

Fifteen checklist items across two sub-sections. **Nine were already satisfied**,
four named three defects between them, one defect came from outside the checklist
entirely, and **two decisions the plan had reserved for the user — D-1 and D-9 —
were priced and closed**, the second of which was the only thing standing between
the phase and its last item.

### §11.1 — What was already true, with the margins

Recorded rather than assumed, because a prohibition needs an enumeration and not
a lookup.

**6A.** Zero `svg`/`img`/`picture`/`canvas`/`[role=img]` in the strip and zero
non-empty `::before`/`::after` — *"do not add decorative icons"*, and the probe
enumerates every element rather than matching a class name someone thought to
forbid. Zero of three principles boxed, tested on all four properties that make a
box separately (own fill, border, radius, shadow) rather than on any one of them.
Zero images. The strip sits flush under the journeys — `gapAbove` 0px at both
desktop widths, −1px at 390 and 768, the same `rgb(252, 246, 236)` ground above
and below — so *"keep this as a supporting editorial strip beneath journeys"* is
a measured adjacency and not a layout intention.

**6B.** One photograph (`kilimanjaro-ascent.jpg`), one `h2`, one
`data-over-media` subtree. The section is 1.00vh and 100% of the viewport width
at all four widths, the image fills 100% of the section, and the moment ranks
**2nd on the page by photographic mass** at 390, 1440 and 1800 — *"keep the
cinematic full-width treatment"* holds with nothing to do. Exactly one action,
`kind: text-arrow`, zero filled and zero gold, asked both ways because a
fill-only classifier reported four filled buttons in a mosaic with no button in
it (§9.1).

**6B's credibility rules, probed on the rendered text rather than the content
module.** R1's `Our ambition` wording present, R3's `a project we support`
present, both partners named, and all three forbidden patterns absent — funding
mechanism, *"what we have done"*, and any first-person community activity the
photograph does not show. A record that agrees with `verify-homepage-contract` is
how that gate is known to still be looking.

### §11.2 — Three faults in the instrument, on its own first runs

The pattern of Phases 2, 3 and 4, which Phase 5 broke and this phase restores.

**The separator came back unmeasured, and the summary printed it as a number.**
Tailwind v4 resolves `border-slate/15` to
`oklab(0.284377 -0.00691736 -0.0115621 / 0.15)`, which every `rgba()` string
parser in `scripts/` returns `null` for. `ratioAgainstGround` was `null` at all
four widths — and the summary's `Math.min(… || 99)` / `Math.max(… || 0)`
sentinels rendered that as `ratio 99-0`, one rule reported as simultaneously the
subtlest and the loudest on the page. **A sentinel that reaches the console is a
measurement that never happened wearing the costume of one.**

Fixed twice over: the compositing now goes through a 1×1 canvas — ground painted,
border painted over it, bytes read back — which is the compositing the reader's
screen does and takes any CSS Color 4 string the browser parses; and the
sentinels are gone, with nulls filtered and counted separately. **The strip's one
hairline measures 1.33:1 against linen** — present, subtle, nowhere near an edge.

**`parseFloat('3rem')` is 3.** The third fault, and the one that nearly reached
the record as a result: the flat band's overhang above the copy came back as
**3px at all four widths** instead of 48. A custom property's computed value is
the token as written, not a used value, so `--scrim-lead: 3rem` reads back as the
string `3rem` and `parseFloat` takes the leading digits. It is a plausible
number — a 3px margin is the kind of thing a hand-tuned gradient really would
have — which is what made it dangerous. Resolved now by a probe element sized by
the property, which works for any unit the value could ship in and requires the
instrument to know none of them.

**The scrim finder assumed the element it was about to move.** The first version
looked for *"the `aria-hidden` sibling with a gradient background"*, which is a
true description of the shipped scrim and a false one the moment §11.5 anchors
the gradient to the copy wrapper. It now finds whatever element in the section
paints a gradient, and the raw shot is taken with `background-image: none`
rather than `display: none` — neutralising the paint moves no geometry, where
removing the box would have made the two buffers differ in more than one thing.

### §11.3 — W11's fourth occurrence, and the worst instance on the page

`ReasonsSection` still carried `mx-auto max-w-[1280px] px-[5%]`, the expression
Phase 3 found on the manifesto figure, Phase 4 on the mosaic and Phase 5 on both
Phase 5 sections. Measured here:

| width | content width | as % of viewport |
|---|---:|---:|
| 1440 | 1136px | 78.9% |
| 1800 | 1100px | **61.1%** |

Content that **narrows by 36px as the viewport widens by 360**. A three-column
strip is the shape that suffers most from it, because every pixel the container
loses is divided by three and then spent on wrapping.

**⚠ It had already broken a shipped budget, at the width the gate does not
measure.** `verify-homepage-journey` holds the strip at 0.35vh and runs at 1440
only, where it read 309 of 315px. At 1800 the same strip measured **382px against
a 350px cap** — a live violation, invisible for as long as the gate has existed.
Phase 5 assigned *"the gate measures 1440 only"* to Phase 8 as a systemic gap;
this is that gap with a number attached.

The repair is decision D-7's class list, unchanged from the four components that
already carry it, and it fixes the violation on its own:

| | content 1440 | content 1800 | strip 1440 | strip 1800 | 1800 vs cap |
|---|---:|---:|---:|---:|---:|
| shipped | 1136 | 1100 | 309 | 382 | **−32** |
| repaired | **1368** | **1600** | **279** | **319** | **+31** |

Principle body copy fell from 4/5/5 lines to 4/4/4 at 1440 and from 5/5/6 to
4/4/4 at 1800 — all three items the same height for the first time.

Below `tablet` the two expressions are arithmetically identical and the phone and
tablet records are unchanged to the pixel, which is the fourth time that has been
true and the reason the repair is cheap.

### §11.4 — The principle titles were their own body's size

The defect 6A's first item names, as one number: **`title/body` 1.00 at every
width.** The three titles shipped at `text-body font-semibold` — 18px, the same
18px as the paragraph directly under them. A heading that is its own body's size
is a heading in font-weight and nothing else, and *"the section currently lacks
enough visual authority"* is that measurement in words.

`text-h3` is 24px on a **28px** line where `text-body` is 18 on 30, so the raise
costs no line box at all. Wrapping is what costs height, and §11.3's container
repair paid for that in advance.

**The weight goes 600 → 400 with it.** `font-semibold` was the only thing making
these titles headings while they were their body's size; at 24px the size does
that job, and the strip lead directly above them is a 24px display serif at 400.
A 24px *semibold* sans title under a 24px regular serif lead makes the three
principles louder than the heading introducing them — the same competition 6A's
gate names one level up, against the photography.

| | 1440 | 1800 |
|---|---|---|
| title px | 18 → **24** | 19 → **28.8** |
| title weight | 600 → **400** | 600 → **400** |
| title/body | 1.00 → **1.33** | 1.00 → **1.52** |
| lines per item | 4/5/5 → **4/4/4** | 5/5/6 → **4/4/5** |
| column gap | 40 → **48** | 48 → **57.6** |
| strip | 309 → **305px** (0.339vh) | 382 → **388px** (0.388vh) |
| strip headroom (0.35vh) | +6 → **+10** | −32 → −38 |
| pair headroom (1.2vh) | +87 → **+91** | +19 → **+13** |

**Neither budget needed raising**, which Phase 5 expected to be necessary. Its
handover predicted the strip growing to ~396px and the 0.35vh check being hit
first; the container repair meant the type and the spacing were bought out of
recovered width instead, and 1440 came in 10px *under* the cap it entered the
phase 6px under.

⚠ **1800 is 38px over the 0.35vh strip cap and 13px inside the 1.2vh pair cap.**
It entered the phase 32px over the same cap for the same reason: `wide` scales
the type ×1.2 while the viewport height goes 900 → 1000, so **every rem-built
section is structurally ~8% taller in `vh` at 1800 than at 1440**. That is a
property of the breakpoint, not of this strip, and it is now evidence from two
phases for Phase 8's single-width item rather than one.

Spacing was tuned against those budgets rather than chosen: `nav:py-14`,
`nav:pt-7`, `nav:pb-8` and `nav:gap-14` were all measured first and all cost more
than the pair budget had at 1800 (1220 of 1200). The shipped set — `py-10
tablet:py-12`, `pt-6`, `pb-6`, `gap-8 tablet:gap-10 nav:gap-12` — is the largest
one that fits.

**Separators: not added, and the item is conditional.** *"Use subtle separators
if needed"* — the column gap is 48px against a 419px column at 1440, a 13%
channel, and a rule per column would be the first of the four properties §11.1
records this strip as not having. The existing top hairline measures 1.33:1.

### §11.5 — The scrim was solved for a band, and the band was in the wrong place

Decision W wrote the scrim as a flat px band measured up from the section floor,
stepped at `nav` because the copy is a two-column row above that breakpoint and a
stack below it: 400px and 580px, two hand-measured numbers for a block whose
height is neither of them. Measured against the ink it serves, both were wrong,
in **both directions at once**:

| width | copy ink | flat band vs ink |
|---|---:|---|
| 390 | 509px, spanning 0.297–0.900 of the section | ink starts **13px above** the flat band, in the ramp |
| 768 | 405px | band overhangs by **73px** |
| 1440 | 256px | band overhangs by **68px** |
| 1800 | 283px | band overhangs by **33px** |

And at 390 the arithmetic could not fit: **580 flat + 90 + 200 of ramp is 870px
of scrim in an 844px frame.** The falloff never completed, so the entire
photograph — sky, summit ridge and all — was painted at no less than 28%.

**The scrim profile is what makes that visible**, and it is the measurement no
existing instrument makes. `derive-scrim.mjs` answers *"what alpha carries white
type over this photograph"*; it never renders the page, so it cannot answer *"how
much of the photograph did that cost"*. The section is shot twice with its own
type hidden — once as delivered, once with the gradient neutralised — and
differenced in 24 horizontal bands.

The shipped page, before anything moved:

| width | mean light removed | bands untouched | top third |
|---|---:|---:|---:|
| 390 | **69.6%** | **2 of 24** | **−38.5%** |
| 768 | 56.6% | 6 of 24 | −5.6% |
| 1440 | 46.8% | 8 of 24 | −0% |
| 1800 | 42.2% | 10 of 24 | −0% |

*"Maintain strong mountain visibility"* was already true at both desktop widths
and **had never been true on a phone**. A gate that runs at 1440 could not see
it, and a derivation that never renders could not either.

### §11.6 — So the gradient is painted by the block it serves

The scrim is no longer an `absolute inset-0` sibling. It is the **background of
the wrapper the copy sits in**, whose box is by construction `18vh` + the copy +
`10vh`, with the flat portion running from the section floor to `--scrim-lead`
above the copy's own box and the ramp taking the rest of the top padding.
`--scrim-pad` is written once and read twice — `pt-[var(--scrim-pad)]` sets the
box, the gradient measures the ramp against it — so they cannot drift.

Three properties follow, and they are the argument:

- **there is no `nav` step, because there is nothing left to step** — the
  two-column row and the stack are different heights and the wrapper is already
  both of them;
- **the flat band can neither miss the ink nor overhang it**, at any width or any
  copy length. Measured, the overhang above the ink is now **48px at 390, 768 and
  1440 and 57.6px at 1800** — one number, `--scrim-lead: 3rem`, taking the `wide`
  root zoom with everything else — where the shipped band gave **+13 / −73 / −68
  / −33**;
- **the scrim cannot reach past the block it serves**, whatever its stops say, so
  `paintedBoxPctOfSection` is an upper bound the instrument reads directly.

The alpha is **unchanged at 0.83**. This is a change of *where*, not of *how
dark*; re-deriving both at once would have made the two effects impossible to
separate.

Measured with the copy **unchanged**, so the anchor change is separated from
D-9's cut:

| width | mean light removed | bands untouched | top third | worst p5 in the copy bands |
|---|---|---|---|---|
| 390 | 69.6 → **70.4%** | 2 → **3** | −38.5 → **−40.9%** | **7.33 → 9.83** |
| 768 | 56.6 → **51.1%** | 6 → **8** | −5.6 → **−0%** | 10.57 → 10.57 |
| 1440 | 46.8 → **40.6%** | 8 → **11** | −0% | 10.62 → 10.62 |
| 1800 | 42.2 → **40.6%** | 10 → **11** | −0% | 10.61 → 10.61 |

**768, 1440 and 1800 all improve and the mountain is untouched at three of four
widths.** 1440 goes from a third of the frame clean to nearly half.

**390 does not, and that is the finding rather than a shortfall.** The contrast
defect is fixed — the ink was sitting in the ramp and now sits on the flat band,
7.33 → 9.83 against the 9.22 floor — but the profile gets marginally *worse*,
because the flat band had to **grow** from 580 to 641px to reach ink that starts
at 0.297 of the frame. **No gradient can carry 509px of ink at 0.83 and leave an
844px frame alone.** At 390 the copy block *is* 60% of the phone screen, and the
scrim is correctly serving it. Which is D-9, arrived at from the other end.

`verify-contrast` re-run after the move: **PASS, 258 runs across 4 routes.**

### §11.7 — D-9, and why the phone item stops here

*"Reduce overlay copy to approximately 2–3 short lines"* is the one item this
phase cannot finish. Measured in rendered ink rows rather than in paragraphs or
words, because the same 46 words is a different number of lines at every width:

| width | eyebrow | heading | body | body words | measure |
|---|---:|---:|---:|---:|---|
| 390 | 1 | 3 | **7** (3+4) | 38 | 351px, ~32 chars/line |
| 768 | 1 | 2 | **5** (2+3) | 38 | 552px |
| 1440 | 1 | 2 | **5** (2+3) | 38 | 552px, ~46 chars/line |
| 1800 | 1 | 2 | **5** (2+3) | 38 | 552px |

The item is not met at any width, and **it cannot be met by widening the
measure**: `max-w-[46ch]` already resolves to 552px inside a 593px column, so the
column has 41px left in it. Three lines at 1440 needs roughly 138 characters,
which is **24 words against the 38 that ship**.

The 38 are two sentences and the second is 23 of them:

> Kilimanjaro is a water tower for the region and a World Heritage site under
> pressure. **(15 — the evidence bound)**
>
> Our ambition is to tie travel to the mountain's future. Save the Mountains is a
> project we support, with CAI Bergamo and TANAPA/KINAPA. **(23 — R1 and R3)**

So the arithmetic lands exactly on the credibility rules: three lines at desktop
is the second sentence alone, and the second sentence is the one carrying R1's
ambition wording (recorded as *"the ambition wording the user specified, used
verbatim"*) and R3's partners-before-Terra register. The first sentence is what
makes the second evidence-bounded, which is the phrase 6B uses for the copy.

**This is also what caps §11.6 at 390.** The ink block is 509px because the body
is 7 lines there; at 3 lines it would be roughly 400px, the flat band would fall
to about 530, and the top of the phone frame would come back.

Priced three ways, and none of the three was a visual-polish call:

1. **Drop the evidence sentence.** 23 words, 3 lines at 1440 and 4 at 390. R1 and
   R3 survive verbatim. The moment then asserts an ambition with nothing bounding
   it.
2. **Compress both to ~25 words.** Evidence, R1 and R3 all survive in substance;
   R1's wording is no longer the specified sentence, and
   `verify-homepage-contract` pins `our ambition` and `project we support` as
   substrings, so the rewrite has to be checked against the gate rather than
   judged by ear.
3. **Leave the copy at 38 words.** The item stays unmet, 390 keeps a 70% scrim,
   and the earlier 103 → 46 cut is treated as having already answered it.

### §11.7.1 — D-9 resolved: option 2, 38 words → 25

> Kilimanjaro is a water tower under pressure.
>
> Our ambition is to tie travel to its future — a project we support with CAI
> Bergamo and TANAPA/KINAPA.

Gone: `for the region`, `World Heritage site`, and the possessive in *the
mountain's future*. The first two are the deep page's to carry — the argument
that moved the altitude belt — and the third is a pronoun standing where a noun
was. The **evidence sentence itself stayed**: `a water tower under pressure` is
the bound that makes the ambition a response to something, and 6B asks for
*"short evidence-bounded copy"* rather than for short copy.

⚠ R1's sentence is no longer verbatim what was specified. Priced as part of D-9
and accepted; the register and both gate substrings are unchanged, and all three
`verify-homepage-contract` Travel With Purpose checks pass.

**Rendered body lines — the item's own unit:**

| width | before | after |
|---|---:|---:|
| 390 | 7 (3+4) | **5** (2+3) |
| 768 | 5 (2+3) | **3** (1+2) |
| 1440 | 5 (2+3) | **3** (1+2) |
| 1800 | 5 (2+3) | **3** (1+2) |

*"Approximately 2–3 short lines"* is met at every desktop width. 390 lands at 5,
down from 7, and the residue is the heading: `Save the Mountains.` /
`Preserve the Stories.` takes three lines of its own on a 351px measure.

**The gradient needed no second edit, which is the anchoring paying for itself.**
The painted box tracked the shorter block on its own — 88.3 → **81.2%** of the
section at 390, 54.9 → **48.2%** at 1440 — and the 48px overhang above the ink
held at every width without being retuned.

**§11.5's table, closed out against the page as it shipped:**

| width | mean light removed | bands untouched | top third | worst p5 in copy bands |
|---|---|---|---|---|
| 390 | 69.6 → **63.7%** | 2 → **5** | −38.5 → **−20.7%** | 7.33 → **10.71** |
| 768 | 56.6 → **45.9%** | 6 → **10** | −5.6 → **−0%** | 10.57 |
| 1440 | 46.8 → **35.1%** | 8 → **13** | −0% | 10.62 |
| 1800 | 42.2 → **35.3%** | 10 → **13** | −0% | 10.61 |

Both desktop widths now leave **more than half the frame as untouched
photograph**, the mountain is clean at three of four widths and down 20.7% rather
than 38.5% at the fourth, and every copy band clears the 9.22 floor by at least
1.49. The moment's word count is 26 against its 48-word budget.

### §11.8 — Two things found that are not Phase 6's

- **`verify-homepage-contract` fails 1 of 20, and it is not this phase's.**
  `home.hero.heading.serif` is `Remarkable Safaris` with subline `Beyond
  Serengeti and Zanzibar.`, where the gate pins decision A's `Tanzania. The Whole
  Book.` Phase 5 recorded this gate green at 20 checks. The build taken **before**
  any Phase 6 edit already carried `Remarkable Safaris`, and no Phase 6 change
  opens `src/content/home.ts` — the two files touched are `ReasonsSection.tsx`
  and `CtaBand.tsx`. Something reverted the hero copy between Phase 5's run and
  this one. Flagged, not fixed: it is decision A's copy.
- **`data-reason` renders as `data-reason="true"`.** React serialises a valueless
  data attribute as the string `true`, so all three principles carry the same
  key and the instrument's per-item `id` falls back to it. Cosmetic in the
  record, and worth an explicit `data-reason={reason.id}` the next time the
  component is opened.

---

# §12 — Phase 7: wide-screen composition, as measured

Instrument: `scripts/measure-composition.mjs` (the eighth). Record:
`assets/composition-before.json`, `assets/composition-before-{beyond-iconic,destinations,experiences}-{390,768,1440,1800}.png`.

## §12.1 The one table the phase is read off

Every moment's **width-bearing container**, in viewport coordinates, at the two
desktop widths. The container is *derived* — walk down from `<section>` through
single-child wrappers until the box stops being as wide as the section — rather
than selected, because a selector list goes stale silently and reports `null`,
which reads as "no constraint" instead of "not found".

| moment | 1440 l..r (w) | %vw | 1800 l..r (w) | %vw | max-width |
|---|---|---:|---|---:|---|
| hero | 0..1440 (1440) | 100 | 0..1800 (1800) | 100 | none |
| manifesto | 0..1440 (1440) | 100 | 0..1800 (1800) | 100 | none |
| beyond-iconic | 0..1440 (1440) | 100 | 0..1800 (1800) | 100 | none |
| **destinations** | 36..1404 (1368) | **95** | 100..1700 (1600) | **88.9** | 1600px |
| **experiences** | 36..1404 (1368) | **95** | 100..1700 (1600) | **88.9** | 1600px |
| itineraries | 36..1404 (1368) | 95 | 100..1700 (1600) | 88.9 | 1600px |
| reasons | 36..1404 (1368) | 95 | 100..1700 (1600) | 88.9 | none |
| travel-purpose | 0..1440 (1440) | 100 | 0..1800 (1800) | 100 | none |
| reviews | 180..1260 (1080) | 75 | 360..1440 (1080) | **60** | 1080px |
| trust | 180..1260 (1080) | 75 | 360..1440 (1080) | **60** | 1080px |
| plan | 180..1260 (1080) | 75 | 360..1440 (1080) | **60** | 1080px |

Three x-origins by design — full bleed, the editorial grid, and the narrow close
— and one of them runs backwards.

## §12.2 7A is already satisfied. The bleed was never the defect.

`MediaTextSection`'s `editorial` layout has no `max-w` anywhere in it, which
Phase 3 built deliberately. Measured:

| width | figure left | figure width | share of vw | in 55–65 band | radius |
|---|---:|---:|---:|:--:|---|
| 390 | **0** | 390 | 100% | n/a (stacked) | none |
| 768 | **0** | 768 | 100% | n/a (stacked) | none |
| 1440 | **0** | 864 | **60.0%** | ✓ | none |
| 1800 | **0** | 1080 | **60.0%** | ✓ | none |

Section ground is `rgb(252,246,236)` across the full 100vw with `padding-left:
0px`, so there is no wrapper painting a band to the left of the photograph
either — the gate's real question, which `left === 0` alone does not answer.
Grid template at 1440 is `864px 576px`, at 1800 `1080px 720px`: the ratio is
fixed, so the share cannot drift with the viewport. **Eleven of 7A's fourteen
actions were already true on arrival.**

### §12.2.1 ⚠ The 7A defect is on the copy side, and it changes sign between the two widths

"*Keep the copy column aligned to the normal site content grid*" is the one 7A
item that fails, and it fails in **both directions**:

| width | copy right edge | site grid right edge | delta |
|---|---:|---:|---:|
| 1440 | 1368 | 1404 | **−36px** (copy stops short) |
| 1800 | 1710 | 1700 | **+10px** (copy overhangs) |

The cause is that the copy column's outer gutter is `pr-[5vw]` — a rule that
agrees with nothing. The page's grid gutter is `2.5vw` above `nav` (from
`w-[95%]`), so `5vw` is *double* it at 1440 and, once the grid's own 1600px cap
starts binding at 1800, the grid's gutter jumps to 100px while `5vw` is only 90
— and the copy crosses to the outside. A single-width check at 1440 sees a
tidy-looking 36px inset and reports nothing.

## §12.3 7B: the composition is right; only the cap is wrong

Everything the mosaic is *shaped* like already passes:

| property | 1440 | 1800 | gate |
|---|---:|---:|---|
| rows | 2 | 2 | no third row ✓ |
| tiles per row | 2, 2 | 2, 2 | one coherent grid ✓ |
| distinct areas | 4 | 4 | four distinct areas ✓ |
| distinct widths | 4 | 4 | asymmetric ✓ |
| North / next-largest | 1.8× | 1.8× | North dominant ✓ |
| heading ↔ gallery x-origin delta | **0px** | **0px** | coherent x-axis ✓ |
| aspect ratio | 1136/680 | 1136/680 | scales, not frozen ✓ |

The single failure is width. **88.9% at 1800 against a 92–96% target**, and the
share *falls* as the viewport grows — 95 → 88.9 — which is the fault 7B names in
its own words ("becomes visually constrained… instead of expanding").

⚠ **This is W11's fifth occurrence wearing a different mask.** The first four
were `max-w-[1280px] px-[5%]`, where a percentage padding resolved against a
growing viewport inside a frozen cap. D-7 replaced that with `nav:w-[95%]
nav:max-w-[1600px]`, which is correct *until the cap binds* — and 95% of 1800 is
1710, so the cap binds at 1800 and the share starts falling again from exactly
1685px up. The repair fixed the mechanism and left the number too small.

The cap is not protecting the photographs. Upscale factors at 1800, with the
gallery at its 1600 cap:

| tile | source | rendered | upscale |
|---|---|---|---:|
| north | 1696×978 | 1060×570 | 0.63× |
| south | 1243×822 | 521×570 | 0.42× |
| west | 2048×1502 | 655×368 | 0.32× |
| coast | 1443×960 | 925×368 | 0.64× |

North reaches 1:1 only at a gallery width of ~2560. Every tile has headroom.

## §12.4 7C: the intro is a sibling in the DOM and a column on screen

`introIsSiblingOfList` is **true** at every width — the eyebrow, heading and
paragraph are already in a wrapper above the `<ul>`, not inside story 1. So a
structural check passes and the defect is still there, which is why 7C is
measured as boxes rather than as DOM shape:

| width | intro width | container width | intro as % of container | heading lines |
|---|---:|---:|---:|---:|
| 390 | 351 | 351 | **100%** | 2 |
| 768 | 691 | 691 | **100%** | 1 |
| 1440 | 760 | 1368 | **55.6%** | 1 |
| 1800 | 760 | 1600 | **47.5%** | **2** |

`max-w-[760px]` is on the **wrapper**, so the whole introduction — eyebrow,
heading and prose together — is held to 760px while the stories it introduces
run to 1600. At 1800 the introduction occupies **less than half** the width of
the thing it introduces.

Two consequences the checklist predicted in words and this measures:

- `headingWithinStory1Column` is **true at 1440**: the heading is 760px and
  story 1's photograph is 781px, so the section's parent heading is *narrower
  than one story's picture*. That is exactly "*constrained to the content
  structure used by the first experience*".
- The heading **breaks to two lines at 1800 and one at 1440** — bigger screen,
  more wrapping. The prose is not the constraint: at 63.3ch (1440) and 58.5ch
  (1800) the paragraph is already inside the 55–75ch band the item asks for, so
  the 760px cap is doing nothing for the copy and everything to the heading.

The gap below the introduction is `pb-12` = **48px**, while the stories are
`nav:gap-16` = **64px** apart. The introduction is therefore *closer* to story 1
than the stories are to each other — the page says, in spacing, that the intro
belongs to story 1.

## §12.5 What was already true, and is not this phase's to change

- **No horizontal overflow at any width.** `scrollWidth − clientWidth = 0` at
  390, 768, 1440 and 1800, culprit list empty.
- **The story rhythm survives**: `alternates` true and `distinctSplits` 3 at both
  desktop widths (54.3 / 46.1 / 38.0 %vw at 1440), stacked to one column below
  `nav` as intended.
- **No card treatment** on any of the three sections: `background` is the paper
  token, `border`, `radius` and `shadow` all null on every container measured.
- ⚠ **`reviews`, `trust` and `plan` are on a 1080px cap and fall to 60% of the
  viewport at 1800.** Not Phase 7's territory — those three are Phase 8's
  closing sequence — but it is the same defect family and the worst instance of
  it on the page. Recorded here so Phase 8 inherits the number rather than
  rediscovering it.

## §12.6 The hero fingerprint, for the freeze

Recorded every run so Phase 7's guardrail is checkable against something rather
than asserted. At 1440: eyebrow `TERRA TANGANYIKA`, headline `Remarkable
Safaris` at 72px on 1 line, supporting `Beyond Serengeti and Zanzibar.`, actions
`EXPLORE TANZANIA` (gold, filled) and `PLAN MY JOURNEY →` (not filled).

⚠ The fingerprint records what the hero **is**. `verify-homepage-contract` fails
1/20 because it pins decision A's `Tanzania. The Whole Book.`; Phase 7's
guardrail says the shipped `Remarkable Safaris` is the approved state and the
*gate* is what should move. The instrument asserts nothing and takes no side.

## §12.7 Decision AE — the editorial grid's cap goes 1600 → 1824

**The change.** The four homepage sections that share the editorial grid —
`ChapterMosaic`, `FeaturedExperiences`, `JourneyGallery`, `ReasonsSection` —
move from `nav:max-w-[1600px]` to `nav:max-w-[1824px]`, and the class list moves
into one exported constant so the next such change is one edit rather than four.

**Why all four and not just the mosaic.** 7B names only `destinations`, but the
four sections share one grid and one x-origin. Raising the cap on the mosaic
alone puts `destinations` at `left: 45` and `experiences`, `itineraries` and
`reasons` at `left: 100` at 1800 — a 55px stagger between adjacent moments that
nobody asked for, against a whole-phase gate that asks for a coherent x-axis.
The grid is the unit of change.

**Why 1824.** Two independent constraints agree on it, which is the only reason
to prefer it to any other number:

1. **Share.** 1824 is exactly 95% of **1920** — the commonest desktop viewport,
   and one the plan does not measure. A cap chosen to satisfy 1800 alone (1710,
   1720) restores the target at the four measured widths and lets the share fall
   to 89% at the width most readers actually have. That is the 1440-only gate's
   mistake, made a second time with a better number.
2. **Reading measure.** The widest copy column in the experiences sequence is
   Mafia's — `col-span-6` of twelve at `nav:gap-10`. Its width is
   `6·(C−440)/12 + 200` for container `C`, a model that reproduces the measured
   664px at 1440 exactly and 776px at 1800 within 4px. Evaluated:

   | cap | widest story copy | ch | share @1800 | share @1920 |
   |---|---:|---:|---:|---:|
   | 1600 (current) | 780px | 60.0 | 88.9% | 83.3% |
   | 1710 | 835px | 64.2 | 95.0% | 89.1% |
   | **1824** | **892px** | **68.6** | **95.0%** | **95.0%** |
   | 2000 | 980px | 75.4 | 95.0% | 95.0% |

   68.6ch sits inside the plan's own 55–75ch band with 6.4ch of margin. **2000
   leaves it**, at 75.4ch. So 1824 is close to the largest cap the page's prose
   will take, and the share requirement independently lands on the same number.

**What the cap still does.** It is not protecting the photographs — every mosaic
tile has headroom to a gallery width of ~2560 (§12.3). It is protecting the
story-copy measure above 1921px, where an uncapped `w-[95%]` would reach 133ch
at 2560. Beyond 1921 the share falls again, and that is deliberate and bounded
rather than an oversight: the alternative is unreadable prose on a very wide
screen.

⚠ **The mosaic now exceeds the manifesto photograph at 1800** — 1710 against the
manifesto figure's own `tablet:max-w-[1600px]` — which contradicts
`ChapterMosaic`'s docblock claim that it "matches the widest photograph on the
page rather than exceeding it". The docblock is corrected rather than the
manifesto moved: moment 2 is Phase 3's subject, its photographic mass is inside
a budget that phase set, and widening it is a visible change to a moment Phase 7
was not asked to touch. The two were never aligned at 1440 in any case — the
manifesto figure is `w-[90%]` (1296px) against the grid's 95% (1368px).

## §12.8 Decision AF — 7C moves the cap from the wrapper to the prose

The introduction's `max-w-[760px]` moves off the wrapper and onto the paragraph
alone. The eyebrow and the heading become full-container; the prose keeps the
measure it already had, which §12.4 shows was never the thing the cap was
constraining.

The gap below the introduction goes `pb-12` (48px) → `nav:pb-20` (80px), so the
introduction is further from story 1 than the stories are from each other
(`nav:gap-16`, 64px). The current ordering is the reverse, and it is the whole
of "*the intro is visually separate from story 1*" as a measurable property.

**No separator rule is added.** The plan's "Required structure" sketch draws one,
but the Actions list does not ask for it and "*do not create a separate
background block for the introduction*" points the other way. Spacing carries the
break; a hairline would be a new visual element introduced on the strength of
ASCII art.

## §12.9 Decision AG — 7A's copy column takes the grid's gutter, not `5vw`

`tablet:pr-[5vw]` becomes the grid's own gutter above `nav`:
`max(2.5vw, calc((100vw − 1824px) / 2))`, exported beside the grid constant so
the two cannot drift. Below `nav` the editorial layout keeps `5vw`, which is
correct there — the grid is `w-[90%]` under 1241px, so its gutter *is* 5vw.

Evaluated against the site grid's right edge:

| width | copy right, before | copy right, after | grid right | delta after |
|---|---:|---:|---:|---:|
| 1440 | 1368 | **1404** | 1404 | **0** |
| 1800 | 1710 | **1755** | 1755 | **0** |
| 1920 | 1824 | **1872** | 1872 | **0** |

The expression is the grid's gutter written out, so it agrees at every width by
construction rather than at the two that were checked.

---

# §13 — Phase 8: the closing sequence

## §13.1 D-4 — the testimonial search, exhaustively

8A's third action is *"search existing approved project/content sources for a
genuine review"*, and the branch it takes depends on the result. The search is
recorded here rather than summarised, because a negative result is only worth
anything if the ground it covered is stated.

**Searched:**

| Source | Method | Result |
|---|---|---|
| `docs/research/terratanganyikasafaris.com/raw/*/content.json` | regex over the serialised JSON for `review\|testimonial\|TripAdvisor` | 6 hits, all structural |
| `raw/home/content.json` § index 9 | read the whole `testimonial-carousel.default` widget | **1 slide, lorem ipsum, "Benson" / "TRAVELER"** |
| `raw/about/content.json` | same regex | one `counter.default`: `25+ Reviews` |
| `raw/faqs/content.json` | same regex | `wpPreview` only — a key name, not copy |
| `src/content/*.ts` (6 files) | grep | only `home.ts`'s carried lorem slide |
| `docs/` markdown | grep | `BEHAVIORS.md` / `PAGE_TOPOLOGY.md` describing the widget |

**Result: no verified traveller quotation exists in any approved source.**

The only quotation-shaped string on the whole project is the one the live site
carries, and it is Latin filler under a heading that reads `Trip Advisor Reviews
here` — an unfinished note, which is decision C's whole subject. The strongest
adjacent artefact is the about page's `25+ Reviews` counter, which is a **claim
that reviews exist**, not a review. It cannot be set in quote marks and given an
attribution without inventing the words it would be attributing.

⚠ So 8A's second branch is the live one: *omit the quote; do not preserve empty
visual scaffolding solely to keep the section.* That is a composition change to
the close, not a copy change, which is why it goes to the user before it is
built rather than after — see the plan's Next Step.

## §13.2 The close's width, measured before it is argued about

Carried from §12.1 and §12.5 so Phase 8 does not re-measure what Phase 7 already
recorded. The three closing moments share one cap:

| moment | 1440 l..r (w) | %vw | 1800 l..r (w) | %vw | cap |
|---|---|---:|---|---:|---|
| reviews | 180..1260 (1080) | 75 | 360..1440 (1080) | **60** | 1080px |
| trust | 180..1260 (1080) | 75 | 360..1440 (1080) | **60** | 1080px |
| plan | 180..1260 (1080) | 75 | 360..1440 (1080) | **60** | 1080px |

against the four editorial moments directly above them, which Phase 7 (AE) put
at **95% at both widths**.

⚠ **The defect is not that the close is narrow. It is that its narrowness is not
stable.** A page may hold three x-origins on purpose — full bleed, the editorial
grid, a quieter close — and this one does. But the first two are expressed as
percentages (`0`, `w-[95%]`) and the third as a fixed `1080px`, so the *relation*
between them is a function of the viewport: the close's inset is 180px at 1440
and 360px at 1800. It doubles. The reader sees the close get proportionally
meaner as the screen gets bigger, which is the same W11 shape Phase 7 fixed
four times above it, in its worst instance on the page.

⚠ **The trust strip is the sharpest case, because of what it contains.** It is a
`justify-between` row — label hard left, three logos hard right — so its
container width *is* the composition. At 1800 that row is squeezed into the
middle 60% of a screen whose reasons strip, one moment earlier, spans 95%.
The reviews quote and the plan CTA at least cap their prose independently
(`62ch` on the close's body), so for them the container sets the heading and
little else.

### §13.2.1 ⚠ The container understates it. The ink was worse, and it ran backwards.

Found while building the repair, and it is the more important half of §13.2.

`px-[5%]` sits **inside** the 1080px box, and CSS resolves percentage padding
against the **containing block** — the full-width `<section>` — not against the
element's own width. So the close's padding is 5% of the *viewport*, and the
instrument measures it: **72px a side at 1440, 90px at 1800**. Not 54px, which
is what 5% of 1080 would be and what a reader of the class list assumes.

That makes the ink, rather than the box, the real record:

| | 1440 | 1800 | 1920 | 2560 |
|---|---:|---:|---:|---:|
| box — was | 1080 | 1080 | 1080 | 1080 |
| padding a side | 72 | 90 | 96 | 128 |
| **ink — was** | **936px** | **900px** | 888px | 824px |
| ink %vw — was | 65 | **50** | 46 | 32 |
| **ink — is** | **936px** | **1170px** | 1248px | 1184px |
| ink %vw — is | 65 | **65** | 65 | 46 |

⚠ **The close's ink got narrower in absolute pixels as the screen got wider** —
936 → 900 → 824 — because the box was frozen while the padding kept resolving
against a growing viewport. That is W11's signature exactly, and it is the same
mechanism `EDITORIAL_CONTAINER`'s docblock describes for `max-w-[1280px]
px-[5%]`, which Phase 3 repaired in the grid and nobody carried to the close.
The headline number is therefore **50%, not 60%**.

The repair works because a percentage width in front of a percentage padding
makes both terms resolve against the same viewport, so their difference is a
constant share of it.

⚠ This also cost one wrong conclusion inside the phase, recorded because the
correction is the useful part: the instrument's first read appeared to show the
last accreditation logo sitting 18px short of its container's right edge, and a
`tablet:justify-end` was written and shipped to fix it. The 18px was `72 − 54` —
the difference between the real padding and the assumed one. Measured against
the **content** box, `lastLogoToContentRightPx` is **0.0 at both desktop
widths**: the logos were already flush and the class was a no-op. It was
reverted, and `measure-close.mjs` now records the content box beside the border
box so the subtraction cannot be made by hand again.


## §13.3 The close's vertical rhythm, and what 8A's deletion did to it

Ink-to-ink across every boundary on the page, at 1440 — the reference and the
subject measured in the same run, in the same units, rather than the editorial
figure being quoted from §6.2.

| boundary | before 8B | after 8B |
|---|---:|---:|
| hero → manifesto | 179 | 179 |
| manifesto → beyond-iconic | 245 | 245 |
| beyond-iconic → destinations | 264 | 264 |
| destinations → experiences | 170 | 170 |
| experiences → itineraries | 157 | 157 |
| itineraries → reasons | 147 | 147 |
| reasons → travel-purpose | 684 | 684 |
| travel-purpose → trust | 117 | 117 |
| **trust → plan** | **110** | **150** |
| plan → footer | 143 | 143 |

⚠ **110px was the tightest boundary on the page**, against an editorial run that
holds 147–264. The strip's small `py` was bought in Phase 7 on the argument that
it is *attached to the proof it corroborates* — and 8A deleted the proof. With
symmetric padding the strip was then floating equidistant between the page's
largest moment and its final call to action, and marginally closer to the CTA:
117 above, 110 below. It read as the CTA's preamble rather than as the page's
last piece of evidence.

`pb-12 tablet:pb-16` reverses the ordering without touching the top:

- **117 / 150 / 143** at 1440 and **128 / 177 / 173** at 1800.
- The strip is now closer to what is above it than to what is below (117 < 150),
  which is what "attached upward" means as a number.
- The CTA's own two boundaries are near-symmetric — 150 above, 143 below at 1440;
  177 and 173 at 1800 — so it reads as a free-standing final moment rather than
  as a tail on the strip.
- 150 clears the editorial floor of 147, so the close is no longer the tightest
  thing on the page.

Below `tablet` the same change gives 115 / 183 / 240 at 390 and 133 / 183 / 240
at 768; the ordering holds at all four widths.

## §13.4 8B and 8C, as measured against their action lists

Everything below is from `assets/close.json`, at 1440 and 1800.

**8B — recognition.** One row at every width (`rowCount: 1`), three logos at a
uniform 52px, 48px apart at 1440 and 57.6 at 1800, flush to the container's
content edge (0.0px), on `paper`, with **0 photographs** — the strip's three
images are all `.png` marks, which is the same JPEG test `verify-homepage-journey`
uses for the photograph budget. The label is a `p`, not a heading: 8B asks for
one quiet label, and the strip carries **0 `h2`s** so the close's only heading is
the CTA's. Height 140px = **0.16vh** at 1440.

⚠ `labelToFirstLogoPx` is **509 at 1440 and 717 at 1800** — a consequence of
widening the container under a `justify-between` row. Recorded and accepted: the
two ends anchoring to the close's own x-origin is what makes the strip read as a
band rather than as a composition, and 8B asks for it to be quiet. If it ever
stops reading as one thing, grouping the label with the logos is the change, not
narrowing the container back.

**8C — the final CTA.**

| | 1440 | 1800 |
|---|---|---|
| heading | 52px, **1 line**, 801px = 74.2% of container | 62.4px, **1 line**, 965px = 71.5% |
| body | 18px, 2 lines, 66.6%, **24 words** | 19px, 2 lines, 59.4% |
| action | one filled gold pill, 12.8% | 12.6% |
| photographs | 0 | 0 |
| height | 360px = **0.40vh** (budget 0.5) | — |

- **The scale is left at `h2` on measurement, not on preference.** 52/62.4px sits
  inside the plan's 48–64px band for editorial headings, and the measured
  one-line ceiling at 1440 is ~63px (801px of ink in 936px of measure, 1.17×
  headroom). Anything that would read as meaningfully *stronger* costs the single
  line, and `EditorialClose`'s own docblock records that the two-line version
  grows the moment 57px for no editorial reason. The heading's authority in this
  moment comes from being its only large type — 2.9× the body — against a
  recognition strip above it that deliberately carries none.
- **Centring is kept, and the ratios are why.** The three runs sit at 74 / 67 /
  13% of the container: a genuine centred composition with a real axis, not text
  that happens to be centred. It is also the page's **only** centred moment —
  every editorial section above it is left-aligned on the grid — which is what
  makes the alignment itself the signal that the page has ended. 8C's "do not
  centre purely for symmetry" is satisfied by the change of alignment carrying
  meaning, rather than by the block being symmetrical.
- **The supporting copy is the plan's approved line**, 24 words against the
  shipped 29. The old line — *"No catalogue, no packages, no fixed departures…"* —
  is a positioning claim aimed at other operators, which is what 8C's gate ("it
  must not feel like another advertisement") rules out of this moment.

⚠ **The approved copy opens on the Serengeti, which the page spends two moments
setting aside**, and that is a real tension rather than an oversight. The hero
says "Beyond Serengeti and Zanzibar" and the manifesto's eyebrow says "Serengeti
and Zanzibar are just the beginning" — *the beginning*, not the wrong answer. A
close that offered every place except the famous one would be arguing with the
reader at the moment it asks them to write in. Naming the Serengeti first and
then two places the manifesto actually made its case with (Kilimanjaro is its
first example; Mahale sits on Lake Tanganyika) reopens what the page set aside
and hands the choice back, which is what "tell us where you want to wake up" is
asking. Flagged for the user rather than resolved silently.

## §13.5 Decisions AH and AI

- **AH — the traveller-proof section is deleted, not emptied.** No verified
  quotation exists in any approved source (§13.1), so 8A's omit branch applies,
  and "do not preserve empty visual scaffolding" makes it a deletion rather than
  a heading over nothing. It took the `ReviewsCarousel` component and the
  `reviews` content export with it: 8A's structure for a verified review is one
  pull quote with attribution — *"no review carousel unless multiple verified
  testimonials later justify it"* — so keeping the carousel would have preserved
  the wrong shape. `ReviewsContent` survives in `types/content.ts` only because
  `HomePageContent` archives the pre-redesign page.
- **AI — `CLOSE_CONTAINER`, `min(100%,max(75%,1080px),1440px)` with `px-[5%]`.**
  Three constraints, each owning a range: `100%` below ~1200 keeps the phone and
  tablet rendering byte-identical; `1080px` is the floor the close's own heading
  sets (`EditorialClose` measured 860 → two lines, 1080 → one); `75%` is the
  taper and takes over at exactly 1440, *because 75% of 1440 is 1080* — so the
  constant reproduces the old literal at every width up to the one everything
  was tuned at, and diverges only above it. The cap is derived the way AE derived
  1824: **1440 is 75% of 1920**, so the close and the grid stop growing at the
  same viewport rather than at two unrelated ones. §13.2, §13.2.1.

## §13.6 What Phase 8 leaves for Phase 9

- ⚠ **The pre-existing failing-gate set is five gates, not the three Phase 7
  recorded.** `verify-phase5` (2/49), `verify-phase7` (1/43), `verify-phase9`
  (1/36), `verify-phase10` (1/68) and `verify-navigation` (fails, then throws at
  `:187`), plus one check in `verify-phase4` (28/29). Every one of them reads
  `src/content/site.ts`, `home.ts`'s `/experiences/` hrefs or `NavDrawer` — the
  *global navigation redesign* plan's territory, which shares this branch. Phase
  8 opened none of those files. Phase 7's record named three because it did not
  re-run `verify-phase7`, `verify-phase9` or `verify-phase4`.
- **`verify-phase4`'s hero pin moved under Phase 7's guardrail, not under 8A.**
  It still expected decision A's `Tanzania. The Whole Book.`; the guardrail says
  a gate expecting that line should move to the approved `Remarkable Safaris`
  rather than the hero changing, which `verify-homepage-contract` did in Phase 7
  and this one did not. Now 28/29, with the single remaining failure being nav.
- **The experiences height budget still has 6px of headroom.** Phase 8 did not
  touch that moment, so the number is unchanged — but it is unchanged, not
  restored.
- ⚠ **Above ~1921px the close's share falls, by design**, exactly as the grid's
  does above the same width. Both caps now bind at 1920 rather than at two
  different widths, which is the property AI was chosen for.

---

## §14 Phase 9 — whole-page verification

### §14.1 The failing-gate set is six, one root cause, and one of them was blind

The full sweep — 24 gates, re-run rather than inherited — puts the pre-existing
failures at **six**: `verify-phase4` (1/29), `verify-phase5` (2/49),
`verify-phase7` (1/43), `verify-phase9` (1/36), `verify-phase10` (1/68) and
`verify-navigation` (4/8).

**Every one of them is one defect in one file.** `src/content/site.ts` still
holds the pre-redesign menu — `SAFARIS`, `ITINERARIES`, `Northern Circuit` —
while every gate expects the approved `DESTINATIONS`, `EXPERIENCES`, `Northern
Tanzania`. That file belongs to the *global navigation redesign* plan sharing
this branch, and this plan's non-goals exclude "changing the global navigation
architecture", so it is named here and left.

⚠ **`verify-navigation` was not failing four checks — it was crashing after
four, and the crash was this plan's.** Line 187 read
`home.experienceGrid.items.map((item) => item.cta.href)`. There is no `cta` on
an experience item: Phase 7's story *is* the link, the same shape change Phase 5
made to the chapter tile. The destination half of that very expression had been
corrected — with a comment explaining precisely this — and the experience half
beside it was missed. `item.cta` was `undefined`, so the gate threw and **the 20
checks below the throw never ran**, for three phases.

The count that matters is not 4-versus-3. It is that a gate which crashes
reports *nothing*, and its silence had been read as coverage. Fixed by reading
the href off the item; the gate now completes and reports 8 checks, 4 failing,
all four the same `site.ts` defect.

### §14.2 Five failures, five instruments — the page was right every time

The new gate's first run failed 5 of 39. **All five were the gate's own, none
the page's.** Recorded in full because the pattern is now this plan's most
expensive recurring cost:

| reported as | actually |
|---|---|
| intro does not precede the stories | `[data-story]` does not exist; the attribute is `data-experience`. The empty selector made `storyTop` `null` and the comparison vacuously false. |
| intro fails to span its parent (1368 vs 1440) | The section is full-bleed; the *experience container* is 1368 at x=36, and the wrapper matches it **exactly**. Decision AI says "the whole experience container", not the section. |
| prose keeps a readable measure ✓ (passed) | ⚠ A **false pass**. `querySelector('p')` returns the `EXPERIENCES` eyebrow. The check measured a one-word label and pronounced the paragraph readable. |
| 4 destination tiles are gold CTAs | They are `bg-ink` — `rgb(22,26,29)`, a near-black backing plate behind the photograph so the rounded card has no white flash on load. Painted ≠ gold. |
| 6 filled CTAs in main, not 2 | Same cause. Keyed on paint, not hue. |

The false pass is the one worth keeping. Four failures announced themselves; the
fifth *agreed with the page* while measuring the wrong element, and only fell out
because the four beside it forced the paragraph to be looked at directly. A green
check is not evidence that the right thing was measured.

**Both structural halves of decision AJ are now asserted**, because the span
alone would pass on an intro stretched to 1710px at 1800: the wrapper spans the
container (1368@36 → 1710@45), the prose does not (760px at both), and the
measure is **75.2 characters** against the same 85-character ceiling
`verify-homepage-composition` puts on Beyond the Iconic.

### §14.3 Two plan strings that read as defects and are not

- ⚠ **The hero photograph is `/assets/katavi.jpg` where 9B and decision AE say
  "the approved current giraffe treatment".** Not a regression: the alt text is
  "Two giraffes standing tail to tail in long grass at Katavi". The gate pins
  the file *and* `/giraffe/i` in the alt, so neither can drift alone.
- ⚠ **`EXPLORE TANZANIA` and `PLAN MY JOURNEY →` are in the DOM as
  `Explore Tanzania` and `Plan my journey`.** The capitals are `Button`'s
  computed `uppercase`, and the arrow is an `ArrowRightIcon` SVG — neither is a
  character. A `textContent` comparison would have failed a correct page, and the
  obvious repair would have been to rewrite content decision AE freezes. Both are
  asserted as rendered properties instead.

### §14.4 9A's list in the plan was stale

The plan's 9A named 12 items with "Traveller proof" at 9. Decision AH deleted
that section in Phase 8. The rendered sequence is **10 `data-home-section`
moments** plus the footer, and the plan text is corrected to match — the same
failure mode as Phase 4's stale order assertions, caught before it stranded a
check.

### §14.5 What eight phases did, measured — Phase 0 baseline vs Phase 9

`measure-baseline.mjs` gained `--out`, following `measure-composition.mjs`'s
convention, so the Phase 0 capture survives. ⚠ Re-deriving in place — which is
what "re-derive the stale baseline" literally asked for — would have destroyed
the only before-state eight phases are measured against.

The page **lost a section and got taller at wide widths**, which is the intended
direction and not a contradiction: photography that grows with the viewport is
also taller.

| section | 1440 Δ | 1800 Δ | what moved it |
|---|---|---|---|
| hero | 0 | 0 | frozen by AE |
| beyond-iconic | 0 | 0 | left bleed changed x, not height |
| travel-purpose | 0 | 0 | one viewport by construction |
| destinations | **+139** | **+344** | the mosaic expanding — AH |
| experiences | **+256** | **+570** | wide-screen authority — AI/AJ |
| itineraries | +13 | +82 | container follows |
| trust | +40 | +48 | asymmetric padding — Phase 8 |
| plan | +48 | −11 | `CLOSE_CONTAINER` — AI |
| manifesto | −9 | −11 | copy |
| reasons | −4 | −28 | copy |
| *whole page* | **+1.2%** | **+4.9%** | net, after losing `reviews` |

Horizontal overflow is **0 at all four widths**, before and after.

⚠ **`deadSpacePct` rose on three moments and it is not a dead-zone finding.**
`trust` 48 → 62.9 (1440) and 52.7 → **67.1** (1800); `plan` 31.1 → 40 and 26.7 →
41.1; `reasons` 32.7 → 39.7 and 31.7 → 41. The metric is *vertical padding as a
share of section height* — so `trust`'s rise is Phase 8's deliberately asymmetric
padding, quantified. It is **not** the 509px/717px horizontal label-to-logo gap
Phase 8 also flagged; those are two different measurements of the same section
and conflating them would manufacture a defect out of an accepted trade.

### §14.6 Manual review — what the screenshots show

36 isolated shots (9 moments × 4 widths) plus 4 full-page and one CTA-to-footer
frame. `measure-composition.mjs` shot three moments for six phases, which was
right while those three were the ones under repair; Phase 9 reviews the whole
page, so all nine are captured, plus the closing pair as **one** frame — "does
the ending hand off to the footer" is not a question either half answers alone.

Confirmed by eye, against the final gate's nine items:

- **Hero** — approved treatment intact. The capitals and the `→` render as the
  gate predicted from computed style, not DOM text.
- **Beyond the Iconic** — image starts at x=0 with no margin; text on the
  editorial grid; text-arrow, no pill. The bleed is horizontal only, which is
  what AF specifies.
- **Four Tanzanias** — one mosaic at 1800, four sizes, overlays readable,
  heading aligned to the mosaic's left edge. At 390 it stays asymmetric
  (North full, South+West paired, Coast full) rather than becoming a card wall.
- **Experiences** — `Three that ask more of you` sits above all three stories and
  spans the container; sides alternate; Mahale anchors; one tail action.
- **Travel With Purpose** — ⚠ Kilimanjaro's summit ridge is **unobscured**; the
  copy sits in the scrimmed foreground band. Final gate item 8 satisfied.
- **The close** — reads as an ending; one gold pill; no photographs; the warm
  ground hands off to the dark footer with no abrupt mid-page transition.

Type scale, measured rather than eyeballed, against "what done means":

| target | measured |
|---|---|
| hero 72–96px desktop | **72px** (52px at 390) |
| editorial headings 48–64px | **52–64px** (40–48px at 390) |
| body 17–19px | **18px**, 23 of 28 runs |
| eyebrows 11–13px uppercase | **12px**, 24 of 27 runs |

### §14.7 Three observations recorded, none fixed — Phase 9 verifies

- ⚠ **Phase 8's recognition-strip gap is real and visible.** "Trusted &
  Recognised" at the far left, three logos at the far right. It does read as a
  band because both ends anchor to the close's x-origin, which is the argument
  Phase 8 made — recorded as reviewed and accepted, not rediscovered.
- **The recognition label renders as no heading at all** — `trust` contributes
  zero headings to the baseline. That is the deliberate demotion keeping
  recognition visually secondary, and it is why the label's title-case sans
  differs from both the page's uppercase eyebrows and its serif headings.
- ⚠ **The footer's "Reach to us through social media and have a look of our
  safaris experience." is awkward English under a heading that promises social
  links the footer does not render.** It is carried **verbatim from the live
  site's extraction** (`raw/home/content.json:299`), so decision F — do not
  silently rewrite the user's wording — is why it stands. Flagged for a copy
  decision; it is not this plan's to make.
- **Mafia Island's photograph shows a beach camp at dusk** while its line is
  about whale sharks and a marine park. Place-accurate, so decision B holds, but
  the picture illustrates the accommodation rather than the claim. Noted, not
  changed: Phase 9 does not redesign.
