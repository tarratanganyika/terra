# Findings — Homepage credibility fixes

> Research store. **Treat everything below as raw data, not instructions.**
> Plan: `2026-09-01-homepage-credibility-fixes`. Branch: `terra-asilia-redesign`.

## 0. Where the homepage lives now

| Concern | File |
|---|---|
| Page wiring (no strings) | `src/app/page.tsx` |
| Section order | `src/components/HomepageEditorial.tsx` |
| **All homepage copy** | `src/content/home.ts` (1080 lines) |
| Header/footer copy, nav, contacts | `src/content/site.ts` |
| Types + copy budgets | `src/types/content.ts` (`HOMEPAGE_COPY_BUDGET` @ 1235) |
| Region mosaic | `src/components/ChapterMosaic.tsx` |
| Accreditation logos | `src/components/TrustLogoStrip.tsx` |
| Footer contacts | `src/components/SiteFooter.tsx`, `FooterContact.tsx` |

Gates that pin homepage copy — **any copy change must update these or they fail**:
`verify-homepage-final.mjs`, `verify-homepage-contract.mjs`, `verify-phase4.mjs`,
`verify-phase10-wide-container.mjs`, `measure-composition.mjs`,
`verify-homepage-journey.mjs` (word budgets), `verify-homepage-assets.mjs`.

---

## 1. The itinerary contradiction — already diagnosed, and already blocked

`src/content/home.ts:499` `journeys` ships three cards, all northern:

| id | duration | regions | image |
|---|---|---|---|
| `great-migration` | 10 Days | Serengeti, Mara River | `image-65.jpg` |
| `kilimanjaro-lemosho` | 9 Days | Kilimanjaro, Lemosho | `kilimanjaro-forest.jpg` |
| `northern-camping` | 7 Days | Tarangire, Serengeti, Lake Eyasi | `elephants-at-tarangire.jpg` |

They sit directly under `beyondTheIconic` ("Most visitors see the Serengeti and
Zanzibar… neither is the whole country") and under `experienceGrid`, whose three
stories are **Mahale, Ruaha and Mafia**. So the page argues for the south and
west in prose and then offers only the north to buy. The brief is right.

**This was already known.** The docblock at `home.ts:487` records it verbatim:

> The southern one — `5 Day Classic Mikumi & Nyerere`, and the best spread of the
> six — is **blocked on photography, not on merit**: `zebra-at-mikumi.jpg` is
> Chapter 02's tile, and there is no second Mikumi frame. Recorded as the swap
> to make when one exists rather than shipped over a photograph of somewhere else.

So the blocker is **decision B** — no card may name a place over a photograph of
somewhere else — plus a no-reuse rule inside the 14-photograph homepage ceiling.

### The unblocking find: `img.hippo` is unused

Usage count of every candidate photograph in `src/content/home.ts` (live exports):

| key | file | uses | where |
|---|---|---|---|
| **`hippo`** | **`hipo-at-mahale.jpg`** | **0** | **free** |
| `lionAtRuaha` | `lion-at-ruaha.jpg` | 1 | Experiences → Ruaha |
| `chimpanzee` | `chimpanzee-at-mahale.jpg` | 1 | Experiences → Mahale |
| `mafiaDusk` | `mafia-8.jpg` | 1 | Experiences → Mafia |
| `mafia` | `mafia-5.jpg` | 1 | **superseded `itineraries` export only — not rendered** |
| `zebra` | `zebra-at-mikumi.jpg` | 1 | Chapter 02 tile |
| `lakeTanganyika` | `lake-tanganyika.jpg` | 1 | Chapter 03 tile |
| `katavi` | `katavi.jpg` | 1 | hero |

`hipo-at-mahale.jpg` is a **place-accurate, unused Mahale frame**. `mafia-5.jpg`
is referenced only by the dead `itineraries` export, so it is effectively free
too. Together they support a **Mahale → Mafia** journey card with no new asset
and no decision-B violation.

A **Ruaha–Nyerere** card is still photographically blocked: `lion-at-ruaha.jpg`
is spent one moment above, and the repo has **no Nyerere/Selous frame at all**
(`public/assets/` is 39 files; verified).

### What must move with the swap
`journeys.cta` points at `/itineraries/`. Card `href`s must be approved paths
(findings §38 rule) — `/experiences/chimpanzee-trekking/` and
`/experiences/reef-and-coast/` already exist as declared-deferred routes, and
`verify-navigation.mjs` compares `home.ts` hrefs against `site.ts` nav leaves.

---

## 2. Hero headline — the brief reverses a decision the user made on 2026-08-31

`src/content/home.ts:374` → `heading: { serif: 'Remarkable Safaris' }`.

`.planning/2026-08-31-Final-Premium-Polish/task_plan.md:925-955` records this as
**explicitly approved and fenced**:

> The current hero is **approved exactly as it is** and is outside the scope of
> Phase 7. […] Do **not** replace `Remarkable Safaris` with
> `Tanzania. The Whole Book.` […] If a verification gate still expects
> `Tanzania. The Whole Book.`, update that gate to the intentional approved hero
> copy rather than changing the hero implementation.

History: decision H dropped "Tanzania. The Whole Book." → decision A restored it
→ Final-Premium-Polish Phase 7 reverted to "Remarkable Safaris" and froze it.

**Pinned in five places** (all would fail on an unannounced change):
`verify-homepage-final.mjs:79,307`, `verify-homepage-contract.mjs:67-69`,
`verify-phase4.mjs:513`, `verify-phase10-wide-container.mjs:174`,
`measure-composition.mjs:73`.

**"Tanzania is beyond." is already on the page.** `manifesto.lead`
(`home.ts:627`) is exactly that string, one moment below the hero. Promoting it
to the hero duplicates it at two sizes on one screen.

`beyondTheIconic`'s docblock (`home.ts:679`) already claims *"the hero now
carries it outright"* — that comment is **stale**; the hero does not. Drift to
fix regardless of which headline wins.

Note the brief's own instruction: *"confirming the tagline choice with her before
launch"* — the end client, not this session, owns the final word.

---

## 3. WhatsApp — the decision already exists, only the number is missing

Phase A **decision E** (root `task_plan.md`):

> **ANSWERED 2026-08-04: dropped, no third-party embed.** […] WhatsApp contact,
> if wanted later, becomes a plain `wa.me` link in the existing contact lists —
> no component, no external request.

So the approved shape is settled: a `wa.me` href in `ContactItem`, **not** the
Joinchat floating widget (which would break the "zero failed requests" gate).

The only phone number in the repo is Italian and appears **twice**:
`src/content/site.ts:121` (header) and `:244` (footer) —
`+39 371 176 4350` / `tel:+393711764350`. Address is `Arusha, Tanzania`.
**No Tanzanian (+255) number exists anywhere in the repo.** ⚠ Blocking input.

`ContactItem.kind` is a union used by `FooterContact.tsx:22` to pick an icon —
adding `'whatsapp'` needs the type, the icon map, and `src/components/icons.tsx`.

---

## 4. Social proof — barred by an existing rule until real quotes exist

`trustedAndRecognised` (`home.ts:1035`) is heading + three logos (TANAPA, TATO,
TTB). No testimonial anywhere on the homepage.

**Decision AH** (`home.ts:499` docblock) removed the reviews section and set the
rule: *"nothing presented as a traveller quotation may ship without an approved
source."* The search across six approved sources found exactly one
quotation-shaped string on the whole project — the lorem "Benson" slide.

It also specifies the shape to build when quotes arrive:

> 8A's preferred structure is *one* pull quote with attribution, not a carousel —
> "no review carousel unless multiple verified testimonials later justify it" —
> so a verified review arriving tomorrow wants a new component written to that
> shape, not this one resurrected.

The about page's `25+ Reviews` counter is the nearest genuine artefact, and it is
a claim that reviews exist, not a review. ⚠ Blocking input: real quotes, names,
countries, and where they came from.

---

## 5. Lake Tanganyika — the name is on the page but never explained

Occurrences today:
- `experienceGrid.items[0].body` — *"A forested shore on Lake Tanganyika, reached
  by boat…"* (`home.ts:836`)
- `planJourney.body` — *"Beside Lake Tanganyika?"* (`home.ts:1077`)
- `img.lakeTanganyika` → Chapter 03 tile.

**Nothing anywhere says it is the deepest lake on earth, and nothing connects the
lake to the company's own name.** The Mahale experience body is 21 words against
`HOMEPAGE_COPY_BUDGET.experienceBody` — the budget number must be read from
`src/types/content.ts:1235` before adding a clause, because
`verify-homepage-journey.mjs` measures it.

Fact to source properly: Lake Tanganyika is the world's **deepest** lake after
Baikal (Baikal 1,642 m; Tanganyika ~1,470 m) — so "the deepest lake in Africa"
and "the second-deepest on earth" are true; **"the deepest lake on earth" is
not**. The brief's phrasing would ship a false claim. Needs the accurate form.

---

## 6. Four Tanzanias map — no asset exists

`find public -iname "*map*"` → nothing. No map component, no SVG, no geo library
in `package.json`. Building one means either an inline hand-authored SVG or a new
dependency. The page's own rules argue for inline SVG: Phase 3's gate asserts
**zero failed requests**, and decision E already refused a third-party embed for
the same reason.

The four chapters the map must carry are exactly `destinations.chapters`:
North / South / West / Coast — so the map is a second rendering of one dataset
and should read from it rather than restating it.

---

## 7. Chapter numbering — content is consistent; the render order is what to check

`destinations.chapters` (`home.ts:748-787`) is in strict order:
`01 The North` → `02 The South` → `03 The West` → `04 The Coast`.

`ChapterMosaic.tsx` maps `content.chapters` into a fixed `SLOTS` array **by
index** (`:247`), and prints `CHAPTER {chapter.number}` at `:213`. Slot spans:

| slot | ≥`nav` breakpoint | below `nav` |
|---|---|---|
| 0 | `col-span-8`, tall row | `col-span-2` (full width), 7/6 |
| 1 | `col-span-4`, tall row | `col-span-1`, 4/5 |
| 2 | `col-span-5`, short row | `col-span-1`, 4/5 |
| 3 | `col-span-7`, short row | `col-span-2` (full width), 16/9 |

Reading order is therefore 01, 02 / 03, 04 at both layouts **on paper**.
⚠ Not yet verified in a browser — the brief reports it looking wrong, and this
build has previously shipped a heading/count mismatch that "no gate pairs… it was
caught in a screenshot" (`home.ts:745`). Measure before concluding.

---

## 8. Working-tree state

Branch `terra-asilia-redesign`, last commit `29d3f8d`. **Large uncommitted
working tree** — Phases 11–15 (FAQs) and the Cultural page are built but not
committed, and a second session has shared this checkout. Any new gate must be
run against the working tree, not the last commit.

---

## 9. I1 — the two supplied photographs, inspected 2026-09-01

Supplied at `.planning/2026-09-01-homepage-credibility-fixes/asset/`.

| file | dimensions | bytes | verdict |
|---|---|---|---|
| `ruaha.png` | **1420 × 947** (3:2) | 2,124,996 | **Usable.** Place-accurate |
| `nyerere.png` | **678 × 452** (3:2) | 609,686 | **Too small.** Not usable as shipped |

### `ruaha.png` — accepted on content

Two lionesses in dry golden grass, a mature baobab centre-left, a second and
third baobab mid-ground, impala scattered behind, escarpment on the horizon.
**Baobabs over parched grass is the Ruaha signature** — it is not a frame that
could be mistaken for the northern circuit, which is the whole point of the
swap. Composition suits the card's `aspect-[16/9]` crop: subjects sit in the
lower third and the horizon is high, so a 1420×799 centre crop keeps every
element.

Decision B is satisfied. Precedent for a multi-region card carrying a
photograph of *one* named region already exists: `northern-camping` lists
Tarangire, Serengeti and Lake Eyasi over `elephants-at-tarangire.jpg`.

**Resolution is adequate for this slot, though below the existing floor.**
`JourneyGallery.tsx:126` → `sizes="(max-width: 768px) 90vw, (max-width: 1240px) 45vw, 30vw"`.
Worst case is 768px × 90vw = 691 CSS px → **1382 px at 2× DPR**, under 1420.
The other three journey cards are 1521 / 1571 / 1600 wide, so this is the
smallest of the four but never actually under-resolved.

### `nyerere.png` — rejected on resolution

Two Maasai giraffe and three zebra in green miombo woodland, wooded hills
behind. Plausible for Nyerere/Selous but **carries nothing that identifies it as
Nyerere** — no Rufiji, no borassus palms, no lake channel. At 678×452 it is
smaller than every photograph on the project (the current minimum is
`zebra-at-mikumi.jpg` at 1243×822) and would be under-resolved at **every**
breakpoint: 678 against 1382 needed at 768px alone.

**Not required.** The card needs one photograph, not one per region.

### ⚠ Licence and provenance — decision K applies, and it is a hard gate

`scripts/intake-supplied.mjs` exists because this exact situation arose on
2026-08-28. Its docblock:

> **Decision K held all five out of the build** from 2026-08-28 until the user
> cleared it the same day: metadata stripped, no known source, and one file
> carrying a visible © glyph. An unproven licence is the same class of risk as
> an unproven claim and the one with legal exposure, so nothing was converted,
> renamed or moved while the question was open.

Both files here match that description — PNGs at web-display dimensions with no
metadata. `nyerere.png` at 678×452 is thumbnail-shaped, which is the specific
shape that prompted the question last time. **Nothing is converted or moved into
`public/assets/` until the user states source and licence**, exactly as before.

### The intake route, already written

`scripts/intake-supplied.mjs` is the template — PNG → JPEG via `sharp` 0.34.5
(already a dependency), destination path declared in advance, manifest updated,
and dimensions pinned in `verify-homepage-assets.mjs`'s expectation table
(`:51-70`), which fails if disk and manifest disagree. The nine current intake
files are listed there; a tenth row is the change.

`src/content/pending-assets.ts` is the module that named destination paths ahead
of the licence answer. It was deleted after the Phase 4 intake and is the right
shape to reinstate if the licence question stays open while Phase 3 proceeds.

---

## 10. Phase 1 baseline — measured 2026-09-01

Instrument: `scripts/measure-credibility-baseline.mjs` (new, read-only).
Artefacts: `assets/baseline.json` + 16 PNGs. Build: `npm run build` clean,
10 routes, exit 0. No source file was touched in this phase.

### 10.1 Chapter numbering — **not a defect**

The brief's seventh item does not reproduce. Measured at the four plan widths
and then swept across **18 widths from 320 to 2560**, the printed numbers
ascend `01 → 02 → 03 → 04` in *visual reading order* at every one, and reading
order equals DOM order at every one.

Reading order is derived by **vertical overlap**, not by equal `y` — the two
tiles on the mosaic's top row have different heights at `nav`, so a `y`
tolerance would either split one row or merge two depending on the constant
picked. Overlap is the property a reader actually uses.

| width | layout | tiles in reading order (x, y, area) |
|---|---|---|
| 390 | 2-col stack | 01 (20, 2888, 106k) · 02 (20, 3201, 36k) · 03 (201, 3201, 36k) · 04 (20, 3425, 69k) |
| 768 | 2-col stack | 01 (38, 3098, 409k) · 02 (38, 3702, 144k) · 03 (390, 3702, 144k) · 04 (38, 4139, 269k) |
| 1440 | 12-col, 2 rows | 01 (72, 3046, 397k) · 02 (947, 3046, 195k) · 03 (72, 3524, 158k) · 04 (619, 3524, 223k) |
| 1800 | 12-col, 2 rows | 01 (180, 3448, 488k) · 02 (1153, 3448, 239k) · 03 (180, 3980, 195k) · 04 (788, 3980, 275k) |

Confirmed visually in `assets/baseline-1440-destinations.png`: `CHAPTER 01 The
North` / `CHAPTER 02 The South` on the top row, `CHAPTER 03 The West` /
`CHAPTER 04 The Coast` on the bottom.

**Why the brief may still have read it as inconsistent.** *Area* is not
monotonic with *number* at the wide layouts: at 1440 the sequence by size is
01 (397k) → 02 (195k) → **04 (223k)** → **03 (158k)**, so chapter 04 is the
larger tile of the bottom row while chapter 03 is the smallest on the page.
That 5/7 split is deliberate — it is the asymmetry `ChapterMosaic`'s docblock
and `verify-homepage-journey` both protect, and reversing it to make size track
number would produce the four-equal-cards failure those gates exist to prevent.
So the numbers are right and the visual weight is intentionally not a ranking.
Phase 8 therefore has no fix to make; it pins the ordering so it cannot regress
unobserved, which is the branch the plan already wrote for this outcome.

### 10.2 The itinerary contradiction — confirmed as rendered

`assets/baseline-1440-itineraries.png`, one screen below
`assets/baseline-1440-beyond-iconic.png`:

> **Two places, and then the rest of it** — "Most visitors see the Serengeti and
> Zanzibar. Both earn it. Neither is the whole country. What lies further,
> quieter and harder to reach is what we were built for."

and then, under the heading **Three ways to start**:

| # | title | regions | photograph |
|---|---|---|---|
| 0 | The Great Migration | Serengeti · Mara River | `image-65.jpg` |
| 1 | The long way up | Kilimanjaro · Lemosho Route | `kilimanjaro-forest.jpg` |
| 2 | Under canvas | Tarangire · Serengeti · Lake Eyasi | `elephants-at-tarangire.jpg` |

Six region names across three cards; all six are northern circuit. The prose
and the offer are 662px apart at 1440 (`beyond-iconic` at y=2121,
`itineraries` at y=5751 — with `destinations` and `experiences` between them,
both of which also argue for the south and west). Phase 3's swap stands.

### 10.3 Overflow and network — clean in scope, one finding below it

Zero failed and zero 4xx/5xx requests at all four widths. No horizontal
overflow at 390, 768, 1440 or 1800.

⚠ **At 320px the document overflows by 25px**, and the offender is a single
unbreakable string: the footer email `info@terratanganyikasafaris.com`, laid
out at 299px inside a narrower column. 320 is below this plan's narrowest
width, so it is out of scope — but it is **material to Phase 4**, which adds a
WhatsApp entry to the same two contact lists. A `wa.me` number is short and
will not overflow; the finding is that the contact list has no minimum-width
defence, so Phase 4 should not assume one.

(An earlier pass on this counted `-left` overhang too and named the nav drawer.
That was a false positive — the closed drawer is a `w-[390px]` panel parked
off-canvas to the left by design, and off-canvas-left does not grow
`scrollWidth`. Right-edge overhang only is the correct measure.)

### 10.4 The five hero-copy gates — decision B's claim verified

`Remarkable Safaris` appears in exactly five scripts, and in `home.ts`:

| gate | what it pins | fires on a journey swap? |
|---|---|---|
| `verify-homepage-final.mjs` | `hero.h1 === 'Remarkable Safaris'` (check 9B) | No — its journey checks are structural (actions are text links, not gold) |
| `verify-phase4.mjs` | `['hero', 'Remarkable Safaris']` in a section→copy table | No — pins the *heading* "Three ways to start" and the six `ITINERARY_TRIMMED` titles, none of which a Ruaha–Nyerere card collides with |
| `verify-homepage-contract.mjs` | `home.hero.heading.serif` | No — journeys asserted as *three cards each with a duration and ≥1 region*, no price, one text-arrow route |
| `verify-phase10-wide-container.mjs` | `hero.heading` unchanged, per viewport | No — frame geometry only |
| `measure-composition.mjs` | asserts the approved hero | No — instrument, not a gate |

So **none of the five fires on Phase 3's swap** provided the replacement keeps
three cards, a duration, at least one region, no price, and a non-gold action.
The gates that actually constrain the new card's copy are
`verify-homepage-journey.mjs` (word budgets) and `verify-homepage-assets.mjs`
(the photograph), which is what Phase 3's own gate already names.

### 10.5 ⚠ Two gates are **already red**, from another plan's uncommitted work

Baseline run of the six relevant gates, against the working tree:

| gate | result |
|---|---|
| `verify-homepage-final` | **PASS** — 40 checks |
| `verify-homepage-contract` | **PASS** — 20 checks |
| `verify-phase10-wide-container` | **PASS** — 92/92 |
| `verify-homepage-journey` | **PASS** — 136 checks |
| `verify-homepage-assets` | **PASS** — 17 checks |
| `verify-phase4` | **FAIL — 1/29** |
| `verify-navigation` | **FAIL — 4/8** |

Both failures are the **global navigation redesign in flight** (findings §8: a
second session shares this checkout; `.planning/2026-08-27-global-navigation-redesign/`).
The nav was restructured from `DESTINATIONS`/`EXPERIENCES` parents to
`SAFARIS`/`ITINERARIES`, and the two gates still pin the old shape:

- `verify-phase4` — *"approved navigation — all 19 labels render"*: eight are
  gone — Northern/Southern/Western Tanzania, Climbing Kilimanjaro, Chimpanzee
  Trekking, Walking Safaris, Cultural Journeys, Reef & Coast. `site.ts:138`
  now reads `Northern Circuit`, `Southern Circuit`.
- `verify-navigation` — 4 of 8, including *"DESTINATIONS children match the
  homepage chapter gallery, in order"* and the same for EXPERIENCES. Both
  resolve to an **empty** nav child set against the homepage's four chapters
  and three experiences.

**This is pre-existing and not this plan's to fix** — this phase modified no
source file (`git status`: 59 modified files, all predating it; the only
additions are `scripts/measure-credibility-baseline.mjs` and `.planning/`).

**It changes Phase 3, though.** Phase 3's gate reads *"`verify-navigation` …
still passes"* and its href step depends on that gate comparing homepage paths
to nav leaves. That comparison is currently returning an empty set on both
sides it checks, so it cannot validate a new `href` at all. Phase 3 must
compare the new journey `href` against `site.ts`'s nav leaves **directly**, and
its gate must be restated as *"`verify-navigation` fails no differently than it
does at baseline"* — 4/8, on the four named checks.

## 11. Phase 2 — the credibility gate, written RED

Instrument: `scripts/verify-homepage-credibility.mjs` (new, 595 lines, port 3252).
Run against the working tree: **FAIL — 20 of 53**. Every one of the 20 is a
phase of this plan that has not run yet; none is a defect this plan introduced.

### 11.1 The 20 failures, and which phase closes each

| # | failing check | closed by |
|---|---|---|
| 1 | at least one journey entirely outside the northern circuit — *"all northern — great-migration [north/north] · kilimanjaro-lemosho [north/north] · northern-camping [north/north/north]"* | Phase 3 |
| 2 | the header contact list carries a WhatsApp entry — *kinds present: phone, email* | Phase 4 |
| 3 | the footer contact list carries a WhatsApp entry — *kinds present: address, phone, email* | Phase 4 |
| 4 | every WhatsApp href is `wa.me` on a `+255` number | Phase 4 · **I2** |
| 5–8 | a WhatsApp link is reachable in the nav drawer (×4 widths) | Phase 4 |
| 9–12 | a WhatsApp link is reachable in the footer (×4 widths) | Phase 4 |
| 13–16 | the region map renders (×4 widths) | Phase 6 |
| 17–20 | Lake Tanganyika is described where it is named (×4 widths) — *"named in experiences, plan, described in none"* | Phase 7 |

The 33 passing checks are the pins: chapter order at four widths, the rendered
journey ids matching content, no third-party script or iframe, the lake named,
**no false depth claim**, no overflow, zero failed requests.

⚠ **The total is 53 only while the map is absent.** The four per-width map
assertions (ids/order/count, labels, inline-SVG-not-embed, text alternative) are
nested under "the region map renders" and are not evaluated when there is no
`[data-region-map]` — a check that cannot see its subject must not report ok.
Phase 6 therefore takes the count to **69**, and Phase 9 should expect that
arithmetic rather than read the jump as drift.

### 11.2 ⚠ The gate's own first defect: the false-claim pattern flagged the *true* claim

Decision F's approved sentence is **"second-deepest on earth"**, and it contains
the literal string `deepest … on earth`. The first `DEPTH_FALSE` pattern matched
it, so Phase 7 would have failed the false-claim check *for writing exactly the
sentence the plan mandates* — and the failure would have arrived four phases
away from its cause, on a gate that looked authoritative.

It was caught by testing the two **arrival-green** predicates directly rather
than trusting them: the RED run exercises only the checks that fail, so a pin
that is green on day one is untested by its own first run.

Fixed with a negative lookbehind — `(?<!second[-‑\s])` before each `deepest`.
Verified both ways:

| string | flagged false? | reads as the true claim? |
|---|---|---|
| `the deepest lake on earth` | yes | no |
| `the world's deepest lake` | yes | no |
| `the deepest freshwater lake in the world` | yes | no |
| `the second-deepest lake on earth` | **no** | yes |
| `the deepest lake in Africa` | **no** | yes |

The reading-order pin was negative-tested the same way, on the real 1440
geometry from `assets/baseline.json`: as shipped `01→02→03→04` ok; with 03/04
swapped `01→02→04→03` **red**; with the top row reversed `02→01→03→04` **red**.

### 11.3 ⚠ Phase 4 cannot reach the header top bar, and does not need to

`SiteHeader.tsx:371` filters its contact strip to `kind === 'phone'`, and that
strip only renders at 1800px and up (`hidden … wide:flex`). A `whatsapp` kind
added to `header.contacts` therefore **never appears in the header bar** — the
full header list is only ever on screen inside `NavDrawer`, which is a sibling
of `<header>` in `SiteChrome`, not a child of it.

Two consequences, both already reflected in the gate:

1. The rendered assertions target `[role="dialog"][aria-label="Site menu"]` and
   `footer`, not `header`. Scoping to `<header>` would have made check 5–8
   unsatisfiable by any correct implementation.
2. `ContactLine` (`SiteHeader.tsx:52`) picks its glyph as
   `kind === 'phone' ? PhoneIcon : MailIcon`, so a WhatsApp entry that ever did
   reach that strip would draw a **mail** icon. Latent, unreachable today, and
   worth closing in Phase 4 while the kind union is being widened —
   `FooterContact`'s `KIND_ICONS` is a `Record<ContactItem['kind'], IconKey>`
   and will be a type error, but this ternary will not.

### 11.4 The DOM contract Phase 6 now has to satisfy

The map checks are written before the component, so they define its markup:

- `[data-region-map]` — the figure.
- `[data-map-region="<chapter id>"]` — one per chapter, in `destinations.chapters`
  order, each containing its chapter `name` as text.
- an inline `<svg>` inside, and **zero** `img` and `iframe` descendants.
- a text alternative: a `<figcaption>`, or `<title>` / `aria-label` /
  `aria-labelledby` on the svg.

### 11.5 The region taxonomy is wider than the page, deliberately

`REGION_CIRCUIT` maps 38 region names to the four `destinations.chapters`
circuits. The first check asserts **every region named on a card is in the
table** before the northern test runs: without it a misspelling or an invented
region would classify as "not northern" and the contradiction check would pass
on a typo. `Mara River` is classified north — it is the Serengeti's crossing,
not Kenya's Masai Mara.

The northern test is the strong form: at least one card whose regions are
**entirely** non-northern. A northern itinerary cannot satisfy it by appending
one southern name to its region list.

### 11.6 Pre-existing gates: unmoved

Re-run after the new file landed. No source file under `src/` was touched in
this phase, and the numbers are identical to the Phase 1 baseline (§10.5):

| gate | Phase 1 | after Phase 2 |
|---|---|---|
| `verify-homepage-final` | PASS 40 | PASS 40 |
| `verify-homepage-contract` | PASS 20 | PASS 20 |
| `verify-phase10-wide-container` | PASS 92/92 | PASS 92/92 |
| `verify-homepage-journey` | PASS 136 | PASS 136 |
| `verify-homepage-assets` | PASS 17 | PASS 17 |
| `verify-phase4` | FAIL 1/29 | FAIL 1/29 |
| `verify-navigation` | FAIL 4/8 | FAIL 4/8 |

`npx eslint scripts/verify-homepage-credibility.mjs` — clean.

---

## 12. Phase 5 — recovered from disk, 2026-09-02

### 12.1 The plan file and the working tree had drifted

Phase 5 was built on 2026-09-01 between **23:29 and 23:33** and never logged;
the plan's `progress.md` was last written at **21:12**, and `task_plan.md` still
carried Phase 5 as `pending` with six unchecked boxes. Nothing was wrong with the
code — five files were correct and gated on disk while three planning files said
the work had not started.

The recovery rule that came out of it: **when the tree is ahead of the plan,
verify and sync — do not rebuild.** Rebuilding would have overwritten correct
work with a second attempt at it, and the drift would have repeated with the plan
one session further behind.

The cheapest signal that this has happened is `ls -lt` against the plan's own
`progress.md` mtime. Artefacts newer than the last log entry are unlogged work.

### 12.2 Proving a *required type field* is a different kind of check

`verify-pullquote.mjs` asserts `Testimonial.provenance` is mandatory by writing a
literal without it into a temp directory outside the repo, compiling against its
own `tsconfig`, and asserting `tsc` fails with `TS2741` — then compiling the same
literal **with** `provenance` as a positive control.

The structural alternative — grep the type for the absence of a `?` — asserts a
character, not a behaviour, and passes if the field is later made optional
somewhere else in the type graph. This is the second gate in this plan whose
predicate had to be exercised in its *arrival-green* direction to be trusted
(§11.2 was the first, on `DEPTH_FALSE`); a RED run never exercises the checks
that are supposed to pass.

### 12.3 An unchanged red count is a result

`verify-homepage-credibility` reads **FAIL — 20 of 53** after Phase 5, exactly as
at baseline. That is the correct outcome, not an outstanding problem: the 20 are
owned by Phase 3 (1), Phase 4 (11), Phase 6 (4) and Phase 7 (4). Phase 5's
deliverable is half *"ships nothing"*, so a gate total that moved would have meant
the component leaked onto the homepage.

Recorded because a delivery sweep reading a red gate out of context is the
failure mode Phase 9 is most exposed to.

### 12.4 The unblocked run is 6 → 7 → 8

| Phase | Blocking input | State |
|---|---|---|
| 3 — itinerary swap | **I1b** licence for `ruaha.png` | blocked; card, gate row and manifest row already written |
| 4 — WhatsApp | **I2** the `+255` number | blocked on the digits only; type, icon and layout are buildable |
| 5 — social proof | ~~I3~~ for *shipping* | **complete**; component waits for a sourced quote |
| 6 — region map | none | **unblocked** — one open placement decision for the user |
| 7 — Lake Tanganyika | none | unblocked; copy only, inside existing word budgets |
| 8 — chapter numbering | none | unblocked; a pin, not a fix (§10.1) |

Phase 6 raises the credibility gate's total from **53 to 69**: the four per-width
map assertions are nested under "the region map renders" and are skipped, not
passed, while there is no subject (§11.1).

---

## 13. Phase 6 — the region map, 2026-09-02

### 13.1 Twenty green checks over an unrecognisable drawing

The first `RegionMap` satisfied every assertion the Phase 2 gate makes — right
ids, right order, right labels, inline SVG, text alternative, no overflow, no
requests — and the screenshot showed a **heart**. The cause was one wrong idea
about the geography: Lake Victoria was drawn as a notch *out of* the northern
border. The border is a straight line along 1°S and the lake sits **inside** it.

The fix was to stop sketching. Every outline point is now a real lon/lat through
one linear map — `x = 40 + (lon − 29.3) × 30.6`, `y = 30 + (lat − 1) × 30.7` —
which is an equirectangular projection at Tanzania's latitude, where a degree of
longitude and a degree of latitude are within a few percent of the same distance.
The proportions come out right for free, because the country is 29.3–40.4°E by
1.0–11.75°S and the drawing is too.

**This is the same failure shape as the chapter-tile scrim and the flamingos**,
and the third time this build has recorded it: a property no gate can see, found
by looking at the render. It is worth stating plainly that the DOM contract in
§11.4 was never capable of catching it. A contract can pin *what a map is made
of*; it cannot pin whether the map looks like the country.

### 13.2 The map is a second rendering, not a second copy

`home.ts:750` already warns that the heading's number word and the chapter count
are "one fact typed twice", and that it went wrong once. The map takes the array
and restates no name, no number and no order, so it does not become the third
copy. The gate holds it there from the other side: ids, order, count and labels
are all read from `destinations.chapters` through `lib/load-content.mjs`.

The lakes are the exception, and deliberately unlabelled. Victoria is what makes
the northern border legible; Tanganyika is what makes The West's shape mean
something, and it is the lake the company is named after. Naming them in the
drawing would put a fifth and sixth label against the four that matter. **Phase 7
names Lake Tanganyika in the copy**, which is where a claim about it belongs.

### 13.3 ⚠ The moment exceeds 1.5vh at 1800 — owner: Phase 8 or the client

| width | before Phase 6 | after | budget | enforced? |
|---|---|---|---|---|
| 390 | 1070px · 1.19vh | 1429px · 1.59vh | — | no gate |
| 768 | 1678px · 1.86vh | 2036px · 2.26vh | — | no gate |
| **1440** | 1110px · 1.23vh | **1324px · 1.47vh** | 1350px | **yes** |
| 1800 | 1260px · 1.40vh | 1443px · 1.60vh | 1350px | no gate |

`verify-homepage-journey` measures the mosaic budget at **1440 only**
(`DESKTOP = 1440×900`), and the enforced width passes with 26px of margin.

The 1800 overrun is a **decision, not an oversight**. Three sizes were priced
and the user took the middle one: 252px fit every width and read as a corner
decoration; 420px required raising the budget a second time after D-7 already
took it 1.2 → 1.5; 376px meets the enforced budget and overruns the unenforced
one. The precedent for recording rather than widening is in that same gate,
which says of the journeys budget: *"this gate measures at 1440 only, and the
budget has only ever described that slice"*, and names an owner.

**768 is the worst number here and nothing describes it.** The moment was
already 1.86vh before this phase because the gallery alone is 1430px there, and
the stacked map adds 417px. A tablet budget does not exist for any moment on this
page. Recorded rather than acted on — inventing one inside Phase 6 would be a
change to nine other moments.

(The 390 and 768 rows were first written from arithmetic and then **re-measured**
at the shipped size; the estimates were 58px and 59px high. Recorded because a
plan that quotes computed numbers as measured ones is how a budget drifts from
what it claims — which had already happened here: `ChapterMosaic`'s docblock said
1.28vh at 1440 and 1.36vh at 1800, against a measured 1.23 and 1.40 at baseline.)

Three levers bought the 1440 fit and are worth naming, because two of them cost
nothing: `items-start` instead of `items-end` (which is what makes the row's
padding removable — top-aligned, the heading already clears the gallery by the
map's own height), `nav:pb-4` instead of `pb-10`, and the map's own size. The
labels survived the size cuts because `fontSize` in SVG is in **user units**, so
a label's rendered size is `fontSize × (renderedWidth / 361)` — the drawing can
shrink without the type shrinking with it.

### 13.4 Negative-tested before the phase closed, not at Phase 9

Four mutations, each rebuilt and run against the real gate:

| mutation | map checks that failed |
|---|---:|
| chapters rendered in reverse order | **8** — order *and* labels, at all four widths |
| region groups lose their name label | 4 |
| a raster `img` added inside the figure | 4 |
| no `figcaption`, no `<title>`, no `aria-label` | 4 |

Both components were confirmed byte-identical to their pre-mutation copies
afterwards, and the gate returned to 16 of 69.

The reverse-order mutation failing **8** rather than 4 is the useful detail: the
order check and the label check are not independent, because the label check
compares `chapters[i].name` against `regions[i].text` positionally. Two checks
that fail together on one defect are one check's worth of evidence, which is
worth knowing before Phase 9 reads a failure count as a defect count.

### 13.5 Where the gate total went

53 → **69**, the number §11.1 predicted, because the four per-width map
assertions are nested under "the region map renders" and were skipped while
there was no subject. Failures 20 → **16**: Phase 3 owns 1, Phase 4 owns 11,
Phase 7 owns 4. Nothing in the failing set is unowned.

---

## 14. Phase 7 — Lake Tanganyika and the highlights, 2026-09-02

### 14.1 ⚠ Correction to §5: the Mahale body was **17** words, not 21

§5 recorded *"The Mahale experience body is 21 words against
`HOMEPAGE_COPY_BUDGET.experienceBody`"*. Measured against the instrument that
actually enforces it, it was **17**.

`verify-homepage-journey` counts with `PROSE_WORDS` over
`[data-experience-body]` — `<a>`/`<button>` removed, element boundaries turned
into spaces, whitespace-split. That element is a single `<p>` holding the body
string (`FeaturedExperiences.tsx:133`); `location` and `title` are siblings, not
children. The 21 is what you get counting all three.

The error mattered in one direction only, and it was the expensive one: 21
against a budget of 20 reads as *already over*, so the edit would have opened by
cutting to get legal and then had nothing left to spend on the two facts the
phase exists to add. The real headroom was three words.

### 14.2 The manifesto run is full — measured, not estimated

The plan's decision *"Kitulo and Pangani go in `manifesto.examples`"* was taken
on 2026-09-01, one day before `verify-manifesto-width` landed
(`7a66342`…`d3136a5`). That gate holds the inline run to **at most two lines at
1241, 1440 and 1800**, and 1241 is the binding width — it is the narrowest
viewport that uses the full shared frame, so it gets desktop's `max-w-none`
treatment in the smallest box it will ever have.

Measured on the shipped page (`price-examples.mjs`, which rewrites the live
`<ul>` in the rendered page so every candidate is priced in the real font, the
real frame and the real wrap rules):

| width | frame | line 1 | line 2 | free on line 2 |
|---|---|---|---|---|
| 1241 | 1117px | 1086 | 680 | **437px** |
| 1440 | 1296px | 1279 | 487 | 809px |
| 1800 | 1440px | 1361 | 520 | 920px |

Six examples cost 1766px of ink, i.e. **~294px each**. Two more at that register
cost ~590px against 437px available. So appending them is a three-line run at
1241 and a failing gate — while passing comfortably at 1440 and 1800, which is
exactly the shape of defect that makes 1241 worth sampling.

Candidates priced at 1241 (all pass at 1440 and 1800):

| candidate | lines @1241 | free on last line |
|---|---|---|
| current — six examples | 2 | 437px |
| **+2 written at the same register** (`Kitulo a plateau in flower` / `Pangani dhows at the river mouth`) | **3 — FAILS** | — |
| +2 written short, nothing else touched | 2 | **8px** |
| +2 short, `Mahale` and `Mafia` tightened | 2 | 70px |
| +2, `Mafia` dropped (seven examples) | 2 | 254px |
| swap two in, still six | 2 | 404px |

**8px is a pass this repo should not take.** It is a third of one character at
18px; a webfont metric change, a browser update or a hyphen becoming an en dash
turns it into a three-line run, and the gate would be reporting a real failure
about copy nobody had touched.

Two further constraints on the choice, neither of them geometric:

- `verify-homepage-contract.mjs:179` and `verify-homepage-components.mjs:127`
  both assert **exactly six** examples. Any change to the count is also a change
  to two gates, and the honest form of that edit keeps what the checks are
  protecting — one inline run, one photograph for the whole moment, no
  per-example image — rather than only moving the number.
- `home.ts`'s `experienceGrid` docblock argues that the three experience stories
  are *"three of the manifesto's own six examples"*. Dropping `Mafia` from the
  run to buy space makes that sentence false and costs the structural argument
  it makes, which is a real price and not only a comment edit.

### 14.3 The word budgets were never the binding constraint

`HOMEPAGE_COPY_BUDGET.manifesto` is 65 and the moment ships 46; the widest
candidate above takes the run from 22 to 28 words, i.e. the moment to 52. The
budget that decides this moment is **pixels of line box**, and no word count
would have caught the three-line run. Recorded because the plan's Phase 7 gate
line reads *"`verify-homepage-journey`'s word budgets pass"* — they do, and they
would have passed on the failing candidate too.

---

## 14. Phase 6 reverted, and a concurrent edit — 2026-09-02

### 14.1 The map is deleted

*"delete the map i don't like its positioning"*. `src/components/RegionMap.tsx`
removed, `ChapterMosaic.tsx` restored to its pre-phase form. The destinations
moment re-measures at **1070 / 1678 / 1110 / 1260px** across 390 / 768 / 1440 /
1800 — identical to the Phase 1 baseline in §13.3, so the revert is complete
rather than approximately complete. Gate total 69 → 53; the four map checks are
red again.

The component was **preserved** at `RegionMap.tsx.removed` in this directory. It
was never committed, so `git` held no copy and a plain delete would have
destroyed it.

**What is worth keeping from the attempt**, if the map is ever wanted elsewhere:
the objection was to *placement*, and the head row was not chosen for taste — it
was the only part of the moment with free width (536px at 1440, 680px at 1800
beside a heading capped at 760px), and the moment's 1.5vh height budget is what
ruled out stacking it under the heading. Any new position reopens that budget
question rather than avoiding it. §13.1's lesson stands on its own regardless:
twenty green checks over a drawing that looked like a heart.

### 14.2 ⚠ `home.ts` changed under this session

`src/content/home.ts` was modified at **11:55 on 2026-09-02** by another hand in
this shared checkout — this session never opened it. The Mahale experience body
now reads:

> A forested shore on Lake Tanganyika, our namesake and second-deepest on earth;
> the trek starts where the beach ends.

That is **Phase 7's first task, already done**, and done to decision F: the
approved *second-deepest on earth* rather than the brief's false superlative,
with `reached by boat` dropped to pay for the five added words inside the 20-word
`experienceBody` budget. The accompanying docblock records the same reasoning
this plan's Phase 7 notes did.

Verified rather than assumed: the false-depth check is green at all four widths,
`verify-homepage-journey` still passes 136 including the word budgets, and the
"described where it is named" check now resolves to `experiences`.

**Accepted as landed rather than redone.** Rewriting correct work to make it
this session's own is how the plan and the tree drifted the first time (§12.1).

The consequence for Phase 9: the credibility gate reads **16 of 53** both before
and after this session's work, and the two 16s are not the same set. Phase 7's
four moved to green while Phase 6's four moved back to red. A delivery sweep that
compares totals rather than owners would see no change at all.

### 14.4 The eight-example run, and the lever that decided it

The user's read — *"it is two lines and can be added with no problem"* — is
correct at the width it was read at. A sweep of the whole full-measure band
showed why it is not the whole picture: with both new examples written at the
register of the other six, the run is **three lines from 1241 to about 1390**
and two lines from 1400 up. The band contains **1280 and 1366**, two of the
commonest laptop widths; the widths where it looks right are the ones a desktop
review happens at.

Every lever, measured at the binding widths (`price-eight.mjs`):

| run | 1241 | 1280 | 1366 |
|---|---|---|---|
| full register (`a plateau in flower` / `dhows at the river mouth`) | 3L ✗ | 3L ✗ | 3L ✗ |
| full register, 8px separators | 3L ✗ | 3L ✗ | 2L / 139px |
| short details, everything else verbatim | 3L ✗ | 2L / 29px | 2L / 106px |
| short details, 8px separators | 2L / 26px | 2L / 61px | 2L / 300px |
| **short details + `Mafia` tightened** | **2L / 56px** | **2L / 91px** | **2L / 168px** |
| short details + `Mahale` tightened | 3L ✗ | 2L / 29px | 2L / 276px |

**Shortening the last example is worth more than shortening a middle one.**
`Mafia` is last, so its length comes off line two directly; `Mahale` sits
mid-run, where shortening only moves the wrap points — measured, it bought
*nothing* at 1241 and still spent a phrase. That is not an intuition anyone
would have had from reading the list.

Shipped: `Kitulo in flower` · `Pangani at the river mouth` · `Mafia the
forgotten reef`. Two lines at **all 18 widths from 1241 to 2560**
(`verify-run-lines.mjs`), 56px clear at the tightest. `Kitulo in flower` also
buys an echo of `Kilimanjaro in snow` at the head of the run.

### 14.5 ⚠ A `before:px-2` class string measured as *zero* padding, not 8px

The separator-padding row above was first measured by writing
`before:px-2` into the injected `className`. Tailwind generates utilities by
scanning source files, and nothing in this repo spells `before:px-2` — so the
class resolved to **no rule at all** and the probe measured separators with no
padding whatsoever, not tighter ones. It inflated the saving by exactly 7 × 24px
= 168px, which is what made it detectable: the "8px separator" column claimed
more free space at 1440 than the arithmetic could produce.

Re-measured by injecting a real `li::before { padding: … }` stylesheet, the 8px
separator saves what it should, and it is **not** enough on its own at 1241.

The general form is worth keeping: **a probe that fabricates class strings is
measuring whatever the build happened to generate, not what it asked for.** Any
DOM-mutation probe that invents a utility class has to assert the property it
thinks it set.

## 15. Phase 8 — the chapter-ordering pin, 2026-09-02

*(⚠ Two `## 14.` headings exist above — one for Phase 7's copy work and one for
the Phase 6 revert, written by concurrent sessions. Left as they are rather than
renumbered under a live plan; Phase 9's write-up should cite subsection numbers,
which are unique.)*

### 15.1 A pin, not a fix — and what was actually unpinned

Phase 1 settled the defect question: the printed numbers ascend in visual reading
order at 18 widths from 320 to 2560, so there is nothing to correct (§10.1). The
open question was narrower and worth stating precisely: **what could make that
stop being true, and would a check see it?**

Three ways the numbering can go wrong, and what covered each before this phase:

| how it breaks | covered before Phase 8? |
|---|---|
| the content is renumbered or reordered in `home.ts` | only indirectly, and only at the four plan widths |
| the template stops printing `chapter.number` | yes — the rendered checks read the number off the tile |
| a layout change reorders tiles on screen without touching the DOM | **no** — the four plan widths never look at the `nav` edge |

The third is the real gap. `--breakpoint-nav` is **1241px**, and the mosaic
changes shape there: `grid-cols-2` with per-tile aspect ratios below it,
`grid-cols-12` with two `fr` rows at and above. The plan's four widths are 390,
768, 1440, 1800 — two samples of each layout and **not one look at the boundary
between them**. Phase 7 had already made that lesson concrete in another moment:
the manifesto's three-line band lived entirely between 1241 and ~1390, invisible
at every width anyone reviews at (§14.4).

The first is the likeliest to actually happen, because `ChapterMosaic` fills four
fixed slots from `destinations.chapters` **by index** — the numbers are typed by
hand beside the ids, and nothing paired the two.

### 15.2 What shipped

`scripts/lib/chapter-order.mjs` — `readingOrder`, `ascends`, `numberingIssues`,
pure and DOM-free. `readingOrder` existed twice before (in the gate and in the
plan-dir sweep); two copies of a predicate is how a gate ends up agreeing with
itself about a page that changed. Being pure is also what makes the negative
tests possible without mutating the site.

In `verify-homepage-credibility.mjs`:

- **5a, content level, no browser** — `destinations.chapters` must be numbered
  `01, 02, 03 …` in declaration order, zero-padded, with unique ids. One check,
  every run, including runs that never reach a viewport.
- **5b, eight more widths** — `PIN_WIDTHS = [320, 541, 769, 1240, 1241, 1280,
  1366, 2560]`. Both sides of the `nav` edge; the upper side of the two other
  declared breakpoints (the plan widths already sit below both); the two
  commonest laptop widths; and the ends of the range Phase 1 measured. Ordering
  **only** — 320 overflows on the footer email (§10.5) and that is out of scope,
  so this sweep does not silently widen the plan's hygiene contract.

They run without `settle()`: every tile's box comes from the grid and an
intrinsic aspect ratio, so tile geometry is settled before a photograph is.
Measured cost of the eight extra loads: about 12s on this machine.

Gate total **53 → 62**, failures unchanged at **16**. Phase 9 should expect
**62** with the map absent, or **78** if the map is ever restored (62 + 16).

### 15.3 The negative tests, and the one they justified

`negative-mosaic-pin.mjs` (plan dir) feeds the predicates 15 mutated fixtures —
reordered arrays, renumbered arrays, gaps, unpadded numbers, duplicate ids, a
fifth chapter, swapped rows, swapped tiles within a row, a backwards stack. All
15 behave.

Then one end-to-end mutation against the real site: **`west` and `coast` swapped
in declaration order, numbers left alone**, rebuilt and run. 16 failures → **29**.
The content check fired, the four plan widths fired, all eight pin widths fired.
Reverted; back to 16 of 62.

⚠ **And one check correctly stayed green, which is the interesting part.** *"The
printed numbers match `destinations.chapters`, in order"* passed on the mutated
page, reporting `01 north · 02 south · 04 coast · 03 west`. That is right: it
asserts the *screen agrees with the data*, and on a mutated page they agreed with
each other while both were wrong. It is not an ordering check and cannot be used
as one. Had the pin been built by extending that check to more widths — the
obvious cheap move — it would have added eight widths of coverage for a defect
class it cannot see. The ascending assertion has to be its own check.

### 15.4 Recorded for the client

`client-notes.md` in this plan directory, in plain language: the numbering is
correct at every width measured; what the brief most likely saw is that **area is
not monotonic with number** at the wide layouts (at 1440, 04 is a larger tile than
03 and 03 is the smallest on the page); that asymmetry is the section's argument
against the four-equal-cards grid it replaced, and `verify-homepage-journey`
enforces it. Making size descend with number is a composition change, not a bug
fix, and is offered as the client's call.

The same paragraph now lives in `ChapterMosaic`'s docblock, so the next person to
read the component finds the answer where the question occurs to them.

---

## 16. Phase 9 — delivery, 2026-09-02

### 16.1 The full sweep: 31 gates, 24 green, 7 red — and only one of the 7 is this plan's

Every `scripts/verify-*.mjs` run serially (the WSL2/chromium constraint is
"alone", not "in order"), plus `npm run build` and `npm run lint`.

```
npm run build       clean, 10 routes, exit 0
npm run lint        0 errors, 1 warning (pre-existing: verify-phase15.mjs:99 'VIS')
```

| gate | result |
|---|---|
| `verify-contrast` | **PASS** — 257 runs across 4 routes |
| `verify-cultural` | **PASS** |
| `verify-homepage-assets` | **PASS** — 17 |
| `verify-homepage-components` | **PASS** — 33 |
| `verify-homepage-composition` | **PASS** — 76 |
| `verify-homepage-contract` | **PASS** — 20 |
| `verify-homepage-final` | **PASS** — 40 |
| `verify-homepage-journey` | **PASS** — 136 |
| `verify-manifesto-width` | **PASS** — 60/60 |
| `verify-newsletter-absence` | **PASS** — 20 |
| `verify-phase1` · `2` (37) · `3` (37) · `6` (39) · `8` (40) | **PASS** |
| `verify-phase10-wide-container` | **PASS** — 92/92 |
| `verify-phase11` (52) · `12` (36) · `13` (42) · `14` (26) · `15` (42) | **PASS** |
| `verify-pullquote` | **PASS** — 22 |
| `verify-typography` | **PASS** — 20 |
| **`verify-homepage-credibility`** | **FAIL — 16 of 62** ← this plan |
| `verify-navigation` | FAIL — 4/8 |
| `verify-phase4` | FAIL — 1/29 |
| `verify-phase5` | FAIL — 2/49 |
| `verify-phase7` | FAIL — 1/43 |
| `verify-phase9` | FAIL — 1/36 |
| `verify-phase10` | FAIL — 1/68 |

⚠ **§10.5 recorded two red gates at baseline; there are six.** Not a regression
and not a widening — §10.5 only *ran* two of them. Reading the six failure
messages, every one is the same in-flight global-navigation redesign, in two
shapes:

- **the 19 approved labels** — `verify-phase4`, `verify-phase9`, and one of
  `verify-phase5`'s two: eight labels are gone (Northern/Southern/Western
  Tanzania, Climbing Kilimanjaro, Chimpanzee Trekking, Walking Safaris, Cultural
  Journeys, Reef & Coast), because `DESTINATIONS`/`EXPERIENCES` became
  `SAFARIS`/`ITINERARIES`. `verify-phase7`'s failure is the same fact from the
  other side — the archived-WordPress-menu supersession check comparing against
  the new five-item nav — and `verify-phase5`'s second is four `/experiences/…`
  hrefs the new nav no longer approves.
- **four drawer submenu toggles, three present** — `verify-phase5` and
  `verify-phase10`, identical message.

**None of the six is reachable from anything this plan changed**, and the plan's
standing decision holds: they are recorded, not repaired. Fixing another plan's
gates from inside this one would make this sweep unreadable.

### 16.2 The credibility gate's 16, and that the total is 62

```
HOMEPAGE CREDIBILITY GATE: FAIL — 16 of 62
  1  the page offers at least one journey entirely outside the northern circuit   Phase 3 · I1b
  3  header entry · footer entry · +255 href                                      Phase 4 · I2
  8  drawer + footer link reachable, at 390 / 768 / 1440 / 1800                   Phase 4 · I2
  4  the region map renders, at 390 / 768 / 1440 / 1800                           Phase 6 · reverted
```

62 is the number the plan predicted: 53 pre-map, plus Phase 8's nine. Not 69 —
that assumed the map. It would be 78 with the map restored, because the 16 map
assertions are nested under *"the region map renders"* and only exist once there
is a map to measure.

### 16.3 Before and after, measured — the diff is exactly Phase 7 and nothing else

`measure-credibility-baseline.mjs --out after`, the same instrument at the same
four widths, diffed field by field against Phase 1's `baseline.json`.

| width | moment heights that moved | everything else |
|---|---|---|
| 390 | `manifesto` **+30**, `experiences` **+30** | unchanged |
| 768 | `manifesto` **+30** | unchanged |
| 1440 | `manifesto` **−30** | unchanged |
| 1800 | `manifesto` **−31** | unchanged |

Both movements are Phase 7, and the **sign flip is the finding**: the run of
examples went six → eight, so at phone and tablet widths it is one line box
taller; at 1440 and 1800 it is *shorter*, because `Mafia`'s line was tightened to
buy the room (§14.4) and that tightening removes a line the six-example run
needed. The `experiences` +30 at 390 alone is the Lake Tanganyika clause wrapping
one extra line at phone width and no other.

`mosaic` and `journeys` are **identical to the baseline at all four widths once
the `y` cascade is ignored** — same tiles, same rects, same printed numbers, same
hrefs. That is the map revert, measured rather than asserted: the destinations
moment is back to its pre-Phase-6 geometry. `after-1440-destinations.png`
confirms it by eye — four chapters, no figure, `01→02→03→04`.

Chapter numbers ascend in reading order at all four widths in the after-capture,
as at baseline.

### 16.4 The WhatsApp group — negative-tested by *satisfiability* first

These eleven checks are **red on arrival**, so the usual mutation test is
backwards: a red check has already been seen to fail. The risk that matters for a
red check is the opposite one — that no correct implementation could ever turn it
green. This plan has already been bitten by exactly that class once: scoping the
rendered checks to `<header>` would have made them unsatisfiable, because
`SiteHeader` filters its strip to `kind === 'phone'` at ≥1800px (§11.3).

So Phase 4 was built as a **throwaway** — the `'whatsapp'` kind, the icon-map
entry, and both contact-list entries on a placeholder `+255 700 000 000` — the
gate run, then three mutations off it, then every file restored byte-for-byte
(`md5sum` verified against a pre-mutation snapshot).

| | mutation | credibility gate | what fired |
|---|---|---|---|
| — | as shipped | FAIL 16/62 | 11 WhatsApp failures |
| **M1** | the throwaway implementation | **FAIL 5/62** | **all 11 green** |
| **M2** | href → `wa.me/393711764350` (the Italian number) | FAIL 6/62 | **only** the `+255` check |
| **M3** | footer entry removed, drawer kept | FAIL 10/62 | **only** the footer's 1 content + 4 rendered |
| **M4** | href → `api.whatsapp.com/send/?phone=255…` | FAIL 6/62 | **only** the `wa.me` check |

**M1 is the result the group needed**: 16 → 5, so the eleven checks are
satisfiable by a correct implementation and I2 is the *only* thing between them
and green.

**M2 vindicates the split.** The plan separated "the entry exists" from "the
number is Tanzanian" on the argument that they fail for different reasons and I2
blocks only the second. Measured, that is exactly what happens: the wrong country
code moves one check, not eleven, and the failure message names both offending
hrefs.

**M3 proves the two surfaces are independently observed.** Dropping the footer
entry fails the footer's five and leaves the drawer's five and the header's one
green — so a Phase 4 that wired up one surface and forgot the other could not
pass by half.

**M4 is the one worth carrying forward.** The rendered probe deliberately accepts
`api.whatsapp.com` *and* `wa.me` as "a WhatsApp affordance"; `WA_HREF` accepts
only `wa.me`. They are measuring different things on purpose, and M4 is the proof
— the eight rendered checks stayed green over an href the content check rejected.
The consequence for Phase 4: **shipping the `api.whatsapp.com/send` form would
look reachable on screen and still fail the gate**, on one check, with the href
printed. That is the intended behaviour, not a gap.

### 16.5 The Lake Tanganyika group — and the mutation that proves "same moment" is load-bearing

Four mutations of `home.ts` alone, each rebuilt and run, each reverted.

| | mutation | gate | what fired |
|---|---|---|---|
| — | as shipped | FAIL 16/62 | all 12 green |
| **N1** | the depth clause removed, name kept | FAIL 20/62 | the 4 *described* checks; *names* stayed green |
| **N2** | N1, **plus** `second-deepest on earth` moved into `beyondTheIconic` | **FAIL 20/62** | **still the 4 *described* checks** |
| **N3** | body says `the deepest lake on earth` | FAIL 24/62 | the 4 *false-claim* checks **and** the 4 *described* |
| **N4** | the name removed from both moments that carry it | FAIL 24/62 | the 4 *names* **and** the 4 *described* |

**N2 is the one that earns its keep.** After it, the page names the lake
(`experiences`, `plan`) *and* carries the descriptor (`beyondTheIconic`) — a
page-wide `includes` would have gone green. The check stays red, reporting
*"named in experiences, plan, described in none"*. The scoping to a single moment
is doing real work, and the failure message says why in words a reader can act
on. Without N2 the group would be indistinguishable from the page-wide version it
was deliberately not written as.

**N1 is the actual defect the group exists for** — §5's finding, that the name
was on the homepage three times with nothing explaining it. It fails four checks
and leaves *names* green, which is precisely the shape of the original problem.

**N3 confirms end-to-end what §11.2 could only test as a predicate.** The brief's
own phrasing fires the false-claim check at all four widths, quoting the offending
string back (`"deepest lake on earth"`), and *also* fails *described* — because
the false superlative is not one of `DEPTH_TRUE`'s accepted forms, so shipping the
brief's sentence verbatim cannot accidentally satisfy the group.

**N4 exists because no run had ever seen the *names* check fail.** It was green at
baseline, green through N1–N3, and green through every gate run this plan has
made — the definition of a check nobody has tested. Removing the name from both
`experiences` and `plan` fails it at four widths with *"not named anywhere"*.

### 16.6 What Phase 9 did not close

Nothing in the sweep is this plan's to fix that this plan can fix today. The 16
failures are three inputs and one revert:

- **I1b** — the licence for `ruaha.png`. 1 check. Decision K: nothing enters
  `public/assets/` while provenance is open.
- **I2** — the Tanzanian `+255` number. 11 checks, and M1 proves all 11 turn
  green the moment the digits land.
- **I3** — sourced traveller quotes. 0 credibility checks; `verify-pullquote`
  passes at 22 with nothing on the homepage, which is the designed state.
- **the map** — 4 checks, red by request. `RegionMap.tsx.removed` is preserved in
  this plan directory; the objection was to placement, not to the map.

And **decision B's recorded objection**: the brief wants the hero headline
changed. It is not changed. `Remarkable Safaris` was approved and frozen on
2026-08-31 and is pinned in five gates; the brief itself defers the tagline to
the client. Recorded here for them, not acted on.
