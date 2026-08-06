# Progress Log — Terra Tanganyika rebuild

## Session — 2026-08-04 · Phase 5: QA

**Status: complete.** Build clean, lint clean, `verify-phase5.mjs` PASS at 56
checks. Phases 1–4 and the palette audit re-run and still green.

### Headline: everything that broke was a join, not a part

Phase 5's premise was that the first four phases each measured what they built
and nobody measured the joins. That turned out to be exactly right — **all eight
defects were page-level properties no component-level gate could have seen:**

- The nav drawer had looked modal since Phase 3 and behaved like a sidebar. It
  dims the page and locks body scroll, and had no `role`, no `aria-modal`, no
  accessible name, and no focus management at all. The gate tabbed 22 times from
  inside it and walked out onto the itinerary card links **behind the dimmer** —
  reachable, invisible, and inescapable without a mouse. `EnquiryModal` has none
  of these problems because it is a native `<dialog>`; that contrast is the whole
  finding.
- The hero autoplays four photographs on a 5000ms cycle under a fixed block of
  copy, with no way to stop it. That is WCAG 2.2.2 at Level A. The live site has
  the same defect and offers nothing, so the pause control is a deliberate
  improvement on the source rather than a reproduction of it.
- The trust strip's `h3` followed the hero's `h1`. Neither component contains the
  skip; only the assembled document does.
- The hero eyebrow failed contrast on **2 of the 4** background slides. Phase 3
  measured one of four and passed.
- The signature mosaic failed contrast on the real copy. Phase 3 measured it
  against `fixtures.ts` — paraphrased and *shorter*, so the text sat lower in the
  gradient. The Phase 4 fixtures finding, arriving from a second direction.

### What was built

| File | What |
|---|---|
| `scripts/verify-phase5.mjs` | The gate — 56 checks |
| `scripts/lib/contrast-probe.mjs` | Both contrast probes, extracted from Phase 3 |
| `scripts/lib/server.mjs` | The `next start` lifecycle, extracted from Phase 4 |

Changed: `NavDrawer` (dialog semantics + focus management), `HeroSlider` (pause
control, reduced motion, scrim 45%→60%), `SignatureMosaic` (scrim ramp),
`TrustLogoStrip` (`h2` at `text-h3`), `SiteHeader` (nav marked `data-over-media`),
`icons.tsx` (`PauseIcon`, `PlayIcon`), `verify-phase3.mjs` (imports the probes).

### Two engineering calls worth recording

**The probes were extracted rather than re-implemented.** Phase 5 needed the same
two contrast measurements against `/` that Phase 3 makes against `/components`.
Writing them again would have re-implemented the two bugs Phase 3 paid for — an
`oklab()` parse that reported white-on-white as 1:1, and an unalpha'd glyph
colour. Same precedent as Phase 2's image-header parser, and Phase 3 was re-run
to prove the extraction cost nothing (still 41 checks).

**The gate locates everything through the accessible interface** — `aria-label`,
`role`, `aria-roledescription` — not through `data-testid`. No markup exists
solely to be tested, and a gate that finds a control the way a screen reader does
fails when the control stops being findable that way. The one exception is
`data-over-media`, which is not a test hook but a declaration that a subtree has
no CSS ground to measure.

### The apparatus was wrong four more times

The pattern from every previous phase held: each produced a *confident wrong
answer*, not an error.

1. **`main h2` measured the wrong h2** — Phase 5's own heading fix made the trust
   strip the first `h2` in `main`, held at `text-h3`, so the ladder check read
   24px at all eleven widths and reported the whole type scale broken. A gate
   broken by the fix it asked for.
2. **`textContent` found the header phone at 390px.** `hidden` is `display:
   none`: the box goes, the string stays. Same class of error as Phase 4's
   `textContent` reading the RSC flight payload.
3. **`.first()` twice resolved to a hidden element** — `header button` is the
   `nav:hidden` hamburger at 1440, and `input[type="email"]` is the *closed*
   enquiry modal's field. Playwright waited 30s for each.
4. **The carousel arrived at its own checks already scrolled.** Tabbing to a link
   inside a scroll container scrolls that container, so the drawer's 22-tab
   focus-escape check left the itinerary track on its last page. A test that
   leaves state behind measures the previous test.

And the DOM contrast probe reported the nav at 1.13:1 nine times — a real
measurement of a pairing that never appears on screen, because it walked past the
transparent header to `body` while the links sit on a photograph. Fixing it
needed `a` in the pixel probe's run selector (a nav item's text belongs to the
`a`, so with `li` alone the nav was measured by **neither** probe) and a skip for
runs with an opaque background (every CTA is `bg-gold`; hiding one to sample
behind it measures ink against a sky).

### One diagnosis, not a wait

The Phase 2 re-run looked hung past 600s. `ps` found a **`verify-phase3` process
from an earlier session still alive 45 minutes on**, holding port 3113 and 150 MB
with zero chromium behind it — the Phase 4 hang signature exactly. It was
competing for memory. Killed; Phase 2 had in fact already passed at 37 checks.
`ps`/`ss`/`free` answered it in one call, per the Phase 4 lesson.

### Verification

```
npm run build                    clean
npm run lint                     clean
node scripts/verify-phase1.mjs   PASS
node scripts/verify-phase2.mjs   PASS — 37 checks
node scripts/verify-phase3.mjs   PASS — 41 checks
node scripts/verify-phase4.mjs   PASS — 20 checks
node scripts/verify-phase5.mjs   PASS — 56 checks
node scripts/contrast-audit.mjs  PASS — 27 pairings
```

Phase 5 covers: 11 viewport widths, each measured breakpoint visited at `n-1` and
`n` · lang, landmarks, one h1, no skipped heading levels · 24 keyboard stops all
visibly focused and in document order · 35 controls all named · the drawer's four
focus behaviours and the modal's · both carousels' labels, arrow-key paging, edge
disabling and `aria-current` · 39 DOM contrast pairings at 1440 **and** 390 · 19
pixel-sampled runs over photography · 12 hero runs against all four slides · the
header on scroll · autoplay, its pause control, and that pausing works · hover
feedback on four affordances · 35 link destinations checked against the
extraction · a form that validates and does not navigate · reduced motion
honoured for both the drift and the advance.

The scrim changes were also checked by eye against the regenerated full-page
reference: the copy is legible and the photographs still read.

References: `phase4-homepage.png` (1440, regenerated) and
`phase5-mobile-390.png`.

### What is left, and it is not the build's

The editorial copy flagged in `findings.md`, four social URLs, and the go/no-go on
Phase B — the other 22 pages, which need their own spec.

---

## Session: 2026-08-01

### Current Status

- **Phase:** 2 — Foundation. **✅ Complete.** All three gates passed.
- **Next:** Phase 3 — Components. **Decision D now blocks it**: Phase 3 builds
  `SiteHeader`, and Terra's wordmark is white (visually confirmed this phase),
  which asilia's scroll-to-light header would erase. A, B, C, E and F still land
  before Phase 4.
- Spec approved and committed:
  `docs/superpowers/specs/2026-08-01-terra-asilia-redesign-design.md`

---

## Session: 2026-08-01 (Phase 2 — Foundation)

### Headline: the design system works, and it is measured rather than asserted

The token architecture is asilia's, ported verbatim — rem type scale, four
measured breakpoints, radii, motion, the `<em>`-switches-to-script heading
device. Only the colours are Terra's. Three faces self-host, 24 assets are local,
11 glyphs replace three icon fonts, and every section of the page — including the
three the live site has switched off and the enquiry popup — is typed.

The part worth keeping: **none of that is claimed on the strength of a green
build.** `scripts/verify-phase2.mjs` drives the built app with Playwright and
asserts 37 things about the rendered page. It earned its keep immediately.

### Actions taken

1. **Retokenised `globals.css`.** Renamed every asilia colour name that was
   factually wrong about Terra's value (`cream`→`paper` — #F1F1F1 is a neutral
   grey, not cream; `sand`→`stone`; `navy`→`slate`; `forest`→`brown`;
   `teal-deep`→`brown-deep`). The spec's `--color-terracotta`→`--color-accent`
   rename turned out to be impossible — shadcn's own `@theme inline` already
   defines `--color-accent` — so the token was **dropped** rather than aliased.
   Terra has one accent and decision #5 already differentiates buttons by fill.

2. **Wrote the contrast audit first, then set the palette from its output.**
   27 pairings, each with the threshold its role requires. Pairings that are
   *known* to fail are listed as such with what replaces them, so the script
   exits 0 only when reality matches the documented claim rather than when
   everything is rosy.

3. **`fonts.ts` — three self-hosted faces.** Open Sans is nowhere in `old/`
   (WordPress loaded it from the Google CDN), so the latin subset of the variable
   font was fetched and committed, matching asilia's pattern rather than making
   every build depend on `next/font/google` reaching the network.

4. **`types/content.ts` for 13 containers + the popup**, modelled on what Phase 1
   actually extracted rather than on the pre-extraction inventory. The three
   hidden sections are optional fields, so turning any of them on in Phase 4 is a
   content edit, not a type change.

5. **`icons.tsx` — 11 glyphs redrawn.** The original pulls these from Material
   Design Icons, Ionicons and Font Awesome — roughly 900KB of font files for
   eleven marks. There is deliberately **no logo component**: Terra's mark is
   raster, so it belongs in the content layer as an `ImageAsset`.

6. **Copied 24 assets**, re-measuring dimensions from the copies rather than
   trusting the Phase 1 manifest, and flattening the WordPress `2024/09/` tree.
   Also promoted the logo to its 4961×1572 master over the 629×170 copy the live
   theme serves.

7. **Added a `/foundation` route.** Not part of the site — it renders every
   token, face, glyph and asset on one page so the gate has something to measure.
   Same pattern as asilia's `/type-check`.

### Four errors, all mine, all caught

Full table in `task_plan.md`. Three are worth repeating:

- **`--color-ink-muted` was defined and never emitted.** Tailwind v4's `@theme`
  tree-shakes down to the variables something already references; nothing
  referenced this one. `var()` on an undefined property is *invalid*, not an
  error, so it silently resolved to the inherited colour. **`npm run build`,
  `npm run lint` and a full-page screenshot all passed with the token missing.**
  Only asserting the computed value caught it. Fixed with `@theme static`.

- **Three of 24 alt texts described images that do not exist.** They were written
  from filenames. `magazine.jpg` is not a Terra brochure, it is a spread from
  *L'Eco di Bergamo* about a Kilimanjaro study pact; `chair.jpg` is a floodplain,
  not a beach lodge; `6.jpg` is not a safari vehicle, it is an abstract
  placeholder gradient and now ships `alt=""`. Alt text is user-facing
  accessibility content — a plausible guess is worse than none, because it
  describes something the reader cannot see and cannot check. All 24 files were
  opened and the map rewritten.

- **The gate reported 500s on the CSS and every image, and a screenshot
  timeout — and nothing was broken.** The previous run's `next start` outlived
  its `SIGTERM` and kept serving a page referencing chunk hashes the newer build
  had replaced. Same family as Phase 1's `querySelector` error: the measurement
  apparatus was wrong, not the subject. The script now refuses to run against a
  server it did not start.

### Discoveries worth carrying forward

- **The palette collapses three times, not the two the spec documented.**
  asilia's `navy-deep` and `ink` both land on #161A1D. It is the harmless one —
  asilia's own navy/navy-deep separated at 1.02:1, effectively one colour, while
  Terra's slate/ink separate at 1.22:1. The port is better differentiated than
  the original.
- **Gold on brown measures 3.64:1 — and asilia's equivalent was 3.33:1.** The
  failure is inherited from the design language, not caused by collapsing two
  accents onto one gold, which is the obvious but wrong reading. Resolved as an
  AA-large-only pairing, with `--color-gold-hover` (4.63:1) as the body-size
  escape hatch.
- **`--color-brown-deep` #2B1E0A is derived and calibrated**, not picked by eye:
  sized so brown→brown-deep separates at 1.53:1, against the 1.49:1 asilia had
  between forest and teal-deep. An earlier guess gave 1.38:1 — visibly flatter.
- **`SVGProps` already declares a `direction` attribute**, so narrowing it breaks
  `Record<IconKey, IconComponent>` assignability. Renamed to `facing`. asilia
  carries the same latent conflict, unexposed because it never built a registry.
- **The white wordmark is confirmed by eye**, not just inferred from the file.
  On any light surface only the hippo and the gold tagline survive. Decision D
  is real and now blocks Phase 3's header.
- **Terra has an Italian connection** — a +39 phone number and an Italian press
  clipping as the Welcome section's image. Explains an otherwise baffling asset.
- **The three trust logos are TANAPA, TATO and the Tanzania Tourist Board.**
  Only recoverable by looking; the filenames are `kisspng-…`, `tato`, `ttb`.

### Verification

- `npm run build` → `✓ Compiled successfully`, TypeScript clean, 3 static routes.
- `npm run lint` → clean, exit 0.
- `node scripts/contrast-audit.mjs` → **PASS**, 27 pairings, 5 documented as
  deliberately unused, **0 undocumented failures**.
- `node scripts/verify-phase2.mjs` → **PASS, 37/37 checks** on the rendered page:
  3 faces genuinely loaded (measured against a forced fallback), 10 tokens at
  their expected computed values, 16 type-ladder measurements across
  390/768/1440/1800px, 4 on the script device, 4 on the assets.
- `node scripts/verify-phase1.mjs` → still **PASS** after the image-header parser
  was extracted to `scripts/lib/image-size.mjs`.

### Files created

- `src/app/{globals.css,fonts.ts,layout.tsx}`, `src/app/fonts/*.woff2` (3),
  `src/app/foundation/page.tsx`
- `src/types/content.ts`, `src/components/icons.tsx`, `src/lib/utils.ts`
- `scripts/{contrast-audit,copy-assets,verify-phase2}.mjs`, `scripts/lib/image-size.mjs`
- `public/assets/` — 24 files, 5.3 MB
- `docs/research/terratanganyikasafaris.com/raw/public-assets.json`
- `docs/design-references/terratanganyikasafaris.com/phase2-foundation.png`
- Modified: `scripts/image-manifest.mjs` (imports the extracted parser),
  `task_plan.md`, `findings.md`, `progress.md`

---

## Session: 2026-08-01 (Phase 1 — Reconnaissance & extraction)

### Headline: the 11-section inventory was wrong

The plan's section inventory was built from the *served HTML's* heading list.
Extraction against the **rendered** DOM showed three of those eleven never reach
a visitor:

- `1b3e703f` "Your Trust, Our Commitment…" and `a535eb8` "Help me plan My next
  safari Adventure!" each carry `elementor-hidden-desktop` **and** `-tablet`
  **and** `-mobile` at once — `display: none` at every width. Two Elementor
  widgets setting all three responsive-hide classes simultaneously is not a
  responsive choice; it is the editor's way of switching a section off.
- "Make your booking today with us." is not a section at all. It lives in
  `data-elementor-type="popup"` (`elementor_library` post **842**) — the enquiry
  modal opened by the header's **Enquire** button.

Corroborating geometry: the sections either side of the first hidden one leave
**no vertical gap** (§5 ends y=3737, §7 begins y=3737).

Un-hiding the disabled containers to read their copy then surfaced a **12th
section no inventory had**: `1575f244`, four counters (Happy Client 128+ ·
Amazing Project 135+ · Expert Team 89+ · Awards Winning 90+), also hidden.

**The live homepage renders 8 sections, not 11.** The corrected table is in
`task_plan.md` and `PAGE_TOPOLOGY.md`.

This is exactly the failure mode `findings.md` carried over from asilia's build
(lesson #1: "four Phase-1 extraction claims were later disproved"). It was
caught because the topology walker's output was checked against the heading list
instead of being trusted.

### Why those sections are switched off

The extracted copy answers it: **the site still has lorem ipsum on it.**
`1b3e703f`'s body is *"Volutpat nunc consectetur curabitur ipsum tristique…"*,
and the **only** testimonial in the live reviews carousel is
*"Turpis id pellentesque ac eleifend penatibus cursus mus class…"* attributed to
"Benson / TRAVELER".

Which resolves an open question outright: **there is no TripAdvisor integration
on the page** — no widget, no embed, no iframe, no API call. The heading
"Trip Advisor Reviews here" is an unfulfilled note-to-self, and `ReviewsCarousel`
has no real content to render. Raised as decision C.

### Actions taken

1. **Adapted asilia's `recon.mjs`** rather than writing one. The material change:
   this site is Elementor in *flexbox-container* mode, so top-level sections are
   addressable as `.e-con.e-parent` with a stable `elementor-element-<id>` class —
   identity from a class contract beats asilia's geometry heuristics. Captured 6
   screenshots (3 viewports × full/viewport), globals, per-viewport topology,
   assets and the rendered DOM.

2. **Wrote `extract-content.mjs` driven off `data-widget_type`.** Elementor tags
   every widget with its type, so each of the 15 types present gets a handler
   with a known content shape instead of generic DOM walking. Unknown types fall
   through to raw text so nothing can be silently lost — the gate check confirms
   zero unhandled widgets.

3. **Built the image manifest.** 23 distinct media references, **all 23 resolved**
   against `old/wp-content/uploads` — nothing needs re-downloading. Added a
   dependency-free PNG/JPEG/GIF/WebP header parser to record intrinsic
   dimensions, which Phase 2 needs for `next/image`.

4. **Measured behaviour on the live site** — carousels over a 45-second window at
   250ms sampling (asilia's build proved 16s too short), header state at six
   scroll offsets, the mobile drawer, and a 17-width breakpoint sweep.

5. **Wrote `PAGE_TOPOLOGY.md` and `BEHAVIORS.md`**, plus `verify-phase1.mjs` so
   the gate is checked rather than asserted.

### Discoveries worth carrying forward

- **The header is not sticky.** `position: relative`; its `top` tracks `−scrollY`
  exactly across six offsets. asilia's is `fixed, z-1001` and turns solid white
  on scroll. Replacing it is the intended outcome, but see the logo constraint.
- **The logo constrains that header.** No vector logo exists anywhere (0 SVGs in
  2,812 uploads). The best asset is `2024/09/Terra-tanganyika-Logo.png` at
  **4961×1572** — visually verified as the same mark the live site serves at ~8×
  the resolution of the 629×170 file in use. But its **wordmark is white**, so
  asilia's white-on-scroll header would erase it. Raised as decision D.
- **A previous brand identity is sitting in the uploads folder.** `Logo.png` is an
  orange *giraffe* mark with a black wordmark and the tagline "Explore Beyond
  Boundaries" — superseded by the gold hippo / "Remarkable Safari Territory".
  Easy to grab by mistake; recorded as a decoy in `findings.md` along with
  `Logo-Utama-White.png`, which is not Terra's logo at all.
- **Terra already uses a script face.** The live type system is Open Sans
  (headings) + Roboto (body) + **"Oooh Baby"** at 61px for the hero tagline
  "Remarkable Safari Territory". Phase 0's survey recorded only the first two.
  This *strengthens* locked decision #4 — Terra's own design already pairs a
  script accent against its wordmark, which is the role asilia's Sacramento plays.
- **Every measured colour matches the Phase-0 Elementor palette exactly** —
  `#C78C00` gold (the mobile nav toggle is filled with it), `#161A1D`, `#242B30`,
  `#7A7A7A`, `#F1F1F1`, `#DEDEDE`. Independent confirmation of the palette.
- **Hero timings are declared, not guessed.** The container's `data-settings`
  gives slide 3500ms + transition 1500ms + fade + Ken Burns + loop; the 45s watch
  measured a 5047ms mean against the declared 5000ms cycle — agreement within 1%.
- **The trust strip has 3 logos, not 9.** The other 6 are Swiper loop clones
  (`swiper-slide-duplicate`). Counting `.swiper-slide` nodes would have tripled it.
- **Terra's breakpoints are 768 and 1025** (Elementor stock), content capped at
  1280px — none of which match asilia's measured 541/769/1241/1800. Recorded for
  content-reflow reference only; the design system's breakpoints win.
- **A Joinchat/WhatsApp floating button** exists at every viewport and is in no
  inventory. Raised as decision E.

### Errors encountered

Four, all mine, all caught before they reached a document. Full table in
`task_plan.md`. The two worth repeating:

- **`renders` was `true` for every section**, including ones I had just proven were
  `display: none` — the extractor un-hides disabled sections to read their copy
  but computed the flag *after* that mutation. Now snapshots render state before
  touching anything. A self-inflicted measurement error that would have quietly
  reversed the headline finding.
- **The mobile nav probe reported `opens: false` with 2 items** — while the
  screenshot captured in the same run showed a real 9-item panel.
  `document.querySelector('.elementor-nav-menu--dropdown')` had matched an inert
  first node; the theme emits several. Re-probed by taking the largest *visible*
  candidate: 390×306, `#242B30`, 11 links, `max-height 0.3s` transition.
  **A `querySelector` on a class the theme reuses is not a measurement.**

### Verification

- `node scripts/verify-phase1.mjs` → **PHASE 1 GATE: PASS**, exit 0. Checks all
  11 inventory items are accounted for (8 live · 2 hidden · 1 popup), 9
  extraction-completeness assertions, 4 manifest assertions, and 17 required
  artefacts.
- `npm run build` → `✓ Compiled successfully in 11.8s`, TypeScript clean.
- `npm run lint` → clean, exit 0.

### Files created

- `scripts/recon.mjs`, `scripts/extract-content.mjs`, `scripts/image-manifest.mjs`,
  `scripts/probe-behaviors.mjs`, `scripts/probe-nav.mjs`,
  `scripts/probe-missing-sections.mjs`, `scripts/verify-phase1.mjs`
- `docs/research/terratanganyikasafaris.com/PAGE_TOPOLOGY.md`, `BEHAVIORS.md`
- `docs/research/terratanganyikasafaris.com/raw/` — `content.json`, `topology*.json`,
  `globals.json`, `assets*.json`, `image-manifest.json`, `behaviors.json`, `dom.html`,
  `network.json`
- `docs/design-references/terratanganyikasafaris.com/` — 6 screenshots + `mobile-390-nav-open.png`
- Modified: `task_plan.md`, `findings.md`, `progress.md`

### Six decisions now waiting on the user

A) render the 2 disabled sections? B) render the hidden counters? C) what
replaces the empty reviews section? D) how does the header carry a white
wordmark? E) keep the WhatsApp button? F) fix or carry over the known content
defects? Detail in `task_plan.md` → "Open decisions". **None blocks Phase 2.**

---

## Session: 2026-08-01 (Phase 0 — Housekeeping)

### Actions taken

1. **Branch** — `terra-asilia-redesign` already existed off `main`; no action.

2. **Gitignored the reference trees.** `old/` was already ignored; added
   `asilia/` with a comment pointing at the spec.

3. **Emptied the app.** Deleted `src/components/` entirely (35 files: 20 nomad
   components + 15 stylesheets, 8 of which were uncommitted). Reset
   `globals.css` to a bare `@import "tailwindcss"`, `layout.tsx` to Terra
   metadata, `page.tsx` to a one-line placeholder. Everything removed survives
   in commit `5bd9d86`.

4. **Deps.** Removed `react-slick`, `slick-carousel`, `@types/react-slick`.
   Installed six, not the two the spec named — see `findings.md` for why the
   spec undercounted. Added `playwright` as a root devDependency and
   **verified by launching it**: it resolves the already-installed
   chromium-1234 from `~/.cache/ms-playwright`, no download.

5. **Read the Next.js 16 docs** as `AGENTS.md` requires — the getting-started
   guides for CSS, fonts and images, plus the whole version-16 upgrade guide.
   Seven deltas that touch this build are tabulated in `findings.md`. The one
   with a concrete downstream action is `scroll-behavior`: Next 16 stopped
   overriding it, and asilia's `globals.css` sets it to `smooth`, so Phase 2's
   root layout needs `data-scroll-behavior="smooth"`.

### Three calls made beyond the written checklist

All three were housekeeping the checklist implied but did not name. Flagging
them because two involved deleting committed files:

- **Cleared `public/` and `scripts/`.** 71 nomad clone assets (Montserrat and
  RocaOne fonts, nomad logos, 40 safari-camp JPEGs), the five Next.js scaffold
  SVGs, and `scripts/download-assets.mjs` — a hardcoded list of
  `nomad-tanzania.com` URLs, not a reusable tool. Phase 2 repopulates
  `public/assets/` from Terra's uploads; leaving nomad's there would pollute it.
  Recoverable from `5bd9d86`.
- **Namespaced the nomad research** into `docs/research/nomad-tanzania.com/`
  rather than deleting it. Phase 1 writes its own `PAGE_TOPOLOGY.md` and
  `BEHAVIORS.md`, which would have collided with nomad's at the same paths. The
  extraction specs are decent templates for Phase 1/3, so moving beat deleting.
- **Excluded the reference trees from tooling, not just from git** (below).

### Errors encountered

**One, and it was ours.** The first `npm run build` failed on
`asilia/src/app/footer-check/page.tsx` — `Cannot find module
'@/components/SiteFooter'`. The tempting read is "asilia is broken"; it is not.
Root `tsconfig.json` had `"include": ["**/*.ts", "**/*.tsx"]`, so `next build`
type-checked the gitignored reference tree using *our* path aliases.
`.gitignore` hides a directory from git, not from the compiler. Added `asilia`
and `old` to tsconfig `exclude` and to eslint `globalIgnores`. Passed on retry.

### Verification

Both run after the fix, from a cleared `.next` and `tsconfig.tsbuildinfo`:

- `npm run build` → `✓ Compiled successfully in 5.3s`, TypeScript clean, 2
  static routes prerendered (`/`, `/_not-found`).
- `npm run lint` → clean, exit 0. Run separately **because Next 16 removed
  linting from `next build`** — a green build no longer implies a green lint.

### Files changed

- Modified: `.gitignore`, `tsconfig.json`, `eslint.config.mjs`, `package.json`,
  `package-lock.json`, `src/app/{globals.css,layout.tsx,page.tsx}`
- Deleted: `src/components/` (35), `public/` nomad assets (71),
  `scripts/download-assets.mjs`
- Moved: 48 nomad research files → `docs/research/nomad-tanzania.com/`

---

## Session: 2026-08-01 (brainstorming + planning setup)

### Actions taken

1. **Surveyed the working directory** and found the request's premise needed
   correcting before any planning: this repo is not a blank slate, and there were
   **two** candidate design donors present, not one. Root `src/` holds a
   nomad-tanzania.com clone (15 components, committed, never assembled);
   `asilia/` holds a separate asiliaafrica.com clone at Phase 4/5.

2. **Established that `old/` has no text content.** No SQL dump, no `.wpress`,
   no custom theme — Elementor keeps page content in the WP database. Confirmed
   the live site returns HTTP 200, which makes it the content source instead.
   Without this check, Phase 1 would have been planned against files that do not
   contain what it needs.

3. **Extracted the Terra palette** from the Elementor CSS cache in `old/`.
   `#C78C00` occupies 5 separate colour slots — that repetition is what
   identifies it as the brand accent. Full table in `findings.md`.

4. **Resolved three decisions with the user** (all logged in `task_plan.md`):
   asilia is the design donor; homepage first; Terra's 11 sections rendered in
   asilia's visual language.

5. **Made two calls the user did not specify**, both flagged for approval and
   both accepted: display faces stay asilia's while body sans becomes Terra's
   Open Sans; and asilia's two-accent palette collapses onto Terra's one.

6. **Wrote and self-reviewed the spec.** The review caught three defects in the
   draft: a dep count that said five where three were listed, a component
   heading that claimed 6 items above a list of 13, and a second palette
   collapse (forest + teal-deep → brown) that the draft had silently performed
   without documenting it alongside the terracotta one. All three fixed.

7. **Created the planning files** — `task_plan.md`, `findings.md`, `progress.md`.

### Discoveries worth carrying forward

- **asilia's gold `#c88c3d` is within a hair of Terra's `#C78C00`.** The design
  language already assumes a gold accent, which is what makes the whole
  repaint viable rather than a fight.
- **asilia's `progress.md` documents five expensive mistakes** from that build —
  disproved extraction claims, screenshot artefacts, a width-specific
  measurement applied globally, duplicate competing CSS rules, and an
  observation window too short to catch autoplay. Copied into `findings.md` so
  this build does not repeat them.
- **Playwright 1.62.1 + chromium-1234 already exist** under `asilia/node_modules`.
  No browser download needed.
- **Three homepage strings read as unfinished** on the live site, including a
  heading that literally says "Trip Advisor Reviews here". Carried over verbatim
  per spec and flagged in `findings.md` for the user to rewrite — not silently
  replaced.

### Files created

- `docs/superpowers/specs/2026-08-01-terra-asilia-redesign-design.md`
- `task_plan.md`
- `findings.md`
- `progress.md`

### Errors encountered

None.

### Verification

Nothing to verify yet — no code has been written or changed. The working tree
is untouched apart from the four new markdown files above.

---

## Session — 2026-08-04 · Phase 3: Components

**Status: complete.** Build clean, lint clean, `verify-phase3.mjs` PASS at 41 checks.

### Decisions taken by the user

Two were put to them at the top of the session; both were blocking.

- **D — the white wordmark.** *Transparent → dark slate.* asilia's scroll
  choreography is kept exactly (20px threshold, same shadow, same transition);
  only the scrolled fill moves from `#FFFFFF` to `--color-slate` `#242B30`. One
  logo asset, legible at both states, nav white throughout. Also the fill Terra's
  own live header uses. The same reasoning then forced the nav drawer and the
  footer dark, since both carry the same mark.
- **C — the reviews section.** *Build it, carry the copy verbatim.* Ships the
  lorem slide, the "Trip Advisor Reviews here" heading and the two-typo eyebrow
  as-is, per the spec's carry-verbatim rule, flagged in `findings.md` for
  rewriting. Controls appear automatically once there is more than one review.

### What was built — 21 files

| Group | Files |
|---|---|
| Chrome | `SiteChrome`, `SiteHeader`, `NavDrawer`, `EnquiryModal` |
| Primitives | `Button`, `SplitHeadingRuns`, `Carousel`, `FormField`, `InertForm`, `lib/useCarousel`, `lib/enquiry` |
| Sections | `HeroSlider`, `TrustLogoStrip`, `MediaTextSection`, `ExperienceCarousel`, `ItineraryCarousel`, `SignatureMosaic`, `ReviewsCarousel`, `NewsletterBand`, `CtaBand` |
| Footer | `SiteFooter`, `FooterContact`, `FooterConnect`, `CopyrightBar` |

Plus `src/app/components/` (gallery route + fixtures) and
`scripts/verify-phase3.mjs`.

### Three divergences from the spec's component list

Each forced by what Phase 1 measured and Phase 2 typed, not by preference:

- `FooterQuicklinks` → **`FooterContact`**. Terra's footer has no link groups and
  no award badges; asilia's component had nothing to render.
- § 6 Signature `MediaTextSection` → **`SignatureMosaic`**. Phase 1 measured a
  4-tile staggered mosaic of full-bleed photo cards. Phase 2 had already typed it
  as its own `SignatureContent`, so the type system carried the correction.
- `CtaBand` → **`CtaBand` + `EnquiryModal`**. "Make your booking today" is
  Elementor popup 842, a form, not a band.

### Notable engineering calls

- **The shared carousel primitive did not need splitting.** The spec flagged that
  as an expected outcome; both use cases are still a row of equal-width cards
  showing fewer as the viewport narrows, and they disagree only on count. It is
  scroll-snap based rather than a translated track, which moves the per-view
  arithmetic into CSS where the breakpoints already live and brings native touch
  and keyboard scrolling with it.
- **`lib/enquiry.ts`** — a 6-line module-level store so any CTA anywhere can open
  the modal without a context provider turning the whole page into client
  components. Only `Button` and `SiteChrome` sit inside the boundary.
- **Contrast is now measured on rendered output**, not on the palette. See the
  errors below for why that turned out to be necessary.

### Errors encountered

Seven, all logged in `task_plan.md` with resolutions. The three worth repeating:

1. **A render prop cannot cross the server/client boundary.** `Carousel` took
   `renderItem`; it type-checked, linted and *compiled*, then failed at prerender.
   Rewritten to take `children` + a `CarouselItem` wrapper rather than marking
   both sections `'use client'` — the card trees stay on the server.
2. **The palette audit passed while three components used gold on light.** A
   token audit proves colours pair safely, not that a component picked the right
   one. `verify-phase3.mjs` now measures the rendered DOM (69 pairings) and
   pixel-samples the seven copy blocks over photography. It caught a fourth
   defect too — a 12px label set in `--color-ink-muted`, which the Phase 2 audit
   already documents as a known failure at body size.
3. **The desktop nav wrapped to two rows at 1440px and every check passed.** It
   rendered, contrasted, and fitted the viewport. Only the screenshot showed it.
   Two guesses at a fix were wrong; the third measured the real column demand at
   1800px. Contacts moved to the drawer, and the gate now asserts row count at
   1241 / 1440 / 1800.

Two of the seven were bugs in the *verification apparatus* producing confident
wrong numbers — an `oklab()` parse that reported white-on-white as 1:1, and a
seven-minute hang from Playwright waiting for a page with an infinite animation
to become "stable". Both are in `findings.md`; the pattern from Phase 2 ("the
apparatus was wrong, not the subject") recurred.

### Verification

```
npm run build              clean
npm run lint               clean
node scripts/verify-phase3.mjs   PASS — 41 checks
```

Covering: 11 components rendering with real copy · decision D at both scroll
states · drawer open/submenu/Escape/scroll-lock/CTA-visible · modal open/focus/
Escape · carousel paging by arrow, by keyboard, edge disabling, and controls
hiding when everything fits · nav row count at 3 widths · no horizontal overflow
at 390/768/1440 · 69 DOM contrast pairings · 14 pixel-sampled runs over
photography · both palette collapses · zero failed requests.

Full-page reference at
`docs/design-references/terratanganyikasafaris.com/phase3-components.png`.

### Blocking Phase 4

Decisions **A, B, E and F** now gate assembly — they decide which sections render
and whether the known content defects are carried or fixed. Every component they
touch is built, so each is a content edit rather than a build.

---

## Session — 2026-08-04 · Phase 4: Homepage assembly

**Status: complete.** Build clean, lint clean, `verify-phase4.mjs` PASS at 20
checks. Phases 1–3 re-run and still green.

### Decisions taken by the user

Four were put to them at the top of the session; all four were blocking, and all
four resolved to the recommended option.

- **A — the two disabled sections.** *Plan CTA only.* "Help me plan My next safari
  Adventure!" renders through `CtaBand`; "Your Trust, Our Commitment…" does not,
  because its body is lorem ipsum. Both stay typed, so either is reversible in a
  line.
- **B — the hidden counters.** *No.* Untouched Elementor demo defaults ("Amazing
  Project 135+"). `CounterItem[]` stays in the types; no component was built, so
  this is the one decision that is not symmetrical — switching it on later is a
  build, not an edit. Deliberate: nothing should be built for copy nobody wants.
- **E — the Joinchat/WhatsApp button.** *Dropped, no third-party embed.* The gate
  now asserts zero third-party requests, so this cannot creep back in.
- **F — the five known defects.** *Fix mechanical, carry editorial.* Duplicate
  card, `type="text"` email field, dead social links and the 2024 copyright are
  fixed; "WHAT THE SAY ABVOUT US", "Trip Advisor Reviews here", "Most selling"
  and the lorem testimonial are carried. The gate asserts **both halves** — the
  fixes applied *and* the carried defects still present, so a well-meaning later
  edit to the copy fails the build.

### What was built

| File | What |
|---|---|
| `src/content/home.ts` | Every string, href and image on the page — built from `raw/content.json`, not from the fixtures |
| `src/app/page.tsx` | Nine body sections in live-site order, plus chrome |
| `scripts/verify-phase4.mjs` | The gate — 20 checks |

`FooterConnect` gained an empty-list guard (decision F leaves it with no
entries), and `fixtures.ts`'s docstring was corrected — see below.

### The finding that shaped the phase

**`app/components/fixtures.ts` claims verbatim copy and is paraphrased.** Not
merely abridged, which its docstring disclosed — *rewritten*. "Our guides are
born and raised in Tanzania and read the bush the way you read a page" is good
prose and appears nowhere on Terra's site; the real card reads "Our guides are
not just knowledgeable about wildlife but are passionate about sharing
Tanzania's natural wonders with you." Every icon-box, image-box and
call-to-action body is affected, plus the plan-CTA button label and the footer
blurb.

Nothing caught it because nothing could: Phase 3 measured contrast, overflow and
row counts, and none of those distinguishes carried copy from invented copy of a
plausible length.

So Phase 4's gate derives its expected strings from `content.json` **at run
time** and compares them to the rendered DOM character for character — 86 of
them. Anything deliberately not carried has to be named in `NOT_CARRIED` with a
reason, so an undecided edit fails rather than passes quietly.

### Errors encountered

Five, all of which the gate caught and four of which were in the gate itself —
recorded in the plan's error table and in `findings.md`.

1. **Three alt strings were transcribed from truncated console output** and were
   wrong in their tails. Real content bug. The image block is now generated from
   the Phase 2 manifest, and the check compares fields for **equality** — the
   first version used `includes`, which cannot see an addition, and had already
   let `from-serengeti.jpg` through with an invented trailing word.
2. **`innerText` applies `text-transform`**, so CSS-uppercased buttons failed a
   verbatim comparison that was in fact correct — four false failures.
3. **`document.body.textContent` includes the RSC flight payload**, which
   reported "Expert Local Guides" three times and would have let the verbatim
   check pass on strings that never rendered.
4. **"None broken" was not "all loaded".** Seven of 24 images had not begun
   loading; the check tested for failure rather than success, and the reference
   screenshot showed grey rectangles where the signature mosaic should be.
5. **`npx` does not forward SIGTERM**, so the gate leaked its own server and
   tripped its stale-server pre-flight on the second run.

### Verification

```
npm run build              clean
npm run lint               clean
node scripts/verify-phase1.mjs   PASS
node scripts/verify-phase2.mjs   PASS — 37 checks
node scripts/verify-phase3.mjs   PASS — 41 checks
node scripts/verify-phase4.mjs   PASS — 20 checks
```

All four gates re-run green, so the `FooterConnect` guard and the `fixtures.ts`
docstring correction cost nothing upstream.

The Phase 3 re-run hung for 28 minutes at 0.1% CPU before that. It was not the
subject and not the script: **zero chromium processes** were alive while the node
script still held its port, so the browser had died and Playwright was awaiting a
promise with no timeout. `free -m` showed 1.1 GB free of 7.7 GB — chromium
OOM-killed under WSL2 while `sharp` decoded full-page PNGs beside it. Re-run
alone, it passed. Worth knowing before Phase 5 runs several gates at once: **run
them one at a time on this machine.**

Covering: 86 strings compared character for character against the extraction ·
popup 842's 5 strings · 10 sections in live-site order · all four decisions
asserted in both directions · 24 images decoded, laid out, and matching the
Phase 2 manifest exactly · no third-party requests · no horizontal overflow at
390/768/1440 · zero failed requests.

Full-page reference at
`docs/design-references/terratanganyikasafaris.com/phase4-homepage.png`.

---

## Session 9 — 2026-08-06 — Phase B kickoff: the About Us page

**Request:** redesign the old site's About Us page onto the Phase A system —
"structure and improve", not transcribe.

### Reconnaissance (done before planning, recorded in `findings.md`)

Four things had to be established before a plan could mean anything, and three of
them contradicted the obvious guess:

1. **`/about-us/` is a 404.** The page is `/terra-tanganyika/` — "About Us" is a
   nav *dropdown parent* with two children, so the label and the slug disagree.
2. **`post-803.css` is not the About page's stylesheet**, despite the id looking
   like a page number. `post-26.css` is. `post-803` declares one container
   (`7c1c66d1`) that never appears in the About markup. Five `post-*.css` files
   load on this page; two matter.
3. **Four of the six images are Elementor CSS backgrounds, not `<img>`.** An
   image scan of the markup finds two of six. The banner, the Vision/Mission
   band and the CTA band are all invisible to markup-level extraction.
4. **The counters render as `0`** and animate up from `data-to-value`. The real
   figures (2 / 12+ / 60+ / 25+) exist only as attributes.

All six images resolve locally in `old/wp-content/uploads/2024/09/`.

### The measurement that changes the build

**Six of eleven sections already exist.** Header, `CtaBand`, `NewsletterBand`,
`SiteFooter`, `EnquiryModal` and `NavDrawer` are Phase A components taking
different content. Five are new: `PageBanner`, `VisionMission`,
`StatementSection`, `CounterStrip`, `TeamGrid`.

**The About page's counters reverse homepage decision B's deferral** — and
decision B stays correct. B declined the *homepage's* counters because all four
were untouched Elementor demo defaults ("Amazing Project 135+"). The About page's
are real safari copy in the same widget type. `CounterItem[]` was typed in Phase 2
and never used; it gets used now.

**Vision and Mission are reversed in the DOM.** `--flex-direction:row-reverse`.
Source order is Mission, Vision; rendered order is Vision, Mission. Transcribing
from the screenshot puts the copy in the wrong column; transcribing from the HTML
renders it in the wrong order. Both readings are wrong in opposite directions.

**The counter strip overlaps the CTA band above it by `-4em`** (`-1em` mobile).
That overlap is the section's entire visual signature.

### A latent trap found before it fired

`extract-content.mjs` accepts a URL argument but hardcodes its output to
`docs/research/terratanganyikasafaris.com/raw`. Running it against the About page
overwrites `content.json` — the file `verify-phase4.mjs` derives its expected
strings from **at run time**. The homepage gate would have gone on passing while
silently measuring About-page content. Same applies to `image-manifest.mjs` and
`copy-assets.mjs`. Parameterising the output path is now the first item in
Phase 6, ahead of any extraction.

### Decisions taken (G–J, all answered by the user)

| # | Decision |
|---|---|
| G | Team cards ship **without photographs** — all four members share one stock image of a Hadzabe tribesman under real employee names. Monogram tiles instead; `image` stays optional in the type. |
| H | **Fix the typo and the casing, carry the years count.** "your afari" → "your safari", "Reservation manager" → "Reservation Manager". A deliberate departure from Phase A's carry-verbatim rule, so the gate must assert the fixes rather than the defects. |
| I | **This page only.** Four of the five new components will suit the other 21 pages; none is generalised against pages nobody has measured. |
| J | **Full gate**, in the shape of `verify-phase5.mjs`. |

### Plan

Phases 6–10 appended to `task_plan.md`: reconnaissance & extraction → types,
content and assets → five components → assembly → QA. Phase 6 is `in_progress`.

**Files touched this session:** `findings.md`, `task_plan.md`, `progress.md`.
No source changed yet.

### Phase 6 complete — 39 checks

Reconnaissance and extraction of `/terra-tanganyika/` are done, and most of the
work turned out to be repair rather than extraction.

**Three path traps, one of which had already sprung.**

1. `extract-content.mjs` accepted a URL but hardcoded its output directory. Found
   before running it. Artefacts are now `raw/<page>/`, via `scripts/lib/paths.mjs`.
2. `recon.mjs` names captures by viewport (`desktop-1440-full.png`), so the About
   run would have overwritten the homepage's reference images while every
   filename stayed valid. Found the same way, before running it.
3. **Four gates had been unrunnable since `fe17e64`.** `output: "export"` makes
   `next start` refuse, and Phases 2, 3, 4 and 5 all booted one. Nothing re-ran
   them, so the breakage was silent for a day.

`lib/server.mjs` now serves the exported `out/` in-process. Two old hazards go
with the child process rather than being fixed — the `npx` shim not forwarding
SIGTERM, and a stale server outliving teardown. The stale-*directory* case is
still real, so `assertFreshExport()` refuses an `out/` older than `src/`.

Phase 3's gate had kept a knowingly-leaky private copy of the lifecycle, on the
rule that a passing gate should not be edited for a defect it has not exhibited.
That rule stopped applying the moment it was not passing but unrunnable.

**The extraction had been recording the stylesheet rather than the content.**
`innerText` applies `text-transform`. Phase 4 hit this from the gate side and
fixed the gate; the extractor was never fixed, so `content.json` has carried
uppercased eyebrows since Phase 1 and `home.ts` ships them as content. Added
`textSource`/`titleSource`/`descriptionSource`, present **only when they differ**
from the rendered string. That is what recovers the casing decision H needs:

```
MEET OUR TEAM       -> Meet Our Team
MANAGING DIRECTOR   -> Managing Director
RESERVATION MANAGER -> Reservation manager     <- the defect H fixes
```

Additive on purpose. `text` is unchanged, so `verify-phase4.mjs` — which derives
its expectations from these files at run time — stays green. The homepage was
**not** re-extracted: re-running against a live WordPress site that may have been
edited since 4 August would fold unrelated content drift into a Phase B change.
The homepage's own all-caps copy is now an open item for the user.

**Seeing the images settled decision G.** `hadzabe.jpg` is a close-up of an
identifiable Hadzabe man drawing on a stone pipe — documentary cultural
photography, captioned on the live site as four different named employees. Alt
text for the four new assets was written after opening each one, per the Phase 2
rule. `public/assets/` is 28 files: the homepage's 24 plus 4, nothing pruned.

**Gates:** `verify-phase6.mjs` PASS (39). Phase 1 PASS · Phase 2 PASS (37) ·
Phase 3 PASS (41) · Phase 4 PASS (20) · Phase 5 PASS (56) · contrast audit PASS
(27). Build and lint clean.

**Next:** Phase 7 — types, `src/content/about.ts` from the extraction, and the
Vision/Mission `row-reverse` trap.
