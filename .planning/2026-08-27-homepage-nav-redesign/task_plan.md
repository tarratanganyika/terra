# Task Plan: Terra Tanganyika — homepage, navigation, Save the Mountains

## Goal

Turn the Terra Tanganyika site from a safari-package catalogue into an editorial,
photography-led narrative.

The hero keeps **"Terra Tanganyika — Beyond Serengeti and Zanzibar"**; everything
below it changes. The "Tanzania. The Whole Book." concept is **dropped entirely**
(Decision H) — no chapter numbering anywhere. The responsibility idea is
**Travel With Purpose**, with **Save the Mountain and Their Cultural Heritage**
as its named programme.

**Typography:** display and body both move toward nomad — Bodoni Moda → **Petrona**,
Open Sans → **Montserrat**, Sacramento demoted to a rare accent. Nomad
supplies **the font only** (Decision I); composition follows the brief's prose.

### Three deliverables

1. **Homepage** — re-ordered and re-proportioned to the brief, with the
   trust/press strip moved **below** reviews instead of sitting under the hero.
2. **Global navigation** — Destinations / Experiences / Itineraries / Travel
   With Purpose / About Us / Contact, plus a gold **Plan My Journey** CTA.
3. **`/travel-with-purpose/save-the-mountains`** — a nine-section deep page that
   makes the initiative prominent rather than a CSR paragraph.

### What "done" means

- Photography is composition, not card decoration — full-bleed statements and
  asymmetric editorial pairs, never three-small-cards repeated.
- All copy stays in `src/content/*.ts`; no page file contains a string.
- The script face is an accent only, never a reading font — enforced by audit.
- **No claim outruns its evidence** (see Credibility rules below).
- Passes a new Playwright gate in the style of the existing 15
  `scripts/verify-phase*.mjs` suites, with every existing gate re-run green.

**Non-goals:** the 45–60s brand film (video production); the `/destinations/`
and `/experiences/` page trees; `/gallery/`; `/contacts/`; palette changes.

## Credibility rules — gated in Phase 6, not left to review

The user drew a hard line between what the initiative has **proven** and what its
source material merely **describes**. Both are build constraints:

| # | Must NOT ship | Must say instead |
|---|---|---|
| **R1** | "A portion of every Terra booking directly supports…", "X% of every booking", "$X from every traveler" | *Ambition* wording: "Our ambition is to connect responsible tourism with the preservation of the mountain environment, traditional knowledge and the livelihoods of communities surrounding Tanzania's mountains." |
| **R2** | KINAPA's practices (forest restoration, invasive-species removal, Trash In/Trash Out) under a heading like "What We Have Done" | The same material under **"Conservation We Support"**, framed as the broader conservation context |
| **R3** | Any wording implying Terra **founded, owns or runs** the initiative | *"a project we support"*, *"an initiative we are part of"*, *"in partnership with CAI Bergamo and TANAPA/KINAPA"* — **pending the user's answer on Terra's actual role** |

**Why R3 exists:** the source presentation is KINAPA's, addressed to CAI
Corsico-Milano and the Italian Embassy. Terra Tanganyika appears **nowhere in
its 54 slides**, and the named 2025 expedition team is entirely CAI Bergamo. R1
guards against unproven funding, R2 against borrowed activities, **R3 against
borrowed authorship** — the same failure one level up.

A "What We Have Done" heading must not exist until there is something to put
under it. Phase 6 greps the built pages for both violations.

## Next Step

**Phase 4 complete. Phase 5 — `/travel-with-purpose/save-the-mountains` — is
next, and nothing blocks its start.**

The homepage now ships the brief's editorial sequence at `/`. Decision K is
cleared, both intake routes have run, `pending-assets.ts` is deleted and all 23
gates are green with 274 contrast runs across four routes.

Phase 5's content contract is already written (`src/content/save-the-mountains.ts`)
and its framing is settled by decision G — "a project we support". Its two Kilimanjaro
photographs are on disk. What it still lacks is **§6's expedition originals** and
**community/impact photography**, both typed as deferred with their blockers named.

**Three things want a user answer, none blocking:**
- The **"Beyond the Iconic" draft** is now rendering on the live homepage and
  still needs approval or edits.
- The deck lists **seven** project aims, not the brief's six (findings §49).
- **Decision O:** "Protecting Tanzania's mountains, communities and cultural
  heritage" is rendered nowhere. If it should appear under the dropdown child,
  that is one optional `NavItem` field and two render sites.

**One judgement worth confirming, raised by the work rather than by the brief:**
the `read-over-photo` floor of 9.22 applies to reading copy over a photograph,
and meeting it on the destination cards costs an 0.86 wash — the region
photographs are now quite dark. The alternative that keeps them bright is moving
each card's paragraph off the photograph onto a solid panel below it. That is a
composition change, so it is the user's call, not a gate's.

## Current Phase

**Phase 4 complete.** `src/app/page.tsx` renders the brief's sequence: hero →
manifesto → beyond the iconic → destinations → experiences → itineraries →
travel with purpose → why Terra → reviews → **trusted & recognised** → plan my
journey → newsletter. The five superseded exports are deleted, not left beside
their replacements, and a gate asserts that.

**The switch was worth doing for what it found.** The staged route had been green
for two phases on fixtures; landing the real copy and the real photographs
surfaced four things no gate had been able to see:

1. `DestinationGrid` **clipped its own `h3` out of existence** on the longest
   card — the contrast probe reported it as 1.35:1, which is the number a
   heading makes when it renders outside its clipping box.
2. `text-slate` on `bg-stone` measures **10.67:1** against a 12.57 floor. Nothing
   before Phase 4 had put type on stone.
3. **Phase 3b's scrim derivation asked for WCAG's 4.5** where `verify-contrast`
   enforces nomad's **9.22**. Re-derived, the manifesto caption needs 0.81, not
   the 0.64 that shipped, and `CtaBand`'s wash needs 0.82, not 0.80 — which
   moved three other pages' bands too, because the component keeps one density.
4. `useCarousel` under-reported `aria-current` on a **partial last page**. Six
   itinerary cards divide evenly at every breakpoint; three do not, so the trim
   gave the component its first odd remainder and the bug appeared.

**Two of the five supplied photographs' declared subjects were wrong** — the
Mahale frame holds two chimpanzees, not one, and the Katavi frame holds **no
zebra at all**. Both were caught by opening the converted files, which is the
third time that rule has caught a subject claim already written down as verified.

**Phase 3b's result, retained:** the manifesto's geometry was right — the caption
band, not the frame, is the subject, and everything above 72% of each photograph
is still untouched. Only the alpha moved, and only because the floor it was
derived against was the wrong one.

**Phase 3's result, retained:** the rem scale did not need re-deriving.
`verify-phase2`'s ladder — h1 36/40/56/67.2, h2 32/48/57.6, h3 24/28.8, body
16/19.2 — passes unchanged.

**Photography, as of Phase 4:** the gap is no longer licence. All nine intake
photographs are on disk and gated. What is still missing is **§6's expedition
originals** and **community/impact photography** — the homepage's Travel With
Purpose band uses `kilimanjaro.jpg` as an honest stand-in for a community
photograph that does not exist yet.

## Waiting on the user (nothing here blocks Phase 5's start)

| Item | Unblocks | Consequence if it does not arrive |
|---|---|---|
| ~~The Save the Mountains presentation~~ | — | **RECEIVED and reviewed 2026-08-27.** 54 slides. §2, §3, §4, §5 and §8 are now fully sourced — see findings §14–20. Confirms the brief's 21-parks correction, and confirms R2 verbatim. |
| **Terra's role in the initiative (R3)** | how §1, §5, §6 and §9 are worded | The page cannot be written at all until this is settled — every heading depends on whether Terra runs, partners in, or supports the project |
| **Expedition photography — ORIGINALS** | §6 The expeditions | The deck's copies are too small (largest 1,194×844; several ~211×515). §6 stays out until originals exist. |
| ~~Natron / Katavi / Udzungwa / Mahale / Lake Tanganyika photography~~ | manifesto §3, destination cards, a Lake Tanganyika brand moment | **RECEIVED and re-supplied 2026-08-28**, all visually verified — findings §30, §38. Katavi, Natron and Lake Tanganyika re-delivered at 1920–2048px; four of five are full-bleed capable. `mahale chimpanzee.png` (1600×900) is now the smallest and the only one without retina headroom. |
| **Kitulo photography** | the manifesto's sixth line | The only manifesto line still unillustrated. Alternative: rewrite the line to name **Udzungwa**, whose photograph is the best in the set (§32). |
| **Community / impact photography** | homepage Travel With Purpose, Save the Mountains §7 | **Still zero.** Unchanged since findings §3. Both sections need it. |
| ~~Source + licence for the five new files (Decision K)~~ | — | **ANSWERED 2026-08-28.** All five landed in Phase 4; the © glyph was cropped and the crop is gated. |
| **Rights/permission** — KINAPA/TANAPA, CAI Bergamo, and the individuals shown | any use of the deck's images or the named people | Names and faces stay out; facts (public park data) can still be used |


## Asset intake — both routes complete

All nine photographs the contract was written against are in `public/assets/`,
in the manifest, and under `verify-phase4`'s image check. `pending-assets.ts` is
deleted.

| File | Landed as | Size | Route |
|---|---|---|---|
| `old/…/lion-at-ruaha.jpg` | `/assets/lion-at-ruaha.jpg` | 1524×933 | archive |
| `old/…/mafia-8.jpg` | `/assets/mafia-8.jpg` | 2133×1423 | archive |
| `old/…/rongai-new-1.jpg` | `/assets/kilimanjaro-ascent.jpg` | 1920×1280 | archive |
| `old/…/machame-1.jpg` | `/assets/kilimanjaro-forest.jpg` | 1600×900 | archive |
| `lake natron.png` | `/assets/flamingos-at-lake-natron.jpg` | 2048×1366 | supplied |
| `mahale chimpanzee.png` | `/assets/chimpanzee-at-mahale.jpg` | **1552×873** | supplied, **cropped** |
| `udzungwa.png` | `/assets/udzungwa.jpg` | 2333×1360 | supplied |
| `lake tanganyika.png` | `/assets/lake-tanganyika.jpg` | 2048×1502 | supplied |
| `katavi.png` | `/assets/katavi.jpg` | 1920×1080 | supplied, **unplaced** |

⚠ `lion-at-ruaha.jpg` (1524px) and `chimpanzee-at-mahale.jpg` (1552px) are both
below the 1600px full-bleed floor at 1440px, so the manifesto contains them at
their intrinsic width rather than upscaling. `katavi.jpg` is on disk and in the
manifest — covered by `/foundation`'s gallery — but no homepage section places it.

## Decisions — all resolved

| # | Decision | Resolution |
|---|---|---|
| **A** | The in-flight nav plan | **Fold it in, land nav once.** `.planning/2026-08-27-global-navigation-redesign/` is marked superseded at Phase 5; `site.ts` is written exactly once with the new taxonomy. Its keyboard/ARIA/dropdown work is preserved — only labels, children and routes change. |
| **B** | Photography | **Build only what we can photograph.** **Updated 2026-08-28:** Natron, Katavi, Udzungwa, Mahale **and Lake Tanganyika** now have verified photographs, so they switch on. **Kitulo** stays typed-but-empty. **No substitutions** still stands — it forbids a line naming Kitulo over a photograph taken elsewhere; renaming the line to what the photograph actually shows is allowed. |
| **C** | Scope | **Homepage + nav + Save the Mountains.** The `/destinations/` and `/experiences/` trees, `/gallery/` and `/contacts/` stay deferred with routes declared. |
| **D** | Missing copy | **Draft "Beyond the Iconic" only** (~120 words, marked as a draft for approval). The user declined the other three: the existing copy defects and the lorem testimonial **carry verbatim** per the repo's standing rule, and external fact-verification is not part of this pass. |
| **E** | Where the factual errors live | **Resolved by measurement.** `grep -rniE "deepest\|national parks\|947,?300"` over `src/content/` and `src/app/` returns one hit — the TANAPA logo's alt text. Neither erroneous line is in this repo; they are in draft campaign copy the user holds. A copy note back, not a code fix. |
| **F** | The source presentation | **RESOLVED — received and reviewed.** `Kinapa report-Italian Embassy ITA.pptx`, 54 slides, Italian. Unblocks §2/§3/§4/§5/§8 with real figures. Raised three new issues: R3 (authorship), photography still unsolved, and rights/consent. |
| **H** | The hero line and the Whole Book concept | **ANSWERED: keep the hero, drop the concept entirely.** Hero stays "Terra Tanganyika — Beyond Serengeti and Zanzibar". No chapter numbering; destination cards use plain region names. Plan renamed accordingly. |
| **J** | Typography | **ANSWERED and now fully specified.** Display **Bodoni Moda → Petrona** (chosen from the rendered comparison, 2026-08-28). Body **Open Sans → Montserrat**. Script **Sacramento kept as a rare accent**. Roca One itself is commercial (Latinotype) and was never an option to copy. |
| **I** | How far does nomad become the source of truth? | **ANSWERED: the font only.** Legacy Decision 1 ("design donor is asilia, not nomad") **stands**. Nomad's composition grammar is *not* formally adopted — layout follows the brief's prose. No already-gated component is re-derived against nomad's measurements. |
| **G** | **Terra's role.** The deck never mentions Terra Tanganyika; the project reads as CAI Bergamo's with TANAPA/KINAPA. | **ANSWERED 2026-08-28: "a project we support."** Every heading uses the support register — *"a project we support"*, *"in partnership with CAI Bergamo and TANAPA/KINAPA"*, **"Conservation We Support"**. R3 stands as written and is now the *specified* wording, not a fallback. Corroborated by the user's own reference: nomad frames its whole flagship page as *"the projects and initiatives we support"* (findings §47). |
| **K** | **Provenance of the five photographs.** `mahale chimpanzee.png` carries a visible © mark; all five have stripped metadata, the three re-supplied files included. | **~~Hold them out~~ → CLEARED 2026-08-28.** The user confirmed source and licence, and `scripts/intake-supplied.mjs` landed all five in Phase 4. The hold was the right default and cost nothing: because the contract had already named every destination path in `pending-assets.ts`, clearing it was one command and no content edit. The © glyph was removed by cropping from (48, 27) — recorded in the script, the manifest entry and findings §66, and pinned by a gate that measures the corner rather than trusting the dimensions. |
| **L** | **The manifesto's sixth line.** Kitulo has no photograph. | **ANSWERED 2026-08-28: swap Kitulo → Udzungwa.** The manifesto ships six lines and six photographs, nothing unillustrated. Not a substitution under Decision B — the line names what the photograph actually shows. Kitulo leaves the homepage entirely; no Kitulo copy survives anywhere. |
| **N** | **The `PLAN MY JOURNEY` CTA — add a field, or relabel the one there?** The plan said "add … as a typed `HeaderContent` field"; `HeaderContent.cta` already was one, carrying `Enquire`. | **Relabel, not add.** A second gold button would compete with the first for the same click, and `home.ts` → `planJourney` already renames the closing band's CTA to the same three words so the page has one verb for one action. Destination unchanged — both open enquiry popup 842. Cost: a re-pin in four gates that reached for the button by its old name. |
| **O** | **"Protecting Tanzania's mountains, communities and cultural heritage"** — the parenthetical beside `Save the Mountains` in the Phase 2 task list. Nav copy, or a gloss? | **A gloss.** The same task line says the child "reuses the **existing** `NavItem.children` path … without another rewrite", which a new `description` field would contradict, and the phase gate asks for *labels* in both surfaces. `NavItem` is unchanged. **If the user wants it rendered under the dropdown child, that is one optional field and two render sites — say so and it lands.** |
| **P** | **Where Gallery goes in the footer.** `FooterContent` had no link list; the band is a measured three-column grid. | **New optional `links?: NavItem[]`, rendered under the brand blurb.** Not a fourth column: one link does not fill one, and `tablet:grid-cols-3` is measured. Optional and `NavItem[]` so terms/privacy need no further type work. The route still 404s and is still pinned — the move is about where it lives, not when it is built. |
| **M** | **Save the Mountains page shape — NEW, from the user's nomad reference.** The user supplied nomad's *Enhancing Lives* capture with the note *"the enhancing lives section in nomad is like the save the mountain to us"*. | **ANSWERED 2026-08-28: nomad's structure, ambition register.** Adopt the category-stream layout (sticky chapter label + a stream of story cards in rotating shapes). **Do not** adopt its engine: every nomad headline is a counted result nomad owns (`222,946 meals`, `181 training days`, `50 watchtowers`) and Terra has none. Terra's headline slots carry **sourced facts about the mountain** (5,895 m; 1,712 km²; 179 birds; UNESCO 1989) instead of claimed outcomes. Findings §43–48. |

## Phases

### Phase 0: Reconnaissance ✅
- [x] Restore context from existing planning files and session catchup
- [x] Inventory routes, components, content modules, design tokens
- [x] Map every brief section to an existing component (12/12 mapped)
- [x] Audit photography against `public/assets/` and the 3,522-image `old/` library
- [x] Identify the conflict with the in-flight navigation plan
- [x] Re-audit Kilimanjaro after the Save the Mountains clarification — **sufficient**
- [x] Record everything in `findings.md`
- **Gate:** findings answers "what exists, what is missing, what conflicts" — **passed**
- **Status:** complete

### Phase 1: Content contract ✅
- [x] Settle the destination taxonomy — **regions under `/destinations/`**, not
      circuits. The circuit taxonomy the nav plan shipped has only three members
      and no coast, so it cannot be relabelled into the brief's four. Routes:
      `/destinations/{northern,southern,western}-tanzania/` and
      `/destinations/coast-and-islands/`. Pages stay deferred (Decision C).
- [x] Draft "Beyond the Iconic" (~110 words) — `home.ts` → `beyondTheIconic`,
      marked **DRAFT, awaiting approval**. Written so every scene it evokes has a
      photograph behind it, and carrying no book metaphor (Decision H).
- [x] Homepage contract written — `manifesto`, `beyondTheIconic`, `destinations`,
      `experienceGrid`, `reasons`, `travelWithPurpose`, `trustedAndRecognised`,
      `planJourney`. **Additive:** nothing existing was edited, so the page still
      renders the old exports and its gates still pass. Phase 4 swaps `page.tsx`
      over in one commit and deletes the old exports then.
- [x] Save the Mountains contract written — `src/content/save-the-mountains.ts`.
      **§3 is no longer blocked**: the deck arrived and slide 34 sources it in
      full, so it ships as a stream chapter rather than an empty slot. §5 ships
      with all eight events and **no named individuals**. §6 stays deferred, typed
      in `deferred[]` with its blocker.
- [x] `src/types/content.ts` extended — manifesto lines, destinations,
      experience grid, reasons, initiative hero, matter panels, pillars, the
      story stream, timeline steps, deferred sections. No chapter-eyebrow type:
      Decision H means there is deliberately nowhere to put a chapter number.
- [x] **Asset intake — DEFERRED, and split into two routes.** All eight pending
      photographs are declared in `src/content/pending-assets.ts` with measured
      dimensions and verified subjects. **Route 1 (archive, 4 files) is not
      blocked** — same provenance as the 25 already shipped; it lands in Phase 4.
      **Route 2 (supplied, 5 files) is held by Decision K** and nothing is
      converted, renamed or moved.
- **Gate:** every section has copy, an image path and a link target — or is
  explicitly marked deferred with a reason. Nothing is left implicit.
- **Verification:** `tsc --noEmit` clean · `npm run build` clean · `npm run lint`
  clean (one pre-existing warning in `verify-phase15.mjs`) · **16 of 18 gates
  green**. The two failures are the in-flight nav rewrite's, not this phase's —
  findings §51.
- **Status:** complete

### Phase 2: Navigation ✅
- [x] Mark the superseded nav plan and record why — banner on
      `.planning/2026-08-27-global-navigation-redesign/task_plan.md` and on both
      `docs/superpowers/` documents, naming what was kept (all of its behaviour)
      and what was dropped (its taxonomy, `HOME`, `GALLERY`, the `Enquire` label)
- [x] Rewrite `header.nav` in `src/content/site.ts` to the new taxonomy —
      **six** top-level items, not seven: `HOME` goes, because the logo is the
      home link in both surfaces and always was
- [x] `TRAVEL WITH PURPOSE` is a **disclosure parent**, not a leaf — child
      `Save the Mountains` → `/travel-with-purpose/save-the-mountains/`.
      `verify-navigation` asserts it stays a parent at one child, so collapsing
      it is a decision somebody has to make rather than a tidy-up.
- [x] `PLAN MY JOURNEY` ships in the typed `HeaderContent.cta` field — a CTA,
      not a nav item — as a **relabel** rather than a second button (decision N)
- [x] Move Gallery out of the main nav into the footer — new optional
      `FooterContent.links`, rendered under the brand blurb (decision P)
- [x] `SiteHeader` + `NavDrawer` needed **no extension** — both already map
      `NavItem.children` with no arity assumption and both already render the CTA
      as a gold button. That is decision A's whole return; findings §55.
- [x] **Re-pin the seven gates that key on the header** — the job §51 assigned
      to this phase. Ledger, with per-gate check counts, in findings §54.
- **Gate:** all labels present in both surfaces, keyboard + ARIA preserved, and
  every nav target either resolves or is a known-deferred route
- **Verification:** `tsc --noEmit` clean · `npm run build` clean · `npm run lint`
  clean (the one pre-existing `verify-phase15` warning) · **18 of 18 gates
  green**, up from 16 — the two the phase inherited are fixed, and no gate that
  was green went red. New checks proved by mutation, not by a green re-run
  (findings §54). Header budget measured, not asserted: +139px of slack at the
  binding width (findings §53).
- **Status:** complete

### Phase 3: Typography — re-derive the type system ✅
> Must precede composition. Laying out sections against the old scale and
> re-measuring afterwards would mean measuring twice.
- [x] Render Terra's real headings in the six shortlisted faces; user picks
      — **Petrona** chosen (comparison artifact published 2026-08-28)
- [x] Self-host the chosen faces as woff2 — `Petrona-Variable.woff2` (43 KB) and
      `Montserrat-Variable.woff2` (37 KB) in `src/app/fonts/`. No
      `fonts.googleapis.com` in the app, and the gate now asserts it.
- [x] Measure both against the outgoing faces **in isolation** —
      `scripts/measure-typefaces.mjs`. Findings §29.
- [x] **3.1 Baseline the outgoing faces on the real page** —
      `scripts/measure-type-scale.mjs`, 5 routes × 4 widths. The build was
      reverted and rebuilt to take it, so both sides describe the same markup.
- [x] **3.2 Probe Petrona for an `opsz` axis — it has none.** Axes read out of
      the `fvar` table of the shipped woff2 files. `globals.css` was binding
      `"opsz" 11` to every heading and **two gates asserted the declared
      string**, which would have stayed green over a face with no such axis.
      Findings §56.
- [x] **3.3 Swap `fonts.ts`** — Petrona at the measured **106.2%**, Montserrat
      at **102%**, Sacramento untouched. Weight ranges widened to each face's
      real `wght` span: Montserrat's default instance is Thin.
- [x] **3.4 Re-derive the display scale** — and the measurement says it needs no
      re-deriving. **3 heading reflows across 20 route × width combinations, all
      in the shrinking direction, 0 new overflows**, and `verify-phase2`'s whole
      ladder still passes unchanged. Findings §57.
- [x] **3.5 Re-check every body measure.** Montserrat costs **+8.9%** advance in
      running text; the measure narrows 4–8% and moves the page's over-long
      paragraphs *toward* the comfortable band, so **`--text-body` stays at
      1rem**. Header re-measured: still one row everywhere, but the binding
      margin at 1241px halved, **+139px → +76px**. Findings §57, §58.
- [x] **3.6 Audit every Sacramento usage.** All three mechanical rules already
      held; what fails is **frequency** — 8 runs across the homepage's 8
      sections. The demotion is a content edit and Phase 4 owns it. Findings §59.
- [x] **3.7 Gate it** — `scripts/verify-typography.mjs`, 20 checks, every one
      proved by mutation. Two gates re-pinned from `opsz 11` to weight 400,
      keeping the subject and dropping the face. Findings §60.
- **Gate:** type scale re-measured on the real page, not carried over; contrast
  gates re-run green against the new faces; zero external font requests
- **Verification:** `tsc --noEmit` clean · `npm run build` clean · `npm run lint`
  clean (the one pre-existing `verify-phase15` warning) · **19 of 19 gates
  green**, up from 18 — `verify-contrast` 239 runs and `verify-cultural` 53/53
  among them. Screenshots at 390 / 768 / 1440 in the plan's `assets/`.
- **Status:** complete

### Phase 3b: The manifesto component (new build 1 of 2) ✅
- [x] Alternating short line → full-bleed image, per the brief's §3 —
      `src/components/ManifestoSection.tsx`, text block alternating left/right,
      photograph full-bleed beneath each line
- [x] Only places with real photography (Decision B) — the shipping contract
      names Kilimanjaro, Natron, Mahale, Ruaha, Udzungwa, Mafia; the gate drives
      the on-disk fixture set because three of those are still held by Decision K
- [x] Sources below the measured 1600px full-bleed floor are **contained** at
      their intrinsic width rather than upscaled (`lion-at-ruaha.jpg`, 1524px)
- [x] Below-fold images lazy, `width`/`height` reserved on every one
- [x] **3b.1 The caption scrim is derived, not carried.** `derive-scrim.mjs`
      gained a `slice` — the rows the copy actually crosses — and a case per
      photograph the manifesto can show: **eleven**, the six fixtures plus the
      six `home.ts` names, three of them read in place while Decision K holds
      them out of the build. Worst case **0.59** (Mikumi's pale grass), not the
      0.80 that shipped; `mafia-8` needs **nothing** (6.33:1 unscrimmed). For
      seven of eleven the caption band needs *less* than the whole file — the
      bright part of a landscape is its sky. Findings §64.
- [x] **3b.2 Shipped** at 0.64 (worst case + Phase 5's margin) as a
      bottom-weighted gradient in the `SignatureMosaic` idiom: constant to 32%,
      clear by 72%, so the photograph is the composition again. The place name
      rendered **twice per beat**; it now renders once, on the photograph.
- [x] **3b.3 CLS and reduced motion measured**, and both measurements had to be
      fixed before they meant anything — findings §65. CLS **0.0000** across a
      full-page traversal of the staged homepage, with the observer proved live
      in the same run. Motionless under `reduce` **and** `no-preference`.
- **Gate:** contrast, reduced-motion and CLS measured on the real page
- **Verification:** `tsc --noEmit` clean · `npm run build` clean · `npm run lint`
  clean (the one pre-existing `verify-phase15` warning) · **23 of 23 gates
  green**, `verify-homepage-components` up from 23 checks to 28. Over-photo
  contrast re-measured at **two** widths, 22 runs each, 0 failures. Four
  mutations; the two that mattered are recorded below. Screenshots at 390/1440
  in the plan's `assets/`.
- **Status:** complete

### Phase 4: Homepage re-composition ✅
- [x] **Decision K cleared and both intake routes run** — the user confirmed
      source and licence 2026-08-28. `scripts/intake-supplied.mjs` converts the
      five supplied PNGs to JPEG, crops the © glyph off the Mahale frame at
      exactly 16:9, and **merges** into `public-assets.json` rather than
      rewriting it. `pending-assets.ts` is deleted; its nine files are ordinary
      `img` entries again, which puts the four archive photographs back under
      `verify-phase4`'s manifest check for the first time (findings §66).
- [x] Reorder `src/app/page.tsx` to the brief's section order — via
      `HomepageEditorial`, so the page file is wiring rather than a second
      layout, and one gate now drives both `/` and the staged preview
- [x] **`TrustLogoStrip` moved below `ReviewsCarousel`** into "Trusted &
      Recognised"
- [x] Destination cards, 4-up, plain region names — **not** via
      `SignatureMosaic`. `DestinationGrid` instead: the mosaic could not take the
      typed contract without a lossy adapter (findings §63)
- [x] Six large experiences replacing the small-card carousel — `ExperienceGrid`,
      and `verify-phase5` now asserts it is *not* a carousel
- [x] Itineraries trimmed to 3 + "View all" — asserted in both directions, so
      the other three cards reappearing fails
- [x] "Why Terra Tanganyika" (3 reasons) split cleanly from "Travel With Purpose"
- [x] Travel With Purpose lands **after** Itineraries, via `CtaBand`
- [x] Script face demoted to accent — 8 runs across 8 sections → **4**
- [x] **Three real defects the switch exposed, all fixed** (findings §67):
      `DestinationGrid` was clipping a heading out of existence; `text-slate` on
      `bg-stone` is below the primary floor; and Phase 3b's scrim derivation
      asked for WCAG's 4.5 where the contrast gate enforces nomad's 9.22
- [x] **One real bug in shipped code**: `useCarousel` under-reported
      `aria-current` on a partial last page — invisible until the trim gave the
      component its first odd item count
- **Gate:** no three-small-cards pattern repeats; section order matches the brief
- **Verification:** `tsc --noEmit` clean · `npm run build` clean · `npm run lint`
  clean (the one pre-existing `verify-phase15` warning) · **23 of 23 gates
  green**. `verify-phase4` 25 → 28 checks, `verify-phase5` 56 → 57,
  `verify-homepage-assets` 9 → 17, `verify-homepage-composition` 14 → 28,
  `verify-homepage-contract` 10 → 12; `verify-contrast` 274 runs, up from 239.
  **Six mutations, every one caught.** Screenshots at 390/768/1440 in `assets/`.
- **Status:** complete

### Phase 5: `/travel-with-purpose/save-the-mountains`
> Facts sourced from the presentation — see `findings.md` §14–20. Blocked on
> Decision G (R3) for framing; §6 blocked on original photography.
- [ ] §1 Hero — `TRAVEL WITH PURPOSE` / "Save the Mountains. Protect Their
      Cultural Heritage." / `EXPLORE THE INITIATIVE`
- [ ] §2 Why the mountain matters — WATER / NATURE / PEOPLE / HERITAGE
- [ ] §4 What Save the Mountains stands for — the six pillars (copy supplied)
- [ ] §7 Communities & cultural heritage — **R1 ambition wording**
- [ ] §8 **Conservation We Support** — **R2**, never "What We Have Done"
- [ ] §9 Travel Differently → `PLAN A JOURNEY WITH PURPOSE`
- [ ] §5 From Italy to Tanzania — **new timeline component** (new build 2 of 2);
      structure built now, dates filled when the presentation arrives
- [ ] §3 and §6 — typed slots, blocked on the presentation and expedition photos
- [ ] Translate the Italian source cleanly — the six pillars' original carries
      typos and must be rewritten, not literally rendered
- **Gate:** R1, R2 **and R3** all hold; the page reads as finished, not as
  scaffolding; no named individual or third-party image ships without permission
- **Status:** not started

### Phase 6: Verification & delivery
- [ ] `scripts/verify-whole-book.mjs` in the house style
- [ ] **Credibility gate:** grep the built pages for "% of every", "portion of
      every booking", "What We Have Done" — each must return zero (R1, R2)
- [ ] **R3 gate:** no wording claiming Terra founded/owns/runs the initiative
- [ ] Re-run all 15 existing gates green
- [ ] Screenshots at 390 / 768 / 1440; contrast audit; `npm run build` + `lint`
- [ ] Audit the diff boundary; record evidence in `progress.md`
- **Gate:** every gate green, with output recorded — no success claimed unverified
- **Status:** not started

## Decisions Made

| Decision | Rationale |
|---|---|
| The © glyph was cropped out, not shipped, and the crop is measured | The licence is established, so the mark is a licensing artefact on a file Terra may use rather than an attribution being stripped. Cropping from (48, 27) clears it by twice its size and lands on exactly 16:9. A gate measures the corner's peak luminance — 214.9 with the mark, 129.1 without — because pinning the dimensions alone would also pass for a crop taken from the wrong corner. |
| Alt text is re-verified against the converted file, never carried | `pending-assets.ts` said every subject was eye-verified. Two of five were wrong, and the worse one described a zebra that is not in the frame — content a screen-reader user cannot check. Third time this rule has caught a claim already written down as verified. |
| Both intake scripts merge the manifest; neither rewrites it | `copy-assets.mjs` regenerated `public-assets.json` wholesale. A second writer meant whichever ran last silently deleted the other's entries, and a manifest five entries short reads exactly like a correct one. Each now replaces only what its own `intake` tag owns. |
| The page switch landed as one commit with the old exports deleted | Two exports for one section is how a page ends up rendering the one nobody meant. Phase 1 wrote the contract additively on purpose; the switch was always going to carry the deletion, and a gate now proves it happened. |
| Superseded sections are asserted **absent**, not deleted from the gate | The `ARCHIVED_NAV_LABELS` move, one level up. Dropping five eids from `verify-phase4`'s required set would shrink its coverage silently — the failure `NOT_CARRIED` exists to prevent. Asserting their absence means a revert of `page.tsx` fails the gate instead of passing it. |
| A gate re-pinned for a decision keeps its subject and flips its direction | `verify-homepage-assets` asserted five files were *out* of `public/assets/`. Decision K cleared, so it asserts they are in — same five files, named individually, and stricter, because a file that exists can be wrong in ways a missing one cannot. 9 checks became 17. |
| Fixtures are structure, never evidence about the shipping page | `verify-homepage-composition` passed 14 of 14 on the staged route while the real page was clipping a heading out of existence: fixture copy is shorter than shipping copy, so no card overflowed. The gate now drives both routes, and the deeper checks measure `/`. |
| A derivation is only as good as the floor it is given | Phase 3b derived the manifesto's scrim rigorously against `min: 4.5` while `verify-contrast` enforces 9.22 for reading copy over a photograph. It went unnoticed because the manifesto lived on a route that gate never visits. Both new derivations use the gate's own floors. |
| The carousel's last page is asserted, not divided for | `Math.round(scrollLeft / clientWidth)` is correct for full pages and wrong for a partial last one, which rounds back to the page before it — a lie told only to screen-reader users, since the dots are where the page index is announced. Six cards divide evenly at every breakpoint; three do not. |
| Isolated plan at `.planning/2026-08-27-whole-book-redesign/` | Root `task_plan.md` is a 91KB completed legacy plan; two other isolated plans already exist. Matches the repo's convention. |
| Reconnaissance before questions | The brief was detailed enough that generic clarifying questions would have wasted the user's time. Measuring first turned vague risk into specific, answerable decisions. |
| Photography treated as blocking, not a Phase 4 detail | The concept is photography-led. Finding the gap during composition would strand a half-built manifesto. |
| Nav landed once, old nav plan superseded | Deciding after implementation would write `site.ts` twice and re-run its gates twice for a menu 4/7 replaced. |
| No photographic substitutions | A manifesto line naming Lake Natron over a photograph taken elsewhere is a false claim in the most prominent position on the page. |
| Travel With Purpose built as parent + child, not a leaf | The user's framing — philosophy vs programme — means more programmes are expected. Building the leaf first guarantees a second nav rewrite. |
| Credibility rules gated, not reviewed | "Ambition vs achievement" and "KINAPA's work vs Terra's work" are easy to write and hard to catch by eye. A grep gate catches them every run. |
| Copy defects and the lorem testimonial carry verbatim | The user declined fixing them in this pass. The repo's standing carry-verbatim rule applies; both stay flagged for a copy pass. |
| Every delivered image opened and verified by eye before being counted | The original Mahale asset was filed as Mahale and is a hippo. A filename is not evidence. Verification caught that "Lake Tanganyika" is a satellite composite, not a photograph — which a directory listing would have counted as a solved gap. |
| Unproven image licence treated like an unproven claim | The plan already gates R1/R2/R3 because copy must not outrun its evidence. A photograph with no known source is the same failure in another medium, and the one with legal exposure. |
| Presentation reviewed before any copy was written | It confirmed R2 verbatim and surfaced R3 — an authorship problem no amount of careful wording would have caught later. It also showed the deck does not solve photography, which had been assumed. |
| Facts ship as the user supplied them | External verification was declined. The brief's corrected values (21 parks; Lake Tanganyika Africa's deepest / world's 2nd-deepest freshwater) are used as given. **Flagged risk:** the 947,300 km² hero line was never checked by anyone. |
| The manifesto's place name renders once, on the photograph | It rendered twice per beat — eyebrow above the line, figcaption below it — which reads as a template rather than an edit. A figcaption's job is to identify the picture; moving it there leaves the line as the only voice in the text block, and costs no over-media contrast run. |
| A scrim is derived per section, never inherited from another one | `CtaBand`'s 0.80 is right for a band carrying a heading and body across its middle and wrong for a corner caption — it was covering four fifths of every manifesto photograph for a 12px label. Two sections sharing a component do not share a scrim; two sections sharing a *scrim* do not share a photograph. |
| A probe that reports zero must prove it can report non-zero | The CLS check passed on an observer that had never attached, and passed again with the reserved aspect box deleted. The liveness injection is now part of the gate, not a one-off debugging step, because "clean" and "not measured" are the same number. |

## Errors Encountered

| Error | Attempt | Resolution |
|---|---|---|
| `verify-phase4`'s retired-label check went red on `ZANZIBAR` | 1 | Not a resurrected nav item: the manifesto's eyebrow reads "BEYOND SERENGETI AND ZANZIBAR", and the check searched the **whole page** for a substring. A first fix scoped it to `header` + `drawerText` and still failed, because `drawerText` is the whole document read while the drawer is open. Now it reads the two nav subtrees directly. |
| `verify-phase4` reported the itinerary CTA missing while the built HTML contained it | 1 | The check used `pageText`, which is `innerText` and applies `text-transform`; the button is uppercased in CSS, so the reader sees `VIEW ALL ITINERARIES`. Moved to `textContent`, which is what every other button pin in the file already uses. |
| A mutation test left `DestinationGrid.tsx` mutated: `git checkout` restored nothing | 1 | The file is **untracked**, so `git checkout` silently did nothing and the `|| true` hid it. Restored by reversing the edit and re-running the gate to confirm. Untracked files need an explicit backup before a mutation, not a git command. |
| `verify-phase4` refused to run mid-mutation: "the export in out/ is older than src/" | 1 | Its own staleness guard, working — a `home.ts` edit from the previous mutation had not been rebuilt, and measuring would have measured the previous build. Rebuilt and re-ran. |
| Bash cwd drifted after a `cd` inside a compound command; `ls public/assets/` failed and a photography audit returned a false zero | 1 | Re-ran from an absolute path. Kilimanjaro turned out to have 13 originals, not 0 — the finding that made Phase 5 buildable. All later shell calls use absolute paths. |
| `verify-phase3` re-pinned to `PLAN MY JOURNEY` and then timed out on `locator('header').getByRole('button', …)` | 1 | **The assumption was wrong, not the header.** That gate drives `/components`, whose header comes from `src/app/components/fixtures.ts` — deliberately independent scaffolding still carrying the archived menu and the `Enquire` CTA. Reverted, with the reason written at the call site. The timeout named the locator and not the page, which is what made it read as a defect in the header. Findings §54. |
| `loadContentModule('home')` failed: `home.ts` imports `./pending-assets`, which the loader's hard-coded `MODULES` list did not emit | 1 | The loader's own docstring argued against a hard-coded list and then was one. It now reads `src/content/` — a new content module is loadable the moment it exists, so Phase 5's `save-the-mountains.ts` cannot repeat this. |
| A first nav measurement reported 662px of nav ink at 1600 and 743px at 1800 for the same six labels, read as a font-loading artefact | 1 | It is `--breakpoint-wide: 1800px`, which scales the type ×1.2. `document.fonts.ready` *was* also resolving early and a 300ms settle was added, but that was a second bug hiding behind the first — the numbers were real. Findings §53. |
| `measure-type-scale.mjs` reported all 16 FAQ headings gaining a line under Petrona — a uniform, entirely plausible regression | 1 | **The probe was wrong, not the face.** It ranged over each element and counted distinct rect *tops*; a FAQ heading is a flex button holding a number span, a text span and an SVG chevron — three boxes, one line. Rewritten to walk text nodes and cluster rects by vertical centre, which also survives the 1.4em script run. 75 reflows became 3. |
| The same script reported a −25% measure on a paragraph that had gained one nearly-empty line | 1 | Characters ÷ line count is quantized. Replaced with container width ÷ the face's own average advance, taken from the alphabet in that element's computed font — continuous, and it separates the width change from line-break luck. |
| `verify-typography` read a correctly loaded Montserrat as a silent fallback | 1 | The specimen collided: 1582px against the fallback stack's 1581px. The advance-width test now uses `verify-phase2`'s mixed-case-with-digits specimen and requires x-height and cap-height to agree too, plus registration in `document.fonts`. Three metrics cannot all collide by accident. |
| `/foundation` still labelled its specimens "Bodoni Moda" and "Open Sans" over type that was demonstrably Petrona and Montserrat | 1 | Caught by **looking at a screenshot**, not by any gate — on the one page whose entire job is to make the faces visible. Relabelled, and the gate now asserts each specimen names the face it renders (mutation 7). |
| The Phase 3 Playwright gates could not bind their localhost ports inside the managed sandbox (`listen EPERM 127.0.0.1`) | 1 | Re-ran the affected gates with the required localhost permission. `verify-typography` then passed all 20 checks; the remaining browser gates use the same approved route. |
| A bulk planning-file patch failed because another completed Phase 3 handoff had already reconciled the same stale checklist | 1 | Re-read the live plan, preserved the more complete handoff, and applied only the still-needed Phase 3b status and error-ledger edits. |
| The new asset gate printed `undefined×undefined` after all four archive files landed | 1 | The shared image parser returns `{w, h}`, not `{width, height}`. Corrected the gate to use the established contract; the copied files themselves were intact. |
| The new CLS check reported `CLS 0.0000 over 0 shifts` — and reported it again with the manifesto's reserved aspect box deleted | 1 | **Two causes, the first hiding the second.** `next/image` writes `width`/`height`, so the browser reserves the box from the attributes and removing `aspect-[16/9]` shifts nothing — the mutation was inert. Under that, every `scrollTo` in the gate was animating, because `globals.css` sets `scroll-behavior: smooth`: the probe injected its test displacement at **scrollY 11691** believing it was at the top, and a shift 11,000px above the viewport is correctly not reported. Fixed with `behavior: 'instant'`, and the gate now asserts the observer saw an injected shift at `scrollY === 0` in the same run. Findings §65. |
| `verify-phase2` red on four assets — `umbwe-1`, `wildbeest-serengeti`, `zanzibar-3`, `zebra-at-mikumi` — all four intact on disk | 1 | Not an asset failure and not this phase's: the archive intake added four files to `/foundation`'s gallery, the page got taller, and the tail of an alphabetical list fell past the lazy-loading horizon. The check's subject is whether every file decodes, not whether it sits above the fold, so it scrolls the gallery first. 37 of 37. |
| A `pkill -f "derive-scrim"` killed its own job | 1 | The wrapping shell's command line contains the pattern, so the pattern matched the shell that was about to run the work. Killed by PID instead. |
| A 300s derivation run returned no output at all, twice | 1 | `node … \| sed -n '/…/,$p'` — `sed` block-buffers when its stdout is not a tty, so nothing appeared until the process ended. Redirected to a file and polled. The script also gained a case filter, so re-deriving one section no longer re-runs nineteen. |
