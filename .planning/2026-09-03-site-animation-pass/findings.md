# Findings — Site Animation Pass

Survey of the Terra Tanganyika site against the `animate` skill's build sequence
and its "Never Ship" table. Everything below was read from source in this repo,
not inferred.

## 1. Stack

| Fact | Value |
|---|---|
| Framework | Next.js 16.2.12, React 19.2.4 |
| CSS | Tailwind v4 (`@theme static`), `tw-animate-css` imported |
| Motion library | **None installed.** No `motion` / `framer-motion` in package.json |
| `@base-ui/react` | In deps, **imported nowhere in `src/`** |
| Client components | Button, Carousel, CounterStrip, EnquiryModal, FaqAccordion, Hero(no), InertForm, NavDrawer, SiteChrome, SiteHeader |
| Routes | `/`, `/cultural`, `/faqs`, `/foundation`, `/terra-tanganyika`, `/components`, `/components/homepage` |
| Verification convention | 40+ `scripts/verify-*.mjs` + `measure-*.mjs`, Playwright-driven, run per phase |

The repo's own convention is that **every phase ships a `scripts/verify-*.mjs` gate**.
An animation pass has to follow it or it will be the one unenforced layer.

## 2. Motion tokens that exist

`src/app/globals.css`, `@theme static`, under `/* --- motion --- */`:

```css
--default-transition-duration: 250ms;
--duration-search: 300ms;   /* unreferenced — but see the correction in §10.1 */
--duration-fade: 400ms;
```

> **Corrected in Phase 1 (§10.1).** The line above originally read `DEAD` and
> cited the `SiteHeader.tsx:26` docblock. The docblock says the opposite: "The
> token stays in globals.css; it costs nothing and Phase B may want it." Both
> `--duration-search` and `--duration-fade` are unreferenced; neither is dead in
> the sense of "safe to remove without contradicting a recorded decision".

**There are no easing tokens.** Every transition on the site therefore resolves
to Tailwind's default `ease` / the browser's built-in curves. The skill is
explicit: built-in CSS easings are too weak; UI wants
`cubic-bezier(0.23, 1, 0.32, 1)`.

`@keyframes ken-burns-zoom` is declared in `globals.css:394` and **referenced
nowhere in `src/`** — dead since `HeroSlider` was deleted (`Hero.tsx` docblock:
"one photograph, one headline, two actions, no motion").

## 3. "Never Ship" violations already in the tree

### 3a. `transition-all` — 20 occurrences, automatic review block

| File | Lines |
|---|---|
| `SiteHeader.tsx` | 43, 63, 145, 179, 191, 207, 232, 245, 274 |
| `NavDrawer.tsx` | 248, 264, 273, 308, 330, 362, 374, 399 |
| `Button.tsx` | 100 (`BASE` — every button on the site) |
| `EnquiryModal.tsx` | 69 |
| `FormField.tsx` | 32 |
| `Carousel.tsx` | 88 |
| `ExperienceCarousel.tsx` | 42 |
| `FooterConnect.tsx` | 32 |
| `FooterContact.tsx` | 53 |
| `SiteFooter.tsx` | 59 |

`transition-all` on `SiteHeader.tsx:274` and `NavDrawer.tsx:248/308` is the
expensive case: those are the fixed header and the two full-height drawer
panels, so the browser is asked to watch every animatable property on the
largest boxes on the page.

### 3b. The drawer animates `left` above 1241px

`NavDrawer.tsx:207-209`:

```js
/* >=1241px the panels animate on `left` (-400 -> 0); below it on `translateX`
   (-390 -> 0) at 390px wide. Each breakpoint zeroes the other's property. */
const panelSlide = open ? 'translate-x-0' : '-translate-x-full nav:translate-x-0 nav:left-[-400px]';
```

`left` triggers layout + paint + composite. `translateX` alone is available at
every width — the panel is `fixed` and `w-[390px] nav:w-[400px]`, so
`-translate-x-full` covers both widths without a second property. The
breakpoint split has no remaining justification.

### 3c. The enquiry modal has no motion at all

`EnquiryModal.tsx` is a native `<dialog>` driven by `showModal()` / `close()`.
It appears and disappears instantly, and its `backdrop:bg-slate/75` hard-cuts.
This is the site's primary conversion surface (header Enquire button + every
`opensEnquiry` CTA). No `@starting-style`, no `transition-behavior: allow-discrete`.

### 3d. Ungated `:hover` motion

Image zooms in `SignatureMosaic.tsx:55`, `FeaturedExperiences.tsx:122`,
`ChapterMosaic.tsx:208`, `JourneyGallery.tsx:127` all use
`transition-transform duration-500 group-hover:scale-105`. Three of the four
carry `motion-reduce:` gating; **`SignatureMosaic.tsx:55` carries none**.
None is wrapped in `@media (hover: hover) and (pointer: fine)`, so a touch tap
fires a 500ms zoom that then sticks.

500ms is also outside the skill's band — hover sits in the near-imperceptible
tier, and a card image zoom should read as ~300ms at most.

## 4. Motion that is already correct — do not touch

| Component | Why it passes |
|---|---|
| `FaqAccordion.tsx:163-169` | `grid-template-rows: 0fr → 1fr`, 300ms, `ease-out`, named property, `motion-reduce:transition-none`. This is the skill's own accordion recipe. |
| `Button.tsx:137` | `motion-safe:transition-transform` + `translate-x-1` on the arrow. Named property, gated, 1px. |
| `useCarousel.ts:111` | Reads `prefers-reduced-motion` and switches `scrollTo` behaviour to `auto`. |
| `CounterStrip.tsx:93-94` | Count-up bails outright under reduced motion; mounts only after confirming motion is wanted. |
| `Carousel.tsx:151` | Dots use `transition-opacity` — named property. |

## 5. Where motion is absent and the site would earn it

The homepage is an **editorial, photography-led sequence** (`page.tsx` docblock).
`HomepageEditorial.tsx` renders 10 sections in order, each tagged
`data-home-section="..."`:

`hero → manifesto → beyond-iconic → destinations → experiences → itineraries →
reasons → travel-purpose → trust → plan`

Nothing on any of the 5 content routes has a scroll-triggered entrance. For a
marketing site whose whole argument is a sequence of photographs revealed as you
scroll, this is the single largest gap — and it is the case where the skill's
frequency gate is most permissive (once per section per visit) and its purpose
is nameable (*preventing a jarring change* as content enters the viewport).

`data-home-section` gives every section a stable hook, so a reveal can be
attached without editing ten components.

## 6. Frequency-gate classification (skill step 1)

| Surface | Frequency | Verdict |
|---|---|---|
| Nav drawer open/close | Occasional | Standard animation |
| Enquiry modal open/close | Occasional | Standard animation |
| Section scroll reveal | Once per section per visit | Standard animation |
| Card / image hover | Tens of times/day | Near-imperceptible only |
| Button press | Tens of times/day | 100–160ms feedback |
| Header state at scroll | Continuous | Colour only, no transform |
| Hero first paint | Once per visit | **Rejected** — see below |
| Route transitions | Occasional | **Rejected** — see below |

### Rejected, with reasons

- **Hero entrance on first paint.** The hero is the LCP element and its scrim
  weights are solved against a *rendered* contrast measurement
  (`derive-scrim.mjs`, gated by `verify-phase3` / `verify-phase5`). Fading or
  translating it in delays LCP and moves the exact pixels those gates sample.
  The `Hero.tsx` docblock's "no motion" is a decision with measurement behind it,
  not an omission.
- **Route transitions.** Next 16 exits the page before the next one paints; a
  cross-route animation needs the View Transition API, and the header is `fixed`
  with `data-over-media` state that differs per route. Cost is high, purpose is
  weak ("delight" on a navigation that happens tens of times per session).
- **Reviving `ken-burns-zoom`.** The hero is now one still photograph by
  decision. Reviving the keyframes would re-open a settled call. Delete instead.

## 7. Constraints this pass inherits

1. **`prefers-reduced-motion` ships with the animation, never after.** The repo
   already treats it as a gate (`CounterStrip`, `FaqAccordion`, `useCarousel`).
2. **No new motion library.** Everything below is reachable with CSS
   transitions, `@starting-style`, and one IntersectionObserver. Installing
   Motion for a fade would fail the skill's "cheapest tool that works" rule.
3. **Extend the existing token block, don't fork it.** Easing tokens go in the
   same `/* --- motion --- */` group in `@theme static`.
4. **Server Components stay server.** The reveal must not force
   `HomepageEditorial` or the ten section components to `'use client'`.
5. **Contrast gates must keep passing.** Any opacity animation over the hero or
   the cinematic CTA bands has to settle at the opacity the scrim was solved for.

## 8. Recipes that apply

From `.claude/skills/animate/RECIPES.md`: **Modal** (L80), **Drawer / sheet**
(L107), **Accordion** (L155, already satisfied), **Stagger a group entrance**
(L170), **Scroll reveal** (L238), **Button press** (L9).

---

## 9. Mobile and responsive behaviour

Added after the first survey. The initial pass classified motion by *surface*;
this section classifies it by *viewport*, and it turns up a class of defect the
first pass missed entirely — **animations that fire on a viewport change rather
than on a user action**. None of these are visible in a desktop review, because
a desktop review never resizes the window.

### 9.1 `transition-all` + breakpoint-conditional dimensions = layout animating on every resize

This is the finding that reframes Phase 2. Three elements carry `transition-all`
*and* a dimension that changes at a breakpoint:

| File | Class | What animates on a viewport change |
|---|---|---|
| `SiteHeader.tsx:274` | `h-[60px] … transition-all nav:h-[77px]` | Header **height**, crossing 1241px |
| `NavDrawer.tsx:248` | `w-[390px] … transition-all nav:w-[400px]` | Level-2 panel **width** |
| `NavDrawer.tsx:308` | `w-[390px] … transition-all nav:w-[400px]` | Level-1 panel **width** |
| `ExperienceCarousel.tsx:42` | `p-8 transition-all tablet:p-10` | Card **padding**, crossing 769px |

Rotating a tablet, or dragging a desktop window across a breakpoint, animates
layout properties over 250ms. On a phone it is worse than a rotation-only case:
mobile browsers fire a resize when the address bar collapses on first scroll
(see 9.8), so the header height transition can run *during* a scroll.

Phase 2 removes this as a side effect of naming the properties — none of the
four intends to animate a dimension.

### 9.2 The drawer is the mobile navigation, not an alternative to it

`--breakpoint-nav: 1241px` is where the desktop nav appears. Below it the
`NavDrawer` is the **only** navigation on the site. Phase 3 is therefore a
mobile phase primarily, and its priority should be read that way.

The `left`-vs-`translateX` breakpoint split at `NavDrawer.tsx:207-209` has a
second cost beyond the layout property: rotating a tablet across 1241px **with
the drawer open** swaps which property is animating mid-flight, and each
breakpoint zeroes the other. Collapsing to `translateX` at every width removes
the failure rather than handling it.

### 9.3 The drawer panel is wider than the phones it is for

`w-[390px]` at every width below 1241px (`NavDrawer.tsx:248`, `:308`). Common
viewports below that:

| Device | Width | Panel covers |
|---|---|---|
| iPhone SE / 8 | 375px | 100% — no backdrop reachable |
| Galaxy S8 / small Android | 360px | 100% |
| iPhone 12/13 mini | 360px | 100% |
| iPhone 14 Pro | 393px | 3px of backdrop |

The *animation* is unaffected — `-translate-x-full` translates by the element's
own width, so it parks correctly whatever the width. What breaks is the
**tap-outside-to-dismiss affordance** the backdrop at `NavDrawer.tsx:216`
exists to provide: on the devices where it matters most there is nothing left
to tap. A `w-[min(390px,88vw)]` style cap restores it.

### 9.4 The body scroll lock does not lock iOS Safari

`NavDrawer.tsx:139-146`:

```js
const previous = document.body.style.overflow;
document.body.style.overflow = 'hidden';
```

iOS Safari does not honour `overflow: hidden` on `<body>` as a scroll lock. The
page scrolls behind the open drawer under a touch drag, and the scroll position
it lands on is where the user is returned when the drawer closes. So the drawer's
slide plays over a background that is itself moving, and closing it produces an
unexplained jump. The docblock records this as a faithful port of the original's
`.no-scroll` class — it is faithful, and it is also broken on the platform the
drawer is for.

`EnquiryModal` does not share the defect: `showModal()` on a native `<dialog>`
provides the scroll lock itself.

### 9.5 Touch gets no press feedback at all

Phase 5 gates the four image hover zooms behind `@media (hover: hover) and
(pointer: fine)`, which is correct — a tap currently fires a 500ms zoom and
leaves it stuck. But gating alone leaves touch with **zero** feedback on the
cards, and the hover zoom was the only signal that a card was tappable.

Two touch-specific details:

- **`:active` needs `cursor: pointer` on iOS Safari** (or a touch listener) or
  it never fires. `Button.tsx:100` has `cursor-pointer`, so the Phase 5 button
  press will work. The card wrappers in `ChapterMosaic.tsx:199`,
  `JourneyGallery.tsx:117`, `FeaturedExperiences.tsx:114` and
  `SignatureMosaic.tsx:44` do **not**, so a naive `:active` there is a no-op on
  the exact platform it targets.
- **`-webkit-tap-highlight-color` is not suppressed anywhere in `src/`.** iOS
  paints its own grey flash on tap. Adding `:active` motion without suppressing
  it ships two feedbacks for one press.

### 9.6 Carousel dots are 8px touch targets

`Carousel.tsx:151` — `h-[8px] w-[8px]` with `mx-[4px]`, giving a 16px pitch.
The carousel is the mobile presentation of `JourneyGallery` and
`ExperienceCarousel`, so these are primarily touch controls, and 8px is far
under the 44×44 CSS px guidance. The `transition-opacity` on them is correct;
the hit area is not. Fix with a transparent padded hit box, leaving the painted
dot at 8px.

### 9.7 Section-level reveals fire too late on a phone

`Hero.tsx:82` is `h-screen`. `CtaBand.tsx:224` is `min-h-screen`. At 390×844 a
`min-h-screen` section is at least as tall as the viewport, so by the time its
top edge has cleared a `rootMargin: '-100px'` threshold the section already
covers the entire screen — the reveal reads as a flash on content the reader is
already looking at, not as an entrance.

Two consequences for Phase 6:

1. The observer margin must be **viewport-relative** (`rootMargin: '-15% 0px'`)
   rather than a fixed `-100px`, so it means the same thing at 844px and 1200px.
2. On the full-bleed sections (`hero`, `travel-purpose`, `plan` — the two
   `CtaBand`s) the reveal must attach to the **copy block inside**, not to the
   section, because the section's own edges are off-screen at phone widths.

The eight non-full-bleed sections are unaffected and can take a section-level
reveal as planned.

### 9.8 `vh` units and the mobile address bar

`h-screen` / `min-h-screen` resolve `100vh` against the **large** viewport on
mobile — the height with the address bar hidden. So those sections are taller
than the visible area on load, and the address bar's collapse on first scroll
resizes the layout viewport mid-scroll. `Hero.tsx:128` (`pb-[10vh]`) and
`CtaBand.tsx:247` (`pt-[18vh] pb-[10vh]`) move with it.

That single resize both triggers the 9.1 layout transitions and re-runs every
IntersectionObserver's geometry.

`dvh` / `svh` is the standard fix, **but it is a decision, not a cleanup**: the
hero's scrim weights are solved by `scripts/derive-scrim.mjs` against banded
percentages of the section's rendered height, and `verify-phase3` /
`verify-phase5` re-measure contrast on the rendered pixels. Changing the unit
changes the section height, which moves the bands, which moves what those gates
sample. Out of scope for this pass; recorded here so it is not rediscovered.

### 9.9 Reduced motion is more prevalent on touch

iOS exposes Reduce Motion as a top-level Accessibility toggle, and it is widely
enabled. Every reduced-motion branch in this plan has to be checked on a real
device, not only through the DevTools emulation — emulation covers the media
query but not, for instance, whether the carousel's `scrollTo({behavior:'auto'})`
path still lands on a snap boundary.

### 9.10 What is already right on mobile

| Component | Why |
|---|---|
| `Carousel.tsx:120` | `snap-x snap-mandatory overflow-x-auto overscroll-x-contain` — a native touch scroller. The platform supplies momentum and rubber-banding; the skill's "springs for gestures" rule is satisfied by not intercepting it. `overscroll-x-contain` correctly stops the drag chaining to the page |
| `useCarousel.ts:111` | Switches `scrollTo` to `behavior: 'auto'` under reduced motion |
| `FaqAccordion` | The accordion is the same at every width, and its `grid-template-rows` transition has no viewport dependency |


---

## 10. Phase 1 verification — what the build actually emits

Measured against the production build (`npm run build`, `output: "export"`),
reading the emitted chunk in `.next/static/chunks/*.css` rather than reasoning
from the source. Everything in this section is a rendered fact.

### 10.1 The plan was wrong about `--duration-search`

Phase 1 carried a checkbox to delete `--duration-search`, justified as "dead per
the `SiteHeader.tsx:26` docblock". The docblock says the opposite:

> ...so ~40 lines of expand/collapse animation and its `duration-search` token
> go unported. **The token stays in globals.css; it costs nothing and Phase B may
> want it.**

So the deletion would have reversed an explicit, reasoned, recorded decision on
the strength of a misreading of the sentence that recorded it. It also cuts
against the `@theme static` docblock's own stated policy — that block is
`static` precisely so unreferenced design-system tokens survive tree-shaking.
**Token kept.** The checkbox was retired, not deferred. See decision D12.

### 10.2 `--duration-*` is not a Tailwind namespace — these two are plain variables

`duration-*` utilities in Tailwind v4 read the **`--transition-duration-*`**
namespace (`ThemeKeys:["--transition-duration"]` in `tailwindcss/dist/lib.js`),
not `--duration-*`. Verified by probe: a source file containing the literal
string `duration-fade` produced **no** `.duration-fade` rule in the build, while
the same probe's `ease-drawer` did emit.

Consequence: `--duration-search` and `--duration-fade` generate no utility and
are reachable only as `var(--duration-fade)`. They are custom properties sitting
in a theme block, not tokens in the Tailwind sense. Nothing to fix — but any
later phase that writes `duration-fade` in a className will get silence, not a
400ms transition.

### 10.3 The easing overrides win, and `ease-drawer` compiles

Emitted CSS, verbatim:

```css
--ease-out:cubic-bezier(.23, 1, .32, 1);        /* ours — Tailwind's (0,0,.2,1) is gone */
--ease-in-out:cubic-bezier(.77, 0, .175, 1);    /* ours */
--ease-drawer:cubic-bezier(.32, .72, 0, 1);     /* ours, new */
--ease-in:cubic-bezier(.4, 0, 1, 1);            /* Tailwind's default, untouched */

.ease-out{--tw-ease:var(--ease-out);transition-timing-function:var(--ease-out)}
.ease-in-out{--tw-ease:var(--ease-in-out);transition-timing-function:var(--ease-in-out)}
```

**Which names win: ours.** Redefining `--ease-out` in `@theme static` replaces
Tailwind's value rather than shadowing it, so `ease-out` in any className now
means expo-out sitewide. `.ease-drawer` was absent from the first build and
appeared the moment a scanned source file referenced it — normal on-demand
utility generation, not a namespace problem. Phase 3 can write `ease-drawer`.

### 10.4 `--default-transition-timing-function` is untouched, deliberately

Still `cubic-bezier(.4, 0, .2, 1)` in the output. Every bare `transition-colors`
keeps the symmetric built-in. This is the fourth easing lever and Phase 1 did
**not** pull it: a colour crossfade has no direction to decelerate into, and
Phase 2's rule ("leave `ease` on pure colour changes") depends on this default
staying where it is. See decision D13.

### 10.5 One caller inherits the new curve: `FaqAccordion.tsx:169`

The only `ease-out` in `src/` today. Its 300ms `grid-template-rows` transition
moves from `cubic-bezier(0, 0, .2, 1)` to expo-out. Accepted as an improvement
rather than carved out: the accordion is listed in §4 as *already correct* on
structure — property choice, duration, reduced-motion branch — and none of that
changes. A curve swap is what "one easing system" means; an exception on the
site's only current caller would have made the token decorative.

### 10.6 Deleting `ken-burns-zoom` does not touch its two references

Both surviving mentions are safe:

| Reference | Kind | Effect of deletion |
|---|---|---|
| `scripts/verify-phase5.mjs:1007` | Asserts no element has `animationName` containing `ken-burns` under reduced motion | Still passes; becomes a regression guard against reintroduction. Kept |
| `scripts/lib/contrast-probe.mjs:303` | Comment explaining why `scrollIntoViewIfNeeded` was abandoned (cost a seven-minute hang) | Prose only, no code path |

Confirmed by grep: zero `ken-burns` in the emitted CSS after the change.

### 10.7 The existing suite's true baseline is FAIL, not green

`verify-phase5` fails **2 of 49 checks on an unmodified tree** — verified by
stashing the Phase 1 diff, rebuilding, and re-running:

1. *all four drawer submenu toggles start closed with resolving aria-controls* —
   reports three toggles, not four
2. *links — 42 destinations, all approved or extracted* — four `/experiences/*`
   hrefs are not in the approved list

Both trace to the previous commit (`c8a099a feat: redesign homepage and expand
site content`) and neither is motion-related. **Phase 8 must compare against
this baseline, not against green**, or it will attribute two pre-existing content
failures to the animation pass. `verify-contrast` is genuinely green: 257 runs
across 4 routes, PASS, before and after Phase 1.

---

## §11 — Phase 2 execution (2026-09-03)

### §11.1 — The count was 20; it is 25
The Session 1 survey recorded "20 occurrences across 10 files". A fresh grep
before editing returned **25** across the same 10 files. `SiteHeader` holds 9 and
`NavDrawer` 8, not the 7 and 6 the survey implied. The file list was right; the
per-file counts were not. Nothing downstream depended on the number, but Phase 8
should count from a grep, never from this document.

### §11.2 — Tailwind was compiling the planning directory
**The finding of this phase, and it is not about a component.**

`globals.css` opens with a bare `@import "tailwindcss"`. In v4 that turns on
automatic source detection from the project root, which walks everything not
matched by `.gitignore`. `.planning/` is untracked but never ignored, so
Tailwind was scanning 404MB of archived DOM dumps and phase documents on every
build — and, worse, **emitting utilities from class strings quoted inside plan
prose**.

Concretely: after all 25 `transition-all` uses left `src/`, the shipped
stylesheet still contained

```css
.transition-all{transition-property:all; …}
```

because `.planning/2026-09-01-*/assets/after.json` records the old drawer
className verbatim. The same mechanism emitted `.w-[N%]` — a literal template
placeholder — as a real CSS rule, and `.transition-[background-color]`, which no
file has ever used and which exists only as a *proposal* in this plan's Phase 2
text.

The consequence for Phase 8 is direct: **its planned gate is `no transition-all
in src/`, and that gate would have passed against a stylesheet still shipping the
rule.** A grep over source cannot see this class of defect. The gate must assert
against the emitted CSS, not the source.

Fix (D16): `@source not "../../.planning";` in `globals.css`.

Verified by rule-level diff of the emitted chunk, before and after:
59617 → 57517 bytes, 39 rules removed, **0 rules added**, and every removed rule
checked as a whole className token against `src/` — none reachable. Two apparent
losses were a measurement artifact, not losses; see §11.4.

### §11.3 — What `all` was actually reaching, per site
Naming the properties made the real dependencies visible. Three were not
mechanical:

- **`SiteHeader.tsx:274`** — the plan proposed `transition-[background-color]`.
  The sticky state is `bg-slate shadow-[0_0_5px_0_rgba(0,0,0,0.2)]` against
  `bg-transparent`, so a shadow appears and disappears with the fill.
  `[background-color,box-shadow]` shipped instead; `[background-color]` alone
  would have made the shadow hard-cut.
- **`SiteHeader.tsx:191`** — the submenu toggles `visible/invisible` alongside
  `opacity`. `visibility` is animatable and interpolates such that the element
  stays visible for the whole duration on the way out, then flips. That is what
  currently holds the panel painted while it fades. `transition-opacity` alone
  would have cut the exit to a blink; `[opacity,visibility]` preserves it. This
  is the single entrance/exit in the sweep and so the only one taking
  `--ease-out`.
- **`ExperienceCarousel.tsx:42`** — `inverted` comes from
  `Math.floor((cards.length - 1) / 2)`, a fixed index, so the card's fill and
  label never change at runtime. `all` was reaching exactly one thing: the
  `p-8 → tablet:p-10` pair, i.e. padding on a breakpoint cross. Deleted rather
  than renamed.

Also worth recording: `FormField.tsx:32`'s `focus:ring-2` is a **box-shadow** in
Tailwind v4, not an `outline`, so the field needs
`[border-color,box-shadow]` — `transition-colors` would have dropped the ring's
fade silently.

### §11.4 — Three sessions are writing this plan concurrently
`ListAgents` reports two other interactive sessions (`terra-da`, `terra-28`) busy
on this repo. During Phase 2 they wrote:

| Time | File | What |
|---|---|---|
| 12:01:17 | `NavDrawer.tsx` | Phase 3 in full — `left` branch dropped, `transition-transform duration-500 ease-drawer`, `w-[min(390px,88vw)]`, `motion-reduce` branches, backdrop on 500ms `ease-out` |
| 12:02:27 | `EnquiryModal.tsx` | Phase 4 |
| 12:02:43 | `globals.css` | Phase 4 — `@starting-style`, `transition-behavior: allow-discrete` |

**No work was lost.** Each write read the previous one first: the Phase 3 edit
preserved all six of this phase's `transition-colors` changes in `NavDrawer` and
superseded the interim `[transform,left]` with the curve Phase 3 always specified,
and the Phase 4 edit preserved the `@source` block added minutes earlier.

Two costs, though, and the second is the one that matters:

1. A before/after CSS diff is only valid against a still tree. The source-scope
   analysis in §11.2 briefly showed `ease-drawer` and `w-[min(390px,88vw)]` as
   removed rules, which read as real regressions. They were not — Phase 3 had
   made both live `src/` classes *after* the comparison build was captured. A
   fresh build confirms both still emit.
2. `task_plan.md` has one writer's worth of structure and three writers. The code
   merged cleanly by luck of ordering; a plan file will not.

## §12 — Phase 4 execution (2026-09-03)

Executed out of order, at the user's request, while another agent held Phases 2
and 3. Phase 4 touches `EnquiryModal.tsx` and one new block in `globals.css` and
shares no selector with the drawer or the header, so the two streams did not
collide.

### §12.1 — Lightning CSS keeps the three modern features intact

The risk with this phase was never the CSS, it was the toolchain: Tailwind v4
runs Lightning CSS, which downlevels by browser target, and all three of the
features this phase depends on are recent enough to be plausible downlevel
candidates. Checked in the emitted chunk (`out/_next/static/chunks/*.css`)
rather than assumed:

| Feature | Emitted? |
|---|---|
| `@starting-style` | ✓ both blocks, unwrapped and unprefixed |
| `transition-behavior: allow-discrete` | ✓ verbatim |
| `overlay` in the `transition-property` list | ✓ kept, not dropped as unknown |
| `250ms` → `.25s`, `var(--ease-out)` | ✓ minified, value preserved |

The reduced-motion `@starting-style` override emits *after* the base one, so it
wins on source order — which is the whole mechanism, since a media query adds no
specificity.

### §12.2 — the `useEffect` close path has no race

The plan flagged a possible race between the exit transition and the `close()`
in `EnquiryModal.tsx:41-48`. There is none, and the reason is worth recording
because it is not obvious from reading the effect:

`element.close()` fires the native `close` event **synchronously**, so React's
`onClose` runs and the state flips before the effect's next run. By then
`element.open` is already `false`, so the `else if (!open && element.open)`
branch is skipped and `close()` is never called twice. `allow-discrete` holds
`display` and `overlay` for the 250ms after that, independently of React.
Verified by reopening the modal after an Escape dismiss — it reopens, so
`onClose` reached the parent.

### §12.3 — measured, frame by frame

Ad-hoc Playwright probe (scratchpad, not committed — the shipped gate is Phase
8's). Sampled `getComputedStyle` on the dialog and on `::backdrop` every frame
across open and close, at both motion preferences. 20/20:

- closed dialog is `display: none`; entrance shows 4–9 intermediate opacity
  frames on the panel *and* on the backdrop, so neither hard-cuts
- scale floor holds at exactly `0.96`, settles at `1`
- exit plays: 15–18 frames still displayed **after** the `open` attribute is
  gone — this is the `allow-discrete` behaviour, and it is what a plain
  `transition-opacity` utility could not have produced
- exit finishes at `display: none`, so nothing is left in the top layer
- under `prefers-reduced-motion: reduce`: `transform: none` on every frame,
  fade retained on both panel and backdrop

### §12.4 — gate baseline moved, and not by this phase

`verify-phase5` now reports **3** failures, not the 2 recorded in §10.7. The new
one is `opening the submenu flips aria-expanded and slides its panel out`
(`expanded=true onScreen=false`) — a drawer check, on a surface another agent
was actively rewriting mid-run (`NavDrawer` has since moved to
`w-[min(390px,88vw)]` + `transition-transform duration-500 ease-drawer`). It was
measured against an `out/` built before those edits landed, so it is not a
stable signal for anyone: **do not carry it forward as a baseline.** Phase 8
should re-establish the baseline on a quiet tree.

Green on the same run: `verify-phase3` PASS (37 checks), `verify-cultural` 53/53,
`npm run build`, `npm run lint` (0 errors, the one pre-existing warning).
`verify-phase5`'s four modal checks all pass.

---

## §13 — Phase 3 execution (2026-09-03)

### §13.1 — The plan understated the `left` problem
Phase 3's checkbox named one `left` animation: the parked state above 1241px.
There were **three**. The desktop open states used `left` as well —
`nav:left-[400px]` for the active level-2 panel (beside level 1) and `nav:left-0`
for an inactive one (behind it). Dropping only the parked branch would have left
the drawer still animating a layout property on every desktop submenu open.

The full transform mapping, geometry preserved exactly:

| State | Was | Now |
|---|---|---|
| closed, both breakpoints | `-translate-x-full` / `nav:translate-x-0 nav:left-[-400px]` | `-translate-x-full` |
| open, active, phone | `translate-x-0` | `translate-x-0` |
| open, active, desktop | `nav:translate-x-0 nav:left-[400px]` | `nav:translate-x-full` |
| open, inactive, desktop | `nav:translate-x-0 nav:left-0` | `nav:translate-x-0` |

`translate-x-full` is 100% of the panel's own width, and at `nav` the panel is
`w-[400px]`, so the active desktop panel lands at exactly x=400 — measured, not
assumed.

### §13.2 — Tailwind v4 translates with the `translate` property, not `transform`
`translate-x-*` emits `--tw-translate-x` into the **`translate`** longhand, not
into `transform`. `transition-transform` covers it only because v4 expands that
utility to `transition-property: transform, translate, scale, rotate`. Confirmed
in the emitted chunk. A hand-written `transition-[transform]` would have animated
nothing — worth knowing before Phase 8's gate greps for transitioned properties,
because the computed value it will read back is the four-name list, not
`transform`.

Cascade order was checked rather than assumed: `motion-reduce:` and `nav:`
variants both emit after the base utilities, so every override in the drawer's
class lists actually wins.

### §13.3 — Reduced motion moves the click-through problem, not just the motion
Fading the panel in place instead of sliding it means the closed panel is at
`translate-x: 0` — sitting over up to 343px of a phone viewport at `opacity: 0`.
`inert` on the dialog wrapper does remove it from hit-testing, but the failure
mode is "the whole page is unclickable for reduced-motion users", which is too
expensive to rest on one attribute. The hidden branches carry
`motion-reduce:pointer-events-none` explicitly. Recorded as D15.

### §13.4 — `verify-navigation`'s baseline is FAIL 4/8, extending §10.7
§10.7 established that `verify-phase5` fails 2/49 on an unmodified tree.
`verify-navigation` is the same story and was not previously recorded: **4 of 8
checks fail at `c8a099a`**, proven by building HEAD in a detached worktree and
running the gate there.

The four are content-level and identical before and after the animation work:
shared-nav order/labels/nesting, the non-navigating-parent set, and the
DESTINATIONS and EXPERIENCES children vs. the homepage grids. No content, nav or
type file has been touched by this pass — `git diff --name-only -- src/content
src/lib src/types` is empty.

**Method note for anyone repeating this.** A `git worktree` with a *symlinked*
`node_modules` cannot build: Turbopack rejects it outright with `Symlink
[project]/node_modules is invalid, it points out of the filesystem root`, and the
gate then runs against a missing `out/` and reports the same failures for an
entirely different reason — a false confirmation. Hardlink it (`cp -al`) and keep
the worktree on the same filesystem as the repo. `/tmp` is a different mount here,
so a scratchpad worktree cannot be hardlinked to.

### §13.5 — A gate's fixed wait was calibrated to the old duration
`verify-phase5.mjs:599` waited 450ms after opening a submenu, then asserted
`panel.getBoundingClientRect().left >= 0`. That was 250ms of transition plus
margin. Phase 3's deliberate 500ms left the panel in flight at 450ms, so the gate
reported a false negative on a drawer that arrives correctly — 3/49 against a
2/49 baseline.

The assertion is *"it ends on screen"*, not *"it arrives inside 450ms"*, so the
wait was raised to 750ms with a comment naming the coupling. Back to 2/49.

Audited the rest rather than fixing only the one that shouted: `verify-phase5`
has two other post-drawer waits (`:523`, `:619`) and both assert semantics —
`bodyLocked`, `role`, `focusInside`, focus restore — not geometry, so neither is
duration-sensitive. `verify-phase3`'s drawer check uses `intersectsViewport`,
which is true long before a panel settles, which is why it passed throughout.
**Phase 8 should replace these fixed waits with a settle-poll**; every one of
them is a duration change away from lying.

### §13.6 — Verification run
| Check | Result |
|---|---|
| `npm run build` | PASS — compiled, 10/10 static pages |
| `npm run lint` | PASS — 0 errors (1 pre-existing warning, `verify-phase15.mjs`) |
| Emitted CSS — `ease-drawer`, `duration-500`, `transition-transform`, `w-[min(390px,88vw)]`, `nav:translate-x-full`, all 4 `motion-reduce:` utilities | all present |
| Emitted CSS — cascade order of every override | all overrides emit after their base |
| Phase 3 motion probe, 23 checks (Playwright, 360/375/390/1400, normal + reduced motion) | PASS — 23/23 |
| `verify-phase3` | PASS — 37 checks |
| `verify-contrast` | PASS — 257 runs, 4 routes |
| `verify-phase5` | 2/49 — the documented pre-existing baseline |
| `verify-navigation` | 4/8 — pre-existing, proven at HEAD (§13.4) |

The probe was written to `scripts/.probe-drawer.mjs`, run, and deleted. It is not
the Phase 8 gate; its 23 assertions are the raw material for the drawer half of
`verify-animation.mjs`.


## §14 — Phase 5 execution (2026-09-03)

Session `terra-6a`. Everything below is measured from the emitted chunk or from
a rendered page, not read off the source.

### §14.1 — `hover:` was already gated; the survey read source, not CSS

`§3d` says the four image zooms are ungated and "a touch tap fires a 500ms zoom
that then sticks". That was concluded from the class strings. The emitted CSS
says otherwise — Tailwind v4 wraps its own `hover` and `group-hover` variants:

```css
@media (hover:hover){ .group-hover\:scale-105:is(:where(.group):hover *){ … } }
```

So on a phone, whose primary pointer reports `hover: none`, the zoom never
applied and could not stick. **The stuck-zoom defect was not shipping.** This is
the second time this plan has been caught reasoning about Tailwind from source
(the first was `transition-all` in §11.2, in the opposite direction — a rule
that *was* shipping and the source said was gone). The rule that survives both:
a claim about what the browser does is a claim about the emitted chunk.

What the phase still adds is real but narrower than the survey claimed:
`(pointer: fine)` on top of `(hover: hover)`, which excludes devices that report
hover on a coarse pointer, and a reduced-motion gate that actually works — see
§14.2. Measured in a `hasTouch, isMobile` context: `pointer: fine` false,
`hover: hover` false, and a synthetic `mouseover` after `touchstart` leaves the
image at `scale: none`.

### §14.2 — `motion-reduce:transform-none` is a no-op against a Tailwind v4 scale

Three of the four cards carried `motion-reduce:transform-none
motion-reduce:transition-none`, and `§3d` counted them as gated. They were not.
Tailwind v4 writes scale with the **independent `scale` property**, not
`transform` (the same split §13.2 found for `translate`):

```css
.group-hover\:scale-105:…{ --tw-scale-x:105%; scale:var(--tw-scale-x) var(--tw-scale-y) }
.motion-reduce\:transform-none{ transform:none }
```

`transform: none` does not reset `scale`. Under Reduce Motion the zoom still
ran; only `motion-reduce:transition-none` did anything, and all it did was make
the zoom instant rather than absent — which is the opposite of the intent.

`motion-reduce:scale-100` does not fix it either, and the reason is worth
recording because it is not obvious: `.motion-reduce\:scale-100` is (0,1,0),
while `.group-hover\:scale-105:is(:where(.group):hover *)` is (0,2,0) — `:where()`
contributes nothing but `:hover` does. The reduced-motion utility loses on
specificity no matter where it sits in the file.

**The form that works is gating the scale itself**, so under Reduce Motion no
scale is ever declared:

```
motion-safe:pointer-fine:group-hover:scale-105
→ @media (prefers-reduced-motion:no-preference){@media (pointer:fine){@media (hover:hover){ … }}}
```

Measured under `reducedMotion: 'reduce'`: `scale: none` on hover. The two dead
`motion-reduce:` utilities were deleted rather than kept beside it — a gate that
does nothing is worse than no gate, because it reads as protection in review.

This is a defect Phase 8's planned assertion "every animating surface has a
reduced-motion branch" would have **passed** while the branch did nothing. The
gate should assert the branch is *effective*, not that it is present.

### §14.3 — Two timings on one element cannot be written as utilities

`Button`'s BASE needs a colour crossfade and a press scale, and they want
different durations and different curves — the press is motion and takes
`--ease-out`, the crossfade stays on the built-in per the token block's own rule
and D13. An element has exactly one `transition-property` list, so no
combination of `transition-colors`, `duration-*` and `ease-*` can say it.

`.btn-motion` in `@layer components` carries a per-property shorthand instead,
the same reason `.dialog-motion` exists. Measured on the rendered button:

| | value |
|---|---|
| `transition-property` | `color, background-color, border-color, transform` |
| `transition-duration` | `0.25s, 0.25s, 0.25s, 0.16s` |
| `transition-timing-function` | 3 × `cubic-bezier(0.4, 0, 0.2, 1)`, then `cubic-bezier(0.23, 1, 0.32, 1)` |
| pressed | `matrix(0.97, 0, 0, 0.97, 0, 0)` |
| released | `none` |
| `[reduce]` property list | `color, background-color, border-color` |
| `[reduce]` pressed | `none` |

**The site's default transition duration is 250ms, not Tailwind's 150ms** —
`globals.css` sets `--default-transition-duration: 250ms`. The colour half is
written as `var(--default-transition-duration)` rather than a literal so it
stays pinned to that one value; both `--default-transition-*` variables are
emitted as real custom properties in this build, so the `var()` resolves.

### §14.4 — The underline conversion, measured (D17)

`left`/`width` → `scale-x` on both header items. The bar is now laid out at its
final box in every state and drawn by scaling x about its centre.

| | at rest | hovered |
|---|---|---|
| `transition-property` | `transform, translate, scale, rotate` | — |
| `scale` | `0 1` | `1` |
| `left` | `8px` | `8px` |
| `width` | `64.375px` (li 80.4px − 16) | `64.375px` |

Nothing in the box moves between the two states, which is the whole point: the
old pair animated `left` and `width` on every frame of every nav hover.

Two mechanics worth keeping: `transform-origin` **resolves to used pixels**, not
the authored `50%` — it reads `32.1875px 1px`, the centre of the 64.375 × 2 bar,
so an assertion looking for the string `50%` fails on correct code. And
`transition-transform` covers the `scale` property (its emitted list is
`transform, translate, scale, rotate`), so the independent-property split does
not need a separate transition.

The curve and duration were deliberately **not** touched — the conversion is
property-only, so the change is provably invisible. Whether a centre-out wipe
should take `--ease-out` rather than the built-in is a real question and a
second visual change; it belongs to whoever revisits it, not to this one.

### §14.5 — A utility quoted in a *source* comment is emitted as a live rule

After the four cards moved off `group-hover:scale-105`, the class was still in
the shipped chunk. Not a stale build: `JourneyGallery.tsx:66` discussed the old
hover in a docblock and wrote the class name in backticks. Tailwind v4 scans
`src/` for candidates and cannot tell a comment from markup.

This is D16's problem — prose reaching the stylesheet — but *inside* `src/`,
where the `@source not` fix cannot reach, because that directory genuinely must
be scanned. The fix is to write utilities in prose ("a 5% scale") when a comment
is describing something that no longer exists. The comment now says so, so the
next person does not re-add it.

Worth Phase 8's attention: a gate asserting "no ungated hover transform in the
emitted CSS" would have flagged this dead rule as a live defect, and a gate
asserting it over `src/` would have missed it. Both readings are wrong on their
own.

### §14.6 — Two more gates proven pre-existing FAIL, extending §10.7 / §13.4

| Gate | Result | Failing checks |
|---|---|---|
| `verify-homepage-journey` | FAIL 2/136 | "Plan My Journey takes keyboard focus visibly" ×2 — `focusVisible:true, outline:1, ring:false` |
| `verify-homepage-credibility` | FAIL 16/62 | WhatsApp entries (header, footer, drawer, 4 widths), `[data-region-map]`, a non-northern journey |

Both look unrelated to motion, and §10.7's error entry is exactly about not
resting on that. Measured instead: every Phase 5 edit was reversed in place
across all seven files, rebuilt, both gates re-run — **identical counts and
identical failing checks**. Then restored from a snapshot and re-verified
(22/22 probe, clean build, 0 lint errors).

Method note: the first attempt used `git worktree add HEAD`, which failed with a
`TurbopackInternalError` on a worktree whose `node_modules` is a symlink. The
in-place reverse-and-restore is also *more* precise — it isolates this phase
rather than every uncommitted phase at once. It is only safe because every edit
was a known exact string; do not attempt it on a tree you did not just write.

### §14.7 — Phase 7's tap-highlight item is already satisfied, globally

`§9.5` says `-webkit-tap-highlight-color` "is not suppressed anywhere in `src/`",
which is true and misleading. Tailwind v4's preflight sets it on `html, :host`,
it is in the shipped chunk, and it is an **inherited** property:

```css
html,:host{ … ;-webkit-tap-highlight-color:transparent}
```

So the doubled-feedback risk Phase 7 names — iOS's grey flash firing alongside a
new `:active` scale — does not exist on this site. Phase 7 should confirm on a
real device rather than delete the item unread, but it should not budget work
for it.

### §14.8 — Full verification run

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning, `verify-phase15.mjs:99`) |
| Phase 5 motion probe — 22 checks, 3 contexts (desktop / reduce / touch) | ✓ 22/22 |
| `verify-phase5` | 2/49 — the §10.7 baseline, unmoved; "hover — 4 sampled affordances all give feedback" still ok |
| `verify-phase3` | ✓ PASS — 37 checks |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-navigation` | 4/8 — the §13.4 baseline, unmoved |
| `verify-homepage-{assets,components,composition,contract,final}` | ✓ PASS — 17 / 33 / 76 / 20 / 40 |
| `verify-homepage-journey`, `verify-homepage-credibility` | 2/136, 16/62 — proven pre-existing above |
| `transition-all` in the shipped chunk | 0 |

The probe is archived at `assets/probe-phase5-motion.mjs` in this plan directory
so Phase 8 can fold its assertions into `scripts/verify-animation.mjs` rather
than re-deriving them.

## §15 — Phase 6 execution (2026-09-03)

The scroll reveal, built and measured. Nine wrappers on the homepage, twelve
across the other three editorial routes, one new client component, one CSS block,
and an 89-check probe at `assets/probe-phase6-reveal.mjs`.

### §15.1 — There is only one full-bleed `CtaBand`, not two

`§9.7` and the Phase 6 checklist both say "the two full-bleed `CtaBand`s
(`travel-purpose`, `plan`)". Measured at 390×844:

| moment | height | × viewport | shape |
|---|---|---|---|
| hero | 844 | 1.00 | `h-screen` |
| manifesto | 972 | 1.15 | |
| beyond-iconic | 830 | 0.98 | |
| destinations | 1070 | 1.27 | |
| experiences | 1936 | 2.29 | |
| itineraries | 1528 | 1.81 | |
| reasons | 665 | 0.79 | |
| **travel-purpose** | **1052** | **1.25** | `min-h-screen` |
| trust | 160 | 0.19 | |
| **plan** | **480** | **0.57** | `close` variant — paper, no photograph |

`plan` renders `CtaBand`'s `close` variant, which is `w-full bg-paper` with the
standard `SECTION_PADDING`. Decision O ruled out a second full-bleed
photographic band at the foot of the page, and `HomepageEditorial.tsx:117` says
so at the call site. So the copy-block treatment applies to **one** moment, and
the checklist's own arithmetic already agreed: it says *eight* non-full-bleed
sections take the section-level reveal, and eight is what is left after removing
the hero and `travel-purpose` only.

### §15.2 — The reason the copy block is the right target is not the one §9.7 gives

`§9.7` argues that a section taller than the viewport "already covers the entire
screen by the time its top edge has cleared the threshold". That is not what an
`IntersectionObserver` with a negative bottom margin does: the root shrinks to
`[0.15H, 0.85H]` and the section intersects as soon as its top edge rises above
`0.85H` — about 127px of it showing on an 844px phone. A tall section fires
exactly as early as a short one. Height alone does not delay the trigger.

The real problem at `travel-purpose` is **where its content sits inside it**. The
section is `flex min-h-screen flex-col justify-end`: the copy panel is pinned to
the bottom, roughly 800px below the section's own top edge at 390. The reveal
fires as the top edge enters, runs its 600ms, and finishes long before the panel
the reader came for is on screen — an entrance played to an empty part of the
page. Attaching to the panel puts the motion where the content is.

The same reading explains why the other four over-tall sections (`manifesto`,
`destinations`, `experiences`, `itineraries`) are correct at section level:
their heading is the first thing inside them, so the section's top edge and the
content's first line enter together. Their *lower* cards are settled by the time
they scroll into view — at 2.29 viewports, `experiences`' last card arrives
1,500px after the reveal ended. That is a known and accepted limit: the phase
buys one entrance per section, and per-card observers would move the motion from
"once per section per visit" into the tier the frequency gate stops allowing.

### §15.3 — A staggered `translate` makes the page unmeasurable while it plays

The cascade was first built as a 10px staggered `translate` on the cards, so the
section arrived as one surface and the cards settled through it. It reads well
and it is wrong.

For the ~750ms the cascade plays, every card in a row sits at a different `y`.
`verify-homepage-journey`'s "the chapter gallery stays asymmetric at 768px"
groups tiles by rounded `top` and counts the distinct values as rows. Caught
mid-cascade it counted **4 rows instead of 3 — once in ten runs**:

```
FAIL  homepage — the chapter gallery stays asymmetric at 768px
      {"widths":[691,340],"tiles":4,"rows":4,"overflow":0}
```

One flaky run in ten is the worst possible result: the first full-suite run of
this phase reported `3 of 136` against a `2 of 136` baseline, five re-runs all
reported 2, and the difference would have been written off as noise.

The cascade now staggers **opacity**. The wrapper's own translate moves the whole
grid together, so the cards never move relative to one another and the row
structure is constant at every instant. The probe asserts this directly now, by
sampling tile tops 18 times across the cascade and requiring the row count to
take exactly one value. Twelve consecutive runs of the gate afterwards: 2 of 136,
every time. **D20.**

The cost is two nested opacities on the cards — the wrapper crossfades them while
they crossfade themselves. That is a curve nobody can name, and it buys a page
whose geometry is true at any instant rather than only between animations.

### §15.4 — `main > section` on `/cultural` — a shape, not a contract

Wrapping the three other routes' sections dropped `verify-cultural` from 53/53 to
51/53. Both failures were direct-child selectors:

- `main > section[id]` — the approved-order check, which returned an empty list
- `document.querySelectorAll('main > section')` — the CTA-photograph check

Nothing about the page had changed except nesting. The homepage has *always* had
this shape — its ten moments sit inside `[data-home-section]` wrappers — so the
`>` was pinning an arrangement peculiar to these three routes, not a contract of
the site. Both selectors generalised to descendants; the assertions themselves
are untouched, and the gate's own comment already said it matches the CTA band
"on the heading rather than on position … if the order ever changes".

**The check was then proved to still have power**, rather than assumed to:
`ngorongoro` and `lake-eyasi` were swapped, rebuilt, and the gate failed —
`cultural-introduction → lake-eyasi → ngorongoro → travel-principles` — then the
order was restored and it passed 53/53. **D24.**

The homepage did not need any of this because the reveal went *onto* the existing
hook rather than around it. That was worth doing for exactly this reason.

### §15.5 — `scroll-behavior: smooth` invalidates every programmatic scroll in a probe

The first probe run reported 13 failures against correct code: the reveal looked
late at all four viewports, the timings read as `all / 0s / ease`, and reduced
motion looked broken. None of it was real. `globals.css:342` sets
`scroll-behavior: smooth` on `<html>`, so `window.scrollBy` animates over
hundreds of milliseconds and the probe's 250ms settle was measuring a page still
in transit.

`window.scrollTo({ ..., behavior: 'instant' })` plus a `requestAnimationFrame`
loop that waits for `scrollY` to stop changing. Every gate on this site that
scrolls before it measures is exposed to the same thing.

### §15.6 — The settled state is the served state, and the mount test is what makes it safe

The wrapper renders with no `data-reveal` attribute, and every rule hangs off
`[data-reveal='hidden']` / `[data-reveal='shown']`. Verified in the built HTML:
nine `class="reveal"` wrappers, zero occurrences of `data-reveal`, and a
JavaScript-disabled context renders all nine at `opacity: 1` / `translate: none`.

The naive arrangement — hide on mount, reveal on intersection — has a visible
failure that the settled-state-first one does not: hydration runs *after* first
paint, so a wrapper near the fold shows its content and then takes it away. The
effect therefore measures before it decides, and anything with any part inside
the viewport settles instantly with no observer created. Only fully below-fold
elements are ever hidden.

That measurement uses the **raw viewport edge**, deliberately not the observer's
-15% threshold. The threshold's job is to hold a reveal back until the section is
properly on screen; the mount test's job is to never remove something the reader
can already see. Different questions, different numbers.

This is also why a plain `useEffect` is correct and `useLayoutEffect` is not
needed — the decision is taken against the live scroll position at the moment it
is taken, so there is no frame in which a wrong answer can be painted.

### §15.7 — `translate: 0 0` is not `none`, and the difference is a containing block

Any non-`none` value of `translate` makes the element a containing block for
`fixed` descendants. `0 0` is a value. Declaring the settled state as
`translate: 0 0` would leave ten wrappers permanently reparenting anything
`fixed` inside them, on a page with a `fixed` header and a `fixed` drawer — the
same hazard that made D3 reject the recipe's `clip-path` wipe, arrived at from
the other direction.

So `translate` is declared **only** in the hidden state. Transitioning to the
undeclared `none` interpolates from the identity transform, so the motion is
unchanged and the containing block ends with the transition. The probe asserts
`translate === 'none'` on every wrapper after it settles, at all four viewports.

### §15.8 — The transition is declared on the destination state

`.reveal[data-reveal]` would match `hidden` as well, and the first thing the
effect does is set `hidden` — so a section would animate *out* over 600ms in
front of the reader before it ever animated in. Declaring the timing on
`[data-reveal='shown']` alone makes the initial hide instant by construction,
rather than by a `requestAnimationFrame` dance in the component.

### §15.9 — `/foundation` is excluded, and that is not an oversight

The Phase 6 checklist lists `/foundation` with the three editorial routes. It is
not one: it is the token specimen page, and `verify-phase2` runs entirely against
it ("all against the rendered page at `/foundation`"), with `verify-typography`
reading its `data-probe` face specimens. Animating the page whose only job is to
be measured is the one place in this pass where a reveal costs more than it
gives. `/components` is excluded for the same reason. **D23.**

### §15.10 — Four more gates proven pre-existing FAIL, extending §10.7 / §13.4 / §14.6

Running the *whole* `verify-*` suite for the first time in this pass surfaced
four gates with no recorded baseline. None was assumed:

| Gate | Result | Failing checks |
|---|---|---|
| `verify-phase4` | FAIL 1/29 | "approved navigation — all 19 labels render across the two surfaces" |
| `verify-phase7` | FAIL 1/43 | "the approved navigation intentionally supersedes the archived WordPress menu" |
| `verify-phase9` | FAIL 1/36 | "all 19 labels render on the About page's shared header" |
| `verify-phase10` | FAIL 2/68 | the two drawer-submenu checks `verify-phase5` also fails |

Proved by reversing Phase 6 in place — `git checkout` on the five files this
phase alone touched, `rm` on `Reveal.tsx`, and a truncation of `globals.css` back
to the byte count Phases 1–5 left it at — then rebuilding and re-running. All
four produced identical counts and identical failing checks without Phase 6. All
four are navigation- and content-level; no motion is involved.

The same run is what caught `verify-cultural` at 51/53 (§15.4), which was **not**
pre-existing. Reversal is what separated the two.

### §15.11 — Verification run

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning) |
| Phase 6 reveal probe — 4 viewports + no-JS + reduce + 3 routes | ✓ 89/89 |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-cultural` | ✓ PASS — 53/53 (52/53 on a deliberately reordered page) |
| `verify-typography` · `-phase2` | ✓ PASS — 20 · 37 |
| `verify-phase1/3/6/8/11/12/13/14/15` | ✓ PASS |
| `verify-phase10-wide-container` · `-manifesto-width` · `-pullquote` · `-newsletter-absence` | ✓ PASS — 92 · 60 · 22 · 20 |
| `verify-homepage-{assets,components,composition,contract,final}` | ✓ PASS — 17/33/76/20/40 |
| `verify-phase5` · `-navigation` · `-homepage-journey` · `-credibility` | 2/49 · 4/8 · 2/136 · 16/62 — baselines, unmoved |
| `verify-phase4` · `-phase7` · `-phase9` · `-phase10` | 1/29 · 1/43 · 1/36 · 2/68 — **newly proven pre-existing** (§15.10) |
| `verify-homepage-journey` × 12 consecutive runs | 2/136 every time — the §15.3 flake is gone |
| Section geometry on the three wrapped routes, 390 + 1241 | byte-identical to the pre-wrap build |

---

## §16 — Phase 7 execution (2026-09-03)

Six checklist items. **Two of them needed no code**, and finding that out was
most of the phase: the plan's premises about `cursor: pointer` and the tap
highlight were both checked before being acted on, following §14.1 and §14.7,
and both dissolved. A third item shrank from four elements to three. What
shipped is one rewritten effect, one component class on three cards, and one
pseudo-element.

### §16.1 — The scroll lock's restore had to be `instant`, or the fix re-creates the defect

`position: fixed` on `<body>` at `top: -scrollY` is the standard lock, and the
half that is easy to get wrong is the way back. `<html>` carries
`scroll-behavior: smooth` (globals.css:342), and that applies to programmatic
scrolls, not only to user ones. So `window.scrollTo(0, y)` on close animates the
page back over several hundred milliseconds — the reader watches the page travel
to the position it was already at.

That is the same defect the lock exists to remove, arriving from the other
direction: §9.4's complaint is that closing the drawer "produces an unexplained
jump". `behavior: 'instant'` overrides the root for that one call.

The same root property cost Phase 6's probe a whole run (§15.5). It has now
caught both a measurement and a feature; it is worth treating as a property of
this site rather than as a surprise.

Two further details, both measured:

- **`overflow: hidden` is kept alongside `position: fixed`.** The fixed body is
  what stops the touch drag; the overflow is what stops a desktop wheel from
  scrolling the body's own box.
- **The restore lands within one frame.** The probe reads `scrollY` inside a
  single `requestAnimationFrame` after Escape: a smooth restore would still be
  travelling there, an instant one has arrived. It reads 1200 of 1200.

### §16.2 — The plan's four card wrappers are three, and the fourth is not a link

`SignatureMosaic.tsx:44` is an `<article>`. It has no `href`, no handler, and no
role — it is a picture with a caption over it. The plan grouped it with the three
anchors because Phase 5 gave all four the same `group-hover` zoom, and a zoom is
a decorative effect that does not care whether its host is interactive. A press
is not: `:active` on an unpressable box says "this does something" about
something that does nothing.

It is also the one of the four that renders only on `/components` — the
specimen page, which D23 already excluded from the reveal on the same grounds.
`Carousel` is in the same position: `ExperienceCarousel` is its only caller and
that too is specimen-only. Both are design-system components with no editorial
route yet, which is a reason to keep them correct and not a reason to give them
motion they cannot use.

Recorded as D26. The tile's optional `cta` is a `Button`, which already presses.

### §16.3 — `<a href>` does not need `cursor: pointer` to receive `:active`

The premise, from §9.5, is real and it is misapplied. iOS Safari does gate
`:active` on whether it considers an element clickable, and an arbitrary `<div>`
does need `cursor: pointer` (or a touch handler) to qualify. A link with an
`href` qualifies natively, and the UA sheet gives it `cursor: pointer` anyway.

Measured, rather than reasoned: `getComputedStyle(node).cursor` is `pointer` on
all three card wrappers, with no utility added.

This is why `Button.tsx:100` genuinely does need its `cursor-pointer`, and why
the note in `.btn-motion`'s docblock stays true — a `<button>` gets `pointer`
from nowhere else. The rule was right; the list it was applied to was not.

### §16.4 — The dot's hit box costs nothing only because it is a pseudo-element

`Carousel.tsx:151` paints an 8px dot on a 16px pitch inside a controls row whose
height is set by the 40px arrows either side of it.

Padding the button to 44px is the obvious fix and it is the wrong one: the row
grows to 44px and every pixel below the carousel moves 4px down the page. Four
homepage gates measure geometry on that page.

A transparent `::before`, absolutely positioned and centred on the dot, hit-tests
as part of the button and occupies no space:

| | before | after |
|---|---|---|
| painted dot | 8 × 8 | 8 × 8 |
| hit area | 8 × 8 | 16 × 44 |
| controls row height | 40px | 40px |

16px wide is the pitch itself — 8 painted plus 4 margin each side — so
neighbouring hit boxes meet exactly and no dot can take a tap aimed at the next
one. The probe checks a tap at ±18px from the dot centre lands on the dot at all
five sample points, and then clicks at −18px and confirms the carousel actually
pages, because hit-testing and working are different claims.

### §16.5 — The hybrid-device question is answerable from the CSSOM and not from emulation

The item asks that nothing new fire on a device matching `pointer: coarse` **and**
`hover: hover`. Emulating that in Chromium is not possible:

- `Emulation.setEmulatedMedia` carries `prefers-*`, `forced-colors` and
  `color-gamut`. It ignores `pointer` and `hover`, which Chromium derives from
  the input devices it believes are attached.
- Playwright's own `setEmulatedMedia` call on every navigation replaces the whole
  feature list, so anything set before `goto` is discarded silently — which is
  the first way this was got wrong.
- `hasTouch: true` on a desktop viewport produces `pointer: coarse` with
  `hover: none` in this engine. A third shape, not the one under test.

An emulation that cannot be made to report the state under test yields a check
that can only pass for the wrong reason. Reading the media conditions each rule
is *nested in* answers the question exactly instead:

| rule | nested inside |
|---|---|
| the image zoom | `(prefers-reduced-motion: no-preference)` / `(pointer: fine)` / `(hover: hover)` |
| `.card-press:active` | nothing |
| `.card-press:active` (reduced) | `(prefers-reduced-motion: reduce)` |

So a coarse pointer cannot reach the zoom whatever `hover` reports, and the press
is reachable everywhere except under Reduce Motion. That is the intended answer
and it is now asserted rather than assumed.

**This walk is what Phase 8 wants.** Two of its planned assertions — "every hover
transform sits inside a `hover: hover` block" and "every animating surface has a
reduced-motion branch" — are questions about enclosing media conditions, which no
grep over `src/` can answer. This is the instrument for both.

### §16.6 — The drawer cannot be opened above 1241px, so the lock never runs there

`SiteHeader.tsx:293` marks the drawer toggle `nav:hidden`. Above 1241px the full
navigation is the only navigation and there is no way to open the drawer at all.

Two consequences:

1. The desktop scrollbar-reflow risk of `position: fixed` — losing the scrollbar
   reflows content under a fixed header — can only occur at 1240px and below. The
   probe checks it there. **It is weak evidence**: this engine paints an overlay
   scrollbar, so the gutter it measured was 0px and the reflow it looks for
   cannot occur. Phase 8's desktop feel-check owes this one a real browser, at
   1240px rather than at a full desktop width.
2. §3b's "the drawer animates `left` above 1241px" described a CSS branch that
   was reachable by resizing with the drawer already open. Phase 3 removed it.

### §16.7 — Four instrument failures, no code defects

The probe was wrong four times and the site never was. Recorded because two of
them will recur in Phase 8's gate, which reuses this probe's machinery:

- **`', '` does not split a transition list.** `cubic-bezier(0.23, 1, 0.32, 1)`
  contains the separator. Split on top-level commas only —
  `/,(?![^(]*\))/`. One false failure against correct code.
- **`mouse.up()` on a card is a real click and navigates.** It ended a run
  mid-loop, reported as a locator timeout on an element that was plainly there.
  The press is a mousedown state, so cancelling the click with a capturing
  `preventDefault` leaves the measurement intact.
- **`CSSStyleRule` has a `cssRules` list.** Nested CSS gave every style rule an
  (empty) one, so a `cssRules`-first walk descends into all of them and reads no
  selectors at all. Read the selector first, then descend. It found nothing and
  threw nothing, which is the failure mode to watch for.
- **A check that cannot fail is not a check.** "The drawer's own list still
  scrolls under the lock" passed at the iPhone's 844px because the list fits
  there — nothing was scrolled and nothing was proven. Re-run at 390×480, with a
  preceding assertion that the list overflows, so the check cannot go quiet
  again without saying so.

### §16.8 — Verification run

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning, `verify-phase15.mjs:99`) |
| Phase 7 probe — 5 contexts (phone, short phone, 1240 desktop, reduce, touch desktop) | ✓ 56/56 |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-cultural` | ✓ PASS — 53/53 |
| 19 other gates | ✓ PASS |
| `verify-phase4` · `-phase5` · `-phase7` · `-phase9` · `-phase10` | 1/29 · 2/49 · 1/43 · 1/36 · 2/68 — §15.10 baselines, unmoved |
| `verify-navigation` · `-homepage-journey` · `-homepage-credibility` | 4/8 · 2/136 · 16/62 — baselines, unmoved |
| `verify-homepage-journey` × 3 | 2/136 every time |
| `-webkit-tap-highlight-color` in the shipped chunk | `transparent`, on `html, :host` — §14.7 confirmed |

Probe archived at `assets/probe-phase7-touch.mjs` for Phase 8 to fold into
`scripts/verify-animation.mjs`.
