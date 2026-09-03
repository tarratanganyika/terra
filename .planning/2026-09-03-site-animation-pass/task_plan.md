# Task Plan: Site Animation Pass

## Goal
Give the Terra Tanganyika site a coherent motion layer that would pass a strict
`review-animations` audit: one set of easing tokens, zero `transition-all`, a
drawer and modal that enter and leave properly, restrained press/hover feedback,
and a scroll reveal for the editorial photography sequence — correct on touch
and at every one of the four measured breakpoints, with `prefers-reduced-motion`
and pointer gating shipping alongside each one, and a
`scripts/verify-animation.mjs` gate holding it, per this repo's convention.

## Next Step
**Phase 8 — the gate, and the only phase left.** Three things this session
produced feed it directly:

1. `assets/probe-phase7-touch.mjs` (56 checks) to fold into
   `scripts/verify-animation.mjs`, alongside Phase 5's and Phase 6's probes.
2. Its CSSOM walk is the shape Phase 8's static assertions want. Phase 8 asks
   for "every hover transform sits inside a `hover: hover` block" and "every
   animating surface has a reduced-motion branch" — both are questions about the
   media conditions a rule is *nested in*, which is exactly what §16.5 reads,
   and a grep over `src/` cannot answer either of them. Reuse the walk; note the
   `CSSStyleRule.cssRules` trap in §16.7 before rewriting it.
3. The suite baseline is unmoved from §15.10: eight gates failing pre-existing
   (`phase4` 1/29, `phase5` 2/49, `phase7` 1/43, `phase9` 1/36, `phase10` 2/68,
   `navigation` 4/8, `homepage-journey` 2/136, `homepage-credibility` 16/62).

Two items Phase 8 should carry that this phase could not close:

- **The desktop scrollbar reflow is unproven.** Headless Chromium paints an
  overlay scrollbar, so the "page does not shift sideways when the drawer opens"
  check ran against a zero gutter. It belongs in the desktop feel-check, at
  1240px — above 1241 the toggle is `nav:hidden` and the lock never runs (§16.6).
- **The real-phone list.** The iOS scroll lock is the item on it that most needs
  a real device: emulation cannot reproduce the defect it fixes.

The collision warning stands (`findings.md` §11.4): edits to this file should
stay inside the phase block a session owns. This session touched the Phase 7
block, this Next Step, Current Phase, D26–D29, eight error rows, two Files In
Scope rows, and appended `findings.md` §16.

## Current Phase
Phases 1–7 — **complete**. Phase 7 is claimed and attested by this session
(`findings.md` §16: a 56-check touch probe across a phone, a short phone, a
1240px desktop, reduced motion and a touch-capable desktop; the whole `verify-*`
suite re-run with all eight known-failing gates at their §15.10 baseline and
every other gate PASS). Two of the phase's six items turned out to need no work
and were struck with the measurement that settled them, not deleted.
**Phase 8 — pending**, unclaimed. It is the last one.

## Method

Phases follow the `animate` skill's build sequence. Steps 1–2 (should this
animate / what is the purpose) were run across the whole site during discovery
and are recorded in `findings.md` §6, including the three surfaces that were
**rejected** — hero first paint, route transitions, and reviving the Ken Burns
zoom. Every phase below has already cleared that gate; what remains is steps
3–7, applied per surface.

Ordering is deliberate: tokens and the `transition-all` sweep come first because
every later phase writes against them, and the highest-value new motion (the
scroll reveal) comes last because it is the only phase that adds a client
boundary and the only one that can move the contrast gates.

**Values are quoted, never invented.** Curves and durations come from the
skill's tables and `RECIPES.md`; the recipe used is named in each phase.

**Every phase is checked on two axes: surface and viewport.** The first survey
classified motion by surface and missed a whole class of defect —
animations that fire on a *viewport change* rather than on a user action
(`findings.md` §9.1). Four elements currently animate a layout dimension
whenever the window crosses a breakpoint or a mobile address bar collapses.
Phases carry a **`Mobile:`** line naming what changes at phone and tablet
widths; Phase 7 holds what is touch-specific and has no other home.

The site's four measured breakpoints are `phone: 541`, `tablet: 769`,
`nav: 1241`, `wide: 1800`. **1241 is the load-bearing one for motion**: below
it the nav drawer is the only navigation on the site.

---

## Phases

### Phase 1: Motion foundation — tokens and dead code
The site has duration tokens and no easing tokens, so every transition resolves
to a built-in curve the skill calls too weak. Fix the substrate before writing
anything against it.

- [x] Add to the `/* --- motion --- */` group in `@theme static`, `src/app/globals.css:202`:
      `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`,
      `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`,
      `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`
- [x] Comment the block the way the rest of the file is commented — where each
      curve is used and why the built-ins were not enough
- [x] Delete `@keyframes ken-burns-zoom` (`globals.css:394`), dead since the
      hero became one still photograph — its two surviving references are a
      passing assertion and a comment, neither affected (`findings.md` §10.6)
- [~] ~~Delete `--duration-search: 300ms`, dead per the `SiteHeader.tsx:26`
      docblock~~ — **retired, not done.** The docblock says the opposite: "The
      token stays in globals.css; it costs nothing and Phase B may want it."
      Kept. See D12 and `findings.md` §10.1
- [x] Confirm Tailwind v4 emits `ease-out` / `ease-in-out` utilities bound to the
      new tokens rather than to its own defaults, and record which names win —
      **ours win**, verified in the emitted chunk; `ease-drawer` compiles;
      `--default-transition-timing-function` left on Tailwind's default by
      choice (`findings.md` §10.3–10.4, D13)
- **Status:** complete

### Phase 2: Eliminate `transition-all`
20 occurrences across 10 files (`findings.md` §3a). An automatic block in
review, and genuinely expensive on the three largest boxes on the page — the
fixed header and the two full-height drawer panels.

**Mobile:** this is not only hygiene. Four elements pair `transition-all` with a
dimension that changes at a breakpoint (`findings.md` §9.1), so they animate
**layout** on every rotation, window drag across a breakpoint, and mobile
address-bar collapse. None of the four intends to animate a dimension; naming
the properties deletes the behaviour rather than tuning it. Invisible in a
desktop review, because a desktop review never resizes.

- [x] Replace each with the properties that actually change — 18 became
      `transition-colors`; the header's is `transition-[background-color,box-shadow]`
      (the sticky state paints a shadow as well as a fill, which the plan's
      `[background-color]` alone would have dropped)
- [x] `SiteHeader.tsx:274` (fixed header), `NavDrawer.tsx:248` and `:308`
      (full-height panels) done first and built before the sweep — the emitted
      chunk carried `transition-property:background-color,box-shadow` and
      `transition-property:transform,left` as expected. The drawer's interim
      `[transform,left]` has since been superseded by Phase 3's
      `transition-transform` (see §11.4 — written by a concurrent session)
- [x] `Button.tsx:100` `BASE` → `transition-colors`. All four variants change
      only fill, label and border on hover; `text-arrow`'s 1px nudge carries its
      own `motion-safe:transition-transform` and is untouched
- [x] Point the survivors at `--ease-out` where they are entrances/exits and
      leave `ease` on pure colour changes — exactly one qualified, the header
      submenu panel (`SiteHeader.tsx:191`). Everything else in this sweep is a
      colour crossfade, which per D13 keeps the default curve
- [x] **Verify the four resize offenders specifically.** None can animate a
      dimension any more, provable from the emitted `transition-property` lists:
      header `background-color,box-shadow`; both drawer panels
      `transform,translate,scale,rotate`; `ExperienceCarousel.tsx:42` has no
      transition at all — its `inverted` prop is derived from a fixed index and
      never changes at runtime, so `all` was reaching nothing but the
      `p-8 → tablet:p-10` pair. Deleted rather than renamed, per the phase's own
      rule. The 4-breakpoint render assertion stays Phase 8's
- [x] **`transition-all` was still in the shipped CSS after `src/` was clean** —
      Tailwind was scanning `.planning/`. Fixed with `@source not`; see D16 and
      `findings.md` §11.2. This is what makes the phase's title true
- **Status:** complete

### Phase 3: Nav drawer
*Tool:* CSS transition. *Recipe:* Drawer / sheet (`RECIPES.md:107`).
*Purpose:* spatial consistency — it comes from and returns to the left edge.
*Frequency:* occasional, so the standard tier applies.

**Mobile: this is the mobile navigation phase.** Below `--breakpoint-nav: 1241px`
the desktop nav is hidden and this drawer is the only navigation on the site
(`findings.md` §9.2), so it should be read as the highest-priority phase for
phone and tablet rather than as one surface among several.

- [x] Drop the `left` animation above 1241px (`NavDrawer.tsx:207-209`). The panel
      is `fixed` at `w-[390px] nav:w-[400px]`, so `-translate-x-full` covers both
      widths; the breakpoint split exists only to animate a layout property —
      **and the desktop *open* states used `left` too** (`left-[400px]` beside
      level 1, `left-0` behind it), which the plan did not name. Both moved to
      transform: `nav:translate-x-full` and `nav:translate-x-0`. Measured
      identical geometry, x=400 w=400 (`findings.md` §13.1)
- [x] Level 1 and level 2 both on `transition-transform`, `--ease-drawer`,
      500ms — measured `cubic-bezier(0.32, 0.72, 0, 1)` at `0.5s` on both
- [x] Backdrop (`NavDrawer.tsx:216`) keeps `transition-opacity` but takes the
      same duration and `--ease-out` — measured `0.5s` / `cubic-bezier(0.23, 1, 0.32, 1)`
- [x] Exit is the entrance reversed — survives the property change; the same
      class pair toggles, measured x=0 open and x=-343 closed at 390px
- [x] Reduced motion: drop the translate, keep an opacity fade on both panels
      and the backdrop. `motion-reduce:transition-opacity` switches the
      transitioned property, so the transform lands instantly and only the fade
      is animated. **This leaves a closed panel over the viewport at
      `opacity: 0`** rather than parked outside it, so the hidden branches carry
      `motion-reduce:pointer-events-none` — `inert` on the wrapper would cover
      it, but not load-bearingly enough to rest an unclickable page on. D15
- [x] **Cap the panel width** — `w-[min(390px,88vw)]`. Measured dimmer left
      reachable: 43px at 360, 45px at 375, 47px at 390
- [x] **Removing the `left` branch also fixes a rotation bug** — verified by
      dragging 390→1400 with the drawer open: the transitioned property stays
      `transform, translate, scale, rotate` across 1241px and the panel holds x=0
- **Status:** complete

### Phase 4: Enquiry modal
*Tool:* CSS transition + `@starting-style` + `transition-behavior: allow-discrete`.
*Recipe:* Modal (`RECIPES.md:80`). *Purpose:* preventing a jarring change.
The site's primary conversion surface currently hard-cuts in and out.

- [x] `EnquiryModal.tsx` is a native `<dialog>`, so the enter/exit needs
      `@starting-style` for the open transition and `allow-discrete` on
      `display` and `overlay` for the close — plain classes cannot animate a
      top-layer element out. This goes in `globals.css`, not a utility —
      shipped as `.dialog-motion` in `@layer components`
- [x] Panel: `opacity 0→1`, `transform scale(0.96)→scale(1)`, 250ms `--ease-out`
- [x] **`transform-origin: center` stays** — a modal is the sanctioned exception
      to the trigger-anchored origin rule; it has no trigger to grow from —
      nothing sets `transform-origin`, so it is the initial `50% 50%`
- [x] `::backdrop` opacity on the same 250ms `--ease-out`, so the dimmer and the
      panel move together — measured moving on the same frames as the panel
- [x] Never `scale(0)`. 0.96 is the floor, per the recipe — measured `min=0.9600`
      across every sampled frame
- [x] Reduced motion: opacity only, transform dropped — measured `transform:none`
      on every frame under `prefers-reduced-motion: reduce`, fade retained
- [x] Confirm Escape-dismiss still fires `onClose` and that the exit transition
      does not race the `close()` in the `useEffect` at `EnquiryModal.tsx:41-48`
      — no race: `close()` fires the native `close` event synchronously, so by
      the time the effect re-runs `element.open` is already `false` and the
      second `close()` is skipped. Proved by reopening after Escape
- [x] **Toolchain check** — Lightning CSS keeps `@starting-style`,
      `transition-behavior: allow-discrete` and `overlay` in the emitted chunk
      rather than downlevelling them (`findings.md` §12.1)
- **Status:** complete

### Phase 5: Press and hover discipline
*Frequency:* tens of times/day, so this is the near-imperceptible tier —
the risk here is doing too much, not too little.

- [x] Button press feedback, `Button.tsx` `BASE`: `:active { transform: scale(0.97) }`,
      `transition: transform 160ms var(--ease-out)`. Recipe: Button press
      (`RECIPES.md:9`). No hover gating needed — `:active` is a real press on
      touch. **Shipped as `.btn-motion`, not utilities** — the crossfade and the
      press want different durations *and* different curves, and one element has
      one `transition-property` list, so no combination of `transition-colors`
      + `duration-*` + `ease-*` can express it. Same reason `.dialog-motion`
      exists. Measured `0.25s,0.25s,0.25s,0.16s` with `--ease-out` on the
      transform only, `matrix(0.97…)` pressed, `none` released (`findings.md` §14.3)
- [x] Image hover zooms in `SignatureMosaic.tsx:55`, `FeaturedExperiences.tsx:122`,
      `ChapterMosaic.tsx:208`, `JourneyGallery.tsx:127`: 500ms → 300ms. Half a
      second on an interaction that happens dozens of times a session reads as lag
- [x] Wrap all four in `@media (hover: hover) and (pointer: fine)` — ~~a touch tap
      currently fires the zoom and leaves it stuck~~ **it does not, and never
      did.** Tailwind v4 already wraps its own `hover`/`group-hover` in
      `@media (hover: hover)`; §3d read the source, not the emitted chunk
      (`findings.md` §14.1). What this adds is the `pointer: fine` narrowing.
      Shipped as `motion-safe:pointer-fine:group-hover:scale-105`, which emits
      the three nested queries; verified inert in a `hasTouch` context
- [x] ~~`SignatureMosaic.tsx:55` is missing the `motion-reduce:` gating its three
      siblings have. Add it~~ — **the siblings' gating was a no-op**, so this
      copied a defect. Tailwind v4 writes scale with the independent `scale`
      property and `motion-reduce:transform-none` resets `transform`; the two
      never met. `motion-reduce:scale-100` loses on specificity (0,1,0 vs
      0,2,0). Fixed at the source by gating the scale itself with `motion-safe:`
      on all four, and the two dead utilities deleted rather than left looking
      like protection. Measured `scale: none` under Reduce Motion (§14.2)
- [x] Leave `Button.tsx:137` (the 1px arrow nudge) alone — already correct.
      Untouched; it is a child of the button and rides its own `motion-safe:`
- [x] **Convert the header's centre-out underline off `left`/`width`** — the
      conversion D15 deferred out of Phase 2 and assigned here, and missing from
      this checklist until the phase ran. `SiteHeader.tsx:145` and `:232`, both
      to `after:scale-x-0 → hover:after:scale-x-100` on `after:origin-center`,
      plus the `motion-reduce:` branch neither had. Measured identical geometry
      in both states (left 8px, width 64.375px) and `scale` 0→1; curve and
      duration deliberately unchanged so the conversion is invisible. See D17
- [x] **A dead `group-hover:scale-105` survived in the shipped CSS** — quoted in
      a `JourneyGallery.tsx` docblock, which Tailwind scans like markup. D16's
      problem inside `src/`, where `@source not` cannot reach. Comment reworded
      to prose (`findings.md` §14.5)
- [x] **`hover: hover` gating removes the only tappable-affordance signal on
      touch.** Gating is still right, but it leaves a gap that Phase 7 fills —
      do not treat Phase 5 as complete for mobile on its own. **Acknowledged, not
      closed:** the four card wrappers still have no press feedback on touch.
      Phase 7 owns it, and its tap-highlight item is already satisfied by
      Tailwind's preflight (§14.7)
- **Status:** complete

### Phase 6: Scroll reveal for the editorial sequence
The largest gap and the highest-value addition (`findings.md` §5). The homepage
is a ten-section photographic argument with no entrance motion anywhere.
*Recipe:* Scroll reveal (`RECIPES.md:238`) + Stagger (`RECIPES.md:170`).
*Purpose:* preventing a jarring change. *Frequency:* once per section per visit.

- [x] One client leaf — `Reveal.tsx` — wrapping children in a `<div>` that flips
      a `data-visible` attribute. `HomepageEditorial` and the ten section
      components **stay server components**; the boundary is the wrapper only.
      Shipped as `data-reveal` with two states rather than one boolean, because
      the transition is declared on the destination state — see §15.8
- [x] `IntersectionObserver`, fired once and disconnected on first
      intersection. Re-animating on scroll-by is an interface fighting its reader
- [x] **The margin is viewport-relative, not `-100px`** — `rootMargin: '-15% 0px'`
      so it means the same thing on an 844px phone and a 1200px desktop
      (`findings.md` §9.7)
- [x] Attach at the ten existing `data-home-section` hooks in
      `HomepageEditorial.tsx:43-121` — no section component gets edited.
      The wrapper *is* the hook element rather than a new level inside it; nine
      gates walk `[data-home-section]` and measure what is under it
- [x] Motion: `opacity 0→1` + `translateY(12px)→0`, 600ms `--ease-out`.
      **Not** the recipe's `clip-path` wipe: `clip-path` creates a containing
      block for `fixed` descendants and this page has a `fixed` header plus a
      `fixed` drawer, so a wipe on a full-bleed section is a risk the fade does
      not carry. Record this as decision D3.
      The same hazard reappeared from the other side — `translate: 0 0` is not
      `none` — and is why the settled state declares no translate at all (§15.7)
- [x] Grid children stagger 50ms via `:nth-child` delays, capped at ~6 items so
      the tail never waits. Stagger must never block interaction while it plays.
      **The cascade staggers opacity, not translate** — a staggered translate
      leaves each card in a row at a different `y` while it plays and made a
      geometric gate fail once in ten runs. D20, §15.3
- [x] **Server-render the settled state.** The `data-visible` attribute adds the
      motion; the default must be the final appearance, so a no-JS or
      pre-hydration render shows the page complete rather than blank.
      Verified in the built HTML and in a JavaScript-disabled context
- [x] Reduced motion: opacity only, no translate, 300ms — and no cascade
- [x] Hero is excluded — it is the LCP element and its scrim is solved against a
      rendered contrast measurement (`findings.md` §6, rejected list)
- [x] **The full-bleed `CtaBand` reveals its copy block, not the section.**
      ⚠ **There is one, not two.** `plan` renders the `close` variant — 480px of
      paper at 390×844 — so only `travel-purpose` is `min-h-screen`, and the
      checklist's own "eight non-full-bleed sections" already agreed. The reason
      the panel is the right target is also not the one §9.7 gives: the trigger
      is not late, the *content* is 800px below the edge that trips it. §15.1–2
- [x] Check the reveal at 390, 768, 1241 and 1800 before moving to other routes —
      the threshold is the one value that cannot be reasoned about from a single
      width
- [x] Apply to `/cultural`, `/terra-tanganyika`, `/faqs` only after the homepage
      is verified. **`/foundation` is excluded** — it is the token specimen page
      `verify-phase2` and `verify-typography` measure, not an editorial route.
      D23, §15.9
- [x] Probe at `assets/probe-phase6-reveal.mjs` — 89 checks. Whole suite re-run;
      every gate at its baseline, four of them newly proven pre-existing (§15.10)
- **Status:** complete

### Phase 7: Touch and viewport-change behaviour
What is specific to touch and has no home in a surface phase. Everything here
is invisible on a desktop with a mouse, which is why it survived the first
survey (`findings.md` §9.4–9.6, §9.9).

- [x] **Fix the iOS scroll lock.** `NavDrawer.tsx:139-146` sets
      `document.body.style.overflow = 'hidden'`, which iOS Safari does not honour
      on `<body>`. The page scrolls behind the open drawer and the drawer's slide
      plays over a moving background; closing it lands the reader somewhere they
      did not choose. Position-fix the body and restore `scrollY` on close.
      `EnquiryModal` is exempt — `showModal()` locks scroll itself.
      **The restore is `behavior: 'instant'`** — `<html>` carries
      `scroll-behavior: smooth`, which applies to programmatic scrolls, so a bare
      `scrollTo` animates the page back and re-creates the travelling background
      the fix exists to remove. D29, §16.1
- [x] **Give touch a press response on the cards.** Phase 5's `hover: hover`
      gating is right and leaves touch with nothing. `:active { scale(0.98) }`
      at 160ms `--ease-out`, shipped as `.card-press` — a component class for
      D18's reason, because `JourneyGallery` crossfades colour *and* presses and
      one element has one `transition-property` list. On **three** wrappers:
      `ChapterMosaic.tsx:199`, `JourneyGallery.tsx:117`,
      `FeaturedExperiences.tsx:114`. D28, §16.2
- [x] ~~**Those four wrappers need `cursor: pointer` for `:active` to fire on iOS
      Safari at all.**~~ ⚠ **Four is three, and none of them needs it.**
      `SignatureMosaic.tsx:44` is an `<article>`, not a link — it is not
      pressable and it renders only on `/components`, so it gets no press at all
      (D26). The other three are `<a href>`, which every engine treats as
      clickable and which the UA sheet already gives `cursor: pointer`; measured
      as a computed value on all three. `Button.tsx:100` needs the explicit
      utility because it renders a `<button>`. §16.3
- [x] ~~**Suppress `-webkit-tap-highlight-color`**~~ — already suppressed
      globally by Tailwind's preflight on `html, :host`, and it is inherited
      (§14.7). Confirmed as the computed value `rgba(0, 0, 0, 0)` on each of the
      three pressed cards rather than deleted unread. No work was needed
- [x] **Enlarge the carousel dot hit area.** `Carousel.tsx:151` paints an 8px dot
      on a 16px pitch, and the carousel is primarily a touch control. The painted
      dot stays 8px; a transparent `::before` gives it a 16 × 44 hit box.
      **A pseudo-element, not padding** — padding would grow the controls row
      from the arrows' 40px to 44px and push every pixel below the carousel down
      the page. 16 wide is exactly the pitch, so neighbouring boxes meet without
      overlapping. D27, §16.4
- [x] Confirm nothing added here fires on `pointer: coarse` **and** `hover: hover`
      — hybrid touchscreen laptops match both. Answered from the CSSOM, not from
      emulation: Chromium cannot emulate `pointer`/`hover` at all, and a check
      that cannot report the state under test can only pass for the wrong reason.
      The zoom is nested inside `(pointer: fine)`, so no coarse device reaches it;
      the press is inside no pointer or hover condition and its only override is
      reduced motion. §16.5
- [x] Probe at `assets/probe-phase7-touch.mjs` — 56 checks. Whole suite re-run;
      all eight known-failing gates at exactly their §15.10 baseline, every other
      gate PASS, `verify-homepage-journey` 2/136 three times running
- **Status:** complete

### Phase 8: Gate and device feel-check
This repo gates every phase with a `scripts/verify-*.mjs`; an animation layer
with no gate would be the one unenforced part of the design system.

- [ ] Write `scripts/verify-animation.mjs`, asserting:
      no `transition-all` in `src/`; the three easing tokens resolve to their
      exact values in a rendered page; no transition targets `left`/`top`/
      `width`/`height`/`margin`/`padding` outside the FAQ accordion's sanctioned
      `grid-template-rows`; no `scale(0)`; every hover transform sits inside a
      `hover: hover` block; every animating surface has a reduced-motion branch
- [ ] **Add the responsive assertions**, which are the ones a static grep cannot
      make: render at 390, 768, 1241 and 1800 and assert that **no transition
      targets a property whose value differs between two breakpoints** — the
      §9.1 class of defect. Playwright is already the harness for every other
      `verify-*.mjs`, so this is a resize-and-diff, not new infrastructure
- [ ] Re-run the existing suite — `verify-contrast`, `verify-phase3`,
      `verify-phase5`, `verify-homepage-*`, `verify-navigation` — the reveal's
      opacity animation crosses surfaces whose contrast is measured on rendered
      pixels, so it must settle at the opacity the scrim was solved for
- [ ] `npm run build` and `npm run lint`
- [ ] **Feel-check on a desktop** (list the checks, then look):
      the drawer's 500ms at 2× speed in the DevTools animation inspector;
      the modal's 0.96 scale against its backdrop, stepped frame by frame;
      drag the window slowly across 1241px and 769px and confirm nothing animates
- [ ] **Feel-check on a real phone — emulation does not cover this.** The
      address-bar collapse on first scroll and its resize; the drawer over a
      locked page; tap-and-hold on a card, checking for a doubled tap highlight;
      the reveal threshold on a real momentum scroll at 390px; the carousel drag
      landing on a snap boundary under Reduce Motion, which is a top-level iOS
      toggle and widely enabled (`findings.md` §9.9)
- [ ] Then all of it again the next day, with fresh eyes
- **Status:** in_progress

---

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| D1 · No motion library | Everything here is CSS transitions, `@starting-style`, and one IntersectionObserver. Installing Motion for a fade fails the skill's "cheapest tool that works" rule, and this is a static-exported marketing site |
| D2 · Hero stays motionless | It is the LCP element and its scrim weights are solved against a rendered contrast measurement gated by `verify-phase3`/`verify-phase5`. `Hero.tsx`'s "no motion" is a measured decision, not an omission |
| D3 · Reveal fades, does not wipe | `RECIPES.md`'s scroll reveal uses `clip-path`, which creates a containing block for `fixed` descendants. The page has a `fixed` header and drawer. `opacity` + `translateY` carries no such risk |
| D4 · No route transitions | Needs the View Transition API against a `fixed` header whose `data-over-media` state differs per route. High cost, and the only purpose available is "delight" on an action performed tens of times per session |
| D5 · Ken Burns keyframes deleted, not revived | The hero is one still photograph by an earlier decision; reviving the zoom would re-open a settled call |
| D6 · Tokens extend `@theme static` | The repo's motion durations already live there. A parallel easing system next to them is a defect per the skill's rule 3 |
| D7 · Reveal wrapper is the only new client boundary | `HomepageEditorial` and the ten section components stay server-rendered; the settled state is the server render and `data-visible` only adds the motion |
| D8 · Reveal threshold is viewport-relative | A fixed `-100px` means 11.8% of an 844px phone and 8.3% of a 1200px desktop. `-15%` means the same thing everywhere, which is what a threshold is for |
| D9 · Full-bleed sections reveal their copy block, not the section | `min-h-screen` at 390×844 fills the viewport before its top edge clears any threshold, so a section-level reveal reads as a flash on content already being read |
| D10 · Touch gets `:active`, not a hover substitute | `hover: hover` gating is correct and removes the card's only tappable signal on touch. The answer is press feedback, not re-enabling hover on `pointer: coarse` |
| D12 · `--duration-search` stays | The plan called it dead on a misreading of `SiteHeader.tsx:26`, which actually records a decision to keep it. Deleting it would reverse a documented call, and contradict the `@theme static` docblock's policy of surviving unreferenced design tokens |
| D13 · `--default-transition-timing-function` not overridden | It is the fourth easing lever and pulling it would re-curve every bare `transition-colors` at once. A colour crossfade has no direction to decelerate into; Phase 2's "leave `ease` on pure colour changes" rule depends on this default staying put |
| D14 · `FaqAccordion` inherits the new `ease-out` | It is the only current caller. Carving it out would have made the token decorative on the day it shipped; its structure — property, duration, reduced-motion branch — is untouched, only the curve moves |
| D17 · The header's centre-out underline is on `scale-x`, converted in Phase 5 | **Was D15 — renumbered, because Phase 3 appended a second D15 concurrently and two decisions cannot share an ID.** `SiteHeader.tsx:145` and `:232` animated a 2px `::after` from `left:50%;width:0` to `left:8px;width:calc(100%-16px)` — layout on every frame of every nav hover, and a property Phase 8's own gate rejects. Deferred out of Phase 2 because burying a visual change inside a 25-site hygiene sweep is how a regression ships unnoticed; converted here, where hover is the subject. The bar is now laid out at its final box in every state and scaled about its centre, so the endpoints are identical and nothing moves. Curve and duration untouched, so the change is provably invisible — whether a wipe should take `--ease-out` is a second question and belongs to whoever asks it |
| D18 · The button press is a component class, not utilities | A button crossfades colour on hover and scales on press, and by the token block's own rule (and D13) those take different curves — and different durations. One element has one `transition-property` list, so the pair cannot be written as classes at all. `.btn-motion` carries a per-property shorthand, the same escape `.dialog-motion` took for `@starting-style`. The colour half is spelled `var(--default-transition-duration)` rather than `250ms` so it cannot drift from the site default |
| D19 · Reduced motion gates the *scale*, it does not try to undo it | `motion-reduce:transform-none` was doing nothing on three cards — Tailwind v4 writes scale to the independent `scale` property, and `transform: none` does not reset it. `motion-reduce:scale-100` also loses, on specificity. `motion-safe:` on the scale itself is the only form that works, because it never declares the transform in the first place. The dead utilities were deleted, not kept beside the working gate: a branch that reads as protection and is not is worse than none, and Phase 8's "has a reduced-motion branch" assertion would have passed it |
| D16 · Tailwind's source detection is scoped away from `.planning/` | v4 auto-detects from the project root and skips only gitignored paths. `.planning/` is untracked but not ignored, so 404MB of archived DOM dumps and phase documents were being read as source, and class strings *quoted inside plan prose* were emitted as live utilities. `.transition-all` outlived its last use in `src/` for exactly this reason, as did `.w-[N%]` from a template placeholder. Verified by rule-level diff: every rule the exclusion removes is unreachable from `src/` |
| D20 · The cascade staggers opacity, not translate | A staggered `translate` puts every card in a row at a different `y` for the ~750ms it plays, so the grid's row structure is only true between animations. `verify-homepage-journey` groups tiles by rounded `top` and reported 4 rows instead of 3 — once in ten runs, which is the worst kind of failure to ship. Staggering the fade keeps the cascade and leaves the boxes alone: the wrapper's own translate moves the whole grid as one. Two nested opacities is the price, and it is a curve nobody can name |
| D21 · The transition is declared on the destination state, not the wrapper | `.reveal[data-reveal]` matches `hidden` too, and the first thing the effect does is set `hidden` — the section would animate *out* in front of the reader before it ever animated in. Hanging the timing on `[data-reveal='shown']` alone makes the initial hide instant by construction rather than by a `requestAnimationFrame` dance in the component |
| D22 · The settled state declares no `translate` at all | `translate: 0 0` is not `none`, and any non-`none` value makes the element a containing block for `fixed` descendants. Ten wrappers holding one permanently, on a page with a `fixed` header and drawer, is D3's hazard arrived at from the other direction. Transitioning to the undeclared `none` interpolates from identity, so the motion is unchanged and the containing block ends with the transition |
| D23 · `/foundation` gets no reveal | It is the token specimen page: `verify-phase2` runs entirely against it and `verify-typography` reads its face probes. Animating the page whose only job is to be measured costs more than it gives. `/components` is out for the same reason. The checklist listed it with the editorial routes; it is not one |
| D24 · `verify-cultural`'s two `main > section` selectors generalised to descendants | The wrappers dropped the gate to 51/53 on selectors, not on substance. The homepage has always nested its sections inside `[data-home-section]` wrappers, so `>` was pinning an arrangement peculiar to three routes rather than a contract of the site. The assertions are untouched, and the loosened check was **proved to still fail on a deliberately reordered page** before the change was kept |
| D25 · The About page's CTA band and counter strip share one reveal | `CounterStrip` overlaps the band above it by -4em and that overlap is the section's entire visual signature. Two reveals would fade the two halves of one shape independently, and the strip's own count-up would run behind its fade. One wrapper around the pair; measured to move neither box |
| D26 · `SignatureMosaic` gets no press | The plan named four card wrappers; the fourth is an `<article>`, not a link. Press feedback on an element that cannot be pressed is a false affordance — it says "this does something" about a box that does nothing. It is also the one of the four that renders on `/components` alone, which D23 already excluded from the reveal for the same class of reason. The `cta` inside a tile, when a tile has one, is a `Button` and already presses |
| D27 · The dot's hit box is a pseudo-element, not padding | Padding on the button would carry the 44px into layout and grow the controls row from the arrows' 40px to 44px, pushing every pixel below the carousel down the page. A pseudo-element hit-tests as part of its originating element and occupies no space at all, so the painted dot, the 16px pitch and the row height are all exactly what they were. 16 wide is the pitch itself, so adjacent boxes meet without overlapping and no dot can take a tap aimed at its neighbour |
| D28 · The card press is a component class, like the button's | The same argument as D18, arrived at from a different card: `JourneyGallery`'s wrapper crossfades its title colour on hover *and* now presses, an element has exactly one `transition-property` list, and Tailwind's colour-transition utility sits in the utilities layer where it beats any shorthand written in components. So the colour half moved into `.card-press` rather than the press being written around it. On the two callers that never change colour the entry is inert. 0.98 rather than the button's 0.97 because a card is a far larger box and the same ratio reads as a bigger movement across it |
| D29 · The scroll lock restores with `behavior: 'instant'` | `<html>` carries `scroll-behavior: smooth`, which applies to programmatic scrolls as well as user ones. A bare `scrollTo` on close would animate the page back to a position it already appeared to be at — the travelling background this fix exists to remove, reintroduced by the fix itself. The same root property cost Phase 6's probe a run from the other direction (§15.5) |
| D11 · `vh` → `dvh` is out of scope, and deliberately so | The right fix for the address-bar resize, but the hero's scrim is solved against banded percentages of the section's rendered height and `verify-phase3`/`verify-phase5` sample those bands. Changing the unit moves what the contrast gates measure — a decision needing its own phase, not a cleanup ridden in on this one |
| D15 · Reduced motion fades the drawer in place, and the hidden branches are click-through | The plan asked for a fade rather than a slide, which means the closed panel is untranslated and covers up to 343px of a phone at `opacity: 0`. `inert` on the wrapper does block hit-testing, but a whole unclickable page is not a thing to rest on one attribute — `motion-reduce:pointer-events-none` on the two hidden branches makes it explicit. Measured: `elementFromPoint(120,400)` lands outside the dialog |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| Phase 1 checkbox "delete `--duration-search`, dead per the `SiteHeader.tsx:26` docblock" — the docblock says the token is deliberately kept | 1 | Read the cited docblock before deleting. Token kept, checkbox retired, `findings.md` §2 corrected in place, recorded as D12 |
| `verify-phase5` fails 2/49 — assumed to be my change | 1 | Stashed the diff, rebuilt, re-ran: identical 2 failures on an unmodified tree. Pre-existing, from commit `c8a099a`, non-motion. Recorded as the suite's true baseline in `findings.md` §10.7 so Phase 8 does not misattribute them |
| Phase 2 planned for 20 `transition-all` sites; there are 25 | 1 | Recounted from a fresh grep before editing rather than trusting the survey number. All 25 swept. `findings.md` §11.1 |
| `src/` clean of `transition-all`, yet `.transition-all` still in the shipped CSS | 1 | Assumed a stale build; rebuilt, still present. Traced the rule back through the emitted chunk to Tailwind's root-level auto source detection reading `.planning/`. Fixed at the source-scope level, not by chasing the symptom. D16 |
| Phase 5's checklist said to copy the siblings' `motion-reduce:` gating onto `SignatureMosaic` | 1 | Read the emitted CSS before copying. The gating was a no-op — `transform: none` against a `scale` property. Copying it would have shipped a fourth dead branch. Re-gated all four with `motion-safe:` instead. D19, `findings.md` §14.2 |
| `§3d`'s "a touch tap fires the zoom and leaves it stuck" — the premise of a checklist item | 1 | Checked the emitted chunk rather than the class strings: Tailwind v4 already wraps `hover`/`group-hover` in `@media (hover: hover)`, so it was never shipping. Item kept for the `pointer: fine` narrowing, with the false premise struck through rather than quietly dropped. §14.1 |
| `group-hover:scale-105` still in the shipped chunk after all four callers moved off it | 1 | Not a stale build — the class was quoted in a `JourneyGallery.tsx` docblock, and Tailwind scans `src/` comments like markup. D16's defect where `@source not` cannot reach. Comment reworded to prose. §14.5 |
| Two homepage gates fail (journey 2/136, credibility 16/62) with no recorded baseline | 1 | Did not assume, per §10.7's own lesson. `git worktree add HEAD` failed with a `TurbopackInternalError` on a symlinked `node_modules`; reversed all seven Phase 5 edits in place instead, rebuilt, re-ran — identical counts and identical checks. Restored from snapshot, re-verified 22/22. §14.6 |
| Probe asserted `transform-origin` was the string `50%` and failed on correct code | 1 | `transform-origin` resolves to *used pixels* — `32.1875px 1px`, the centre of the 64.375 × 2 bar. Assertion rewritten against half the box's own dimensions. §14.4 |
| Two decisions numbered D15 — Phase 3 appended one while the underline one already existed | 1 | Renumbered the underline decision to D17, which this phase was resolving anyway, leaving Phase 3's D15 and its references in `progress.md`/`findings.md` untouched. The rewrite stayed off other sessions' blocks, per §11.4 |
| Phase 6 probe reported 13 failures at all four viewports — the reveal looked late everywhere | 1 | The site sets `scroll-behavior: smooth` on `<html>`, so the probe's `scrollBy` was still travelling when it measured. `scrollTo({behavior:'instant'})` plus an rAF loop that waits for `scrollY` to stop. Code was correct throughout. §15.5 |
| Section geometry on the three wrapped routes came back 1–2px lower than the pre-wrap build | 1 | The comparison forced `data-reveal='shown'` and waited 200ms — a sample taken 200ms into a 600ms transition, with 1–2px of the 12px translate still unspent. Re-measured against the true settled state (`removeAttribute`): byte-identical on both viewports |
| `verify-cultural` dropped 53/53 → 51/53 | 1 | Real, and mine: the new wrappers broke two `main > section` direct-child selectors. Generalised both to descendants — the homepage already nests its sections — and then *proved the loosened check still fails on a reordered page* rather than trusting it. D24, §15.4 |
| Whole-suite run reported `verify-homepage-journey` at 3/136 against a 2/136 baseline; five re-runs said 2 | 1 | Did not write it off as noise. Ten runs with full failure text reproduced it once: the chapter gallery measured 4 rows instead of 3, mid-cascade. The staggered `translate` was the cause and the cascade was rebuilt on opacity; 12 consecutive runs at 2/136 afterwards, plus a probe check that samples row structure 18 times across the cascade. D20, §15.3 |
| Four gates (`phase4`, `phase7`, `phase9`, `phase10`) failing with no recorded baseline | 1 | §10.7's lesson applied: reversed Phase 6 in place — `git checkout` on the five files it alone touched, `rm Reveal.tsx`, truncate `globals.css` back to its Phase 1–5 byte count — rebuilt, re-ran. Identical counts and identical checks. Restored and re-verified at 89/89. The same run is what exposed `verify-cultural` as a *genuine* regression; reversal is what separated them. §15.10 |
| Phase 7's checklist: "those four wrappers need `cursor: pointer` for `:active` to fire on iOS Safari at all" | 1 | Measured before adding it. Three of the four are `<a href>`, which the UA sheet already gives `cursor: pointer` and which every engine treats as clickable; the computed value is `pointer` on all three. The rule is real and it is why `Button`'s BASE carries the utility — a `<button>` gets it from nowhere else. Item struck with the measurement rather than deleted. §16.3 |
| The fourth wrapper in the same checklist item, `SignatureMosaic.tsx:44`, is not a link | 1 | It is an `<article>`, and it renders on `/components` alone. Press feedback on a box that cannot be pressed is a false affordance, so it got none. D26, §16.2 |
| Probe reported the press curve as `0` and failed against correct code | 1 | `transitionTimingFunction` lists `cubic-bezier(0.23, 1, 0.32, 1)`, whose own commas are indistinguishable from the list separator under a `', '` split. Split on top-level commas only. §16.7 |
| Probe died mid-loop: `locator.evaluate` timed out waiting for a card that existed | 1 | `mouse.up()` completed a real click on an `<a href>` and navigated. The press is `:active`, a mousedown state, so the *click* was cancelled with a capturing `preventDefault` and the thing being measured was left untouched. §16.7 |
| Hybrid-device emulation reported `pointer: fine` however it was configured | 2 | First moved the CDP `setEmulatedMedia` after `goto`, since Playwright re-applies its own on every navigation and replaces the whole feature list. Still fine — Chromium derives `pointer`/`hover` from attached input devices and `setEmulatedMedia` ignores those features entirely. Replaced emulation with a CSSOM read of the media conditions each rule is nested in, which answers the question exactly rather than approximately. §16.5 |
| The CSSOM walk found none of the rules it was reading for | 1 | `CSSStyleRule` carries a (usually empty) `cssRules` list now that nested CSS ships, so a `cssRules`-first branch descended into every style rule and read no selectors. Selector first, then descend. §16.7 |
| Probe waited 30s on the drawer toggle at 1440px and timed out | 1 | The toggle is `nav:hidden`: above 1241px the drawer cannot be opened at all, so the lock never runs there. Desktop check retargeted to 1240, the widest viewport it actually reaches. §16.6 |
| The "drawer's own list still scrolls under the lock" check passed without touching a scroller | 1 | At the iPhone's 844px the seven-item list fits, so the check was vacuous. Re-run at 390×480 where it overflows, with a preceding assertion that it overflows — so the check cannot go quiet again. §16.7 |
| Two removed utilities (`ease-drawer`, `w-[min(390px,88vw)]`) looked like real losses in the source-scope diff | 1 | Neither was. A concurrent session wrote Phase 3 into `NavDrawer.tsx` between the two builds being compared, so both had become live `src/` classes after the "after" build was captured. Re-verified against a fresh build: both still emit. The lesson is that a before/after CSS diff is only valid against a still tree — §11.4 |

## Files In Scope
| File | Phase |
|------|-------|
| `src/app/globals.css` | 1, 4, 5, 6 |
| `src/components/SiteHeader.tsx` | 2, 5 (the D17 underline conversion) |
| `src/components/NavDrawer.tsx` | 2, 3 |
| `src/components/Button.tsx` | 2, 5 |
| `src/components/EnquiryModal.tsx` | 2, 4 |
| `src/components/FormField.tsx`, `Carousel.tsx`, `ExperienceCarousel.tsx`, `FooterConnect.tsx`, `FooterContact.tsx`, `SiteFooter.tsx` | 2 |
| `src/components/SignatureMosaic.tsx`, `FeaturedExperiences.tsx`, `ChapterMosaic.tsx`, `JourneyGallery.tsx` | 5 |
| `src/components/Reveal.tsx` (new) | 6 |
| `src/components/HomepageEditorial.tsx` | 6 |
| `src/components/CtaBand.tsx` | 6 (copy-block reveal target) |
| `src/components/NavDrawer.tsx` | 7 (iOS scroll lock) |
| `src/app/globals.css` | 7 (`.card-press`) |
| `src/components/ChapterMosaic.tsx`, `JourneyGallery.tsx`, `FeaturedExperiences.tsx` | 5, 7 |
| `src/components/SignatureMosaic.tsx` | 5 only — 7 deliberately skipped it (D26) |
| `src/components/Carousel.tsx` | 7 (dot hit area) |
| `src/app/cultural/page.tsx`, `faqs/page.tsx`, `terra-tanganyika/page.tsx` | 6 |
| `scripts/verify-cultural.mjs` (two selectors generalised — D24) | 6 |
| `scripts/verify-animation.mjs` (new) | 8 |

## Not In Scope
`FaqAccordion.tsx`, `useCarousel.ts`, `CounterStrip.tsx`, `Button.tsx:137`,
and the carousel's native touch scroller at `Carousel.tsx:120` — already correct
(`findings.md` §4, §9.10). Hero entrance, route transitions, Ken Burns revival —
rejected at the frequency gate (`findings.md` §6).

**`vh` → `dvh` on `Hero` and `CtaBand` is out of scope but not dismissed** —
see D11 and `findings.md` §9.8. It is the correct fix for the mobile address-bar
resize and it moves geometry the contrast gates measure, so it wants its own
phase with `derive-scrim.mjs` re-run against it.
