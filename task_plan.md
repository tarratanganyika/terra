# Task Plan: Terra Tanganyika — Next.js rebuild on the Asilia design system

## Goal

Replace the WordPress site at terratanganyikasafaris.com with a Next.js app that
takes its **visual language** from the asiliaafrica.com clone in `asilia/`, its
**palette** from the old site's Elementor kit in `old/`, and its **content** from
Terra Tanganyika's live site.

**Phase A scope: the homepage only** — ✅ complete, Phases 0–5.
**Phase B: the About Us page** — ✅ complete, Phases 6–10.
**Phase C, complete: the FAQs page** — Phases 11–15 below. The remaining
20 pages stay deferred.

Approved spec: `docs/superpowers/specs/2026-08-01-terra-asilia-redesign-design.md`

## Current Phase

**Phase C is complete.** Phases 11–15 all green (gates PASS: 52 · 35 · 42 · 22 ·
42 checks). `/faqs/` is built, assembled and measured as operable. Nothing is
committed; the work sits in the working tree. Reconnaissance is done ahead of the
phase gate and recorded in `findings.md`; **four of its six sections are
components that already exist**, one needs a type extension, and one is new.
All four Phase C decisions (K–N) were answered by the user before planning.

**Phase B complete.** Phases 6, 7, 8, 9 and 10 ✅ complete — `/terra-tanganyika/`
is built, assembled and measured as operable behind a 69-check gate, with every
Phase A gate re-run green.

Phase A is done and every gate is green: the homepage is built, assembled and
measured as *operable* (56 Phase 5 checks across 11 viewport widths, keyboard and
ARIA, contrast on the real page). Six accessibility defects and two contrast
defects were found and fixed — all eight were page-level properties no
component-level gate could have seen.

Phase B redesigns **`/terra-tanganyika/`** — the About Us page — onto the same
system. Reconnaissance is done ahead of the phase gate and recorded in
`findings.md`; **six of its eleven sections are components that already exist**,
five are new. All four Phase B decisions were answered by the user before
planning (see "Phase B decisions" below).

**Carried over from Phase A, still the user's call, not the build's:** the
editorial copy flagged in `findings.md` ("WHAT THE SAY ABVOUT US", "Trip Advisor
Reviews here", "Our Most selling Safaris Itineraries", the lorem testimonial) and
four social URLs.

The homepage is assembled and gated. `src/content/home.ts` is the only file with
copy in it; `src/app/page.tsx` contains no strings. Phase B holds that line:
`src/content/about.ts` will be the only file with About copy in it.

⚠ **Phase 1 disproved the section inventory below.** The live homepage renders
**8 sections**, not 11: two are disabled at every breakpoint and one is a popup.
A 12th (counters) was found that no inventory had. See `findings.md`; the
corrected table is in `docs/research/terratanganyikasafaris.com/PAGE_TOPOLOGY.md`.

## Decisions (locked — from the brainstorming session)

| # | Decision | Consequence |
|---|---|---|
| 1 | Design donor is **asilia**, not nomad | The 15 committed nomad components are removed from the working tree; they survive in commit `5bd9d86` |
| 2 | **Homepage first**, expand later | Token system + component library get proven on one page |
| 3 | **Terra's ~11 sections, asilia's visual language** | Nothing is dropped to fit asilia's leaner 4-section homepage |
| 4 | Display faces stay **asilia's** (Bodoni Moda + Sacramento); body sans becomes Terra's **Open Sans** | asilia's body font was a generic Helvetica stack, not a brand choice |
| 5 | asilia's terracotta **and** gold both map to `#C78C00`; forest **and** teal-deep both map to `#523A14` | Terra's kit is smaller than asilia's; buttons differentiate by fill/weight, not hue |

## Phases

### Phase 0: Housekeeping
- [x] Branch off `main` (do not work on `main`) — `terra-asilia-redesign`
- [x] Add `old/` and `asilia/` to `.gitignore` — reference material, not app source
- [x] Remove the 15 nomad components + nomad tokens from `src/`
- [x] Remove nomad-era deps (`react-slick`, `slick-carousel`, `@types/react-slick`)
- [x] Add deps: **six**, not two (see findings — the spec undercounted); Playwright
      wired as a root devDependency, resolving to the shared browser cache
- [x] Read `node_modules/next/dist/docs/` — deltas recorded in `findings.md`
- [x] *(beyond the original checklist)* exclude `asilia`/`old` from `tsconfig` +
      eslint; clear nomad `public/` assets and `scripts/`; namespace nomad research
      under `docs/research/nomad-tanzania.com/`
- **Gate:** `npm run build` clean on the emptied app — **passed**, plus
  `npm run lint` clean (Next 16 no longer lints during build)
- **Status:** ✅ complete

### Phase 1: Reconnaissance & extraction
- [x] Screenshot the live homepage at 1440 / 768 / 390 (full + viewport) — 6 PNGs
      + a nav-open capture at 390
- [x] Scrape all sections verbatim → `raw/content.json` (13 containers + header +
      footer + popup 842; widget-type-driven, not generic DOM walking)
- [x] Build image manifest — **23 references, all 23 resolved locally**, with
      intrinsic dimensions; 3 Elementor thumbs upgraded to full-size originals
- [x] Record `PAGE_TOPOLOGY.md` and `BEHAVIORS.md` under
      `docs/research/terratanganyikasafaris.com/`
- [x] Recover a vector Terra logo — **none exists** (0 SVGs in 2,812 uploads).
      Use `2024/09/Terra-tanganyika-Logo.png` **4961×1572**, verified as the same
      mark the live site serves at ~8× resolution
- [x] *(beyond the checklist)* measured Terra's real breakpoints (768 / 1025,
      content max 1280), its live type system (Open Sans + Roboto + **Oooh Baby**
      script), carousel timings, and the non-sticky header
- **Gate:** every one of the 11 inventory sections accounted for in
  `content.json` — **passed**, verified by `scripts/verify-phase1.mjs`
  (8 live · 2 hidden · 1 popup). `npm run build` + `npm run lint` clean.
- **Status:** ✅ complete

## Decisions raised by Phase 1 — all answered

| # | Question | Resolution |
|---|---|---|
| ~~A~~ | ~~Render the 2 disabled sections?~~ | **ANSWERED 2026-08-04: plan CTA only.** `a535eb8` "Help me plan My next safari Adventure!" renders through `CtaBand` — it has real copy. `1b3e703f` "Your Trust, Our Commitment…" does **not** — its body is lorem ipsum and shipping Latin on a live page is worse than dropping a section. Both stay typed (`protection?`, `planCta?`), so reversing either is a one-line content edit. |
| ~~B~~ | ~~Render the hidden counters section?~~ | **ANSWERED 2026-08-04: no.** All four are untouched Elementor demo defaults — "Amazing Project 135+", "Awards Winning 90+" — and none is safari copy. `CounterItem[]` stays in `types/content.ts`; no `CounterStrip` component was built, so switching this on later is a build, not an edit. That is the one decision that is not symmetrical, and it is deliberate: nothing should be built for copy nobody wants. |
| ~~C~~ | ~~What replaces the reviews section?~~ | **ANSWERED 2026-08-04: build it, carry the copy verbatim.** `ReviewsCarousel` ships to asilia's measured mechanics and renders the lorem slide and the "Trip Advisor Reviews here" heading as-is, per the spec's carry-verbatim rule. Still flagged in `findings.md` for the user to rewrite; the component takes real reviews the moment they exist. |
| ~~D~~ | ~~How should the header handle the white wordmark?~~ | **ANSWERED 2026-08-04: transparent → dark slate.** asilia's scroll choreography is kept verbatim; only the scrolled fill changes from `#FFFFFF` to `--color-slate` `#242B30`. One logo asset, legible at both states, nav stays white throughout. Also matches the dark slate header the live site already uses. |
| ~~E~~ | ~~Keep the Joinchat/WhatsApp floating button?~~ | **ANSWERED 2026-08-04: dropped, no third-party embed.** The plugin's external script and stylesheet do not ship. Phase 3's gate asserts zero failed requests; a third-party host would make that gate depend on someone else's uptime. WhatsApp contact, if wanted later, becomes a plain `wa.me` link in the existing contact lists — no component, no external request. |
| ~~F~~ | ~~Fix or carry over the known content defects?~~ | **ANSWERED 2026-08-04: fix mechanical, carry editorial.** See the table below. |

### Decision F in detail — what Phase 4 changed and what it left alone

The line is *broken behaviour or plainly stale* versus *wording*. Copy is the
user's; behaviour is ours.

| Defect | Live site | Phase 4 | Rationale |
|---|---|---|---|
| 4th icon-box duplicates the 1st | "Expert Local Guides" renders twice | **fixed** — 3 unique cards | An editing slip, not a wording choice. `MediaTextSection` keys by `index-title` precisely because the titles collided; that guard now has nothing to guard. |
| Newsletter field | `type="text"`, labelled "Enter Your Email Address" | **fixed** — `type: 'email'` | A field collecting addresses with no validation is broken behaviour. The label is untouched. |
| Social icons | 4 icons, all `href: null` | **fixed** — omitted | Icons that link nowhere are dead affordances. Data keeps `href: string \| null`; `home.ts` ships an empty array with the four networks commented, so adding a real URL restores each icon. |
| Copyright | `© 2024` | **fixed** — `© 2026` | Stale, and the only defect a visitor reads as neglect on sight. |
| Reviews eyebrow | "WHAT THE SAY ABVOUT US" | **carried** | Two typos, but still wording. Flagged in `findings.md`. |
| Reviews heading | "Trip Advisor Reviews here" | **carried** | Unfinished placeholder — decision C already ruled on it. |
| Itineraries heading | "Our Most selling Safaris Itineraries" | **carried** | Casing/grammar, i.e. wording. |
| The one testimonial | lorem ipsum | **carried** | Decision C. |

### Phase 2: Foundation
- [x] Port asilia's `globals.css` token architecture; substitute the Terra palette
- [x] Rename asilia-specific token names to Terra-neutral ones — `cream`→`paper`,
      `sand`→`stone`, `navy`→`slate`, `forest`→`brown`, `teal-deep`→`brown-deep`.
      `--color-accent` was **not** available (shadcn claims it); the terracotta
      token is dropped instead of aliased
- [x] `fonts.ts`: Bodoni Moda + Sacramento (from asilia) + self-hosted Open Sans
      (latin subset of the variable font, fetched and committed — not in `old/`)
- [x] `types/content.ts` — shapes for **all 13 containers + the popup**, not 11
- [x] Port `icons.tsx` — 11 glyphs redrawn, 3 icon fonts eliminated. No logo
      component: Terra's mark is raster, so it lives in the content layer
- [x] Copy matched images into `public/assets/` — 24 files, dimensions re-measured
      from the copies, alt text written from having opened every one
- [x] *(beyond the checklist)* `lib/utils.ts`; a `/foundation` route so the gate
      is measurable; `contrast-audit.mjs` and `verify-phase2.mjs`; extracted the
      Phase 1 image-header parser to `scripts/lib/image-size.mjs`
- **Gate:** `npm run build` + `npm run lint` clean — **passed**.
  `contrast-audit.mjs` → **PASS**, 27 pairings, 0 undocumented failures.
  `verify-phase2.mjs` → **PASS**, 37 checks against the rendered page.
  `verify-phase1.mjs` re-run after the parser refactor → still **PASS**.
- **Status:** ✅ complete

### Phase 3: Components
- [x] Port 6 groups from asilia, retokenised
- [x] Build 5 new: `TrustLogoStrip`, `ItineraryCarousel`, `ExperienceCarousel`,
      `NewsletterBand`, `CtaBand`
- [x] Extract one shared headless carousel primitive — `lib/useCarousel.ts`
      (behaviour) + `Carousel.tsx` (markup). It did **not** grow past a screenful,
      so the two use cases have not diverged and the primitive stays shared
- [x] Both palette collapses sanity-checked, and now asserted rather than eyeballed:
      gold buttons take an ink label (white on gold is 2.92:1), and the copyright
      bar's brown-deep steps clear of the footer
- [x] *(beyond the checklist)* `EnquiryModal` for popup 842 + `lib/enquiry.ts`;
      `FormField`/`InertForm`; a `/components` gallery route with real fixture
      content; `verify-phase3.mjs` — **41 checks**, including a contrast probe
      that measures the *rendered DOM* and a pixel-sampling probe for the seven
      copy blocks sitting on photography
- **Gate:** `npm run build` + `npm run lint` clean — **passed**.
  `verify-phase3.mjs` → **PASS, 41 checks**.
- **Status:** ✅ complete (2026-08-04)

**21 files.** Chrome: `SiteChrome`, `SiteHeader`, `NavDrawer`, `EnquiryModal`.
Primitives: `Button`, `SplitHeadingRuns`, `Carousel`, `FormField`, `InertForm`,
`lib/useCarousel`, `lib/enquiry`. Sections: `HeroSlider`, `TrustLogoStrip`,
`MediaTextSection`, `ExperienceCarousel`, `ItineraryCarousel`, `SignatureMosaic`,
`ReviewsCarousel`, `NewsletterBand`, `CtaBand`. Footer: `SiteFooter`,
`FooterContact`, `FooterConnect`, `CopyrightBar`.

**Three divergences from the spec's component list**, each forced by what Phase 1
measured and Phase 2 typed — recorded here so the count is not read as drift:

| Spec said | Built instead | Why |
|---|---|---|
| `FooterQuicklinks` (4 link groups + 5 award badges) | `FooterContact` | Terra's footer has no link groups and no awards. `FooterContent` (Phase 2) types it as logo+blurb / Get In Touch / Follow Our Social Media. The asilia component has no content to render. |
| § 6 Signature → `MediaTextSection` | `SignatureMosaic` | Phase 1 measured a 4-tile staggered mosaic of full-bleed photo cards, not an image-beside-text block. Phase 2 typed it as its own `SignatureContent`. |
| `CtaBand` covers both "Help me plan…" **and** "Make your booking today" | `CtaBand` + `EnquiryModal` | The second is Elementor popup 842 — a Name/Email/Message form opened by the header's Enquire button, not a band. `EnquiryContent` was already typed for it in Phase 2. |

### Phase 4: Homepage assembly
- [x] Populate `src/content/home.ts` verbatim from `content.json` — **not** from
      `app/components/fixtures.ts`, which is paraphrased (see findings)
- [x] Assemble the 9 sections in live-site order in `src/app/page.tsx`
- [x] Assign the script/serif split per heading (a content decision, not inferred)
- [x] Apply decisions A/B/E/F to the content layer
- [x] *(beyond the checklist)* `verify-phase4.mjs` — **20 checks**, deriving its
      expected strings from `content.json` at run time so the gate cannot drift
      from the extraction; an empty-list guard on `FooterConnect`; corrected the
      `fixtures.ts` docstring that claimed verbatim copy
- **Gate:** every section renders, in live-site order, with copy that matches
  `content.json` character for character where it is carried — **passed**.
  `npm run build` + `npm run lint` clean. `verify-phase4.mjs` → **PASS, 20 checks**.
  All earlier gates re-run and still green: Phase 1 **PASS**, Phase 2 **PASS**
  (37 checks), Phase 3 **PASS** (41 checks).
- **Status:** ✅ complete (2026-08-04)

**Section count restated.** The gate's "all 11 sections" was written before Phase 1
measured the page. Phase 4 renders **9 body sections**: the 8 live ones plus the
plan CTA that decision A switched back on. Header, footer and the enquiry modal
are chrome, not sections.

**What the gate actually measures.** 86 strings compared character for character
against the extraction · popup 842's 5 strings · 10 sections in live-site order ·
every decision asserted **in both directions** (the fixes applied *and* the
carried defects still present, so a later well-meaning copy edit fails the build)
· 24 images decoded, laid out and matching the Phase 2 manifest exactly · zero
third-party requests · no horizontal overflow at 390/768/1440 · zero failed
requests.

### Phase 5: QA
- [x] Responsive sweep — **11 widths, not 3**: each measured breakpoint visited
      at `n-1` and `n` (390 · 540/541 · 768/769 · 1024 · 1240/1241 · 1440 ·
      1799/1800), because a breakpoint that fires at the wrong width is invisible
      to a sweep that only samples the middle of each band. **All 11 passed** —
      the type ladders, the four breakpoints and the `nav:`/`wide:` switches are
      all where `globals.css` says they are
- [x] Keyboard + ARIA on both carousels, the nav drawer and the enquiry modal —
      **four defects in the drawer**, none in the modal (it is a native
      `<dialog>`, which is the whole reason)
- [x] Contrast re-audit on rendered output — on `/`, not on the `/components`
      gallery. Phase 3 measured fixture copy; this measured the real page, and
      the real copy is longer
- [x] Behaviour sweep: scroll, hover, click — plus autoplay, links, forms and
      reduced motion
- [x] *(beyond the checklist)* extracted both contrast probes to
      `scripts/lib/contrast-probe.mjs` and the server lifecycle to
      `scripts/lib/server.mjs`; taught the pixel probe to measure text on
      photography behind a *transparent fixed* element; re-measured the hero
      against **all four** background slides rather than whichever one autoplay
      had reached
- **Gate:** `npm run build` + `npm run lint` clean — **passed**.
  `verify-phase5.mjs` → **PASS, 56 checks**. All earlier gates re-run and still
  green: Phase 1 **PASS**, Phase 2 **PASS** (37), Phase 3 **PASS** (41, after the
  probe extraction), Phase 4 **PASS** (20), `contrast-audit.mjs` **PASS** (27).
- **Status:** ✅ complete (2026-08-04)

**Six product defects, and each one needed the assembled page to be visible.**

| # | Defect | Fix |
|---|---|---|
| 1 | The nav drawer dimmed the page and locked scroll but had no `role`, no `aria-modal`, no name | `role="dialog"`, `aria-modal`, named "Site menu" |
| 2 | Opening it did not move focus into it | focus goes to the dialog, so the role and name are announced first |
| 3 | Tab walked out of it onto the itinerary links behind the dimmer | a focus trap covering both panels |
| 4 | Closing it dropped focus to `<body>` | focus returns to whatever opened it |
| 5 | The autoplaying hero had no pause control (WCAG 2.2.2, Level A) | pause/play toggle; `prefers-reduced-motion` stops the advance outright |
| 6 | The trust strip's `h3` followed the hero's `h1` | `<h2 className="text-h3">` — structure in the tag, size in the utility |

**Two contrast defects the earlier gates could not have caught**, both because
they were measured against the wrong thing: the hero eyebrow failed on 2 of the 4
background slides (Phase 3 sampled one), and the signature mosaic failed on the
real copy (Phase 3 sampled `fixtures.ts`, which is paraphrased and shorter). Both
scrims are now derived from the requirement — hero 45%→60%, mosaic ramp lifted.

**And one number that was a measurement of nothing.** The DOM probe reported the
desktop nav at white-on-paper 1.13:1, nine times, because it walked past the
transparent header to `body` while the links actually sit on the hero photograph.
Not a false positive — a real measurement of an imaginary situation, which reads
exactly like a finding.

**Why this phase is not "re-run Phase 3's checks on a different URL".** Phase 3
proved each component works in isolation on the gallery route. Phase 4 proved the
page says the right words. Neither asked whether the assembled page is *operable*
— by keyboard, at a real breakpoint, by someone who cannot use a mouse. Three
things are structurally new at page level and were never in scope before:

| Subject | Why the gallery route could not have caught it |
|---|---|
| Focus management across the drawer and the modal | Both are page-level state owned by `SiteChrome`; the gallery mounts neither in its page context |
| Heading hierarchy and landmarks | A property of the assembled document, not of any component |
| Breakpoint *edges* | Every prior sweep sampled 390/768/1440 — the middle of three bands. None sits within 100px of a declared breakpoint |

## Section inventory — **corrected by Phase 1 measurement**

Live-site order, with the Elementor container id that identifies each one.
Supersedes the pre-extraction 11-item list.

| # | eid | Section | Live? | Component |
|---|---|---|---|---|
| 0 | `2b949343` | Header — logo, 11-link nav, Enquire CTA | ✅ | `SiteHeader` |
| 1 | `4b6e8d06` | "Terra Tanganyika Safaris" — 4-slide bg slideshow | ✅ | `HeroSlider` |
| 2 | `551cdd64` | "Working under known regulatories" — **3** logos | ✅ | `TrustLogoStrip` (new) |
| 3 | `6cc34c09` | "Welcome to Terra Tanganyika" — image + 4 cards | ✅ | `MediaTextSection` |
| 4 | `28ad716b` | "Exclusive Experiences" — 3 cards, middle inverted | ✅ | `ExperienceCarousel` (new) |
| 5 | `8ffb412` | "Our Most selling Safaris Itineraries" — 6 cards | ✅ | `ItineraryCarousel` (new) |
| — | `1b3e703f` | "Your Trust, Our Commitment…" — **lorem ipsum** | ❌ hidden | decision A |
| — | `1575f244` | Counters ×4 — *not in any prior inventory* | ❌ hidden | decision B |
| 6 | `79a9f82d` | "Our Signature Safari Experience" — 4 mosaic CTAs | ✅ | `MediaTextSection` |
| 7 | `288035ef` | "Trip Advisor Reviews here" — 1 lorem testimonial | ✅ | `ReviewsCarousel` — decision C |
| — | `a535eb8` | "Help me plan My next safari Adventure!" | ❌ hidden | decision A |
| 8 | `7df635` | "Subscribe to Our Newsletter…" | ✅ | `NewsletterBand` (new) |
| 9 | `a053b` | Footer — logo, contact, socials, copyright | ✅ | `SiteFooter` + `CopyrightBar` |
| — | popup `842` | "Make your booking today with us." — enquiry modal | ▸ on trigger | `CtaBand`/modal |

**8 live sections** (hero → footer), 3 hidden, 1 popup.

## Errors Encountered

| Error | Attempt | Resolution |
|-------|---------|------------|
| Phase 10: `cn()` had been **deleting font sizes** on every page since Phase 3 | 1 | `tailwind-merge` does not know this project's `@theme`, and its fallback for an unrecognised `text-*` class is to treat it as a colour — so `twMerge('text-h3 text-white')` saw two colours, resolved the conflict in favour of the later, and returned `text-white`. Four `cn()` call sites lost a size: the drawer's nav items rendered at 16px where their own docblock says 24, the counter numerals at 16px below 769px (`tablet:text-h2` is its own variant group and survived, so desktop was correct throughout), the counter labels at 16px instead of 14.4, and the experience-carousel body lost its 28px measure. **Plain `className` strings are unaffected** — Tailwind emits both rules and CSS has no conflict between `font-size` and `color` — which is why the same pairing is safe in twenty other components. Nothing looked broken: the class was in the source, the build and lint were clean, and the element still had a size. `verify-phase5.mjs` tabs this drawer 22 times and passes at either size. **Found by a contrast check**: Phase 10 marked the current page in the drawer in the original's gold, and gold-on-brown is 3.64:1 — legal above 24px where WCAG asks 3:1, a failure below it where it asks 4.5. The probe reads the *computed* size, so it demanded 4.5 and failed on a page whose colour was right. Fixed in `cn()` with `extendTailwindMerge`, not at the four call sites: the failure mode of a dropped size is *inherited text*, which always looks deliberate, so leaving the trap armed for component six was the worse option. Conflict resolution is unchanged in both groups. |
| Phase 10: the check written for the above reported "9 items at 24px" and failed | 1 | It composed a descendant selector onto the gate's `DRAWER` constant, which carries a **comma**: `` `${DRAWER} a` `` expands to `[role="dialog"][aria-modal="true"], div[class*="z-[100005]"] a` — the drawer div itself, plus anchors in the level-1 panel *only*. The two level-2 links were never in the set, and they are the ones carrying the current-page colour that started this. It surfaced only because the check carries a floor; with `>= 9` it would have printed "ok" while measuring 9 of 11. The gate's own two uses of `DRAWER` pass it to `querySelector` unmodified, where the comma is a legitimate "or", so nothing else was affected. Rewritten to search from the dialog **element**, and it now asserts that **both levels are represented** rather than only a count. Third variant this build of *a selector that quietly measures a subset* — after Phase 1's `querySelector` on a reused class and Phase 5's nav that fell between two probes. |
| Phase 10: the header dropdown reopened itself the instant Escape closed it | 1 | The first version opened on focus. Escape closes the panel and returns focus to the toggle — per the convention every dismissible thing in this build follows — that focus event bubbles back to the subtree, and the handler reopens it: `aria-expanded="true"` on a panel the reader had just dismissed. **A check of "Escape closes it" passes on this**, because for one frame it does; only asserting the whole sequence — rest, hover, unhover, focus, Enter, Tab, Escape — shows it. Fixed by making it a plain disclosure: hover or Enter opens, focus alone only *keeps* it open. |
| Phase 10: adding the header dropdown put the nav "on 3 rows" in **three** gates | 1 | Phase 3's `desktop nav is one row` check, inherited by Phases 5 and 10, counts distinct `top` values of `navList.querySelectorAll('li')` — a **descendant** query. The dropdown's two items are `li` in that same list and sit below the bar by design, so the check turned from "does the bar wrap" into "is anything below anything" and reported 11 items over 3 rows at every inline-nav width. Scoped to `:scope > li` in all three. The check itself is sound and stays: Phase 3 added it because the nine-item bar really did wrap silently at 1440. |
| Phase 10: the drawer's `aria-expanded` checks retargeted at the **header's** toggle | 1 | `document.querySelector('button[aria-expanded]')`, unscoped, in both `verify-phase5.mjs` and `verify-phase10.mjs`. The header's new disclosure is `display: none` at 390px, which `querySelector` does not care about, so Phase 5 reported `expanded=false` on a drawer panel that had visibly slid out. Predicted and fixed in Phase 10's copy while writing the component; Phase 5's copy proved it by failing. Fourth appearance of *a loose selector finding a hidden element* — after Phase 1's `querySelector` on a reused class, and Phase 5's own `.first()` twice. |
| Phase 10: the counter-label check compared the numeral against itself | 1 | `li.querySelector('p')` returns the **first** paragraph, and the numeral has a `<p>` of its own — Phase 8 put it there, which is why that component carries the `opsz` escape hatch by hand. So the check read 48px and 32px for a label that is 14.4px, and reported the page broken twice over while the page was right. Fixed to `querySelectorAll('p')[1]`, and the label's text is now reported alongside its size so the next mis-selection is visible in the output rather than only in the verdict. |
| Phase 9: `/terra-tanganyika/` returned **404** while `/terra-tanganyika` returned 200 | 1 | `output: "export"` with `trailingSlash` off writes `out/terra-tanganyika.html`, served at the slugless path. Every internal href in the build ends in a slash — the live site is WordPress and the extraction was carried verbatim — so the nav child, the homepage hero CTA and every indexed result pointed at the one form that did not answer. These are plain `<a>` elements, so each is a hard navigation. Fixed with `trailingSlash: true`, which is the right fix rather than the convenient one: preserving the slug for SEO continuity is pointless if the slash it was indexed with 404s. **Phase 4 could not have caught this** — all 35 of its hrefs pointed at pages that did not exist, so "the href is correct" and "the link works" were the same claim by default. The gate now fetches every internal destination and pins the not-yet-built set. |
| Phase 9: the gate demanded "Remarkable Safari Territory" and the page was right to omit it | 1 | Heading `239186d9` sits inside container `6c305a06`, which carries `elementor-hidden-desktop` **and** `-tablet` **and** `-mobile` — the exact signature Phase 1 used to conclude the homepage's two disabled sections were switched off. It never renders on the live site, and Terra's logo raster has the script line baked into the mark. The extraction cannot say so: `renders` is per **top-level** section, and the extractor un-hides containers to read their copy, so a hidden container nested inside a rendering one comes back looking exactly like content. Fixed by deriving the hidden widget set from `dom.html` at run time — reported as its own check with a floor, since a subtree walk that matches nothing would loosen the gate while printing "ok". The two contact strings inside that strip are asserted separately by name, because Phase 3 deliberately revived them; excluding them silently would have dropped real coverage while looking like a tidy-up. **`verify-phase4.mjs` carries the same blind spot and passes by coincidence** — `HeroSlider` renders an identical string. |
| Phase 9: the section-order check reported the team block absent from a page it is plainly on | 1 | `innerText` applies `text-transform` and `label-ui` uppercases the "Meet Our Team" eyebrow. Third appearance of this, from a third direction: Phase 4 hit it on a verbatim check and switched to `textContent`, Phase 6 hit it in the extractor and added `textSource`. Phase 4's answer is unavailable here — this check reads `innerText` precisely because *visual* order is its subject, and `textContent` is DOM order, which is what the `row-reverse` check exists to distinguish it from. Case-folded the position lookups only; the verbatim check still owns the exact strings, casing included. |
| Phase 8: the team monogram was measured by **neither** contrast probe | 1 | Its tile was a `bg-gradient-to-br`, and `CONTRAST_PROBE` returns `null` for any element with a `background-image` because a gradient has no single ground to resolve; `measureOverMedia` only looks inside `data-over-media`, which the tile was not. Gold on the gradient was fine on the arithmetic and nothing was checking it — the Phase 5 nav finding in a new place, where an element falls between two probes and no number visibly drops. Fixed by making the tile a flat `brown-deep`, which the DOM probe resolves, and which reuses the brown/brown-deep step Phase 2 calibrated for the copyright bar so the card still reads as two areas. Gold went 3.64:1 → 5.55:1 as a side effect. The gate now asserts a gold run resolves inside **both** `CounterStrip` and `TeamGrid`, so an unmeasurable one fails rather than passes. |
| Phase 8: display type in a `<p>` rendered Bodoni's thin cut | 1 | globals.css binds `font-variation-settings: "opsz" 11` to `h1..h4, blockquote`, and Phase 2 pinned 11 precisely because the display cuts go too thin at these sizes. Both new components set display type in a `<p>`/`<span>` and both inherited the wrong one; it shows first on the counter's `+`, which nearly vanishes. **A build, a lint, both contrast probes and 39 green checks were all fine while the face was wrong** — the only visible evidence was in a screenshot. `ExperienceCarousel` and `NavDrawer` already carry the same escape hatch by hand, so it is now at five call sites and belongs on the `.font-display` utility next time the foundation is opened. |
| Phase 8: the check written for the above reported `0 runs` and failed | 1 | It matched `fontFamily.includes('display-serif')` — the CSS custom-property name. The computed family is `displaySerif`, which is what `next/font` generates from `fonts.ts`. It surfaced **only because the check carries a `checked > 0` floor**: without it, a check measuring nothing prints the same "all clear" as a check measuring everything. Phase 7's "a count nothing compares against is not a measurement", arriving from a third direction in one session. |
| Phase 8: adding a `runs` array to `measureOverMedia` broke it with `run.evaluate is not a function` | 1 | The loop below already binds `runs` to the element handles it iterates, so the new outer `const runs` was shadowed and `runs.push(result)` appended into the array being walked — `for...of` uses a live iterator, so the next value yielded was a plain result object with no `.evaluate`. Renamed to `sampled`. A shadowing bug that only manifests because the mutation target and the iteration source became the same array. |
| Phase 8: `derive-scrim.mjs` ran for over two minutes on one image, and measured the wrong region | 2 | Two faults at once. It swept 96 alphas over 1.5M pixels per image — fixed with a stride sample of ~50k, deliberately **not** a `sharp` resize, because resizing *averages* and a one-pixel blown-out highlight is gone by the time it is measured, which is the exact thing the scrim exists to cover. And `band` was written as `height/width` where the code wanted `width/height`, so `object-cover`'s crop resolved to the whole file: it measured rows no reader ever sees and put the banner floor at 0.59 instead of 0.51. Caught by the reported "band shows 1011 of 1011 source rows" being an impossible answer for a band three times wider than it is tall. |
| Phase 7: `verify-phase7.mjs` passed 43/43 while its invented-copy net silently skipped every paragraph on the page | 1 | The walker treats `body` as a content key, finds `string[]` rather than a string, and recurses; the array branch then hands each element back as a bare string, which matches none of `isArray` / `isSplitHeading` / `typeof === 'object'`, so it falls out the bottom. It reported **23** strings where the module holds **26**, and the three lost ones were the welcome, sustainability and plan-CTA paragraphs — the longest copy on the page and the exact shape `fixtures.ts` was rewritten in. No check failed: a walker that returns too few items still returns items, and 23 of 23 matched. Found by reconciling the printed count against a hand count of the module. Fixed with an explicit string-array branch, then the whole gate was **negative-tested with seven mutations** rather than trusted a second time. |
| Phase 7: the Phase B inventory's section ids do not appear in `content.json` | 1 | Not a defect in either. Every id resolves in `dom.html`; they address **different nesting levels** — the extractor walks top-level `.e-con.e-parent`, the inventory was written from the inner containers. Only `2e86ee12` is top-level in both, which is why the `row-reverse` finding lined up and nothing looked wrong. Matters for Phase 8: the section background sits on the outer container and the flex/padding rules on the inner one, so a `post-26.css` lookup by one id gets half the styling. |
| Phase 5: the nav drawer had no modal semantics and no focus management | 1 | It dims the page and locks body scroll, so it *is* modal; it had no `role`, no `aria-modal`, no name, and did not move, trap or restore focus. The gate tabbed 22 times from inside and walked onto the itinerary links behind the dimmer. `EnquiryModal` has none of these problems because `<dialog>`+`showModal()` supplies all four; the drawer cannot be a `<dialog>` (the top layer does not preserve the off-canvas parked position it animates from), so it implements them. **The obvious visibility filter for a focus trap, `offsetParent !== null`, is wrong here** — it is `null` for `position: fixed`, which both panels are, so it would have filtered out every stop and produced a trap that did nothing. `getClientRects().length > 0` instead. |
| Phase 5: the autoplaying hero had no pause control (WCAG 2.2.2 Level A) | 1 | Four photographs cross-fading on a 5000ms cycle under a fixed block of copy, with dots that re-target it but do not stop it. Added a pause/play toggle and made `prefers-reduced-motion` stop the advance outright — the Ken Burns drift was already `motion-safe:` gated, but the 1.5s cross-fade is the larger motion and ran regardless. The original has the same defect and offers nothing, so this is a deliberate improvement on the source rather than a reproduction of it. |
| Phase 5: the trust strip's `h3` followed the hero's `h1` — a skipped level | 1 | Neither component contains the skip; only the assembled document does, which is why nothing before Phase 5 could see it. Fixed as `<h2 className="text-h3">`: the tag carries the structure, the utility carries the size, and the rendered result is unchanged. |
| Phase 5: the hero eyebrow failed contrast on 2 of the 4 background slides | 1 | The pixel probe samples whichever slide is showing, so Phase 3 measured one of four and passed. Measured against all four, the **12px** eyebrow gave p5 3.19 and 3.38 against 4.5 — the h1 and tagline passed throughout because at 56px and 40px they only need 3:1. The smallest text in the section was the failing one. Scrim raised 45%→60%, derived: 45% slate over blown-out cloud lands near 156/255, 4.5:1 needs ≤119/255, which solves to ≥0.56. |
| Phase 5: the signature mosaic failed contrast on the real copy | 1 | Its gradient was tuned against `fixtures.ts`, which is paraphrased and *shorter*; the real bodies run to three lines and reach into the part of the ramp that was still nearly clear. Seven runs at 2.59–4.18:1. The same finding that shaped Phase 4, arriving from a second direction — a scrim set against stand-in copy is set against nothing. |
| Phase 5: the DOM contrast probe reported white-on-paper 1.13:1 for the nav, nine times | 1 | A real measurement of a situation that never occurs: the probe walked up from each link past the transparent header and `main` to `body`, while the links actually sit on the hero photograph. Marked the nav `data-over-media`. That needed two probe changes — `a` added to the run selector (a nav item's text belongs to the `a`, so with `li` alone the nav was measured by **neither** probe, which is how a check disappears without a number visibly dropping), and runs with an opaque background skipped (every CTA is `bg-gold`; hiding one to sample behind it measures ink against a sky). |
| Phase 5: `main h2` measured the wrong h2 | 1 | Phase 5's own heading fix made the trust strip the first `h2` in `main`, held at `text-h3`. The ladder check read 24px at all eleven widths and reported the entire type scale broken. Scoped to `#welcome h2`. A gate broken by the fix it asked for. |
| Phase 5: `textContent` reported the header phone present at 390px | 1 | `hidden` is `display: none` — the box goes, the string stays. Same class of error as Phase 4's `textContent` reading the RSC flight payload. Asks for `getClientRects().length` now. |
| Phase 5: `input[type="email"]` resolved into the *closed* enquiry modal | 1 | Two email fields exist; an unscoped `.first()` found the modal's and Playwright waited 30s for a control inside `dialog:not([open])` to become visible. Scoped to `main`. Second time this run that `.first()` on a loose selector picked a hidden element — the hover sweep did the same with `header button`, which is the `nav:hidden` hamburger at 1440. |
| Phase 5: the itinerary carousel arrived at its checks already scrolled | 1 | Not a defect. The drawer's focus-escape check tabs 22 times, and **tabbing to a link inside a scroll container scrolls that container** — so the track was on its last page and the gate read "prev disabled=false" as a finding. The carousel section reloads first. A test that leaves state behind measures the previous test. |
| Phase 5: a `verify-phase3` process from an earlier session was still alive 45 minutes on | 1 | Holding port 3113 and 150 MB, with **zero chromium processes** behind it — the Phase 4 hang signature exactly. It was competing with the Phase 2 re-run and made that run look hung when it was only slow (it passed, 37 checks). Diagnosed with `ps`/`ss`/`free` rather than waited out, per the Phase 4 lesson. The lifecycle is now `scripts/lib/server.mjs`; Phase 3's own copy still carries the leak. |
| Phase 0 gate: `next build` failed — `Cannot find module '@/components/SiteFooter'` in `asilia/src/app/footer-check/page.tsx` | 1 | Root cause was not asilia but our own `tsconfig.json`: `"include": ["**/*.ts","**/*.tsx"]` swept the gitignored reference tree into type-checking. Added `asilia`/`old` to tsconfig `exclude` and eslint `globalIgnores`. Fixed on first attempt. |
| Phase 1: `renders` was `true` for every section, including ones known to be `display:none` | 1 | Own bug — the extractor un-hides disabled sections to read their copy, but computed `renders` *after* that mutation. Snapshot the render state into `window.__preUnhideRenders` before mutating. |
| Phase 1: hero reported 0 slideshow slides | 1 | Selector wrong: the background image sits on `.elementor-background-slideshow__slide__image`, a child, not on `.swiper-slide` / `.swiper-slide-inner`. Also began parsing the container's `data-settings` JSON, which carries the authoritative slide list and timings. |
| Phase 1: mobile nav probe reported `opens: false`, 2 items | 1 | `document.querySelector('.elementor-nav-menu--dropdown')` matched an inert first node — the theme emits several. The screenshot from the same run showed a real 9-item panel. Re-probed selecting the largest *visible* candidate: 390×306, 11 links. **A querySelector on a reused class is not a measurement.** |
| Phase 1: `file://` images would not load in a Playwright comparison page | 1 | `page.setContent` runs at an `about:blank` origin, which cannot load `file://`. Abandoned the contact sheet and read the PNGs directly instead. |
| Phase 2: `ChevronIcon` would not type-check inside `Record<IconKey, IconComponent>` | 1 | Not a registry problem — `SVGProps<SVGSVGElement>` already declares `direction?: string \| number` (the real SVG attribute), and narrowing it to `'left' \| 'right'` breaks assignability. Renamed the prop to `facing`. |
| Phase 2: `--color-ink-muted` rendered as `--color-ink` | 1 | Tailwind v4's `@theme` tree-shakes to referenced variables only; nothing referenced this one, so it was never emitted and `var()` fell through to the inherited colour. Changed the block to `@theme static`. **A build, a lint and a screenshot all passed while the token was absent** — caught only by asserting computed values. |
| Phase 2: gate reported 500s on the CSS chunk and every image, plus a screenshot timeout | 1 | Nothing was broken. The previous run's `next start` outlived `SIGTERM` and kept serving a page referencing chunk hashes the newer build had replaced. Added a pre-flight port check and a real wait-for-exit. The apparatus was wrong, not the subject. |
| Phase 2: three of 24 alt texts described images that do not exist | 1 | They were written from filenames. Opened all 24 files and rewrote them; `magazine.jpg` is an Italian newspaper spread, `chair.jpg` a floodplain, `6.jpg` an abstract placeholder that now ships `alt=""`. |
| Phase 3: `next build` prerender — *"Functions cannot be passed directly to Client Components"* on `/components` | 1 | `Carousel` took `items` + `getKey` + `renderItem`. Both call sites are server components and a callback cannot cross that boundary. It type-checked, linted and compiled; only prerender caught it. Rewritten to take `children` + a `CarouselItem` wrapper, which keeps the card trees on the server instead of marking both sections `'use client'`. |
| Phase 3: gold text written onto light grounds in three components | 1 | Two eyebrows and the experience numerals took `text-gold` on paper/white — 2.59:1 and 2.93:1, below even the 3:1 large-text floor. `contrast-audit.mjs` had already recorded the rule ("eyebrows on light use ink or slate") and Phase 3 broke it anyway. Fixed to slate, and the *rendered DOM* is now measured by `verify-phase3.mjs` rather than trusting the palette audit — a token audit proves the colours pair safely, not that a component reached for the right one. |
| Phase 3: `ReviewsCarousel` set a 12px label in `--color-ink-muted` | 1 | That token is documented in the audit as a **known failure** at body size (3.80:1 on paper), available for large or decorative text only. Caught by the new rendered-contrast probe, not by review. |
| Phase 3: contrast probe reported white text as 1:1 against white | 1 | Tailwind's `/85` opacity syntax computes to `oklab(… / 0.85)`, not `rgba()`. Scraping numbers out of that with a regex reads oklab components as 0–255 sRGB. Fixed by painting the computed colour into a 1×1 canvas and reading the pixel back, so the browser does the conversion whatever syntax it used. The probe also now composites the glyph's alpha over each background pixel. |
| Phase 3: the gate hung for seven minutes with no output | 1 | `scrollIntoViewIfNeeded` runs Playwright's actionability checks and waits for the element to be **stable**. The hero's Ken Burns animation is `infinite alternate`, so nothing on the page is ever stable. Replaced with a plain `scrollIntoView` in `page.evaluate`, plus `animations: 'disabled'` on the samples for determinism. |
| Phase 3: the desktop nav silently wrapped to two rows at 1440px | 1 | Nine nav items need 743px; the logo, contact strip and CTA wanted the rest and more. **Every other check passed while it was broken** — a wrapped nav still renders, still contrasts, still fits the viewport. Measured the real column demand at 1800px rather than guessing a third time, moved the full contact list to the drawer, kept the phone in the header at `wide:` only, and added a row-count assertion at 1241 / 1440 / 1800. |
| Phase 4: `fixtures.ts` says "verbatim" and is paraphrased | 1 | Caught before `home.ts` was written, by diffing the fixtures against `content.json` rather than trusting the docstring. Not merely abridged (which it disclosed) but **rewritten** — every icon-box, image-box and call-to-action body, the plan-CTA button label, the footer blurb. The invented prose is good and plausibly sized, which is exactly why three Phase 3 gates passed over it: contrast, overflow and row-count checks cannot tell carried copy from written copy. `home.ts` is built from the extraction and asserted against it string by string. |
| Phase 4: three `alt` strings were wrong in their tails | 1 | Transcribed from console output that had been truncated at 90 chars, so the tails were reconstructed from memory — "…and moored boats" became "…reaching out". Real content bug, caught by the gate. The image block is now **generated** from the Phase 2 manifest rather than typed. |
| Phase 4: the manifest check used `includes`, so it could not see an addition | 1 | `homeSrc.includes(manifestAlt)` passes when home.ts holds the manifest string *plus* an invented trailing clause — and one did (`from-serengeti.jpg`, "…breaking through cloud **behind**"). A substring test detects deletion, not addition. Rewritten to parse home.ts into fields and compare for equality. |
| Phase 4: the verbatim check failed on copy that was correct | 1 | `innerText` applies `text-transform`, and this design uppercases every button, nav item, eyebrow and the copyright line in CSS — so "Read more of us" read back as "READ MORE OF US". Four of the first run's five failures were the stylesheet, not the content. |
| Phase 4: `textContent` counted strings that never rendered | 2 | The obvious fix for the above — `document.body.textContent` — **includes the RSC flight payload** in `<script>` tags, which carries every string in the content module whether a component rendered it or not. Reported "Expert Local Guides" three times for a page that renders it once, and would have let the verbatim check pass on copy that reached the page data and never reached the page. Fixed with a `TreeWalker` that rejects `SCRIPT`/`STYLE`/`NOSCRIPT`/`TEMPLATE`. `innerText` is kept only for section order, where visual order is the subject. |
| Phase 4: "24 images render, none broken" while 7 had never loaded | 1 | The check was `complete && naturalWidth === 0` — a test for a *failed* load, which an image that has not started passes. 17 images are `loading="lazy"`; seven were still below the fold at `networkidle`, and a full-page screenshot does not trigger them, so **the reference artefact was wrong the same way** — grey rectangles where the signature mosaic should be. Now scrolls the page through before both the check and the screenshot, and asserts `naturalWidth > 0`. |
| Phase 4: the gate leaked its own server and tripped its stale-server pre-flight | 1 | `npx` spawns `next start` as a grandchild and does not forward SIGTERM, so killing the child left the port listening — the same failure Phase 2 diagnosed, from the other direction. Fixed with `detached: true`, `process.kill(-pid)` on the process group, and a poll that waits for the port to actually free. `verify-phase3.mjs` shares the latent leak and was **left alone**: its gate is green, and editing a passing gate for a defect it has not exhibited is how green gates stop meaning anything. Recorded in `findings.md`. |
| Phase 4: the Phase 3 re-run hung for 28 minutes at 0.1% CPU | 1 | Not the subject and not the script. Diagnosed rather than waited out: **zero chromium processes** were alive while the node script still held port 3113 open, so the browser had died and Playwright was awaiting a promise with no timeout on it. `free -m` showed 1.1 GB free of 7.7 GB — chromium was OOM-killed under WSL2 while `sharp` decoded full-page PNGs alongside it. Killed and re-run with nothing else competing; **PASS, 41 checks**. The reference PNG was restored from git first, because a half-finished run had already touched it. *A hang is a state to inspect, not a duration to endure — `ps` answered it in one call.* |

## Out of scope

- The remaining 22 pages and blog posts (Phase B, own spec)
- Any backend: no CMS, forms, auth, search
- Dark mode
- Pixel-perfect reproduction of the old site — we replace its design, keeping only content and colour

---

# Phase B — the About Us page (`/terra-tanganyika/`)

**Goal:** redesign the old site's About Us page onto the Phase A system —
restructured, not transcribed — with the same verification rigour the homepage
shipped behind.

Reconnaissance is already recorded in `findings.md` under "Phase B — About Us".
The headline: the page is at **`/terra-tanganyika/`** (`/about-us/` 404s), its
Elementor CSS is **`post-26.css`** (not the similarly-numbered `post-803.css`,
which styles a container this page never renders), and **six of eleven sections
are components that already exist**.

## Phase B decisions (locked — answered by the user before planning)

| # | Decision | Consequence |
|---|---|---|
| G | **Team cards ship without photographs** | All four members share one stock image of a Hadzabe tribesman under real employee names. Cards become typographic: monogram tile + name + role. `TeamMember.image` stays optional in the type, so real headshots are a content edit later, not a rebuild. |
| H | **Fix the typo and the casing; carry "2 Years of Experience" verbatim** | "your afari" → "your safari" and "Reservation manager" → "Reservation Manager". The years count is a business fact only the user knows, so it is carried and flagged. This is a **deliberate departure** from Phase A's carry-verbatim rule — the gate must assert the fixes, not the defects. |
| I | **Build for this page only** | Four of the five new components will be reusable by the other 21 pages, but nothing is generalised against pages that have not been measured. Phase 1's lesson: measuring beats assuming. |
| J | **Full gate, matching the homepage** | A `verify-phase10.mjs` in the shape of `verify-phase5.mjs`: extraction-derived string checks, rendered-DOM and pixel contrast probes, breakpoint-edge sweep, keyboard and ARIA. |

## Section map — what is reused and what is new

| # | Section | Component | Status |
|---|---|---|---|
| 0 | Header + nav drawer | `SiteHeader`, `NavDrawer` | ✅ reuse as-is |
| 1 | Page banner — "About Us" on `Image-30.jpg` | `PageBanner` | 🔨 new |
| 2 | "Welcome to Terra Tanganyika" | `MediaTextSection` | ✅ reuse as-is — Phase 7 found `cards` is already optional and the component already guards `cards?.length` |
| 3 | Vision + Mission on `Open-vehicle-safari.jpg` | `VisionMission` | 🔨 new |
| 4 | "Our Commitment to Sustainability" | `StatementSection` | 🔨 new |
| 5 | "Help me plan My next safari Adventure!" | `CtaBand` | ✅ reuse as-is — it already renders `content.image`, which is the one way this band differs from the homepage's |
| 6 | Counters ×4, overlapping § 5 | `CounterStrip` | 🔨 new — reverses homepage decision B's deferral |
| 7 | Team — eyebrow, heading, 4 members | `TeamGrid` | 🔨 new (decision G) |
| 8 | Newsletter | `NewsletterBand` | ✅ reuse as-is |
| 9 | Footer + copyright | `SiteFooter` etc. | ✅ reuse as-is |
| 10 | Enquiry popup 842 | `EnquiryModal` | ✅ reuse as-is |

## Phases

### Phase 6: About Us reconnaissance & extraction
- [x] **Parameterise the extraction pipeline first.** `extract-content.mjs`,
      `image-manifest.mjs` and `copy-assets.mjs` all hardcode
      `docs/research/terratanganyikasafaris.com/raw`. Running any of them against
      a second page **silently overwrites `content.json`**, which is the file
      `verify-phase4.mjs` derives its expected strings from at run time — the
      homepage gate would quietly start measuring About-page content. Add a
      per-page output segment; move the homepage artefacts under `raw/home/`
      and re-run `verify-phase1`/`verify-phase4` to prove nothing moved
- [x] Screenshot `/terra-tanganyika/` at 1440 / 768 / 390, full + viewport
- [x] Extract all 11 sections verbatim → `raw/about/content.json`
- [x] Image manifest — 6 references; 2 already in `public/assets/`
      (`from-serengeti.jpg`, `plane.jpg`), 4 new. Backgrounds are Elementor CSS
      backgrounds, so a markup image scan finds only 2 of 6 — read `post-26.css`
- [x] Record the counter targets (2 / 12+ / 60+ / 25+) — they render as `0` and
      animate, so the served HTML does not contain them
- [x] *(beyond the checklist)* `shotsDir()` too — `recon.mjs` names captures by
      viewport, so a second page would have overwritten the homepage's reference
      images with every filename still valid; **repaired four gates that had been
      unrunnable since `fe17e64`** (`output: "export"` makes `next start` refuse,
      and Phases 2–5 all booted one), by serving the exported `out/` in-process;
      taught the extractor to recover **authored casing** behind `text-transform`
- **Gate:** every section in the `findings.md` inventory present in
  `content.json`; homepage Phase 1 + Phase 4 gates still **PASS** after the path
  change; `npm run build` + `npm run lint` clean — **passed**.
  `verify-phase6.mjs` → **PASS, 39 checks**. All Phase A gates re-run green:
  Phase 1 **PASS**, Phase 2 **PASS** (37), Phase 3 **PASS** (41),
  Phase 4 **PASS** (20), Phase 5 **PASS** (56), contrast audit **PASS** (27).
- **Status:** ✅ complete (2026-08-06)

**Two traps found before they fired, and one already sprung.** The pipeline would
have overwritten the homepage's gate input — `verify-phase4.mjs` derives expected
strings from `content.json` *at run time*, so the homepage gate would have gone on
passing while measuring About-page content. `recon.mjs` would have done the same
to the reference screenshots. And four gates had already been silently unrunnable
for a day: a gate that cannot start looks exactly like a gate nobody ran.

**The extraction had been recording the stylesheet, not the content.** `innerText`
applies `text-transform`, so `content.json` has carried SHOUTING eyebrows since
Phase 1 — `home.ts` ships "WELCOME TO YOUR SAFARI PARTNER IN AFRICA" as *content*,
which the design then uppercases again. The extractor now captures `textSource`
when the two differ, which is what recovers `Reservation manager` for decision H.
The homepage's own copy is **not** fixed here — see "Phase B open items".

### Phase 7: Types, content and assets
- [x] Extend `src/types/content.ts` — `PageBannerContent`, `VisionMissionContent`
      (+ `VisionMissionPanel`), `StatementContent`, `TeamContent`/`TeamMember`
      with **optional** `image`, and `AboutPageContent`. `CounterItem` was
      already typed in Phase 2 and is finally used; its docstring, which said
      "Elementor template defaults", was corrected
- [x] The 4 new images were already copied by Phase 6 (`copy-assets --page=about`,
      alt written from having opened each one). Phase 7 asserts them instead:
      declared dimensions match the manifest **and** the file's own header
- [x] Write `src/content/about.ts` from `raw/about/content.json` — literals
      **generated** from the extraction, not retyped (Phase 4 shipped three alt
      strings transcribed from truncated console output)
- [x] ⚠ **Vision and Mission are reversed in the DOM** — confirmed against the
      reference screenshot, not just the CSS. `panels` is stored in **visual**
      order (Vision, Mission) and the component owns the reversal; the gate
      asserts both that and that the extraction is still Mission-first
- [x] Apply decision H: "afari" → "safari", "Reservation manager" →
      "Reservation Manager"; "2 Years of Experience" carried and pinned
- [x] *(beyond the checklist)* the module is **loaded**, not regex-parsed —
      `ts.transpileModule` into a temp dir, so the gate compares real values;
      an invented-copy net covering every exported string against the extraction
      with an explicit `ADDED` allowlist; authored casing (`textSource`) used
      throughout, so this page does not repeat the homepage's all-caps defect;
      the "chrome is shared" claim measured against the **About** extraction
- **Gate:** `about.ts` matches the extraction character for character except at
  the decision-H edits, which are asserted as **changed** — and the live site's
  defects asserted as still present, so a later "correction" to the source of
  truth fails too. Every image decodes at its declared dimensions. Build + lint
  clean. `verify-phase7.mjs` → **PASS, 43 checks**, and **negative-tested with
  seven mutations**, each caught by the check written for it and usually by a
  second. All prior gates re-run green: Phase 1 **PASS**, Phase 2 **PASS** (37),
  Phase 3 **PASS** (41), Phase 4 **PASS** (20), Phase 5 **PASS** (56), Phase 6
  **PASS** (39), contrast audit **PASS** (27)
- **Status:** ✅ complete (2026-08-06)

**The gate passed 43/43 on its first run and was still wrong.** Its invented-copy
walker reported 23 strings where the module holds 26: `body` is `string[]`, the
array branch handed each paragraph back as a bare string, and a bare string
matches none of the walker's cases, so it fell out silently. The three lost
strings were **the three longest paragraphs on the page** — precisely the shape
of copy the `fixtures.ts` finding was about. Nothing failed, because a walker
that returns too few items still returns items. Caught by reconciling the number
the gate printed against the number the content holds. *A count nothing compares
against is not a measurement.*

**Two sections the plan expected to need component work do not.** § 2's
"optional-cards variant" already exists — `cards` is optional and
`MediaTextSection` guards `cards?.length` — and `CtaBand` already renders a
background image, which is the only way the About CTA band differs from the
homepage's. Verified again in Phase 9 against the rendered page; "the prop
exists" is not "the section looks right".

### Phase 8: Five new components
- [x] `PageBanner` — title over a full-bleed photograph, scrim **solved for**:
      the floor is set by the 12px nav sitting on it through the transparent
      header (0.51), not by its own large h1 (0.32). Ships at 0.60, matching
      `HeroSlider`
- [x] `VisionMission` — two 50% columns on photography. The original's
      `row-reverse` is **not reproduced**: `about.ts` is in visual order, so
      reading order and visual order agree, which is what the original broke.
      Flat derived scrim + the original's edge-weighted radial on top
- [x] `StatementSection` — centred heading + a `65ch` measure
- [x] `CounterStrip` — 4-up → 2-up, `-4em` / `-1em` overlap, first cell inverted,
      count-up on scroll with `prefers-reduced-motion` honoured. The margin is on
      the **section**, not the grid: on the grid it collapses out and drags the
      section's ground up over the photograph with it
- [x] `TeamGrid` + `TeamCard` — monogram tile, name, role (decision G)
- [x] All five in `/components` — **rendering `src/content/about.ts`, not
      fixtures**. Stronger than "write them verbatim this time": a fixture that
      *is* the content cannot drift from it
- [x] *(beyond the checklist)* `scripts/derive-scrim.mjs`, which solves each
      scrim by replicating the pixel probe's own statistic; `measureOverMedia`
      now returns the runs it sampled, so a caller can assert its copy was
      measured rather than trusting a failure count of zero
- **Gate:** `npm run build` + `npm run lint` clean — **passed**.
  `verify-phase8.mjs` → **PASS, 40 checks**, and **negative-tested with eight
  mutations** in two batches, each caught by the check written for it and most by
  a second. All prior gates re-run green after the shared-probe change: Phase 1
  **PASS**, Phase 2 **PASS** (37), Phase 3 **PASS** (41), Phase 4 **PASS** (20),
  Phase 5 **PASS** (56), Phase 6 **PASS** (39), Phase 7 **PASS** (43), contrast
  audit **PASS** (27)
- **Status:** ✅ complete (2026-08-06)

**Three defects the gate could not see until it was told to look.** The monogram
sat on a gradient, which `CONTRAST_PROBE` skips and `measureOverMedia` never
reached — measured by neither probe, exactly like Phase 5's nav. Display type set
in a `<p>` renders Bodoni's thin cut, because the `opsz 11` calibration is bound
to `h1..h4`; a build, a lint, both probes and 39 green checks all passed while the
face was wrong. And the check written to catch *that* reported `0 runs` and
failed — the family is `displaySerif`, not the custom-property name — which only
surfaced because the check carries a floor. **A count nothing compares against is
not a measurement**, three times in one session.

### Phase 9: Page assembly
- [x] Create the route. **Kept the slug `/terra-tanganyika`** so inbound links
      and search results survive the replacement; the nav label stays "About Us",
      matching the live site's own label/slug mismatch. Flagged for the user —
      reversible in one line if they would rather have `/about`
- [x] Assemble the body sections in live-site order; **no strings in the route
      file**. **Eight, not the nine this checklist said** — the ninth in the
      section map is the footer, which is chrome. Same off-by-one Phase 4
      restated, from the same cause: counting a section map, not `main`
- [x] Wire the nav: already correct from Phase 4 — "ABOUT US" ships `href: null`,
      which `SiteHeader` and `NavDrawer` both render as a **disclosure**, and its
      two children are the extraction's. `/faqs/` still does not exist and is now
      *pinned* as a known-missing destination rather than tolerated
- [x] ⚠ *(beyond the checklist, and the reason the phase existed)* **every
      internal link ends in a slash and the export did not answer that form.**
      `/terra-tanganyika` returned 200 and `/terra-tanganyika/` — the only form
      the nav, the hero CTA and every indexed result use — returned **404**.
      Fixed with `trailingSlash: true`
- **Gate:** `verify-phase9.mjs` deriving expected strings from
  `raw/about/content.json` at run time, so the gate cannot drift from the
  extraction; all images loaded (`naturalWidth > 0` after scrolling the page
  through — "not broken" is not "loaded"); zero third-party requests — **passed**.
  `verify-phase9.mjs` → **PASS, 32 checks**, and **negative-tested with eight
  mutations**, each caught by the check written for it and most by a second. All
  prior gates re-run green: Phase 1 **PASS**, Phase 2 **PASS** (37), Phase 3
  **PASS** (41), Phase 4 **PASS** (20), Phase 5 **PASS** (56), Phase 6 **PASS**
  (39), Phase 7 **PASS** (43), Phase 8 **PASS** (40), contrast audit **PASS** (27).
  Build + lint clean
- **Status:** ✅ complete (2026-08-06)

**Two defects, and the second was the gate's expectation rather than the page.**
Every link in the build ends in a slash, because the live site is WordPress and
the extraction was carried verbatim — and `output: "export"` with `trailingSlash`
off writes flat `.html` files, so the one URL that finally had a destination
404'd. **Phase 4 could not have caught it and did not fail to**: all 35 of its
hrefs pointed at pages that did not exist, so "the href is correct" and "the link
works" were the same claim. This is the first build where they could disagree.

And the gate's first run demanded "Remarkable Safari Territory" on the page. The
page was right: that heading sits inside `6c305a06`, a container hidden at every
breakpoint, and the mark's own raster carries the line. The extraction cannot say
so — `renders` is per top-level section, and the extractor un-hides containers to
read them — so a hidden container nested in a rendering one looks exactly like
content. **`verify-phase4.mjs` has the same blind spot and passes by
coincidence**, because `HeroSlider` happens to render an identical string.

### Phase 10: QA
- [x] Responsive sweep at **breakpoint edges**, `n-1` and `n` — 390 · 540/541 ·
      768/769 · 1024 · 1240/1241 · 1440 · 1799/1800. A breakpoint that fires at
      the wrong width is invisible to a sweep that samples band middles
- [x] Keyboard + ARIA; heading hierarchy and landmarks on the assembled document
      (Phase 5 found a skipped level that lived in neither component)
- [x] Contrast re-audit on the **real page with the real copy** — Phase 5's
      mosaic failure happened because the scrim was tuned against shorter
      fixture copy
- [x] Counter animation under `prefers-reduced-motion`
- [x] *(beyond the checklist)* **the current page is marked as such**, in both
      nav surfaces — the first build where the question could be asked, since
      until this page shipped there was one page and "which of these is the one
      you are on" had no answer to get wrong. White underline in the header,
      gold in the drawer; the difference is the ground, not the taste
- [x] *(beyond the checklist)* **`cn()` had been deleting font sizes since
      Phase 3** — `tailwind-merge` read `text-h3` as a colour and dropped it in
      favour of `text-white`. Four call sites, both pages. Found by a contrast
      check, because gold's legality depends on the size it never had
- [x] *(user request, mid-phase)* **the header's ABOUT US dropdown**, which the
      original has and this build had replaced with a chevron and nothing.
      Rebuilt state-driven rather than `:hover`, so `aria-expanded` is true when
      the panel is
- **Gate:** `npm run build` + `npm run lint` clean — **passed**.
  `verify-phase10.mjs` → **PASS, 69 checks**, and **negative-tested with six
  mutations** in two batches, each caught by the check written for it and four
  by two or more. All prior gates re-run green: Phase 1 **PASS**, Phase 2
  **PASS** (37), Phase 3 **PASS** (41), Phase 4 **PASS** (20), Phase 5 **PASS**
  (56), Phase 6 **PASS** (39), Phase 7 **PASS** (43), Phase 8 **PASS** (40),
  Phase 9 **PASS** (32), contrast audit **PASS** (27)
- **Status:** ✅ complete (2026-08-06)

**The mutations, and what caught each.** Two of them found gate defects rather
than confirming gate strength, which is the point of running them at all.

| Mutation | Caught by |
|---|---|
| `'h3'` dropped from the scale `cn()` knows | the source coupling **and** all 11 drawer items at 16px |
| The header dropdown opens on focus again | focus-does-not-open, Tab-lands-on-first-child, **and** Escape-stays-closed |
| The drawer's current item coloured like its siblings | *nothing, first time* — the distinguishability check took `current[0]` document-wide and the header's marked link now comes first, so a drawer check had quietly become a header check. Rewritten to assert **every** marked link against its own siblings and to require both surfaces; the drawer's gold floor was matching any gold on the page and now names the current label. Then caught by both |
| The dropdown's children in the wrong order | the extraction-derived children **and** Tab-lands-on-first-child |
| `text-h2-sm` dropped, `tablet:text-h2` kept | counters at **390 only** — 1440 stayed green, which is the whole reason that check runs at two widths |
| The dropdown panel never hides | starts-closed, closes-on-pointer-leave **and** Escape-stays-closed |

**Phase 10 found four defects, and three were invisible to every earlier gate.**
`cn()` had been deleting font sizes since Phase 3 on both pages; neither nav
surface marked the current page; the header had no dropdown at all where the
original has one; and the first dropdown reopened itself on Escape. The first was
found by a **contrast** check, because gold's legality depends on a size the text
never had — and the size was wrong in a way that always looks deliberate.

**Four subjects here are new rather than a re-run of Phase 5 on a second URL.**
Phase 5 measured the homepage's components; three of this page's five have never
been measured in an assembled document, and two grounds are new:

| Subject | Why Phase 5 and Phase 9 could not have covered it |
|---|---|
| The nav's nine 12px labels over `image-30.jpg` | The header is transparent and `data-over-media`; Phase 5 measured it over the **hero's four slides**. This is a different photograph, and `PageBanner`'s own docblock says its scrim floor is set by *this* text, not by its `h1` |
| `CtaBand` over `vehicle-with-elephants.jpg` | The homepage's CTA band has **no image** — `rgba(0,0,0,0)` under the scrim. Its slate/65 was set in Phase 3 for a flat ground, and `derive-scrim.mjs` covers the banner and the Vision/Mission band only |
| The counter count-up, reduced motion, and the `IntersectionObserver` | `CounterStrip` is the only client component Phase B added. Phase 8 measured it on the gallery route, where the strip is in view on load |
| Breakpoint **edges** on this page's own reflow | § 2 is `split` (two columns from `tablet:`) where the homepage's § 3 is `stacked`; the team grid is 1→2→4 and the counters 2→4. None of that shape exists on `/` |

## Phase B open items for the user

| Item | Default if unanswered |
|---|---|
| "2 Years of Experience" dates the business and will be wrong within months | Carried verbatim per decision H |
| Four real headshots for the team section | Monogram tiles ship (decision G) |
| Route slug `/terra-tanganyika` vs `/about` | Slug preserved for SEO continuity — and the trailing slash with it, so the URLs served are the URLs the old site served |
| **Eight nav destinations 404** — `/wildlife/`, `/mt-trekking/`, `/zanzibar/`, `/cultural/`, `/articles/`, `/gallery/`, `/contacts/`, `/faqs/`. Expected until those pages are built, and now pinned by the Phase 9 gate so a *new* dead link fails rather than joining them quietly. `/contacts/` is the one a visitor is most likely to reach, because the About CTA button points at it | Left dead; each resolves when its page lands |
| **The homepage's eyebrows ship as all-caps content** ("WELCOME TO YOUR SAFARI PARTNER IN AFRICA"), which the CSS then uppercases again. Screen readers may spell out all-caps runs. Fixing it means re-extracting the homepage and rewriting `home.ts` — a Phase A change with its own gate run | Left as-is; Phase B does not touch homepage copy |
| "About Us" nav parent — link or disclosure? `/faqs/` does not exist yet | Disclosure; FAQs added when the page exists |

## Phase B operating notes

- **Run gates one at a time on this machine.** Phase 4 lost 28 minutes to a
  chromium OOM under WSL2 while `sharp` decoded full-page PNGs alongside it.
  1.1 GB free of 7.7 GB. A hang is a state to inspect with `ps`/`free`, not a
  duration to endure
- `verify-phase3.mjs` still carries the server leak Phase 4 fixed elsewhere.
  It is green and stays untouched — editing a passing gate for a defect it has
  not exhibited is how green gates stop meaning anything
- **`about.ts` imports its chrome from `home.ts`, and the direction is wrong.**
  The right shape is a `site.ts` both pages import. It was not done in Phase 7
  because `verify-phase4.mjs` parses `home.ts` **as text** to compare its image
  block against the Phase 2 manifest, guarded only by `declared.size > 0` —
  moving entries out would leave that gate green while shrinking what it covers.
  Do the refactor and the gate change together, when page three lands
- **Phase 8 needs both container ids per section.** The extraction indexes
  top-level `.e-con.e-parent`; `findings.md`'s inventory lists the inner ones.
  The section background is on the outer container and the flex/padding rules on
  the inner one, so a `post-26.css` lookup by one id gets half the styling
- **Phase 9's gate cannot identify the page by the Welcome copy** — that heading
  and paragraph are byte-identical on both pages. Use the banner `h1`, the
  counters or the team block. *(Done: identity is the banner `h1` plus the
  absence of the homepage's five own sections. It earned its keep immediately —
  when a mutation 404'd the page, it reported `h1 = "404"` before anything else
  had a chance to misread the error page as content.)*
- **`trailingSlash: true` is load-bearing, not cosmetic.** Every href in the
  build ends in a slash. Turning it off returns the site to the state where
  `/terra-tanganyika/` 404s and `/terra-tanganyika` does not — and the homepage
  keeps working either way, so the config looks harmless right up until a second
  page is linked
- **The extraction's `renders` flag is per top-level section only.** A container
  hidden at all three breakpoints *inside* a rendering one is indistinguishable
  from content, because the extractor un-hides containers to read them. Any page
  three gate should derive the hidden set from `dom.html` the way
  `verify-phase9.mjs` does, rather than inheriting Phase 4's assumption

---

# Phase C — the FAQs page (`/faqs/`)

**Goal:** redesign the old site's FAQs page onto the Phase A/B system —
restructured, not transcribed — with the same verification rigour the first two
pages shipped behind.

Reconnaissance is already recorded in `findings.md` under "Phase C — FAQs". The
headline: **four of the six sections already exist**, `PageBanner` needs one
optional field, and the whole phase turns on **one** new component whose content
shape nothing in this build can currently express.

Three things this page has that neither prior page did:

| New here | Consequence |
|---|---|
| **Rich-text bodies** — `p`, `ul`/`li`, `strong`, one `h4` | Every content type so far is `string` or `string[]`. Decision K adds a typed block model rather than an HTML blob, so the verbatim gate keeps working |
| **A third-party widget contract** — `elementskit-accordion.default` | Not Elementor stock. `extract-content.mjs` has no handler, and every Elementor-accordion selector reports **0 items** on a page with 16 |
| **A disclosure pattern repeated 16 times** | The build's other two disclosures (nav drawer, header dropdown) are singletons. Phase 15's keyboard/ARIA sweep is the largest it has been |

## Phase C decisions (locked — answered by the user before planning)

| # | Decision | Consequence |
|---|---|---|
| K | **Answers are a typed block model**, not sanitised HTML | `Run = string \| {bold}`; `AnswerBlock = {kind:'p',runs} \| {kind:'ul',items} \| {kind:'h4',text}`. No `dangerouslySetInnerHTML` anywhere, and every string stays comparable to the extraction character for character — which is the only reason Phases 4/7/9's verbatim gates work |
| L | **Strip the "1. "…"16. " prefixes; the component renders the index** | The numbering is authored *into* the copy on the live site, which hard-codes both the order and the column split. A **deliberate departure** from carry-verbatim, like decision H: the gate asserts the strip happened **and** that the extraction still has the digits |
| M | **Single column, centred measure** | One list of 16 at every width. Reading order is 1→16 throughout, opening a panel never reflows a neighbour, and long answers get a readable line length. Departs from the original's 1–8 / 9–16 two-column split |
| N | **Multiple panels open, all closed on load** | A visitor comparing the packing and visa answers keeps both open; a closed list shows all 16 questions at once, which is what an FAQ index is for. Departs from the original's single-open-per-column with item 1 pre-expanded |

### Applied by precedent, not asked — but flagged

| Item | Call | Precedent |
|---|---|---|
| "Safari Questions that we mostly **reeceive**" | **fixed** → "receive" | Decision F/H: fix mechanical, carry editorial. A straight misspelling is not a wording choice |
| The **empty `<h4>`** rendering in § 2 | **dropped** | Broken markup, not content. An empty heading is a dead outline entry for a screen reader |
| The toggler is `<a href="#collapse-…">` with no `role` | **`<button>`** | Same call as Phase 5's drawer and Phase 10's dropdown. A link navigates a hash and pushes history; this control does neither |
| "FAQ’s" as the nav label vs "FAQs" in the page's own `h1` | **left alone**, listed as an open item | Cross-page: it is derived from the extraction and pinned by the Phase 4, 9 **and** 10 gates. Editing it is a Phase A change with a Phase A gate run behind it |

## Section map — what is reused, what is extended, what is new

| # | eid | Section | Component | Status |
|---|---|---|---|---|
| 0 | `2b949343` | Header + nav drawer | `SiteHeader`, `NavDrawer` | ✅ reuse as-is |
| 1 | `27e60c87` | Banner — "FAQs" / "Safari related Questions" on `Cheetar-from-Serengeti.jpg` | `PageBanner` | ⚠ **+ optional subtitle** |
| 2 | `51401d0a` | Heading + the 16 questions | `FaqAccordion` + `AnswerBody` | 🔨 new |
| 3 | `5d1c0cd` | "Help me plan My next safari Adventure!" on **`Mkomazi-rhino-2.jpg`** (Phase 11 correction — `plane-scaled.jpg` is the *newsletter* band's, on child container `73b6ffbc`) | `CtaBand` | ✅ reuse as-is — it already renders `content.image` |
| 4 | `7df635` | Newsletter | `NewsletterBand` | ✅ reuse as-is |
| 5 | `a053b` | Footer + copyright | `SiteFooter` etc. | ✅ reuse as-is |
| — | popup `842` | Enquiry modal | `EnquiryModal` | ✅ reuse as-is |

**The banner's subtitle is decision I working, not a reversal of it.** Phase 7
gave `PageBannerContent` no eyebrow, CTA or slideshow "because the original has
none" — for the page it had measured. This page has a subtitle, so the type gains
an optional one, measured.

## Phases

### Phase 11: FAQs reconnaissance & extraction
- [x] Register `faqs` in `PAGES` (`scripts/lib/paths.mjs`). The per-page
      namespacing Phase 6 built means this is the whole of the path work — but
      **verify it** rather than assume, since Phase 6's finding was that a second
      page silently overwrote the first's gate input
- [x] Screenshot `/faqs/` at 1440 / 768 / 390, full + viewport
- [x] **Teach `extract-content.mjs` the `elementskit-accordion.default` widget.**
      It has no handler today, so it falls through to raw text — and the Phase 1
      gate's "zero unhandled widgets" check is what will say so. The class
      contract is `.elementskit-card` → `.elementskit-card-header` →
      `a.ekit-accordion--toggler` → `span.ekit-accordion-title`, panel in
      `.elementskit-card-body`
- [x] Extract the answer bodies **into decision K's block model** — parse
      `p`/`ul`/`li`/`strong`/`h4` into `AnswerBlock[]` at extraction time, so the
      content module and the gate share one shape. Any tag outside that set must
      **fail loudly**, not be dropped: a parser that silently ignores markup is
      Phase 7's walker-with-a-hole again
- [x] Record the numbering **as extracted** (`"1. What is…"`), so decision L's
      strip can be asserted in both directions in Phase 12
- [x] Image manifest — **2 references, both Elementor CSS backgrounds**, so a
      markup scan finds neither. Read `post-28.css`. `Cheetar-from-Serengeti.jpg`
      is new; `plane-scaled.jpg` needs checking against the `plane.jpg` already
      in `public/assets/` — the names differ by WordPress's `-scaled` derivative
      and the byte counts differ, so "we already have it" is a claim to test
- [x] Alt text written from **having opened each image**, per the Phase 2 rule
- **Gate:** every section in the `findings.md` inventory present in
  `raw/faqs/content.json`; **16 questions and 16 answers**, with the block
  parser's tag coverage asserted against the source markup rather than assumed;
  zero unhandled widget types; the homepage **and** About gates still PASS after
  the paths change; `npm run build` + `npm run lint` clean
- **Status:** ✅ complete (2026-08-07) — gate PASS, 52 checks

### Phase 12: Types, content, assets — and the `site.ts` refactor that is now due
- [x] Extend `src/types/content.ts` — `Run`, `AnswerBlock`, `FaqItem`,
      `FaqContent`, `FaqPageContent`; `PageBannerContent.subtitle?`
- [x] Write `src/content/faqs.ts` **generated from the extraction, not retyped**
      — the Phase 4 lesson (three alt strings transcribed from truncated console
      output) and the Phase 7 method (`ts.transpileModule`, then compare real
      values, never regex the file)
- [x] Apply decision L: prefixes stripped, asserted **in both directions** — ours
      without the digits, the extraction still with them
- [x] ⚠ **Do the `home.ts` → `site.ts` chrome extraction here, with its gate
      change, in one step.** The Phase B operating note defers it to "when page
      three lands"; this is page three. `about.ts` already imports its chrome
      from `home.ts`, and a third page doing the same makes the wrong direction
      permanent. It is blocked on `verify-phase4.mjs`, which parses `home.ts`
      **as text** to check its image block against the Phase 2 manifest, guarded
      only by `declared.size > 0` — so moving entries out would leave that gate
      green while shrinking what it covers. **Move the entries and re-point the
      gate in the same commit, and prove it by mutation**, not by a green re-run
- [x] Assert the 2 images decode at their declared dimensions, on disk and in
      the manifest
- **Gate:** `faqs.ts` matches the extraction character for character except at
  the decision-L strip and the "reeceive" fix, which are asserted as **changed**
  — and the live site's defects asserted as still present in the extraction, so
  a later "correction" to the source of truth fails too. An invented-copy net
  over **every** exported string, including inside `AnswerBlock` runs and list
  items, with an explicit allowlist. The net's own count reconciled against a
  hand count of the module — *a count nothing compares against is not a
  measurement*, and Phase 7's hole was exactly a nested-array branch. Every
  prior gate re-run green after the `site.ts` move
- **Status:** ✅ complete (2026-08-21) — gate PASS, 35 checks; negative-tested
  with eight mutations, two of them against the extraction

### Phase 13: `FaqAccordion`, `AnswerBody`, and the banner subtitle
- [x] `AnswerBody` — renders `AnswerBlock[]`. No `dangerouslySetInnerHTML`
      (decision K). `h4` inside an answer becomes the correct level for its
      position in the assembled document, not a literal `h4`
- [x] `FaqAccordion` — 16 disclosures, decision M (single column, centred
      measure) and decision N (multiple open, all closed on load). `<button>` per
      the precedent table, `aria-expanded` + `aria-controls`, each question a
      real heading so the 16 are an outline rather than 16 links. Panel height
      animated, and **`prefers-reduced-motion` honoured** — the same requirement
      that produced Phase 5's hero pause control and Phase 8's counter guard
- [x] `PageBanner` gains the optional subtitle. **The existing `PageBanner` gate
      checks must still pass unchanged** — About passes no subtitle, so the
      addition has to be inert there
- [x] ⚠ **Derive this banner's scrim; do not copy About's.** The photograph is
      different. Its floor is set by the transparent header's nine 12px nav
      labels sitting on it, not by its own large `h1` — the Phase 8 finding
      exactly. The original ships `#242B30` (Terra's own slate) at **opacity
      0.3**, and About's *derived* floor for the same constraint was 0.51, so the
      original is expected to fail. Run `scripts/derive-scrim.mjs`
- [x] Render all of it in `/components` **off `src/content/faqs.ts`, not
      fixtures** — the Phase 8 rule: a fixture that *is* the content cannot drift
      from it
- **Gate:** build + lint clean; the accordion's ARIA, keyboard operation and
  reduced-motion behaviour measured on the gallery route; both contrast probes
  reporting **the runs they sampled**, so an element measured by neither fails
  rather than passes — Phase 5's nav and Phase 8's monogram were both found that
  way; the display-face check (`opsz`) on any display type set outside `h1..h4`.
  Negative-tested with mutations, not trusted once
- **Status:** ✅ complete (2026-08-21) — gate PASS, 42 checks; negative-tested
  with eight mutations. Two unplanned fixes landed here and are recorded in
  `findings.md`: the shared DOM contrast probe was skipping every `/opacity`
  colour in the build, and `CtaBand`'s scrim was raised 65% → 72% for margin

### Phase 14: Page assembly
- [x] `src/app/faqs/page.tsx` — four body sections in live-site order, **no
      strings in the route file**
- [x] ⚠ **Un-pin `/faqs/` in `verify-phase9.mjs` and `verify-phase10.mjs`.** Both
      gates currently assert it as a *known-missing* destination. That pin is the
      mechanism working: a destination that starts resolving has to be a
      deliberate edit. Expect the About gates to **fail first** and be corrected,
      which is the intended sequence, not a regression
- [x] Verify `/faqs/` answers **with the trailing slash** — Phase 9's 404 came
      from exactly this and `trailingSlash: true` is load-bearing
- **Gate:** `verify-phase14.mjs` deriving expected strings from
  `raw/faqs/content.json` at run time; page identity asserted on something this
  page alone has (the banner `h1` is "FAQs" — note the CTA band, newsletter and
  footer copy are shared, and `7df635`/`a053b` are the *same eids* as the
  homepage's); the hidden-container set derived from `dom.html` at run time per
  the Phase 9 operating note, not inherited; all images loaded
  (`naturalWidth > 0` **after** scrolling the page through); every internal link
  resolved with the remaining not-yet-built set still pinned; zero third-party
  requests. Negative-tested with mutations
- **Status:** ✅ complete (2026-08-21) — gate PASS, 22 checks; negative-tested
  with five mutations. Correction: only `verify-phase9.mjs` pinned `/faqs/`;
  `verify-phase10.mjs` has no link check. The pin itself was a tautology and
  was fixed here — see `findings.md`

### Phase 15: QA
- [x] Responsive sweep at **breakpoint edges**, `n-1` and `n` — 390 · 540/541 ·
      768/769 · 1024 · 1240/1241 · 1440 · 1799/1800
- [x] Keyboard + ARIA on the assembled document. **This is the phase's real
      subject**: 16 disclosures is the largest interactive surface the build has
      shipped, and the other two disclosures are singletons. Tab order through
      16 collapsed and 16 expanded, Enter/Space on every one, focus never lost
      when a panel closes above the scroll position
- [x] Heading hierarchy on the assembled document — 16 question headings plus
      whatever level an in-answer `h4` resolves to. Phase 5 found a skipped level
      that lived in **neither** component
- [x] Contrast re-audit on the **real page with the real copy**. Phase 5's mosaic
      failed because its scrim was tuned against shorter fixture copy
- [x] Panel animation under `prefers-reduced-motion`
- [x] Long-answer behaviour: expand all 16 and check nothing overflows or
      collapses the measure at 390
- **Gate:** `verify-phase15.mjs` in the shape of `verify-phase5.mjs` and
  `verify-phase10.mjs`. All prior gates re-run green. Negative-tested with
  mutations. Build + lint clean
- **Status:** ✅ complete (2026-08-21) — gate PASS, 42 checks; negative-tested
  with five mutations

## Phase C operating notes — read before starting a phase

- **Run gates one at a time on this machine.** Unchanged from Phase B: chromium
  is OOM-killed under WSL2 when `sharp` decodes full-page PNGs alongside it. A
  hang is a state to inspect with `ps`/`ss`/`free`, not a duration to endure
- **The two accordion widgets are two Elementor widgets, not one.** `3b7f0f7`
  holds 1–8 and `42040feb` holds 9–16. Decision M merges them into one list, so
  the extraction must preserve **source order across both** or the questions
  interleave
- **Every selector that works on an Elementor accordion reports zero here.** A
  first probe using `.elementor-tab-title` / `details` / `[role="tab"]` returned
  **0 items on a page with 16** — and a count of zero prints as cleanly as any
  other number. Any check touching the accordion needs a floor on it
- **The extraction's `renders` flag is per top-level section only** — a container
  hidden at all three breakpoints *inside* a rendering one is indistinguishable
  from content. Derive the hidden set from `dom.html` at run time, as
  `verify-phase9.mjs` does
- **`trailingSlash: true` is load-bearing.** `/faq/` and `/faqs` both 301 to
  `/faqs/` on the live site, so the canonical form is the one the build emits —
  but only while that config stays on
- **`verify-phase3.mjs` still carries the server leak Phase 4 fixed elsewhere.**
  Green, and it stays untouched

## Phase C open items for the user

| Item | Default if unanswered |
|---|---|
| **"FAQ’s" vs "FAQs"** — the nav label carries a grocer's apostrophe the page's own `h1` does not. Fixing it is a Phase A edit: it is derived from the extraction and pinned by the Phase 4, 9 and 10 gates | Carried; the `h1` says "FAQs" and the nav says "FAQ’s", as the live site does |
| **`FAQPage` JSON-LD structured data.** The block model makes it nearly free, and an FAQ page is the one page type where it demonstrably changes search results. The original has none, and decision I says build for the page measured | Not built |
| **Six nav destinations still 404** — `/wildlife/`, `/mt-trekking/`, `/zanzibar/`, `/cultural/`, `/articles/`, `/gallery/`, `/contacts/`. `/faqs/` leaves the list this phase. `/contacts/` remains the one a visitor is most likely to reach | Left dead; each resolves when its page lands |
| Carried over from Phase B: the "2 Years of Experience" figure, four real team headshots, the `/terra-tanganyika` slug, and the homepage's all-caps eyebrows | Unchanged |
