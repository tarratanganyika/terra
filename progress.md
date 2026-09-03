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

---

## Session 10 — 2026-08-06 · Phase 7: types, content and assets

**Status: complete.** Build clean, lint clean, `verify-phase7.mjs` PASS at 43
checks. Every prior gate re-run and still green.

### Headline: the gate passed 43/43 on its first run and was still wrong

Its most important check — "every string the module exports is in the extraction
or explicitly declared as a departure" — reported **23 strings**. The content
module holds **26**. The three missing ones were the `string[]` bodies: welcome,
sustainability, plan CTA. **The three longest paragraphs on the page**, which is
exactly the shape of copy the `fixtures.ts` finding was about — that file's
labels were fine and its *paragraphs* were rewritten.

The walker treats `body` as a content key, finds an array rather than a string,
and recurses. The array branch then hands each element back as a bare string,
which matches none of `isArray` / `isSplitHeading` / `typeof === 'object'`, so it
falls out the bottom. Silently.

Nothing failed, because a walker that returns too few items still returns items
and 23 of 23 matched. It was caught by reconciling the number the gate printed
against a hand count of the module — *a count nothing compares against is not a
measurement*. Same family as Phase 5's nav contrast reading (a real number for a
situation that never occurs), reached from a new direction: here the apparatus
was not wrong but **incomplete**, and incompleteness reads as success.

### So the gate was negative-tested rather than trusted twice

Seven mutations, each caught by the check written for it and usually by a second,
independent one:

| Mutation | Caught by |
|---|---|
| A plausible clause appended to the welcome body | invented-copy net **and** the carried-string check |
| Vision/Mission ids swapped | row-reverse order **and** the carried heading |
| A role taken from `innerText` instead of `textSource` | authored-casing **and** the SHOUTING detector |
| Decision H reverted to "Reservation manager" | decision H **and** the stale-`ADDED` check |
| An image width off by one | manifest equality **and** the on-disk decode |
| The counter "helpfully" updated 2 → 3 | counter equality **and** the carry-verbatim pin |
| `Eng. Isam` and `Isam` given one monogram | monogram distinctness |

### What was built

| File | What |
|---|---|
| `src/content/about.ts` | Every string, href and image on the About page |
| `src/types/content.ts` | +`PageBannerContent`, `VisionMissionContent`, `StatementContent`, `TeamContent`/`TeamMember`, `AboutPageContent`; `CounterItem`'s docstring corrected |
| `scripts/verify-phase7.mjs` | The gate — 43 checks, no browser |

### Three engineering calls worth recording

**The gate loads the module, it does not parse it.** `ts.transpileModule` into a
temp dir, then a real `import`. Phase 4's first attempt at reading `home.ts` as
text used `includes`, which passes when the file holds the expected string *plus*
an invented trailing clause — and one did. Comparing real values removes the
class of error rather than the instance.

**The literals were generated from the extraction, not retyped.** Phase 4 shipped
three alt strings transcribed from truncated console output whose tails were
reconstructed from memory. A script emitted each string as an escaped TS literal.

**Authored casing throughout.** Phase 6 taught the extractor to record
`textSource` when `text-transform` rewrote a string; this page uses it. So the
eyebrow ships as "Meet Our Team", not "MEET OUR TEAM", and the About page does
not inherit the homepage's all-caps-as-content defect. That is not a decision —
it is reading the extraction correctly.

### Decisions applied

- **G** — no team photographs; monogram tiles. `EI`/`B`/`I`/`J`, written out
  rather than derived, because the obvious rule (first letter) gives "Eng. Isam"
  and "Isam" the same tile. `hadzabe.jpg` stays in the manifest and the gate
  asserts nothing references it.
- **H** — "afari" → "safari", "Reservation manager" → "Reservation Manager",
  "2 Years of Experience" carried and **pinned by the gate** so a well-meaning
  update fails the build. Both edits asserted in both directions: the fix
  applied, and the live site's defect still present in the extraction.
- **I** — nothing generalised. `PageBannerContent` has no CTA, no eyebrow and no
  slideshow because the original has none.

### The `row-reverse` trap, checked against the picture as well as the CSS

`findings.md` had it from `post-26.css`. It was re-confirmed by cropping the
Vision/Mission band out of the 1440 reference screenshot: **Vision left, Mission
right**, while the DOM is Mission-then-Vision. `panels` is stored in visual order
and the gate asserts *both* halves — ours Vision-first, the extraction still
Mission-first — so if the live site is ever re-authored the trap re-announces
itself instead of quietly inverting the page.

### Two sections the plan expected to need work do not

§ 2's "optional-cards variant" already exists: `cards` is optional and
`MediaTextSection` guards `cards?.length`. And `CtaBand` already renders
`content.image`, which is the one way the About CTA band differs from the
homepage's (that container has a background photograph; the homepage's is
transparent with no image). Both were built that way in Phase 3 for the
homepage's own reasons. Re-verified in Phase 9 against the rendered page —
"the prop exists" is not "the section looks right".

### Also found

**The Phase B inventory's section ids are not the extraction's**, and neither is
wrong: they address different nesting levels. The extractor walks top-level
`.e-con.e-parent`; the inventory was written from the inner containers. Only
`2e86ee12` is top-level in both, which is why the `row-reverse` finding lined up
and nothing looked off. Phase 8 needs both — the section background is on the
outer container, the flex and padding rules on the inner one.

**The Welcome copy is byte-identical on both pages.** Phase 9's gate cannot use
it to prove which page it is measuring.

**`about.ts` imports its chrome from `home.ts`, and the direction is wrong.** The
right shape is a `site.ts` both pages import; it was not done because
`verify-phase4.mjs` parses `home.ts` as text to check its image block against the
manifest, guarded only by `declared.size > 0` — moving entries out would leave
that gate green while shrinking what it covers. Recorded as a Phase B operating
note: do the refactor and the gate change together, when page three lands. The
claim itself is not taken on trust: the gate measures the shared nav, footer,
newsletter and popup against the **About** extraction.

### Verification

```
npm run build                    clean
npm run lint                     clean
node scripts/verify-phase1.mjs   PASS
node scripts/verify-phase2.mjs   PASS — 37 checks
node scripts/verify-phase3.mjs   PASS — 41 checks
node scripts/verify-phase4.mjs   PASS — 20 checks
node scripts/verify-phase5.mjs   PASS — 56 checks
node scripts/verify-phase6.mjs   PASS — 39 checks
node scripts/verify-phase7.mjs   PASS — 43 checks
node scripts/contrast-audit.mjs  PASS — 27 pairings
```

Run one at a time, per the Phase B operating note. No hangs this session.

**Next:** Phase 8 — the five new components (`PageBanner`, `VisionMission`,
`StatementSection`, `CounterStrip`, `TeamGrid`), with scrims derived from the
contrast requirement rather than guessed, and the counter strip's `-4em` overlap
onto the CTA band, which is the section's whole visual signature.

---

## Session 11 — 2026-08-06 · Phase 8: the five new components

**Status: complete.** Build clean, lint clean, `verify-phase8.mjs` PASS at 40
checks, negative-tested with eight mutations. Every prior gate re-run and green.

### Headline: three defects that were invisible to a passing gate

The gate reached 39 green checks with all three of these live. None was a
behaviour that broke — each was something no probe was pointed at.

1. **The team monogram was measured by neither contrast probe.** Its tile was a
   gradient, and `CONTRAST_PROBE` gives up on any `background-image` because a
   gradient has no single ground to resolve; `measureOverMedia` only looks
   inside `data-over-media`. Gold on that gradient was fine on the arithmetic
   and nothing was checking it. **Phase 5's nav finding in a new place** — an
   element falling between two probes disappears without a number visibly
   dropping. The tile is a flat `brown-deep` now, which the DOM probe resolves,
   and which reuses the brown/brown-deep step Phase 2 calibrated for the
   copyright bar, so the card still reads as two areas.
2. **Display type in a `<p>` renders Bodoni's thin cut.** globals.css binds
   `opsz 11` to `h1..h4, blockquote`, and Phase 2 pinned 11 precisely because
   the display cuts go too thin at these sizes. A build, a lint, both contrast
   probes and 39 green checks were all fine while the face was wrong; the only
   evidence was in a screenshot, on the counter's `+` suffix.
3. **The check written for (2) reported `0 runs` and failed** — it matched the
   CSS custom-property name, where the computed family is `displaySerif`. It
   surfaced only because the check carries a `checked > 0` floor. *A count
   nothing compares against is not a measurement*, three times in one session.

### The scrims were solved for, then observed

`scripts/derive-scrim.mjs` replicates the pixel probe's own statistic —
composite the scrim over every sampled pixel, paint the glyph colour *with its
alpha* over it, take the 5th percentile — because a derivation using a cleaner
statistic than the check produces a number the check then rejects.

| Section | Floor | Ships | Predicted p5 | Measured on the page |
|---|---|---|---|---|
| `PageBanner`, slate | 0.51 | 0.60 | 5.67 | **5.72** |
| `VisionMission`, brown-deep | 0.59 | 0.64 | 5.31 | **6.19 / 6.25** |

**The banner's floor is set by the header, not by its own heading.** Its `h1` is
large text and clears 3:1 at 0.32; but this is the first section on the page and
decision D leaves the header transparent, so the nav's nine 12px labels sit on
the same photograph and need 4.5:1. Phase 5's finding exactly — the smallest
text sets the scrim, and here the smallest text is in a different component.

Two choices fell out of the arithmetic: `brown-deep` over `brown` (the lighter
warm token needs 0.69 for the same result, ten points more photograph lost), and
full-white body copy over the site's usual `white/85` (85% white over a sunlit
sky needs 0.66 where white needs 0.59 — the opacity buys nothing and costs
seven points).

### Three original design choices that do not survive measurement

Each is the palette rule `contrast-audit.mjs` already records, meeting an
element it had not met before — not a judgement call.

| Original | Measured | What ships |
|---|---|---|
| Gold numerals on the white counter cells | **2.92:1** vs a 3:1 floor | `brown` at 10.6:1; gold keeps the inverted cell at 4.90:1 |
| Team role, gold 12px on brown | 3.64:1 vs 4.5 | `gold-hover` at 4.62:1 — the token Phase 2 created for this and nothing had used |
| "Meet Our Team" eyebrow, gold on paper | 2.59:1 | slate |

### Two places the rebuild is deliberately better than the original

- **The `row-reverse` is not reproduced.** The original's DOM order is Mission,
  Vision while it renders Vision, Mission, so a screen reader and a tab key read
  its two panels in the opposite order to the one a sighted visitor sees, for no
  reason. `about.ts` is in visual order and the component renders it as-is, so
  reading order and visual order agree.
- **The counters render their real figures on the server.** The original serves
  four `0`s and animates up from `data-to-value`, so with JS off it reports
  nothing. Here the truth is in the markup and the client drops it to zero only
  once it has mounted and knows motion is wanted. The animating numeral is
  `aria-hidden` with the real figure beside it in an `sr-only` span, so a reader
  landing mid-count is never read a number that is false.

### One structural detail that does not port

`margin-top:-4em` on the counter grid — the original's own rule — **collapses
out through the section**, dragging the section's paper ground up over the
photograph. The overlap would still look right and the band above it would be
covered. The margin goes on the `<section>` instead, which then carries no
background at all, since `body` is already paper.

### The gallery renders the content, not fixtures

The plan asked for verbatim fixtures this time, after Phase 4 found `fixtures.ts`
claimed verbatim copy and was paraphrased. The stronger answer is that there is
no second copy: `/components` imports `src/content/about.ts` for all five new
sections. A fixture that *is* the content cannot drift from it. The homepage's
fixtures are left alone — rewriting them is a Phase A change with a Phase A gate
run behind it.

### Negative-tested rather than trusted twice

Eight mutations in two batches, each caught by the check written for it and most
by a second, independent one:

| Mutation | Caught by |
|---|---|
| Overlap margin removed | both overlap widths (1440 and 390) |
| Panels reversed to match the original's DOM | render order **and** column geometry |
| `hadzabe.jpg` restored to the cards | the `<img>` check, the src scan **and** monogram distinctness |
| Gold numerals on the light cells | numeral colour, the gold-on-light check **and** the DOM probe at 2.92:1 |
| Vision/Mission scrim tuned to /30 | the pixel probe, all four runs |
| Reduced-motion guard dropped | the reduced-motion check |
| `sr-only` span following the animation | the assistive-tech truth check **and** the counter value check |
| `opsz 11` removed from the numerals | the display-face check, naming all six runs |

### What was built

| File | What |
|---|---|
| `src/components/PageBanner.tsx` | h1 over a full-bleed photograph |
| `src/components/VisionMission.tsx` | two panels on photography, visual order |
| `src/components/StatementSection.tsx` | centred heading + a `65ch` measure |
| `src/components/CounterStrip.tsx` | the overlapping strip and the count-up |
| `src/components/TeamGrid.tsx` | monogram cards (decision G) |
| `scripts/derive-scrim.mjs` | solves each scrim from the contrast requirement |
| `scripts/verify-phase8.mjs` | the gate — 40 checks |

Changed: `src/app/components/page.tsx` (five sections under the real content),
`scripts/lib/contrast-probe.mjs` (`measureOverMedia` returns the runs it
sampled, so a caller can assert its copy was measured rather than trusting a
failure count of zero — additive, and Phases 3 and 5 re-run to prove it).

### Verification

```
npm run build                    clean
npm run lint                     clean
node scripts/verify-phase1.mjs   PASS
node scripts/verify-phase2.mjs   PASS — 37 checks
node scripts/verify-phase3.mjs   PASS — 41 checks
node scripts/verify-phase4.mjs   PASS — 20 checks
node scripts/verify-phase5.mjs   PASS — 56 checks
node scripts/verify-phase6.mjs   PASS — 39 checks
node scripts/verify-phase7.mjs   PASS — 43 checks
node scripts/verify-phase8.mjs   PASS — 40 checks
node scripts/contrast-audit.mjs  PASS — 27 pairings
```

Run one at a time, per the Phase B operating note. No hangs this session.

Reference at
`docs/design-references/terratanganyikasafaris.com/phase8-components.png`, and
the five new sections were checked by eye against it — the gate measures
properties, not appearance, and defects (2) and (3) above were both found by
looking at the picture.

**Next:** Phase 9 — the `/terra-tanganyika` route. Note that its gate cannot
identify the page by the Welcome copy, which is byte-identical on both pages;
and the "About Us" nav parent still needs the link-or-disclosure call, since
`/faqs/` does not exist.

---

## Session 12 — 2026-08-06 · Phase 9: page assembly

**Status: complete.** Build clean, lint clean, `verify-phase9.mjs` PASS at 32
checks, negative-tested with eight mutations. Every prior gate re-run and green.

### Headline: the page was three files; the finding was a 404

Assembly itself was small — a route, eight sections in live-site order, no
strings in the route file. What Phase 9 was *for* showed up in the first
measurement:

```
200  /terra-tanganyika
404  /terra-tanganyika/     <- the only form anything links to
```

`output: "export"` with `trailingSlash` off writes `out/terra-tanganyika.html`.
Every internal href in this build ends in a slash, because the live site is
WordPress and the extraction was carried verbatim: the nav's "Terra Tanganyika"
child, the homepage hero's "Read more of us" CTA, and every result indexed for
this page over two years. They are plain `<a>` elements, so each one is a hard
navigation to a URL the export did not answer.

**Phase 4 could not have caught it and did not fail to.** It compared 35 hrefs
against the extraction, and every one of them pointed at a page that did not
exist, so "the href is correct" and "the link works" were the same claim by
default. This is the first build where a link has somewhere to go, and therefore
the first where the two can disagree.

Fixed with `trailingSlash: true`, which is the right fix rather than the
convenient one. The alternative — stripping slashes out of the content's hrefs —
changes URLs the old site has served for years in order to fix how we write
files. Preserving a slug for SEO continuity is pointless if the trailing slash it
was indexed with 404s.

### The gate's first run failed, and the page was right

It demanded "Remarkable Safari Territory" and the page does not say it.

That heading is `239186d9`, inside container `6c305a06`, which carries
`elementor-hidden-desktop` **and** `-tablet` **and** `-mobile` — the exact
signature Phase 1 used to conclude the homepage's two disabled sections were
switched off rather than responsive. It never renders on the live site, and
Terra's logo raster has the script line baked into the mark.

The extraction cannot say so on its own, and that is the part worth carrying:
`renders` is recorded per **top-level** section, and the extractor deliberately
un-hides disabled containers to read their copy. A hidden container *nested
inside* a rendering one therefore comes back looking exactly like content.

**`verify-phase4.mjs` has the same blind spot and passes by coincidence** —
`HeroSlider` happens to render an identical string as the hero tagline, so the
homepage gate asserts a real string for a reason that is not true. Left alone: it
is green and its subject is unaffected, and editing a passing gate for a defect
it has not exhibited is how green gates stop meaning anything.

Phase 9 derives the hidden set from `dom.html` at run time rather than listing
it, so a re-extraction that un-hides the strip puts the copy straight back into
the required set. The exclusion is its own check with a floor on it — a subtree
walk that silently matched nothing would loosen the gate while printing "ok".
And the two contact strings in that strip are asserted separately by name,
because Phase 3 deliberately revived them into the header at `wide:` and the
drawer at every width; excluding them silently would have dropped real coverage
while looking like a tidy-up.

### What was built

| File | What |
|---|---|
| `src/app/terra-tanganyika/page.tsx` | Eight body sections in live-site order, plus chrome |
| `scripts/verify-phase9.mjs` | The gate — 32 checks |
| `next.config.ts` | `trailingSlash: true` |

Nothing else changed. The five Phase 8 components and `about.ts` went in as
built — which is what "the gallery renders the real content, not fixtures" was
supposed to buy, and did.

### Two things the plan expected that turned out already done

- **The nav needed no wiring.** "ABOUT US" already ships `href: null` from Phase
  4, which `SiteHeader` and `NavDrawer` both render as a disclosure, and its two
  children are the extraction's own. The open question was link-or-disclosure;
  the answer was already in the content layer.
- **Eight body sections, not the nine the checklist said.** The ninth in the
  section map is the footer, which is chrome. The same off-by-one Phase 4
  restated for the homepage, from the same cause: counting a section map rather
  than the sections in `main`.

### `innerText` uppercases — third time, third direction

The section-order check reported the team block absent from a page it is plainly
on: the eyebrow is "Meet Our Team" and `label-ui` uppercases it. Phase 4 hit this
on a verbatim check and switched that check to `textContent`; Phase 6 hit it in
the extractor and added `textSource`.

Phase 4's answer is not available here. This check reads `innerText` *because*
visual order is its subject, and `textContent` is DOM order — which is exactly
what the `row-reverse` check exists to distinguish it from. Case-folded the
position lookups only; the verbatim check still owns the exact strings.

### Negative-tested rather than trusted twice

Eight mutations in two batches:

| Mutation | Caught by |
|---|---|
| Panels reversed to the original's DOM order | row-reverse **and** section order |
| Overlap margin removed from the counter strip | both overlap widths (1440 and 390) |
| A plausible clause appended to the sustainability body | verbatim copy |
| Two team members given the same monogram | monogram distinctness |
| Decision H reverted ("afari", "Reservation manager") | both decision-H checks |
| `trailingSlash` turned back off | the link checks **and** the 4xx check |
| `StatementSection` dropped from the route | verbatim copy **and** section order |
| CTA button pointed at an unbuilt `/about/` | the link-resolution check |

The `trailingSlash` mutation is worth a note of its own: it 404'd the whole page,
and the **identity check reported `h1 = "404"` before anything else could
misread the error page as content**. A gate pointed at a 404 that goes on
measuring is a gate that reports confident numbers about nothing — the Phase 5
nav finding in its most literal form.

### Verification

```
npm run build                    clean
npm run lint                     clean
node scripts/verify-phase1.mjs   PASS
node scripts/verify-phase2.mjs   PASS — 37 checks
node scripts/verify-phase3.mjs   PASS — 41 checks
node scripts/verify-phase4.mjs   PASS — 20 checks
node scripts/verify-phase5.mjs   PASS — 56 checks
node scripts/verify-phase6.mjs   PASS — 39 checks
node scripts/verify-phase7.mjs   PASS — 43 checks
node scripts/verify-phase8.mjs   PASS — 40 checks
node scripts/verify-phase9.mjs   PASS — 32 checks
node scripts/contrast-audit.mjs  PASS — 27 pairings
```

Run one at a time, per the Phase B operating note. No hangs this session.

Phase 9 covers: page identity (the Welcome copy is byte-identical on both pages
and cannot be used) · 46 strings from the extraction character for character in
authored casing · the hidden-container exclusion, floored and reported · popup
842 · ten sections in live-site order · Vision before Mission on screen *and* in
the DOM, with the extraction still Mission-first · the `-4em` overlap measured as
geometry at two widths · decision G in three directions · decision H in both ·
8 images decoded and their alt strings matched against the manifest · the
counters' real figures in the served HTML before any JS runs · every internal
link resolved, with the not-yet-built set pinned · zero third-party requests ·
no overflow at 390/768/1440 · zero failed requests.

Reference at
`docs/design-references/terratanganyikasafaris.com/phase9-about.png`, checked by
eye end to end — the gate measures properties, not appearance, and Phase 8's two
worst defects were both found by looking at the picture.

**Next:** Phase 10 — QA. Breakpoint edges at `n-1`/`n`, keyboard and ARIA on the
assembled document, a contrast re-audit against the real copy on the real page,
and the counter animation under `prefers-reduced-motion`.

---

## Session 13 — 2026-08-06 · Phase 10: QA

**Status: in progress.**

### Context was recovered from disk, not from the log

This session opened with Phase 10 already part-built and **nothing written down
about it**. The planning files ended at "Next: Phase 10"; the filesystem said
otherwise:

| Artefact | Written | What it means |
|---|---|---|
| `scripts/verify-phase10.mjs` | 16:55, 1114 lines, 11 check groups | The gate exists and its docblock is complete |
| `src/lib/nav.ts` | new, untracked | `isCurrentPath`, normalising the trailing slash on both sides |
| `src/components/SiteHeader.tsx` | 16:54 | Current-page underline, white rather than gold, with the ratio for the choice in the docblock |
| `src/components/NavDrawer.tsx` | 16:55 | `aria-current="page"` + the original's gold, legal there because the drawer's ground is flat slate |

So a defect had already been found and fixed — **neither nav surface marked the
current page** — in the first build where the question could be asked at all.
Until `/terra-tanganyika/` shipped there was one page, and "which of these links
is the one you are on" had no answer to get wrong.

Whether the gate had ever been *run* was not recorded either way, so it is being
run from a clean build rather than assumed.

### Phase 10 found four defects; three were invisible to every earlier gate

**1. `cn()` had been deleting font sizes since Phase 3, on both pages.**
`tailwind-merge` does not know this project's theme, read `text-h3` as a colour,
saw `text-white` after it, and dropped the size. Four call sites: the drawer's
nav items at 16px where their own docblock says 24, the counter numerals at 16px
below 769px, the counter labels, and the experience-carousel measure.

It was found by a **contrast** check. Phase 10 marked the current page in the
drawer in the original's gold; gold on brown is 3.64:1, legal above 24px and a
failure below it, and the probe reads the *computed* size. The colour was right,
the threshold was right, the size was wrong — and the failure mode of a dropped
size is inherited text, which always looks like a choice.

Fixed in `cn()` rather than at the four call sites, so the trap is not left armed
for component six. Conflict resolution is unchanged in both groups.

**2. Neither nav surface marked the current page** — the first build where the
question could be asked, since until this page shipped there was one page.

**3. The header had no ABOUT US dropdown** where the original has one. Rebuilt on
request, state-driven rather than `:hover`, because a CSS-only panel would have
been unreachable without a mouse and would have left `aria-expanded="false"` on a
panel that was on screen.

**4. That dropdown reopened itself on Escape.** Opening on focus reads well until
the Escape handler returns focus to the toggle, the event bubbles back, and the
panel reopens. A check of "Escape closes it" passes on that; only the whole
sequence shows it.

### Three gates were measuring the wrong set the moment the dropdown existed

None was wrong before, and all three would have gone on printing numbers:

- `navRows` in Phases 3, 5 and 10 used a **descendant** `li` query, so the
  dropdown's two items — below the bar by design — turned "does the bar wrap"
  into "is anything below anything": 11 items over 3 rows at every inline-nav
  width. Scoped to `:scope > li`.
- The drawer's `aria-expanded` checks in Phases 5 and 10 used an unscoped
  `button[aria-expanded]`, which now finds the header's toggle first — and at
  390px it is `display: none`, which `querySelector` does not care about. Phase 5
  reported `expanded=false` on a panel that had visibly slid out.
- The current-page distinguishability check took `current[0]` document-wide, and
  the header's marked link comes first, so a drawer check had become a header
  check. **This one only surfaced under mutation**: colouring the drawer's
  current item like its siblings left the gate green.

The pixel probe also needed a rule it had never needed: a run inside an opaque
panel sits on that panel, whatever the panel sits on. Without it the dropdown's
links would have been sampled against the elephant behind the header — and at
rest the panel is `visibility: hidden`, **which still has client rects**, so the
probe would have reported a confident ratio for text nobody can see.

### Verification

```
npm run build                     clean
npm run lint                      clean
node scripts/verify-phase1.mjs    PASS
node scripts/verify-phase2.mjs    PASS — 37 checks
node scripts/verify-phase3.mjs    PASS — 41 checks
node scripts/verify-phase4.mjs    PASS — 20 checks
node scripts/verify-phase5.mjs    PASS — 56 checks
node scripts/verify-phase6.mjs    PASS — 39 checks
node scripts/verify-phase7.mjs    PASS — 43 checks
node scripts/verify-phase8.mjs    PASS — 40 checks
node scripts/verify-phase9.mjs    PASS — 32 checks
node scripts/verify-phase10.mjs   PASS — 69 checks
node scripts/contrast-audit.mjs   PASS — 27 pairings
```

Negative-tested with six mutations in two batches; each was caught by the check
written for it and four by two or more. Two of them found gate defects rather
than confirming gate strength, which is why they are worth running.

Reference at
`docs/design-references/terratanganyikasafaris.com/phase10-about-390.png`,
checked by eye end to end.

**Phase B is complete.** `/terra-tanganyika/` is built, assembled and measured as
operable. The open items for the user are unchanged and listed in `task_plan.md`:
the "2 Years of Experience" figure, four real headshots, the route slug, the
eight nav destinations that 404 until their pages exist, and the homepage's
all-caps eyebrows.

---

## Session 14 — 2026-08-06 · Phase C kickoff: the FAQs page

**Request:** redesign the old site's FAQs page onto the Phase A/B system.
**Status:** planned. Phases 11–15 appended to `task_plan.md`; no source changed.

### Reconnaissance (done before planning, recorded in `findings.md`)

Five things were established against the live site, and three of them contradict
what the screenshot shows:

1. **`/faqs/` is canonical.** `/faq/` and `/faqs` both 301 to it, so the trailing
   slash the build already emits is the right form — no repeat of Phase 9's 404,
   provided `trailingSlash: true` stays on. The nav has pointed here since
   Phase 4, and Phases 9 and 10 **pin it as known-missing**, so building the page
   requires un-pinning it in both.
2. **The accordion is `elementskit-accordion.default`, not Elementor stock.** A
   first probe using every Elementor-accordion selector (`.elementor-tab-title`,
   `details`, `[role="tab"]`) reported **0 items on a page with 16**. Zero prints
   as cleanly as any other number — the Phase 7/8 lesson arriving before a line
   of code was written.
3. **Two widgets, not one.** `3b7f0f7` holds questions 1–8, `42040feb` holds
   9–16, and above 767px they are **two side-by-side columns**, stacking below.
   The screenshot in the request shows one sequential full-width list, which is
   the ≤767px rendering — so the picture and the desktop page disagree, and only
   measurement says which is which.
4. **The numbering is authored into the copy.** The title string is literally
   `"1. What is the best time to go on a safari in Tanzania?"`; `::before` and
   `::after` are `none`. That hard-codes the order *and* the column split into
   the content.
5. **The answers are rich text** — `p`, `ul`, `li`, `strong`, and an `h4` inside
   question 5's body. Every content type in this build is `string` or `string[]`.

### The measurement that shapes the build

**Four of six sections already exist**, one needs a single optional field, and
one is new. Against Phase B's five new components, this page is mostly a
container for one hard part — and the hard part is not the accordion mechanics,
it is that **nothing in the content layer can express a bulleted list**.

**The banner's scrim cannot be copied from About.** The original ships `#242B30`
— Terra's own slate — at opacity **0.3**. Phase 8 derived **0.51** as the floor
for the same constraint on About, set not by the banner's own large `h1` but by
the transparent header's nine 12px nav labels sitting on the same photograph.
Different photograph here, so it gets derived again.

**`plane-scaled.jpg` is not obviously `plane.jpg`.** The CTA band's background
resolves to WordPress's 2560px `-scaled` derivative at 374 KB; `public/assets/`
holds a `plane.jpg` at 141 KB. "We already have it" is a claim Phase 11 tests
rather than assumes.

### Decisions taken (K–N, all answered by the user before planning)

| # | Decision |
|---|---|
| K | **Typed block model** for answers — `Run`/`AnswerBlock`, no `dangerouslySetInnerHTML`. The verbatim gate only works because every string stays comparable to the extraction character for character |
| L | **Strip the "1. "…"16. " prefixes**; the component renders the index. A deliberate departure from carry-verbatim, like decision H, so the gate asserts the strip **and** that the extraction still has the digits |
| M | **Single column, centred measure.** Reading order 1→16 at every width; opening a panel never reflows a neighbour |
| N | **Multiple panels open, all closed on load.** A closed list shows all 16 questions at once, which is what an FAQ index is for |

Four more were applied by precedent rather than asked, and flagged in the plan:
the "reeceive" typo is **fixed** and the empty `<h4>` **dropped** (decision F/H —
mechanical, not wording); the `<a href="#collapse-…">` toggler becomes a
`<button>` (the Phase 5 and Phase 10 call); and the nav's "FAQ’s" is **left
alone**, because it is pinned by three gates and editing it is a Phase A change.

### The deferred refactor that is now due

Phase B's operating note defers the `home.ts` → `site.ts` chrome extraction to
"when page three lands". **This is page three.** `about.ts` already imports its
chrome from `home.ts`; a third page doing the same makes the wrong direction
permanent. It is blocked on `verify-phase4.mjs`, which parses `home.ts` **as
text** and is guarded only by `declared.size > 0` — so moving entries out would
leave that gate green while shrinking what it covers. Planned into Phase 12 as
one step: move the entries, re-point the gate, prove it by mutation.

### Plan

Phases 11–15: reconnaissance & extraction → types, content and the `site.ts`
refactor → `FaqAccordion`/`AnswerBody` + the banner subtitle → assembly → QA.
Phase 11 is next.

**Files touched this session:** `findings.md`, `task_plan.md`, `progress.md`.
No source changed.

## 2026-08-21 — Cultural page resume

- Ran the planning-with-files session catch-up script; it returned no recovery output.
- Inspected the worktree, planning-file locations, app file inventory, package metadata, and applicable workflow skills.
- Next: recover the exact cultural-page scope from the existing plan and inspect the source/reference material.
- Confirmed that the active root plan remains FAQ-specific and that the cultural route/research corpus do not yet exist.
- Preserved the FAQ work as-is and recorded the user-directed scope change to `/cultural/`.

---

## Session 15 — 2026-08-07 · Phase 11: FAQs reconnaissance & extraction

**Request:** proceed with Phase C.
**Status:** Phase 11 complete. `verify-phase11.mjs` PASS — 52 checks.

### What was built

- `faqs` registered in `PAGES` (`scripts/lib/paths.mjs`). Phase 6's per-page
  namespacing did hold: the homepage and About artefacts are untouched, and the
  gate asserts all three extraction URLs are distinct rather than trusting it.
- **`extract-content.mjs` learned `elementskit-accordion.default`** — the class
  contract `.elementskit-card` → `.elementskit-card-header` →
  `a.ekit-accordion--toggler` → `span.ekit-accordion-title`, panel in
  `.elementskit-card-body`.
- **Decision K's block parser at extraction time** — `p`/`ul`/`li`/`strong`/`h4`
  → `AnswerBlock[]`, so the content module and the gate share one shape.
  Anything outside the measured tag set lands in `unsupported` and exits the run
  non-zero; the artefact is written first so a failing run leaves evidence.
- `cheetar-from-serengeti.jpg` shipped to `public/assets/` with alt text written
  from having opened it. It is *not* `from-serengeti.jpg` (a buffalo herd) and
  not `Cheetar-1.jpg` — three confusable names, three distinct files.

### The measurement that corrected the plan

**The CTA band is `Mkomazi-rhino-2.jpg`, not `plane-scaled.jpg`.** Recon named
the wrong section: `plane-scaled.jpg` belongs to the *newsletter* band, on child
container `73b6ffbc`, and resolves to the `plane.jpg` original already shipped.
So the page needs **one** new image, not the "one new, one to check" recon
predicted. The section map in `task_plan.md` is corrected.

Two more corrections, both recorded in `findings.md`:

- **Two panels are open on load, not one** — item 1 and item 9, because the two
  widgets are independent single-open groups.
- **`innerText` is presentation-dependent on a collapsed panel.** 14 of 16 are
  collapsed, and `innerText` falls back to `textContent` on a non-rendered
  element — so one field would carry block separators for two answers and not
  for the other fourteen. Stored with `textContent` deliberately. That is the
  fourth `innerText` trap in this build, and the first not caused by CSS.

### How the block parser is checked

Not by its own count — that was Phase 7's hole. Round-trip: every answer
re-serialised to markup and compared to the `answerHtml` it was parsed from,
16/16 exact. Plus an independent tag census against the source: p 16 · ul 11 ·
li 40 · h4 1 · strong 28, all equal to the modelled counts. Every accordion
check carries a floor, because a first probe with Elementor-stock selectors
returned **0 items on a page with 16**.

The gate also asserts the things later phases depart *from* are really there:
all 16 authored `"N. "` prefixes, the "reeceive" misspelling, exactly one `h4`
and it is empty, every toggler an `<a>` with no role.

### Verification

```
npm run build                     clean
npm run lint                      clean
node scripts/verify-phase1.mjs    PASS
node scripts/verify-phase2.mjs    PASS — 37 checks
node scripts/verify-phase3.mjs    PASS — 41 checks
node scripts/verify-phase4.mjs    PASS — 20 checks
node scripts/verify-phase5.mjs    PASS — 56 checks
node scripts/verify-phase6.mjs    PASS — 39 checks
node scripts/verify-phase7.mjs    PASS — 43 checks
node scripts/verify-phase8.mjs    PASS — 40 checks
node scripts/verify-phase9.mjs    PASS — 32 checks
node scripts/verify-phase10.mjs   PASS — 69 checks
node scripts/verify-phase11.mjs   PASS — 52 checks
node scripts/contrast-audit.mjs   PASS — 27 pairings
```

**Files touched:** `scripts/lib/paths.mjs`, `scripts/extract-content.mjs`,
`scripts/copy-assets.mjs`, `scripts/verify-phase11.mjs` (new),
`docs/research/terratanganyikasafaris.com/raw/faqs/*` (new),
`public/assets/cheetar-from-serengeti.jpg` (new), planning files.

**Phase 12 is next:** types, `src/content/faqs.ts` generated from the extraction,
decision L's prefix strip asserted in both directions, and the deferred
`home.ts` → `site.ts` chrome refactor with its `verify-phase4.mjs` change.

---

## Session 16 — 2026-08-21 · Phase 12: types, content, and the `site.ts` refactor

**Status:** Phase 12 complete. `verify-phase12.mjs` PASS — 35 checks. Every
prior gate re-run green after the refactor.

### The deferred refactor, done and proved

`src/content/site.ts` now holds the chrome — header, newsletter band, footer,
enquiry popup, and the two images they own. `about.ts` and `faqs.ts` both import
it from there; `home.ts` re-exports it so `import * as content from
'@/content/home'` still sees the whole page.

The blocker was real, and measuring it was worth the five minutes.
`verify-phase4.mjs` parsed `home.ts` as text and passed on `declared.size > 0`.
With `plane.jpg` deleted from the content layer outright, **that check still
printed `ok`** — "21 declared entries match the Phase 2 manifest exactly". Every
entry it found did match; it found one fewer. The replacement pins the union of
both modules against an explicit 22-source list and names which file the chrome
images belong in. Three mutations, each caught.

The gates' TypeScript loader moved to `scripts/lib/load-content.mjs` in the same
change — `verify-phase7.mjs` hardcoded a two-file emit and stopped resolving the
moment About's chrome import changed from `./home` to `./site`.

### `src/content/faqs.ts`

Generated from `raw/faqs/content.json`, not retyped — 16 questions and 84 runs
across 27 answer blocks is well past what transcription survives. Decision L's
prefix strip, the "reeceive" fix and the dropped empty `h4` are applied by the
generator, which throws rather than guesses: on a missing prefix, on an ordinal
out of source order, on a non-empty `h4`, on a duplicate id.

The ids are derived from the questions with function words dropped
(`best-time-go-safari-tanzania`), so `aria-controls` reads as something in
review and cannot drift from the copy.

### Two gate defects the gate's own checks found

**The independent recount disagreed: 106 against 105.** The hole was at
`body: string[]` — the counter descended into the array, met bare strings, and
returned without counting. The same nested-array hole Phase 7 found, in the
walker written to catch it. Two walkers name their blind spots by disagreeing;
one walker with a pinned count needs the pin to be right.

**The copy net could not see the popup.** It records copy under `buttonTexts` /
`fieldPlaceholders` — arrays of bare strings with no key to match on — so "Send"
sat outside the net. Found because the chrome check reports the strings it could
not account for rather than a count.

### Negative-tested with eight mutations

Six against the content module: an invented clause on an answer run, emphasis
moved within a list item, a restored ordinal, the typo fix reverted, two
questions swapped, the dropped `h4` restored. **Two against the extraction
itself**: ordinals stripped from `content.json`, and "reeceive" quietly
corrected there — both fail, which is why the departures are asserted in both
directions.

Worth noting: the swap was caught by **one** check, the deep-equal, against two
or three for the others. Order across the decision-M seam has a single line of
defence.

### Verification

```
npm run build                     clean
npm run lint                      clean
node scripts/verify-phase1.mjs    PASS
node scripts/verify-phase2.mjs    PASS — 37 checks
node scripts/verify-phase3.mjs    PASS — 41 checks
node scripts/verify-phase4.mjs    PASS — 22 checks  (was 20; +2 for the pinned union)
node scripts/verify-phase5.mjs    PASS — 56 checks
node scripts/verify-phase6.mjs    PASS — 39 checks
node scripts/verify-phase7.mjs    PASS — 43 checks
node scripts/verify-phase8.mjs    PASS — 40 checks
node scripts/verify-phase9.mjs    PASS — 32 checks
node scripts/verify-phase10.mjs   PASS — 69 checks
node scripts/verify-phase11.mjs   PASS — 52 checks
node scripts/verify-phase12.mjs   PASS — 35 checks
node scripts/contrast-audit.mjs   PASS — 27 pairings
```

**Files touched:** `src/types/content.ts`, `src/content/site.ts` (new),
`src/content/faqs.ts` (new), `src/content/home.ts`, `src/content/about.ts`,
`scripts/lib/load-content.mjs` (new), `scripts/verify-phase4.mjs`,
`scripts/verify-phase7.mjs`, `scripts/verify-phase12.mjs` (new), planning files.

**Phase 13 is next:** `FaqAccordion`, `AnswerBody`, the banner subtitle, and the
derived scrim for a photograph that is not About's.

---

## Session 17 — 2026-08-21 · Phase 13: `FaqAccordion`, `AnswerBody`, the banner subtitle

**Status:** Phase 13 complete. `verify-phase13.mjs` PASS — 42 checks. Every prior
gate re-run green, including the four that share the contrast probe this phase
had to repair.

### The finding that mattered

**The DOM contrast probe has been skipping every `/opacity` colour in the build
since Phase 3.** `CONTRAST_PROBE` parsed computed colours with an `rgba?()`
regex; Tailwind v4 compiles `text-ink/80` to `color-mix(in oklab, …)`, which
Chromium computes to `oklab(L a b / A)`. The regex returned `null`, and `null`
meant *skip this run* — silently.

Eighteen call sites paint body copy that way, across `MediaTextSection`, both
carousels, `StatementSection`, the footer and the drawer. Measured before and
after on the Phase 3 gate: **111 pairings → 148**.

Nothing was failing, and that is worth saying plainly. The hole cost no defect on
the first two pages; it cost the meaning of four green gates.

It was found by a **floor**, not by a failure: the accordion's contrast check
asks whether the probe resolved its questions and answers by name, and 18 came
back where 118 elements held text. Third time in this build — Phase 5's nav,
Phase 8's monogram, now this.

Fixed by resolving colours through a 1×1 canvas instead of parsing more syntaxes,
so the probe cannot fall behind the next colour space the toolchain emits. The
same hole then appeared one file over, in this gate's own scrim check.

The first thing the repaired probe did was fail on the component that exposed it:
the rendered index numerals shipped at `text-brown/70`, **3.24:1 at 20px**. Now
full `brown`.

### Built

`AnswerBody` — decision K's blocks, no `dangerouslySetInnerHTML` anywhere.
`FaqAccordion` — 16 disclosures, `<button>` inside a real `h3`, `aria-expanded`
and `aria-controls` both resolving, `grid-template-rows: 0fr → 1fr` for height
without measuring in JS, and `prefers-reduced-motion` removing the transition
rather than shortening it. `PageBanner` gained the optional subtitle, inert on
About. All rendered in `/components` off `src/content/faqs.ts`, not fixtures.

### The scrims: a derivation and an observation that disagreed

`derive-scrim.mjs` said the FAQs CTA photograph needs 0.69 against the 0.65
`CtaBand` ships. The rendered page says **4.81:1 at 0.65** — a pass. The
derivation composites the whole band; the copy sits in a centred 860px column
over a darker part of the frame.

So this was a thin margin, not a failure, and it is recorded as such rather than
as a bug narrowly avoided. Raised to **72%** (p5 5.68) for the margin Phase 5
established, and the value is now pinned by the gate instead of being a number in
a class name that nothing reads.

The banner's scrim was re-derived rather than copied from About, as planned. Its
floor came out at **0.51 — the same figure as About's, for a different
photograph**. The original ships 0.3, which fails, as predicted.

### Negative-tested with eight mutations

Single-open restored (3 checks), item 1 pre-expanded (5), the toggler back to an
`<a>` (caught by the floor, which aborts the run), the reduced-motion guard
dropped (1), the scrim reverted to 65% (1), the subtitle as an `h4` (4), the
subtitle always rendered so About gains an empty node (1), the index numerals
back to `brown/70` (1 check, 16 runs).

Two of those exposed **gate** defects rather than confirming gate strength, which
is why they are worth running: the 65% revert originally *passed*, and the `h4`
mutation originally *crashed the gate* instead of failing it. Three more gate
bugs were found the same way and are recorded in `findings.md` —
`checkVisibility()` ignoring `visibility` by default, Playwright scrolling before
it clicks, and `transition-none` leaving `transition-duration` untouched.

### Verification

```
npm run build                     clean
npm run lint                      clean
node scripts/verify-phase1.mjs    PASS
node scripts/verify-phase2.mjs    PASS — 37 checks
node scripts/verify-phase3.mjs    PASS — 41 checks (148 pairings, was 111)
node scripts/verify-phase4.mjs    PASS — 22 checks
node scripts/verify-phase5.mjs    PASS — 56 checks
node scripts/verify-phase6.mjs    PASS — 39 checks
node scripts/verify-phase7.mjs    PASS — 43 checks
node scripts/verify-phase8.mjs    PASS — 40 checks
node scripts/verify-phase9.mjs    PASS — 32 checks
node scripts/verify-phase10.mjs   PASS — 69 checks
node scripts/verify-phase11.mjs   PASS — 52 checks
node scripts/verify-phase12.mjs   PASS — 35 checks
node scripts/verify-phase13.mjs   PASS — 42 checks
node scripts/contrast-audit.mjs   PASS — 27 pairings
```

**Files touched:** `src/components/AnswerBody.tsx` (new),
`src/components/FaqAccordion.tsx` (new), `src/components/PageBanner.tsx`,
`src/components/CtaBand.tsx`, `src/app/components/page.tsx`,
`scripts/lib/contrast-probe.mjs`, `scripts/derive-scrim.mjs`,
`scripts/verify-phase13.mjs` (new), planning files.

**Phase 14 is next:** the `/faqs/` route, and un-pinning it in the Phase 9 and 10
gates — where the About gates are expected to fail first, which is the mechanism
working rather than a regression.

---

## Session 18 — 2026-08-21 · Phase 14: page assembly

**Status:** Phase 14 complete. `verify-phase14.mjs` PASS — 22 checks. All prior
gates green. `/faqs/` is built, reachable and measured.

### Built

`src/app/faqs/page.tsx` — four body sections in live-site order, no strings in
the route file. Four of the page's six containers are chrome the build already
had, so the route is thin by design.

### The pin that was not pinning anything

`verify-phase9.mjs` kept a `NOT_BUILT_YET` set so a destination that starts
resolving has to be a deliberate edit. **The check on it was a tautology**: it
filtered the page's hrefs down to those *in* the set, then asserted every member
of that filtered list was in the set. Nothing was fetched, ever.

It was caught because `/cultural/` landed in this working tree from another
branch of work and the gate stayed green with a stale pin. Each pinned
destination is now requested, and one that resolves fails by name — proved by
re-pinning `/faqs/` and watching it fail.

Two entries left the list: `/faqs/` deliberately, `/cultural/` because the route
exists and resolves.

**A planning correction:** the plan said `/faqs/` was pinned in `verify-phase9`
*and* `verify-phase10`. It is not — Phase 10 has no link check at all.

### "No strings in the route file" checked the wrong thing twice

The first version scanned raw source for quoted literals and failed on three
matches that were all prose inside the route file's own docblock. Comments are
stripped now.

The second version then **passed** a mutation that added a bare
`<p>Frequently asked questions about safaris</p>` to the JSX — the likelier
mistake by far, and the one a reviewer skimming a diff would also miss. Quoted
literals were never the risk. It scans JSX text children too.

### Two more things measurement corrected

**Page identity needed a structural claim, not a count.**
`button[aria-controls][aria-expanded]` counts 18 on this page — sixteen
disclosures plus the header dropdown and the drawer's submenu toggle. Scoped to
`h3 > button[aria-controls]`, which is also the claim worth making. This matters
because three of six sections are shared copy and two carry the *same eids* as
the homepage's.

**Two gates were sharing ports with two others** — phase13 on Phase 9's 3119,
phase14 on Phase 10's 3120. Harmless while gates run one at a time, but it
surfaced as a stale-build warning the moment a concurrent process held a port.
Moved to 3122 and 3123.

### Negative-tested with five mutations

CTA band dropped (1 check), a string typed into the route (1, after the gate was
fixed to see it), newsletter band dropped (1), banner dropped (2), and the route
wired to `about.ts` instead of `faqs.ts` (4).

### ⚠ Concurrent work in this working tree

Another session is building a **Cultural page** in the same checkout:
`src/app/cultural/page.tsx`, `scripts/verify-cultural.mjs`, `.planning/`,
`.superpowers/`, and two commits on top of the branch that were not in this
session's starting snapshot (`9439584`, `fff1c7b`). Nothing of mine conflicts
with it, but `verify-phase9.mjs`'s pin list is now shared ground: `/cultural/`
was un-pinned here because the route resolves.

### Verification

```
npm run build                     clean
npm run lint                      clean
verify-phase1 … 14                all PASS
  phase4  22 · phase9  32 · phase10 69 · phase11 52
  phase12 35 · phase13 42 · phase14 22
node scripts/contrast-audit.mjs   PASS — 27 pairings
```

**Files touched:** `src/app/faqs/page.tsx` (new), `scripts/verify-phase9.mjs`,
`scripts/verify-phase13.mjs`, `scripts/verify-phase14.mjs` (new), planning files.

**Phase 15 is next:** the QA sweep — breakpoint edges, keyboard and ARIA on the
assembled document, heading hierarchy, contrast on the real page with the real
copy, and long-answer behaviour at 390.

---

## Session 19 — 2026-08-21 · Phase 15: QA, and the end of Phase C

**Status:** Phase 15 complete. `verify-phase15.mjs` PASS — 42 checks.
**Phase C is complete.** `/faqs/` is built, assembled and measured as operable.

### The sweep

Breakpoint **edges** at `n-1` and `n` — 390 · 540/541 · 768/769 · 1024 ·
1240/1241 · 1440 · 1799/1800 — each asserting the h1/h2 ladder, the header
height, the nav's inline/drawer switch, decision M's single column, and no
horizontal overflow. Decision M's expectation is a **constant** 1 at every
width, which is the whole point of it.

Keyboard: Enter **and** Space on all sixteen (32 pairs), tab order through
sixteen collapsed **and** sixteen expanded, focus visible, and focus surviving an
earlier panel closing above the scroll position. All of it passed first time —
worth recording as a null result rather than as a triumph. The expanded tab pass
is the one that earns its keep later: none of these answers contains a link
today, and the check exists for the one that eventually does.

Heading ladder on the assembled document: 23 headings with every panel open, no
level skipped. Contrast on the real page with the real copy: 119 DOM pairings and
13 pixel-sampled runs over photography, questions and answers both reached by
name. Reduced motion removes the transition and the disclosure still opens.

### Two gate defects, both reporting a plausible page defect

The 390px check said answer 2 "clips its own answer". It does not — on a clean
390px load all sixteen rows equal their content exactly.

**The first diagnosis was wrong.** The obvious story — a transitioned
`grid-template-rows` caught mid-animation after the viewport narrowed — is
plausible, and a settle-poll did not fix it. The real cause: the focus test
earlier in the same run closes panel 2 and never reopens it, and a collapsed
panel has height 0 against real content. Then the new assertion itself read
15/16 for sixteen successful clicks, because it checked `aria-expanded` in the
same turn as the `click()`, before React re-rendered.

Same shape both times: a check that reports a real-sounding defect because of a
precondition it never stated is worse than no check.

### Negative-tested with five mutations

Questions no longer headings (caught by the floor), two columns above 767px
(**6 checks** — every width above the breakpoint, and none below it), a
`max-height` clip instead of the grid animation (3 answers named by number),
panels hidden by height alone so collapsed content stays in the tree, and a
heading-level skip.

### Phase C in total

Five phases, 193 gate checks added (52 · 35 · 42 · 22 · 42), ~25 mutations run.
Four real defects found, one of which was not about this page at all: **the
shared DOM contrast probe had been skipping every `/opacity` colour in the build
since Phase 3** — 18 call sites, 111 → 148 pairings on the Phase 3 gate after the
fix. Nothing had been failing; four green gates had simply been measuring less
than they claimed.

### Verification

```
npm run build                     clean
npm run lint                      clean
verify-phase1 … 15                all PASS
  1 · 2 (37) · 3 (41) · 4 (22) · 5 (56) · 6 (39) · 7 (43) · 8 (40)
  9 (32) · 10 (69) · 11 (52) · 12 (35) · 13 (42) · 14 (22) · 15 (42)
node scripts/contrast-audit.mjs   PASS — 27 pairings
```

### ⚠ Not committed, and a shared working tree

None of Phases 11–15 is committed. A second session is building a **Cultural
page** in the same checkout (`src/app/cultural/`, `scripts/verify-cultural.mjs`,
`.planning/`, `.superpowers/`, plus two commits on the branch). `/cultural/` was
un-pinned in `verify-phase9.mjs` here because the route resolves.

### Open items for the user, unchanged from the plan

The nav's "FAQ’s" against the page's own "FAQs"; `FAQPage` JSON-LD (not built);
six nav destinations still 404 (`/contacts/` the one a visitor is likeliest to
reach); and Phase B's carried items — the "2 Years of Experience" figure, four
real headshots, the `/terra-tanganyika` slug, and the homepage's all-caps
eyebrows.
