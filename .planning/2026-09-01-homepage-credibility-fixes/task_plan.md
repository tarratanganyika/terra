# Task Plan: Homepage credibility fixes

## Goal

Make the homepage's *offer* match the homepage's *argument*. The page spends
three moments saying Tanzania is more than the northern circuit, then offers
three northern itineraries. Close that gap, and land five supporting fixes from
the same brief: WhatsApp contact, real social proof, a regional map, the Lake
Tanganyika connection, and the chapter numbering.

Branch: `terra-asilia-redesign`. All homepage copy lives in `src/content/home.ts`;
`src/app/page.tsx` contains no strings, and this plan holds that line.

## Next Step

**Nothing, without the user.** All nine phases are closed. The plan's remaining
16 credibility failures are three inputs and one revert, none of them actionable
here:

| owner | needs | failures |
|---|---|---:|
| Phase 3 | **I1b** — source and licence for `ruaha.png` | 1 |
| Phase 4 | **I2** — the Tanzanian `+255` number | 11 |
| Phase 6 | a placement the user accepts, or nothing | 4 |
| Phase 5 | **I3** — sourced traveller quotes | 0 (staged off-page) |

Phase 9 proved I2 is the *only* thing between Phase 4 and green: a throwaway
implementation on a placeholder number turned all 11 checks green (findings
§16.4, M1). ⚠ When it is built for real, the href must be the `wa.me` form —
`api.whatsapp.com/send` renders as a reachable link and still fails the gate.

⚠ **Also unresolved and outside this plan:** the work is uncommitted, and six
other gates are red from the global-navigation redesign sharing this checkout
(findings §16.1).

## Current Phase

**Phase 9 complete — the plan is closed.** Five phases shipped (1, 2, 5, 7, 8), two are blocked on the user (3 on I1b, 4 on I2), one was built and then reverted at the user's request (6), and Phase 9 measured the result.

**Phase 8 complete.** Phases 1, 2, 5, 7 and 8 are done; 3 and 4 are blocked on the
user; 6 was built, gated and then **reverted at the user's request** on
2026-09-02. The credibility gate reads **FAIL — 16 of 62**:

| owner | failures | note |
|---|---:|---|
| Phase 3 | 1 | blocked on I1b |
| Phase 4 | 11 | blocked on I2 |
| Phase 6 | 4 | map reverted; `RegionMap.tsx.removed` preserved in this plan dir |
| Phase 8 | **0** | nine checks added, all green — a pin, not a fix |

⚠ **The total moved 69 → 53 → 62.** 69 → 53 because the map left (its 16 checks
are nested and only exist when there is a map to measure — decision: *"a check
that cannot see its subject must not report ok"*); 53 → 62 because Phase 8 added
one content check and eight width checks. Phase 9's sweep must read the four red
map assertions as the revert, not as a regression.

⚠ **This plan directory is shared with at least one other session.** `task_plan.md`
was rewritten at 11:59 on 2026-09-02 while a session held it open, and the
rewrite misattributed the Mahale copy edit. `progress.md`'s 2026-09-02 entries
carry the diffs and gate output. Corrected in place rather than silently: a plan
that misattributes its own work is worse than one that is merely behind.

## Decisions (locked — from the 2026-09-01 brief and the questions on it)

| # | Question | Resolution |
|---|---|---|
| **A** | Which itinerary replaces a northern one? | **Ruaha–Nyerere**, on `ruaha.png` — baobabs, dry grass, two lionesses. Not the Mahale–Mafia alternative that was already unblocked: the south is the bigger credibility gap, and Experiences already opens with Mahale. Photograph supplied 2026-09-01; only its licence is open. |
| **B** | Change the hero headline? | **No. `Remarkable Safaris` stays.** It was explicitly approved and frozen on 2026-08-31 and is pinned in five gates. The brief's objection is recorded for the client, not acted on. Out of scope for every phase below. |
| **C** | What number does WhatsApp dial? | **A Tanzanian `+255` number the user supplies.** Not the Italian `+39` in the repo. Everything except the digits gets built; the href is a one-line fill-in. |
| **D** | Testimonials? | **Build the component, ship no quote.** Decision AH stands: no traveller quotation without an approved source. One pull quote with attribution — not a carousel — staged behind fixtures until real quotes with names, countries and provenance land. |
| **E** | Map implementation | **Hand-authored inline SVG, reading `destinations.chapters`.** No geo library, no tile service — Phase 3's standing gate asserts zero failed requests, and decision E already refused a third-party embed on that basis. |
| **F** | "Deepest lake on earth" | **Ships as "deepest in Africa" / "second-deepest on earth".** Baikal is deeper (1,642 m vs ~1,470 m). The brief's phrasing is a false claim and this build does not ship those. |

## Inputs still needed from the user

| # | Input | Blocks | Workaround in place |
|---|---|---|---|
| ~~**I1**~~ | ~~A Ruaha/Nyerere photograph~~ **Supplied 2026-09-01.** `ruaha.png` 1420×947 accepted on content; `nyerere.png` 678×452 rejected on resolution and not needed | — | — |
| **I1b** | **Source and licence for `ruaha.png`** — decision K's rule: nothing converted or moved into `public/assets/` while provenance is open | Phase 3 intake | Card, gate and manifest row all written; the file stays in the plan dir until cleared |
| **I2** | The Tanzanian `+255` WhatsApp number | Phase 4 going live | Type, icon, layout and gates all ship; only the digits are pending |
| **I3** | Two or more sourced traveller quotes — text, name, country, provenance | Phase 5 going live | Component + gate + fixtures ship; nothing renders on the homepage |
| ~~**I4**~~ | ~~Which manifesto run ships~~ **Answered 2026-09-02: add both.** Shipped as the eight-example run, two lines at every width 1241–2560 | — | — |

## Phases

### Phase 1: Baseline and verification of the reported defects
- [x] Read the applicable guide in `node_modules/next/dist/docs/` — `02-guides/static-exports.md`
- [x] Build the working tree — `npm run build` clean, 10 routes, exit 0
- [x] Capture the homepage at 390 / 768 / 1440 / 1800, full page — 16 PNGs in `assets/`
- [x] **Chapter numbering: NOT a defect.** `01→02→03→04` ascends in visual
      reading order at all four plan widths *and* across a further sweep of 18
      widths, 320–2560. Reading order equals DOM order at every one. Findings §10.1
- [x] Recorded the three `journeys` cards as rendered against the
      `beyondTheIconic` prose — six region names, all six northern. Findings §10.2
- [x] Confirmed the five hero-copy gates; **none fires on Phase 3's swap**. Findings §10.4
- **Gate:** ✅ met. `assets/baseline.json` + 16 screenshots on disk; the
  chapter-numbering verdict is written and is **negative — no defect to fix**
- **Status:** complete

**Two findings that change later phases:**
1. ⚠ `verify-phase4` (1/29) and `verify-navigation` (4/8) are **already red at
   baseline**, from the uncommitted global-navigation redesign sharing this
   checkout. Not this plan's to fix — but Phase 3's gate and href step both
   assumed `verify-navigation` was green. Both restated below. Findings §10.5
2. The homepage overflows by 25px **at 320** on the footer email string. Out of
   scope (390 is the narrowest plan width, and it is clean) but Phase 4 adds to
   that same contact list, so it must not assume a minimum-width defence exists

### Phase 2: Regression gate — RED
- [x] Add `scripts/verify-homepage-credibility.mjs`
- [x] Assert **not all** `journeys` cards are northern-circuit regions — as the
      strong form (one card *entirely* non-northern), behind a taxonomy check so
      an unknown region cannot pass as "not northern"
- [x] Assert a WhatsApp contact exists in both header and footer contact lists —
      at content level, plus rendered in the **drawer** and the footer, plus the
      `wa.me`/`+255` href shape as a separate check so I2 is distinguishable
- [x] Assert the region map renders four labelled chapters matching
      `destinations.chapters` exactly — same ids, same order, same count; and
      that it is inline SVG with no `img`/`iframe` (decision E as markup)
- [x] Assert Lake Tanganyika is described, not merely named — the descriptor must
      sit in the **same moment** as the name; plus a negative check that the false
      superlative never ships
- [x] Assert chapter numbers ascend in rendered reading order at all four widths
- [x] Assert zero failed network requests and no horizontal overflow, at all four widths
- [x] Run it and observe every intended failure — **FAIL 20/53**, all 20 owned by
      Phases 3 (1), 4 (11), 6 (4) and 7 (4). Findings §11.1
- [x] Negative-test the two **arrival-green** pins, which a RED run cannot
      exercise — and it caught a real defect: `DEPTH_FALSE` flagged decision F's
      own approved *"second-deepest on earth"*. Fixed with a lookbehind. §11.2
- **Gate:** ✅ met. The gate fails only on unbuilt phases, and the five green
  gates are unchanged (40 / 20 / 92 / 136 / 17) with the two red ones failing
  identically to baseline (1/29, 4/8). `eslint` clean. §11.6
- **Status:** complete

### Phase 3: The itinerary swap (decision A)
- [ ] Replace `northern-camping` in `journeys` with a Ruaha–Nyerere southern journey
- [ ] Duration, regions and one-sentence body within `HOMEPAGE_COPY_BUDGET.journeyBody`
- [ ] `href` must be an approved path — cross-check `src/content/site.ts` nav
      leaves **directly**. ⚠ `verify-navigation.mjs` compared those two sets, but
      it is red at baseline and its DESTINATIONS/EXPERIENCES checks now resolve
      to an empty nav set, so it cannot validate a new href (findings §10.5)
- [ ] **Intake `ruaha.png`** via `scripts/intake-supplied.mjs`'s route — PNG → JPEG
      with `sharp`, into `public/assets/`, manifest updated, a tenth row added to
      the expectation table at `verify-homepage-assets.mjs:51-70`
- [ ] ⚠ **Do not convert or move the file until I1b is answered** — decision K
      held five photographs out of the build on exactly this question
- [ ] Write the `img` entry with real alt text describing the Ruaha frame
- [ ] Confirm the 16/9 crop keeps the baobab and both lionesses (1420×799)
- [ ] Rewrite the `journeys` docblock — it currently records this exact swap as
      "blocked on photography", which stops being true here
- [ ] Re-check the 14-photograph homepage ceiling and no-reuse rule
- **Gate:** the northern-circuit assertion flips to green;
  `verify-homepage-assets` and `verify-homepage-journey` still pass (both green
  at baseline); `verify-navigation` **fails no differently than at baseline** —
  4/8, on the same four named checks, no fifth
- **Status:** pending

### Phase 4: WhatsApp contact (decision C)
- [ ] Extend `ContactItem.kind` in `src/types/content.ts` with `'whatsapp'`
- [ ] Add the glyph to `src/components/icons.tsx` and the map in `FooterContact.tsx:22`
- [ ] Add the entry to both contact lists in `src/content/site.ts` (header `:121`, footer `:244`)
- [ ] ⚠ It will **not** appear in the header bar: `SiteHeader.tsx:371` filters that
      strip to `kind === 'phone'` and only renders it at ≥1800px. The drawer and
      the footer are where it renders, which is what the gate checks. While the
      kind union is open, close `ContactLine`'s latent
      `kind === 'phone' ? PhoneIcon : MailIcon`. Findings §11.3
- [ ] `https://wa.me/…` as a plain link — **no Joinchat widget, no external script**
- [ ] Decide the Italian number's fate: kept alongside, or replaced (raise with the user)
- [ ] Contrast + touch-target check on the new affordance at 390
- **Gate:** the WhatsApp assertion passes; `contrast-audit.mjs` still passes;
  still zero failed requests
- **Status:** pending

### Phase 5: Social proof (decision D)
- [x] Build `PullQuote` — one quotation, attribution, country. Not a carousel.
      The prop is `Testimonial`, not `Testimonial[]`, so a carousel here is a
      type change and a docblock review, not a quiet addition of two arrows
- [x] `Testimonial` type carries a required **provenance** field, so an
      unsourced quote cannot type-check — proven by compiling a `Testimonial`
      that omits it and asserting `tsc` rejects it, against a positive control
- [x] Stage at `/components` against fixtures, gated there —
      `scripts/verify-pullquote.mjs`, 22 checks
- [x] **Not** wired into the homepage until **I3** lands — the gate fails if it
      is, on both `/` and `/components/homepage`
- [x] Record where it will sit relative to `trustedAndRecognised` — **moment 8,
      immediately above `trust`**, the slot the deleted reviews section left.
      Reasoning in the `PullQuote` docblock, "Where it goes when I3 lands"
- [x] *(beyond the checklist)* the staged quote labels itself a specimen **on
      screen** — `data-provenance="specimen"` draws the notice from the data,
      so nothing has to be remembered later; measured for contrast and a
      non-zero box, and excluded from the word budget as scaffolding
- **Gate:** `verify-pullquote` **PASS — 22 checks**. Homepage unchanged and
  every homepage gate still green: final 40 · contract 20 · wide-container 92 ·
  journey 136 · assets 17 · manifesto 60 · composition 76. `verify-homepage-
  credibility` FAIL 20/53 — **identical to baseline**, Phase 5 owns none of them
- **Status:** ✅ complete

### Phase 6: The Four Tanzanias map (decision E)
- [x] Hand-author an inline SVG of Tanzania with the four chapter regions, to the
      markup contract the Phase 2 gate already fixed: `[data-region-map]` ›
      `[data-map-region="<chapter id>"]` in order, each carrying its chapter
      name, zero `img`/`iframe` inside, and an accessible name. Findings §11.4
- [x] Render from `destinations.chapters` — one dataset, two renderings. The
      component restates no name, number or order, so it cannot become the third
      copy of the fact `home.ts:750` already warns is typed twice
- [x] Labels legible at 390; region shapes are schematic, not survey-accurate,
      and the component says so — a visible `<figcaption>`, *"Schematic — not to
      scale."*, plus an `<svg><title>` for assistive technology
- [x] **Placement: with `destinations`, in the head row** — the user's call,
      2026-09-02. Beside the heading rather than under it, because the heading is
      capped at 760px inside a 1296/1440px frame and that row was already empty
- [x] `prefers-reduced-motion` and a text alternative for the whole figure — the
      text alternative ships; there is **no animation**, so reduced motion has
      nothing to turn off, which is stated in the docblock rather than answered
      with an empty media query
- [x] *(beyond the checklist)* the outline is **projected from real lon/lat**
      rather than sketched, and both great lakes are drawn. See findings §13.1 —
      the sketched first attempt read as a heart and passed all 20 checks
- [x] *(beyond the checklist)* negative-tested with four mutations before the
      phase closed rather than leaving all of it to Phase 9 — findings §13.4
- **Gate:** the four-chapter map assertion passes — **20 map checks green at
  four widths**, gate total 53 → **69**, failures 20 → 16. No new network
  request (zero failed requests still asserted at all four widths); no
  horizontal overflow at 390. Every other gate unmoved: final 40 · contract 20 ·
  wide-container 92 · journey 136 · assets 17 · manifesto 60 · composition 76 ·
  pullquote 22 · contrast 42 pairings · lint 0 errors
- **Status:** ⏪ **built, gated, then reverted 2026-09-02.** Every box above was
  ticked and every check green before the user removed it: *"delete the map i
  don't like its positioning"*. `src/components/RegionMap.tsx` is deleted and
  `ChapterMosaic.tsx` is back to its pre-phase form — the destinations moment
  re-measures at 1070 / 1678 / 1110 / 1260px across 390 / 768 / 1440 / 1800,
  identical to the Phase 1 baseline. The gate total is back to 53 and the four
  map checks are red again.

  The component is preserved at `RegionMap.tsx.removed` in this plan directory
  because it was never committed and a plain delete would have been
  unrecoverable. **The objection was to placement, not to the map** — the head
  row was chosen because it was the only place with free width, and the height
  budget is why it could not go under the heading (findings §13.3). A different
  position is a live option and would start from the preserved file.

### Phase 7: Lake Tanganyika, and the client's highlights (decision F)
- [x] Add the lake to the Mahale experience body — **second-deepest on earth**
      and the company's namesake. The body was **17** words, not the 21 findings
      §5 recorded (that count included `location` and `title`; the gate counts
      `[data-experience-body]` alone) — so there were three words of headroom,
      and `reached by boat` paid for the two the clause still needed. 19/20 now,
      and the four credibility checks are green at all four widths. §14.1
- [x] Work the brief's highlights into `manifesto.examples` — **Kitulo and
      Pangani ship; the run is eight.** Decision L is retired, not worked around:
      it kept Kitulo off the page for want of a photograph, and this moment
      stopped needing one picture per line in Phase 4
- [x] The constraint turned out to be **line boxes, not photography**.
      `verify-manifesto-width` landed a day after this decision and holds the run
      to two lines at 1241/1440/1800. Written at the register of the other six,
      the two additions set **three lines from 1241 to ~1390 — including 1280 and
      1366**. Shipped as `Kitulo in flower` / `Pangani at the river mouth` with
      `Mafia`'s line tightened to `the forgotten reef`: **two lines at all 18
      widths 1241–2560**, 56px clear at the tightest. §14.4
- [x] Updated `verify-homepage-contract.mjs` and `verify-homepage-components.mjs`
      — both asserted **exactly six**. Kept as *exact* assertions at eight rather
      than loosened to a floor: a ninth example must be argued for, not appended.
      The components gate reads the **staged fixture**, so `fixtures.ts` gained
      both places too — a stress fixture shorter than the shipping run stresses a
      shape the page no longer has
- [ ] Nyerere lands in Phase 3 as an itinerary; culture links to the built
      `/cultural/` page rather than adding a homepage section
- [x] Keep the manifesto inside its 65-word budget (currently 46) — and note the
      budgets were **never** the binding constraint here; the widest candidate is
      52 words. Pixels decided this moment, not words. §14.3
- **Gate:** ✅ met. `verify-homepage-journey` 136 including the word budgets;
  the Lake Tanganyika assertion green at all four widths; `verify-manifesto-
  width` **60/60**; `verify-homepage-components` **33** and `verify-homepage-
  contract` **20** on the new count. No place is named over a photograph of
  somewhere else — the run's one photograph is Lake Natron and Lake Natron is in
  the run. `eslint` back to its single pre-existing warning
- **Status:** ✅ complete

### Phase 8: Chapter numbering (conditional resolved — **no fix to make**)
Phase 1 measured 18 widths and found the numbering correct at every one, so the
second branch is the live one: **record and pin, do not change `ChapterMosaic`.**
- [x] ~~If Phase 1 found a real mismatch: fix the slot/number pairing~~ — not the case
- [x] Pin the ordering in the Phase 2 gate so it cannot regress unobserved.
      Three ways it can break, and only one was covered: the **content** can be
      renumbered or reordered (`ChapterMosaic` fills four fixed slots **by
      index**, and nothing paired the numbers to the ids); the **template** can
      stop printing `chapter.number` (already covered); a **layout change** can
      reorder tiles on screen without touching the DOM — and the four plan
      widths sample each layout twice while never looking at the `nav` edge
      between them. Findings §15.1
- [x] `scripts/lib/chapter-order.mjs` — `readingOrder` / `ascends` /
      `numberingIssues`, pure and DOM-free. `readingOrder` existed **twice**
      before (gate + plan-dir sweep); two copies of a predicate is how a gate
      ends up agreeing with itself about a page that changed
- [x] **5a, content level, no browser:** `destinations.chapters` numbered
      `01, 02, 03 …` in declaration order, zero-padded, ids unique — fires on
      every run, including runs that never reach a viewport
- [x] **5b, eight more widths:** `PIN_WIDTHS = [320, 541, 769, 1240, 1241, 1280,
      1366, 2560]` — both sides of `--breakpoint-nav` (1241), the upper side of
      the two other declared breakpoints, the two commonest laptop widths, and
      the ends of Phase 1's range. **Ordering only**: 320 overflows on the footer
      email (§10.5) and this sweep does not silently widen the hygiene contract
- [x] *(beyond the checklist)* negative-tested **now**, not left to Phase 9 — a
      pin that is green on arrival is a check nobody has ever seen fail. 15
      mutated fixtures against the predicates, all behaving, plus one end-to-end
      mutation of the real site (`west`/`coast` swapped in declaration order,
      numbers untouched, rebuilt): **16 failures → 29**, then reverted to 16.
      Findings §15.3
- [x] ⚠ *(what the negative test caught)* the existing *"printed numbers match
      `destinations.chapters`, in order"* check **passed on the mutated page** —
      correctly, because it asserts screen-agrees-with-data and both were wrong
      together. Extending *that* check to more widths — the obvious cheap move —
      would have bought eight widths of coverage for a defect class it cannot
      see. The ascending assertion had to be its own check
- [x] Record for the client why the brief may have read it as inconsistent:
      tile **area** is deliberately not monotonic with chapter number at the
      wide layouts (at 1440, 04 is larger than 03 and 03 is the smallest on the
      page), which is the asymmetry `verify-homepage-journey` exists to protect.
      `client-notes.md` in this plan dir, in plain language — and the same
      paragraph in `ChapterMosaic`'s docblock, where the question occurs
- **Gate:** ✅ met. Numbers ascend in rendered reading order at **twelve** widths
  (was four) and the declared numbering is pinned in content. Credibility gate
  **53 → 62 checks, failures unchanged at 16**; `verify-homepage-journey` **136**
  after a rebuild, so the mosaic measures identically; `npm run build` clean, 10
  routes; `npm run lint` 0 errors, 1 pre-existing warning
- **Status:** ✅ complete

### Phase 9: Delivery
- [x] Full gate sweep: **31 gates run serially — 24 green, 7 red.** `npm run
      build` clean at 10 routes; `npm run lint` 0 errors, 1 pre-existing warning.
      Only `verify-homepage-credibility` is this plan's. Findings §16.1
- [x] ⚠ *(beyond the checklist)* **§10.5's "two red gates at baseline" is six.**
      Not a regression — §10.5 only ran two of them. All six carry the same two
      messages (the 19 approved nav labels; four drawer submenu toggles where
      three are present) and all six belong to the global-navigation redesign
      sharing this checkout. Recorded, not repaired
- [x] After-capture at all four widths, diffed against Phase 1 **field by
      field** — `measure-credibility-baseline.mjs --out after`. The only thing
      that moved is Phase 7, **and it moved in both directions**: `manifesto`
      +30 at 390/768 and **−30/−31 at 1440/1800**, because tightening `Mafia`'s
      line took back more than the two additions cost. `mosaic` and `journeys`
      are identical to baseline once the `y` cascade is subtracted — the map
      revert, measured rather than asserted. Findings §16.3
- [x] Negative-test the new gate with deliberate mutations. **WhatsApp: 4
      mutations** (§16.4) — and the right test for a *red* check is
      satisfiability, not failure, because a red check has already been seen to
      fail. A throwaway Phase 4 on a placeholder number took the gate **16 → 5**,
      proving all 11 turn green on I2 alone. **Lake Tanganyika: 4 mutations**
      (§16.5). Every file restored byte-for-byte, md5-verified, gate re-run back
      to 16/62
- [x] ⚠ *(what the mutations caught)* **M4** — `api.whatsapp.com/send` keeps all
      eight rendered checks green while failing the `wa.me` check. The rendered
      probe and `WA_HREF` measure different things on purpose, so that form would
      *look* shipped and still fail. Phase 4 must use `wa.me`
- [x] ⚠ *(what the mutations caught)* **N2** — with the depth clause moved into a
      moment that never names the lake, the page carries both the name and the
      descriptor and the check **stays red**. A page-wide `includes` would have
      passed. The same-moment scoping is load-bearing, and N2 is the only
      mutation that could ever have shown it
- [x] ⚠ *(beyond the checklist)* **N4** exists because no run had ever seen the
      *names* check fail — green at baseline, green through N1–N3. A check
      nobody has seen fail is a check nobody has tested
- [x] **62** credibility checks confirmed, as predicted: 53 pre-map + Phase 8's
      nine. Not the 69 in this checklist, which assumed the map. 78 if it returns
- [x] Wrote up what shipped, what is pending on I1b/I2/I3, and decision B's hero
      objection recorded for the client — findings §16.6, `progress.md`
- **Gate:** ✅ met. `verify-homepage-credibility` **FAIL 16 of 62** — every
  failure owned by a blocked input or the revert, none by a shipped phase. 24
  other gates green (contrast 257 runs · journey 136 · wide-container 92/92 ·
  composition 76 · manifesto 60/60 · final 40 · components 33 · pullquote 22 ·
  contract 20 · newsletter-absence 20 · typography 20 · assets 17 · phases 1, 2,
  3, 6, 8, 10-wide, 11–15). Build clean, lint 0 errors. Nothing claimed without
  command output
- **Status:** ✅ complete

## Decisions Made

| Date | Decision | Rationale |
|---|---|---|
| 2026-09-01 | Ruaha–Nyerere over the unblocked Mahale–Mafia option | User's call. The south is the larger credibility gap; Experiences already opens on Mahale |
| 2026-09-01 | Hero headline out of scope | Reverses a 2026-08-31 freeze pinned in five gates; the brief itself defers the tagline to the client |
| 2026-09-01 | WhatsApp as a `wa.me` link, not the Joinchat widget | Decision E, 2026-08-04 — an external script would make the zero-failed-requests gate depend on a third party |
| 2026-09-01 | Testimonial component ships; no quote ships | Decision AH — no traveller quotation without an approved source |
| 2026-09-01 | "Deepest in Africa", not "deepest on earth" | Baikal is deeper. The brief's phrasing is false |
| 2026-09-01 | Kitulo and Pangani go in `manifesto.examples` | That moment has one photograph for six examples, so naming a place there needs no picture — which is exactly what blocked decision L |
| 2026-09-01 | `ruaha.png` ships, `nyerere.png` does not | 1420×947 vs 678×452. The card needs one photograph, not one per region, and the Ruaha frame is the unmistakable one — baobabs cannot be read as the northern circuit |
| 2026-09-01 | No intake before the licence answer | Decision K, 2026-08-28: "an unproven licence is the same class of risk as an unproven claim and the one with legal exposure" |
| 2026-09-01 | Chapter numbering is **not** a defect; Phase 8 pins rather than fixes | Measured at 18 widths, 320–2560 — ascending in reading order at every one. The brief's reading is explained by tile *area* not tracking number at the wide layouts, which is a protected asymmetry, not an error |
| 2026-09-01 | Phase 3 checks its href against `site.ts` directly, not via `verify-navigation` | That gate is red at baseline from the in-flight nav redesign, and its two set-comparison checks resolve to an empty nav set — it cannot validate an href today |
| 2026-09-01 | The two red gates are recorded, not repaired | They belong to the uncommitted global-navigation redesign sharing this checkout. Fixing another plan's gates from inside this one would make Phase 9's sweep unreadable |
| 2026-09-01 | The northern-circuit check is the **strong** form, behind a taxonomy check | "Not all northern" is satisfiable by appending one southern name to a northern card, and an unrecognised region would otherwise classify as non-northern — so a typo would turn the gate green. Every region must be known *first*; then one card must be entirely non-northern |
| 2026-09-01 | The false-depth pattern carries `(?<!second[-‑\s])` | Without it the check flags decision F's own approved *"second-deepest on earth"*. A gate that fails the sentence the plan mandates is worse than no gate, and it would have surfaced in Phase 7, four phases from its cause |
| 2026-09-01 | The WhatsApp rendered checks target the drawer and footer, not `<header>` | `SiteHeader` filters its strip to phones and only shows it at ≥1800px, and `NavDrawer` is a sibling of `<header>`. Scoped to `<header>`, the check would be unsatisfiable by any correct implementation |
| 2026-09-01 | Nested map checks are skipped, not passed, when there is no map | A check that cannot see its subject must not report ok. The cost is a variable total (53 now, 69 after Phase 6), which is recorded rather than hidden |

| 2026-09-02 | The ordering pin is **three checks in three places**, not one check at more widths | The numbering can break in the content, in the template or in the layout, and only the middle one was covered. The content half needs no browser and fires on every run; the width half exists because the four plan widths never look at the 1241px edge where the mosaic changes grid |
| 2026-09-02 | The pin sweep asserts **ordering only**, not overflow or requests | 320px overflows by 25px on the footer email and is out of this plan's scope (§10.5). A sweep that quietly added hygiene assertions at eight new widths would widen the plan's contract without anyone deciding to |
| 2026-09-02 | `readingOrder` moved to `scripts/lib/chapter-order.mjs` | It existed twice — in the gate and in the plan-dir sweep. Two copies of a predicate is how a gate ends up agreeing with itself about a page that changed; being pure and DOM-free is also what let the negative tests use fixtures instead of mutating the site |
| 2026-09-02 | The ascending check stays **separate** from "printed numbers match the data" | Proven, not assumed: on the mutated page (west/coast swapped, numbers untouched) the match check **passed** — screen and data agreed with each other while both were wrong. Extending it to eight more widths would have added coverage for a defect class it cannot see. §15.3 |
| 2026-09-02 | Phase 8 negative-tested itself rather than leaving it to Phase 9 | The pin is green on arrival, so no run of the gate can exercise it. A check nobody has ever seen fail is a check nobody has tested — and Phase 2 already found a real defect that way (`DEPTH_FALSE` flagging its own approved sentence) |

| 2026-09-02 | A **red** check is negative-tested by satisfiability, not by mutation | The eleven WhatsApp checks have failed on every run since Phase 2; what they had never done is pass. The failure mode that matters for a red check is being unsatisfiable by any correct implementation — which this plan nearly shipped once already, when scoping the rendered checks to `<header>` would have made them impossible to satisfy (§11.3) |
| 2026-09-02 | Phase 4 was **built and thrown away** to run that test | A placeholder `+255` number, both list entries, the kind and the icon — run, mutated three ways, then every file restored from a pre-mutation snapshot and md5-verified. Building it for real is blocked on I2; proving the gate can see it is not |
| 2026-09-02 | The six red gates stay recorded, not repaired — restated after the sweep found six rather than two | §10.5's decision was made on two; the sweep found four more with the same two messages and the same cause. The reasoning does not change with the count: repairing another plan's nav pins from inside this one would make this sweep unreadable, and the nav redesign is still in flight |
| 2026-09-02 | The after/before comparison is a **field-by-field JSON diff**, not a look at the screenshots | Screenshots show that nothing obvious broke; they cannot show that `mosaic` and `journeys` are identical to the baseline rect for rect. The map revert is the claim that needed proving, and only the diff proves it |

## Errors Encountered

| Error | Attempt | Resolution |
| 2026-09-02 | The map goes **with `destinations`**, not under `beyondTheIconic` | User's call. The gate contract already requires it to render `destinations.chapters` in order with each chapter's name, so beside the tiles it is one moment with two renderings of one dataset. Under `beyondTheIconic` it would name four chapters a reader has not met and moment 4 would then show the same four again |
| 2026-09-02 | The outline is **projected from lon/lat**, not drawn by eye | The hand-sketched first attempt treated Lake Victoria as a notch in the northern border and read as a heart. The border is a straight line along 1S with the lake inside it. All 20 map checks passed on the unrecognisable version — the screenshot is the only instrument that saw it |
| 2026-09-02 | The map is **376px at desktop and the moment exceeds 1.5vh at 1800** | User's call, offered against two alternatives. 252px fit every width and read as a corner decoration beside a 64px heading, which is the gap Phase 6 exists to close. The enforced budget is met: `verify-homepage-journey` measures at 1440 only, where this is 1.47vh. 1800 is 1.60vh and is **recorded with an owner** (findings §13.3) rather than fixed by raising the budget a second time after D-7 |
| 2026-09-02 | The map is **not interactive** | The four tiles beside it already carry the four links at photograph size. A second set of hit areas over 40px wedges is a smaller target to the same destinations, and on a phone the wedges are under the touch-target floor |
|---|---|---|
| 2026-09-02 | **The map is deleted**, on the user's view of the render | *"delete the map i don't like its positioning"*. The head row was the only placement with free width, and the moment's height budget is what ruled out putting it under the heading — so a position that satisfies the objection is not obviously available without the budget question reopening. Component preserved rather than destroyed; the four checks it turned green are red again and Phase 9 must not read that as a regression |
| 2026-09-02 | Phase 7's Lake Tanganyika half is **accepted as landed**, not redone | Another hand edited `home.ts` at 11:55 during this session. The wording complies with decision F, the false-depth check is green and the 20-word budget holds. Re-writing it would overwrite correct work and repeat the drift that already cost this plan a session |
| 2026-09-02 | The `+2` examples were added but the **wording** absorbed the constraint | User's instruction was *"it is two line and can be added with no problem"*, which is true from ~1400px up. Measured, the full-register pair sets three lines from 1241 to ~1390, including 1280 and 1366. Both places ship; `Mafia`'s line was tightened to buy the room, because it is **last** and only the last example's length comes off line two — tightening `Mahale` bought nothing at 1241. §14.4 |
| 2026-09-02 | A probe wrote `before:px-2` to price tighter separators. Tailwind never generated that utility, so it measured **no padding at all** and over-reported the saving by 7 × 24px | Caught by arithmetic, not by the tool — the column claimed more free space at 1440 than the change could produce. Re-measured with a real `li::before` stylesheet. **A probe that fabricates a class string measures whatever the build happened to generate**, so it has to assert the property it thinks it set. §14.5 |
| 2026-09-02 | `verify-homepage-components`' six-example assertion failed after the run went to eight — it reads `/components`, the **staged fixture** route, not `/` | Added both places to `fixtures.ts` in the longer register that file exists for. A stress fixture shorter than the shipping run stresses a shape the page no longer has |
| `DEPTH_FALSE` matched decision F's approved *"second-deepest lake on earth"* — the gate would have failed Phase 7 for writing the mandated sentence | 1 | Negative lookbehind `(?<!second[-‑\s])` before each `deepest`. Re-verified: three false phrasings still flag, both true ones clear. Found by testing the arrival-green predicates directly, which a RED run does not exercise |
