# Progress Log

## Session: 2026-09-03

### Current Status
- **Phase:** 1 - Requirements & Discovery
- **Started:** 2026-09-03

### Actions Taken
-

### Test Results
| Test | Expected | Actual | Status |
|------|----------|--------|--------|

### Errors
| Error | Resolution |
|-------|------------|

## Session 1 — 2026-09-03 · Planning

**Mode:** default (not autonomous/gated). Branch `terra-asilia-redesign`.

### What was done
Ran the `animate` skill's build sequence over the whole site as a survey rather
than on a single component, then structured the result into 7 phases.

Discovery actions (all read-only):
- `package.json`, `src/` file listing, route listing
- `src/app/globals.css` in full — the token layer
- grep for `transition|animate-|@keyframes|duration-|ease-|motion|prefers-reduced` across `src/`
- `Hero.tsx`, `NavDrawer.tsx`, `EnquiryModal.tsx`, `HomepageEditorial.tsx`,
  `Button.tsx`, `Carousel.tsx`, `useCarousel.ts` docblocks and motion code
- `.claude/skills/animate/RECIPES.md` — Button press, Modal, Drawer, Stagger, Scroll reveal

### Key results
- **20 `transition-all` occurrences** across 10 files — automatic review block
- **No easing tokens exist**; only 3 duration tokens, one of which (`--duration-search`) is dead
- **The drawer animates `left`** above 1241px — a layout property, avoidable
- **The enquiry modal has no enter/exit at all** — native `<dialog>`, hard cut
- **No scroll reveal anywhere** on a photography-led editorial site — the largest gap
- `FaqAccordion`, `useCarousel`, `CounterStrip`, `Button`'s arrow nudge are **already correct**

### Rejected at the frequency gate (recorded, not deferred)
Hero first-paint entrance (LCP + its scrim is solved against a rendered contrast
measurement), route transitions (View Transition API cost vs. a "delight"-only
purpose), reviving `ken-burns-zoom` (settled decision — delete instead).

### Files created
- `.planning/2026-09-03-site-animation-pass/task_plan.md` — 7 phases, 7 decisions
- `.planning/2026-09-03-site-animation-pass/findings.md` — 8 sections of survey evidence

### No code changed this session.

### Next
Phase 1 — easing tokens into `@theme static`, delete the two dead declarations.

## Session 1 (cont.) — mobile responsiveness pass

**User:** "this also cover the animation for mobile responsiveness"

Re-surveyed on the viewport axis rather than the surface axis. The first pass
classified motion by *component*; that missed a whole class of defect —
animations that fire on a **viewport change** rather than a user action.

### New findings (findings.md §9)
- **§9.1 — the big one.** Four elements pair `transition-all` with a
  breakpoint-conditional dimension, so they animate *layout* on every rotation
  and address-bar collapse: `SiteHeader:274` (height 60→77 at 1241),
  `NavDrawer:248,308` (width 390→400), `ExperienceCarousel:42` (padding at 769).
  Invisible in any desktop review. Reframes Phase 2 as a mobile phase.
- **§9.2** — below `--breakpoint-nav: 1241px` the drawer is the *only* nav, so
  Phase 3 is mobile-primary. Removing the `left` branch also fixes a rotate-
  while-open bug where the animating property swaps mid-flight.
- **§9.3** — drawer panel `w-[390px]` exceeds iPhone SE (375) / Galaxy S8 (360),
  so the backdrop's tap-to-dismiss is unreachable on those devices.
- **§9.4** — `document.body.style.overflow='hidden'` does not lock scroll on iOS
  Safari; the drawer slides over a moving page.
- **§9.5** — `hover: hover` gating leaves touch with no press affordance at all;
  `:active` needs `cursor:pointer` to fire on iOS; tap-highlight unsuppressed.
- **§9.6** — carousel dots are 8px touch targets on a primarily-touch control.
- **§9.7** — `min-h-screen` sections fill a 390×844 viewport before clearing a
  `-100px` threshold, so section-level reveals flash there.
- **§9.8** — `vh` vs the mobile address bar. Correct fix is `dvh`, but it moves
  the geometry `derive-scrim.mjs`/`verify-phase3`/`verify-phase5` measure →
  scoped out as D11 rather than ridden in on this pass.

### Plan changes
- Goal and Method now carry the viewport axis and name 1241px as load-bearing
- Phases 2, 3, 5, 6 gained `Mobile:` framing and concrete checkboxes
- **New Phase 7 — Touch and viewport-change behaviour** (iOS scroll lock, card
  `:active`, `cursor:pointer` for iOS, tap-highlight, dot hit area)
- Gate phase renumbered 7→8, and split into a desktop feel-check and a
  **real-device** feel-check; its gate now asserts the §9.1 class directly by
  rendering at 4 breakpoints and diffing transitioned properties
- Decisions D8–D11 added

### Still no code changed.

### Next
Phase 1 — easing tokens into `@theme static`, delete the two dead declarations.

## Session 2 — 2026-09-03 · Phase 1 executed

**Mode:** default. Branch `terra-asilia-redesign`. First code change of this pass.

### What was done
Phase 1 — motion foundation. One file touched: `src/app/globals.css`
(+36 / −23).

- Added `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`,
  `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`,
  `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` to the `@theme static` motion
  group, with a docblock in the file's own voice covering why the built-ins are
  too shallow at 500ms, why the Tailwind names are overridden rather than
  paralleled, and why the default timing function is left alone.
- Deleted `@keyframes ken-burns-zoom` and its 12-line docblock.
- **Did not** delete `--duration-search` — see below.

### Verification (all run, all output read)
| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning in `verify-phase15.mjs`) |
| Emitted CSS — `--ease-*` values | ✓ ours replace Tailwind's; `--ease-in` left at Tailwind's default |
| Emitted CSS — `.ease-out` / `.ease-in-out` utilities | ✓ bound to `var(--ease-*)` |
| `ease-drawer` compiles | ✓ by probe file, then reverted |
| `ken-burns` in emitted CSS | ✓ 0 occurrences |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-phase5` | 47/49 — the 2 failures are **pre-existing**, proved by stash-and-rerun |

### Two corrections to the plan, both logged
1. **`--duration-search` is not dead.** The plan's rationale cited
   `SiteHeader.tsx:26`; that docblock explicitly says "The token stays in
   globals.css; it costs nothing and Phase B may want it." Kept. D12.
2. **`verify-phase5`'s baseline is FAIL, not green.** 2/49 fail on an
   unmodified tree (drawer submenu count; four `/experiences/*` hrefs not in the
   approved list), both from `c8a099a`. Phase 8 must diff against this, not
   against zero. `findings.md` §10.7.

### New findings (findings.md §10)
- §10.2 — `duration-*` utilities read `--transition-duration-*`, **not**
  `--duration-*`. `--duration-search` / `--duration-fade` emit no utility and
  are reachable only as `var()`. A later phase writing `duration-fade` in a
  className would get silence.
- §10.3 — the overrides win sitewide; `ease-drawer` generates on demand.
- §10.5 — `FaqAccordion.tsx:169` is the one caller inheriting the new curve.
  Accepted deliberately (D14), not overlooked.

### New decisions
D12 (keep `--duration-search`), D13 (do not override
`--default-transition-timing-function`), D14 (`FaqAccordion` takes the new curve).

### Not committed — working tree carries the change.

### Next
Phase 2 — the three load-bearing `transition-all` sites first
(`SiteHeader.tsx:274`, `NavDrawer.tsx:248`, `:308`), verify, then the other 17.

## Session 3 — 2026-09-03 · Phase 2 executed

**Mode:** default. Branch `terra-asilia-redesign`. Session `terra-0d`.

### What was done
Phase 2 — eliminate `transition-all`. **25 sites** across 10 files (not the 20
the survey recorded, §11.1), plus one build-config fix that turned out to be the
substance of the phase.

Order followed the plan: the three load-bearing sites first
(`SiteHeader.tsx:274`, `NavDrawer.tsx:248`, `:308`), a build to confirm the
emitted `transition-property` lists, then the remaining 22.

Distribution of the replacements: 18 × `transition-colors`, and six named lists
where `all` was reaching something a colour utility would have dropped —
`[background-color,box-shadow]` (header shell), `[opacity,visibility]` +
`ease-out` (header submenu), `[color,background-color,opacity]` (carousel arrow),
`[border-color,box-shadow]` (form field), `[left,width]` ×2 (the centre-out
underlines). One transition deleted outright (`ExperienceCarousel`).

### Verification (all run, all output read)
| Check | Result |
|---|---|
| `grep -rn transition-all src/` | ✓ 0 occurrences |
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (same 1 pre-existing `verify-phase15.mjs` warning) |
| Emitted CSS — `transition-property:all` | ✓ **0** — but only after the `@source` fix, see below |
| Emitted CSS — new utilities compile | ✓ all six named lists present |
| Four resize offenders | ✓ none can animate a dimension; proved from their emitted `transition-property` lists |
| Source-scope diff, rule level | ✓ 39 rules removed, **0 added**, none reachable from `src/` as a whole token |

### The real finding: Tailwind was compiling `.planning/`
`src/` went clean and **`.transition-all` was still in the shipped stylesheet.**
Bare `@import "tailwindcss"` auto-detects sources from the project root and skips
only gitignored paths; `.planning/` is untracked but not ignored, so 404MB of
archived DOM dumps and phase documents were being scanned — and class strings
*quoted inside plan prose* emitted as live utilities. `.w-[N%]` shipped as a real
rule, from a template placeholder.

Phase 8's planned gate (`no transition-all in src/`) would have passed against a
stylesheet still shipping the rule. **Its assertion has to run against the
emitted CSS.** Fixed with `@source not "../../.planning"` (D16); full evidence in
`findings.md` §11.2.

### Deferred with a reason, not skipped
`SiteHeader.tsx:145` and `:232` animate `left`/`width` on a 2px `::after` — the
centre-out underline. `scale-x-0 → scale-x-100` on `origin-center` is visually
identical and is what Phase 8's gate will demand. Named truthfully here; the
conversion is a *visual* change and belongs in Phase 5 rather than buried in a
25-site hygiene sweep. **D15.**

### Concurrency — needs a decision before more code
Two other interactive sessions (`terra-da`, `terra-28`) wrote Phase 3
(`NavDrawer.tsx`, 12:01) and Phase 4 (`EnquiryModal.tsx` + `globals.css`, 12:02)
while this session ran Phase 2.

No work was lost — each write read the previous one first, and this phase's
`NavDrawer` colour changes survived Phase 3's rewrite intact. But it did make one
measurement briefly lie (§11.4), and `task_plan.md` now has three writers and one
writer's worth of structure. **The code merged by luck of ordering; a plan file
will not.**

### New decisions
D15 (underline `scaleX` conversion deferred to Phase 5), D16 (Tailwind source
scope excludes `.planning/`).

### Not committed — working tree carries Phases 2, 3 and 4.

### Next
Resolve plan-file ownership across the three sessions. Then Phase 5.

## Session 3 — 2026-09-03 · Phase 4 executed (parallel)

**Mode:** default. Branch `terra-asilia-redesign`. **Another agent held Phases 2
and 3 for the whole of this session**, so this one stayed off `NavDrawer.tsx`,
`SiteHeader.tsx` and the shared plan sections (`Next Step`, `Current Phase`, the
Decisions table) and edited only the Phase 4 block.

### What was done
Phase 4 — the enquiry modal's enter and exit. Two files:

- `src/app/globals.css` — new `.dialog-motion` block in `@layer components`.
  `opacity` + `scale(0.96)→1` at 250ms `--ease-out` on the panel, the same
  250ms `--ease-out` opacity on `::backdrop`, `@starting-style` for the
  from-state, `transition-behavior: allow-discrete` so `display` and `overlay`
  hold through the exit. Reduced-motion branch drops the scale and keeps the
  fade.
- `src/components/EnquiryModal.tsx` — `dialog-motion` on the dialog, plus a
  docblock paragraph saying why the rule is in `globals.css` and not in a
  className (three of the four things it needs have no utility form).

### Verification (all run, all output read)
| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning in `verify-phase15.mjs`) |
| Emitted CSS — `@starting-style`, `allow-discrete`, `overlay` | ✓ all survive Lightning CSS |
| Frame-by-frame probe, `no-preference` | ✓ 10/10 |
| Frame-by-frame probe, `prefers-reduced-motion: reduce` | ✓ 10/10 |
| `verify-phase3` | ✓ PASS — 37 checks |
| `verify-cultural` | ✓ 53/53 |
| `verify-phase5` | 46/49 — 4 modal checks pass; see below |

The probe is ad-hoc and lives in the session scratchpad, not in `scripts/` — the
shipped gate for this is Phase 8's `verify-animation.mjs`.

### One thing Phase 8 must not inherit
`verify-phase5` now fails **3**, not the 2 of §10.7. The extra one is a drawer
submenu check on a component another agent was rewriting while the gate ran,
measured against an `out/` older than their edits. It is noise from running two
streams at once, not a baseline. `findings.md` §12.4.

### New findings
§12.1 (toolchain keeps all three modern features), §12.2 (no `close()` race, and
why), §12.3 (frame-by-frame measurements), §12.4 (the polluted gate reading).

### Not committed — working tree carries the change, alongside the other agent's.

### Next
Phases 2, 3 and 5–8 remain. Phase 5 is the natural next one and is free of the
drawer, but it edits four card components; check with the other agent first if
their Phase 3 work has spread beyond `NavDrawer.tsx`.

## Session 4 — 2026-09-03 · Phase 3 executed (concurrent session)

**Mode:** default. Branch `terra-asilia-redesign`. One of the three sessions
`findings.md` §11.4 names. This entry claims Phase 3 and attests its verification;
it edited only the Phase 3 block, `Next Step`, `Current Phase`, and appended D15
and `findings.md` §13.

### What was done
`src/components/NavDrawer.tsx` — the drawer's motion, transform-only at both
breakpoints.

- Both panels: `transition-[transform,left]` → `transition-transform duration-500
  ease-drawer`, with `motion-reduce:transition-opacity`
- **Three** `left` animations removed, not the one the plan named — the parked
  state *and* both desktop open states (§13.1)
- Backdrop: `transition-opacity` → `+ duration-500 ease-out`
- `w-[390px]` → `w-[min(390px,88vw)]` on both panels
- `motion-reduce:` branches: fade in place, plus `pointer-events-none` on the
  hidden states so a closed untranslated panel cannot swallow the page (D15)

`scripts/verify-phase5.mjs:599` — the 450ms wait after opening a submenu was
calibrated to the old 250ms and now sat inside the new 500ms (§13.5). Raised to
750ms with a comment naming the coupling. The assertion is unchanged.

### Verification (all run, all output read)
| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning) |
| Emitted CSS — every new utility + token | ✓ all present, all overrides after their base |
| Phase 3 motion probe — 23 checks, 4 widths, normal + reduced motion | ✓ 23/23 |
| `verify-phase3` | ✓ PASS — 37 checks |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-phase5` | 2/49 — the §10.7 baseline, restored after the wait fix |
| `verify-navigation` | 4/8 — **pre-existing, newly proven** at HEAD (§13.4) |

### One regression, found and fixed
`verify-phase5` went to 3/49. Diagnosed as the stale wait above rather than
assumed pre-existing — the difference mattered, because the other two failures on
that gate genuinely are pre-existing and it would have been easy to wave the third
through with them.

### New findings (findings.md §13)
§13.1 three `left` animations, not one · §13.2 Tailwind v4 translates via the
`translate` longhand, which only `transition-transform`'s four-name expansion
covers · §13.3 reduced motion moves the click-through problem · §13.4
`verify-navigation` baseline is FAIL 4/8, plus the symlinked-`node_modules`
trap that makes a worktree baseline lie · §13.5 duration-coupled fixed waits
across the suite, which Phase 8 should replace with a settle-poll · §13.6 the run.

### New decisions
D15 — reduced motion fades the drawer in place, and the hidden branches are
explicitly click-through.

### Not committed — working tree carries Phases 1–4 from three sessions.

### Next
Phase 4's session should claim its status line. Then Phase 5.


## Session 5 — 2026-09-03 · Phase 5 executed

**Mode:** default. Branch `terra-asilia-redesign`. Session `terra-6a`.
`ListAgents` showed the one live peer idle, so Phase 5 was claimed before any
edit. This entry touched only the Phase 5 block, `Next Step`, `Current Phase`,
the duplicate-D15 row, D18–D19, the errors table, and appended `findings.md` §14.

### What was done

`src/app/globals.css` — `.btn-motion` in `@layer components`. A per-property
`transition` shorthand: the three colour properties on the site default
(`var(--default-transition-duration)`, 250ms, built-in curve) and `transform` on
160ms `--ease-out`, plus `:active { scale(0.97) }` and a reduced-motion branch
that drops the transform from both. It is a class and not utilities because one
element has one `transition-property` list and the two halves want different
curves — D18.

`src/components/Button.tsx` — `BASE` moves from `transition-colors` to
`btn-motion`. `Button.tsx:137`'s arrow nudge untouched, as the plan required.

`SignatureMosaic` · `FeaturedExperiences` · `ChapterMosaic` · `JourneyGallery` —
the four image zooms: `duration-500` → `duration-300`, and
`group-hover:scale-105` → `motion-safe:pointer-fine:group-hover:scale-105`.
The two `motion-reduce:` utilities on three of them were **deleted**, not copied
to the fourth — they were a no-op (D19).

`src/components/SiteHeader.tsx` — both centre-out underlines converted off
`left`/`width` to `scale-x` on `origin-center`, with the `motion-reduce:` branch
neither had. This is the conversion D15 deferred out of Phase 2 and assigned to
Phase 5; it was missing from Phase 5's checklist and has been added there.
Renumbered to D17, because Phase 3 had concurrently appended a second D15.

`src/components/JourneyGallery.tsx` — a docblock reworded so it stops emitting a
dead utility into the stylesheet.

### Three things the plan had wrong, found by reading the emitted CSS

1. **The stuck-zoom-on-tap defect was not shipping.** Tailwind v4 already wraps
   `hover`/`group-hover` in `@media (hover: hover)`. §3d read class strings.
2. **`motion-reduce:transform-none` was doing nothing** on three cards — v4
   writes scale to the independent `scale` property. The gating that looked
   present was absent, and Phase 8's planned assertion would have passed it.
3. **Phase 7's tap-highlight item is already satisfied** — Tailwind's preflight
   sets `-webkit-tap-highlight-color: transparent` on `html`, and it inherits.

### Verification (all run, all output read)

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning) |
| Phase 5 motion probe — 22 checks × desktop / reduce / touch | ✓ 22/22 |
| `verify-phase5` | 2/49 — §10.7 baseline, unmoved; hover affordance check still ok |
| `verify-phase3` | ✓ PASS — 37 checks |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-navigation` | 4/8 — §13.4 baseline, unmoved |
| `verify-homepage-{assets,components,composition,contract,final}` | ✓ PASS — 17/33/76/20/40 |
| `verify-homepage-journey` · `-credibility` | 2/136 · 16/62 — **proven pre-existing** (§14.6) |
| `transition-all` in shipped chunk | 0 |

The two unexplained gate failures were not assumed away. Every Phase 5 edit was
reversed in place across all seven files, the site rebuilt, both gates re-run —
identical counts, identical checks — then restored from a snapshot and
re-verified at 22/22. `git worktree add HEAD` was tried first and died with a
`TurbopackInternalError` on a symlinked `node_modules`.

Probe archived at `assets/probe-phase5-motion.mjs` for Phase 8 to fold into
`scripts/verify-animation.mjs`.

### Left open, deliberately
The four card wrappers still have no press feedback on touch. Phase 5's own last
item says not to call the phase complete for mobile on its own; Phase 7 owns it.

### Next
Phase 6 — the scroll reveal. Phase 7 is independent and could run in parallel.

---

## Session — 2026-09-03 · Phase 6: the editorial scroll reveal

**Phase 6 complete.** The homepage's ten-section photographic argument now has an
entrance, and so do the three other editorial routes.

### What shipped

`src/components/Reveal.tsx` — new, the pass's only new client boundary. A wrapper
that measures itself on mount, settles instantly if any part of it is already on
screen, and otherwise parks hidden behind an `IntersectionObserver` with
`rootMargin: '-15% 0px'` that disconnects on first intersection. `children` are
Server Components, so `HomepageEditorial` and all ten section components stay on
the server: a Server Component reaching a Client Component through `children` is
never pulled into the client module graph.

`src/app/globals.css` — the `.reveal` / `.reveal-stagger` states, in
`@layer components` beside `.dialog-motion` and `.btn-motion`. 600ms `--ease-out`
on opacity and translate, a 50ms opacity cascade on grid cards capped at the
sixth, and a reduced-motion branch that keeps the fade at 300ms and drops both
the travel and the cascade.

`src/components/HomepageEditorial.tsx` — eight of the ten `data-home-section`
hooks *became* `Reveal` elements rather than gaining a wrapper inside them; four
of those stagger. Hero and travel-purpose keep plain divs, each with a comment
saying why at the site of the decision.

`src/components/CtaBand.tsx` — `CinematicScreen`'s copy panel is the reveal
target for travel-purpose.

`src/app/{cultural,faqs,terra-tanganyika}/page.tsx` — twelve section reveals; the
page banners are excluded for the hero's reason. On About, the CTA band and the
counter strip that overlaps it by -4em share **one** wrapper, because they are
one shape (D25).

`scripts/verify-cultural.mjs` — two `main > section` selectors generalised (D24).

### Four things the plan had wrong or under-specified

1. **There is one full-bleed `CtaBand`, not two.** `plan` renders the `close`
   variant — 480px of paper at 390×844. Measured, tabled in §15.1. The
   checklist's own "eight non-full-bleed sections" already agreed with this.
2. **§9.7's reasoning for the copy-block target is wrong, though its conclusion
   is right.** A tall section does not trigger late — with a negative bottom
   margin it fires exactly as early as a short one. The real problem is that
   `travel-purpose` is `justify-end`, so its copy sits ~800px below the edge that
   trips the observer and the entrance plays to an empty part of the page. §15.2
3. **`/foundation` is not an editorial route.** It is the token specimen page
   `verify-phase2` runs entirely against. Excluded, D23.
4. **The stagger cannot be a translate.** See below.

### The two failures worth reading

**A staggered `translate` makes the page unmeasurable while it plays.** The first
full-suite run reported `verify-homepage-journey` at 3/136 against a 2/136
baseline; five re-runs said 2. Rather than write the difference off as noise, ten
runs with full failure text reproduced it once: the chapter gallery measured
**4 rows instead of 3**, because the gate groups tiles by rounded `top` and every
card in a row sits at a different `y` for the ~750ms the cascade plays. The
cascade was rebuilt on opacity — the wrapper's own translate moves the grid as
one, so cards never move relative to each other. Twelve consecutive runs at
2/136 afterwards, and the probe now samples row structure 18 times across the
cascade and requires it to take exactly one value. D20, §15.3.

**Wrapping sections broke `verify-cultural`, 53/53 → 51/53.** Two `main > section`
direct-child selectors, not substance. The homepage has always nested its
sections inside wrappers, so `>` was pinning a shape peculiar to three routes.
Both generalised — and then the loosened check was *proved to still have power*
by swapping two sections, rebuilding, and confirming it fails, before the change
was kept. D24, §15.4.

### Two instrument failures that cost runs and no code

- The probe's first run failed 13 checks against correct code: the site sets
  `scroll-behavior: smooth`, so `scrollBy` was still travelling when it measured.
  §15.5.
- The geometry diff on the three wrapped routes showed a 1–2px shift, which was a
  sample taken 200ms into a 600ms transition. Against the true settled state the
  geometry is byte-identical. Both are in the errors table.

### Verification (all run, all output read)

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning) |
| Phase 6 probe — 4 viewports + no-JS + reduce + 3 routes | ✓ 89/89 |
| `verify-contrast` | ✓ PASS — 257 runs, 4 routes |
| `verify-cultural` | ✓ PASS — 53/53 (52/53 on a deliberately reordered page) |
| 17 other gates | ✓ PASS |
| `verify-phase5` · `-navigation` · `-homepage-journey` · `-credibility` | 2/49 · 4/8 · 2/136 · 16/62 — baselines, unmoved |
| `verify-phase4` · `-phase7` · `-phase9` · `-phase10` | 1/29 · 1/43 · 1/36 · 2/68 — **newly proven pre-existing** by reversing Phase 6 in place |
| `verify-homepage-journey` × 12 | 2/136 every time |
| Section geometry, 3 routes × 2 viewports | byte-identical to the pre-wrap build |

The suite's true baseline is now **eight** gates failing pre-existing, not four —
Phase 8's "re-run the existing suite" step finally has a complete reference.

Probe archived at `assets/probe-phase6-reveal.mjs` for Phase 8 to fold into
`scripts/verify-animation.mjs`.

### Left open, deliberately
On sections two or more viewports tall, the cards near the bottom are settled by
the time they scroll into view — at 2.29 viewports, `experiences`' last card
arrives 1,500px after the reveal ended. Per-card observers would fix it and would
move the motion out of the "once per section per visit" tier the frequency gate
allowed it in. Recorded in §15.2, not treated as a defect.

### Next
Phase 7 — touch and viewport-change behaviour. Independent of everything here.
Then Phase 8 — the gate.

---

## Session — Phase 7: touch and viewport-change behaviour (2026-09-03)

Claimed Phase 7, unclaimed, with Phases 1–6 complete. One other interactive
session was idle on the repo; no concurrent writes to this plan.

### What shipped

**One rewritten effect.** `NavDrawer`'s scroll lock is now a position-fixed
body pinned at `-scrollY`, restored with `behavior: 'instant'` because
`<html>`'s `scroll-behavior: smooth` applies to programmatic scrolls and a
bare `scrollTo` would animate the page back to where it already appeared to be
— the travelling background the fix exists to remove, reintroduced by the fix.
`overflow: hidden` is kept beside it: the fixed body stops the touch drag, the
overflow stops a desktop wheel. D29, §16.1.

**One component class on three cards.** `.card-press` — `:active`
`scale(0.98)` at 160ms `--ease-out`, the press tier the button already uses.
A component class rather than utilities for D18's reason: `JourneyGallery`
crossfades colour *and* presses, and one element has one `transition-property`
list. Its colour half moved into the class rather than the press being written
around it. D28.

**One pseudo-element.** The carousel dot keeps its 8px paint and gains a
16 × 44 transparent `::before` hit box. Padding would have grown the controls
row from 40px to 44px and pushed every pixel below the carousel down a page
four gates measure. D27, §16.4.

### Two items that needed no code, and one that shrank

- **`cursor: pointer` on the card wrappers** — the plan said all four need it
  or `:active` never fires on iOS. Measured first: three of the four are
  `<a href>`, which the UA sheet already gives `pointer` and which every engine
  treats as clickable. The rule is real; it is why `Button` needs the utility
  for its `<button>`. Struck with the measurement, not deleted. §16.3.
- **`-webkit-tap-highlight-color`** — §14.7 had already found Tailwind's
  preflight suppressing it globally on an inherited property. Confirmed as a
  computed `rgba(0, 0, 0, 0)` on each pressed card rather than taken on trust.
- **Four wrappers became three.** `SignatureMosaic`'s tile is an `<article>`,
  not a link: press feedback on a box that cannot be pressed is a false
  affordance. It also renders only on `/components`, as does `Carousel` — both
  are design-system components with no editorial route yet. D26, §16.2.

### The one that could not be answered the way it was asked

"Confirm nothing fires on `pointer: coarse` **and** `hover: hover`." Chromium
cannot emulate either feature — `setEmulatedMedia` ignores them, and
Playwright's own call on every navigation discards anything set before `goto`.
An emulation that cannot report the state under test yields a check that passes
for the wrong reason. Answered instead by walking the CSSOM for the media
conditions each rule is nested in: the zoom sits inside `(pointer: fine)`, the
press inside nothing but its reduced-motion override. Exact rather than
approximate — and it is the instrument two of Phase 8's planned assertions need,
since neither is answerable by a grep over `src/`. §16.5.

### Four instrument failures, no code defects

A `', '` split broke on `cubic-bezier`'s own commas; `mouse.up()` on a card
completed a real click and navigated mid-run; `CSSStyleRule.cssRules` exists
under nested CSS, so a `cssRules`-first walk read no selectors and reported
nothing rather than throwing; and the drawer-scroller check passed at 844px
because the list fits there — vacuous until it was re-run at 390×480 with a
preceding assertion that it overflows. §16.7.

### Verification (all run, all output read)

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled, 10/10 static pages |
| `npm run lint` | ✓ 0 errors (1 pre-existing warning) |
| Phase 7 probe — 5 contexts | ✓ 56/56 |
| `verify-contrast` · `verify-cultural` | ✓ PASS — 257 runs / 53/53 |
| 19 other gates | ✓ PASS |
| 8 known-failing gates | at their §15.10 baselines, all unmoved |
| `verify-homepage-journey` × 3 | 2/136 every time |

### Left open, deliberately

The desktop scrollbar reflow is unproven: headless Chromium paints an overlay
scrollbar, so the check ran against a 0px gutter. It belongs in Phase 8's
desktop feel-check — **at 1240px**, because the toggle is `nav:hidden` and the
drawer cannot be opened above 1241 at all. §16.6.

### Next
Phase 8 — the gate, and the last phase. `assets/probe-phase7-touch.mjs` folds
into `scripts/verify-animation.mjs` alongside Phases 5 and 6.

---

## Commit checkpoint — 2026-09-03

Phases 1–7 are being committed as an explicit checkpoint before Phase 8. The
final animation gate, desktop/phone feel-checks, and next-day review remain
open exactly as recorded in `task_plan.md`; this checkpoint does not claim them.

Fresh verification immediately before the commit:

| Check | Result |
|---|---|
| `npm run build` | ✓ compiled and generated 10/10 static pages |
| `npm run lint` | ✓ 0 errors; 1 pre-existing warning in `verify-phase15.mjs` |
| `verify-cultural` | ✓ 53/53 |
| `verify-phase5` | 2/49 — the documented baseline failures, unchanged |

The first `verify-cultural` attempt could not bind `127.0.0.1:3121` inside the
filesystem sandbox (`EPERM`). It was rerun with permission to open the local
test server and passed 53/53.
