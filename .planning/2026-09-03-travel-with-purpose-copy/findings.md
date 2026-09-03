# Findings: Travel With Purpose copy

## §1 The section already exists — this is a rewrite, not a build

`src/content/home.ts` § 8, `export const travelWithPurpose: MediaTextContent`
(around line 992). It renders through `CtaBand` as a **full-viewport cinematic
photograph** with the copy laid over it, not as a split media/text band.

| field | current value |
|---|---|
| `eyebrow` | `TRAVEL WITH PURPOSE` |
| `heading.serif` | `Save the Mountains.` |
| `heading.script` | `Preserve the Stories.` |
| `body` | 2 sentences, **25 words** |
| `image` | `img.kilimanjaroAscent` (`/assets/kilimanjaro-ascent.jpg`) |
| `cta` | `Discover Save the Mountains` → `/travel-with-purpose/save-the-mountains/`, `variant: 'text-arrow'` |

Current body verbatim:

1. `Kilimanjaro is a water tower under pressure.`
2. `Our ambition is to tie travel to its future — a project we support with CAI Bergamo and TANAPA/KINAPA.`

## §2 What the supplied copy changes

Heading and CTA in the user's brief **already match what is on disk**. Only the
body changes, and it changes in three separate ways:

| # | change | nature |
|---|---|---|
| C1 | 25 words → **56 words**, 2 sentences → 2 paragraphs | geometry / contrast |
| C2 | adds `A portion of every booking supports…` | credibility rule R1 |
| C3 | `a project we support` → `our project with…` | credibility rule R3 |

C1 is an engineering constraint. C2 and C3 are the user's business facts to
assert, and two automated gates currently forbid both.

## §3 Two gates hard-fail the supplied copy today

**Gate A — `scripts/verify-homepage-contract.mjs:267–272`**

```js
const purposeCopy = home.travelWithPurpose?.body?.join(' ') ?? '';
check(
  'Travel With Purpose keeps the support and ambition register',
  /our ambition/i.test(purposeCopy) &&
    /a project we support/i.test(purposeCopy) &&
    !/portion of every|% of every|what we have done/i.test(purposeCopy),
);
```

The supplied copy drops `our ambition`, drops `a project we support`, and adds
`portion of every` — it fails this assertion three ways at once.

**Gate B — `scripts/measure-purpose.mjs:1001–1006`**, evaluated against the
*rendered* text in the browser:

```js
r1_ambitionWording:     /[Oo]ur ambition/.test(text),
r3_projectWeSupport:    /a project we support/i.test(text),
r3_partnersNamed:       /CAI Bergamo/.test(text) && /TANAPA|KINAPA/.test(text),
forbidden_fundingClaim: /portion of every booking|% of|per traveller|per booking/i.test(text),
```

`r3_partnersNamed` still passes (both partners are named). The other three flip.

⚠ These gates encode a **defensive assumption**, not a fact. The R1/R3 rules were
written when the only evidence was `Kinapa report-Italian Embassy ITA.pptx` — 54
slides, KINAPA's own deck, addressed to the Italian Embassy, in which Terra
appears nowhere. Absence of evidence in that deck is why the copy hedged. The
site owner is a *primary* source on Terra's own funding commitment and on whether
Terra co-owns the project; if they assert it, the gates are what must change.

## §4 The word count is a measured contrast constraint, not a style preference

From `home.ts` § 8's own comment block and `scripts/measure-purpose.mjs:52–55,
972–976`, both prior compressions were priced in scrim:

- Copy sits **over** the photograph at `verify-contrast`'s `read-over-photo`
  floor of **9.22**. Every extra rendered line is another band of frame the
  overlay must darken.
- 103 words → 46 words is what made a **38% band** possible instead of a flat wash.
- 46 words still rendered **5 lines at every desktop width and 7 at 390** — against
  brief item 6B's *"approximately 2–3 short lines"*.
- ⚠ At **390px the 46-word block was 509px of ink in an 844px frame (60% of the
  screen)**. The scrim serving it removed **70% of the frame's light** and left
  3 of 24 bands untouched. Re-anchoring the gradient fixed 768/1440/1800 and
  **could not fix 390**. Recorded conclusion: *"The copy was the constraint, not
  the gradient."*
- 46 → 25 words (decision D-9) is what bought the current pass.

**56 words is 2.24× the current block.** ⚠ Planning first wrote *"~72 words"*
from an eyeball count; `measure-purpose` counts **56**, and 56 is the number to
trust. The conclusion is unchanged — the measured render is **8 body lines at
every desktop width and 13 at 390**, against the 5 / 7 that 46 words produced,
so it is materially worse than the state that already could not be scrimmed
at 390.

`measure-purpose.mjs` measures lines from **rendered ink rows**, not from boxes
or paragraph counts (`:387–400`), so this is measurable before and after rather
than argued.

## §5 Consequence — the length change forces a treatment decision

The supplied copy cannot sit over a full-bleed photograph at 390px and hold 9.22.
Three ways out, and they are genuinely different products:

1. **Trim the copy** to ~25–30 words, keeping the funding sentence as the thing
   the trim protects. Cheapest; keeps the cinematic screen intact.
2. **Change the treatment** — move Travel With Purpose off the full-bleed
   cinematic screen onto a solid or split ground where copy is not paid for in
   scrim. Then the full copy is free. Costs the moment its cinematic weight, and
   `CtaBand` currently ignores `imageSide`/`layout` because it paints behind.
3. **Responsive body** — full copy at desktop, trimmed at 390. Adds a content
   shape (`bodyCompact`) the type system does not have today.

## §6 Files in scope

| file | why |
|---|---|
| `src/content/home.ts` § 8 (~line 992) | the copy itself; the only file with homepage strings |
| `scripts/verify-homepage-contract.mjs` | Gate A substring assertions |
| `scripts/measure-purpose.mjs` | Gate B rendered-text assertions + line budget |
| `src/components/CtaBand.tsx` | only if treatment changes (option 2) |
| `scripts/derive-scrim.mjs` | only if the scrim must be re-derived |
| `src/content/save-the-mountains.ts` | deep page — check register stays consistent |

⚠ Working tree is uncommitted and **six unrelated gates are already red** from
the global-navigation redesign sharing this checkout (prior plan's findings §16.1).
Do not read those as regressions from this work.

## §7 The panel alpha, derived (Phase 4)

`node scripts/derive-scrim.mjs`, `kilimanjaro-ascent.jpg`, `PURPOSE_RUNS`
(12px eyebrow and 18px body both at the 9.22 `read-over-photo` floor; the 48px
h2 answers to 3.35 and never sets the number):

| case | scrim | region | alpha | whole file |
|---|---|---|---:|---:|
| flat whole screen | slate | all rows | 0.85 | 0.85 |
| **flat whole screen, wash** | **brown-deep** | **all rows** | **0.81** | **0.81** |
| desktop copy band | brown-deep | rows 62–100% | 0.78 | 0.81 |
| phone copy band | brown-deep | rows 34–100% | 0.77 | 0.81 |

**0.81 is the number, and it is the whole-file one on purpose.** A band
derivation answers *"how dark must this strip be"* and must be re-answered
whenever the crop or the copy length moves — that is what made 46 words
unshippable at 390. A panel derivation asks *"how dark must the panel be,
wherever it lands"*, and nothing pins which rows sit behind a box that moves with
the viewport. So the conservative bound is the whole file.

**`--panel-alpha: 86%` ships** — 0.81 + this build's usual 0.05.

### ⚠ 0.83 → 0.86 is not a regression in visible photograph

The retired gradient shipped **0.83**, so the alpha went *up* 0.03. Read alone
that looks worse; read with the area it is a large improvement:

| | alpha | area painted |
|---|---:|---|
| gradient (retired) | 0.83 | 38% of the screen on desktop; effectively **all** of it at 390 |
| panel (ships) | 0.86 | its own box only — the region the copy occludes anyway |

This is `derive-scrim`'s recurring lesson for the fourth time: **the saving is
never in the alpha, it is in the area.** The old objection to the flat number —
*"a wash heavy enough for a 12px eyebrow takes the sky, the ridge and the
trekkers with it"* — was an objection to painting 100% of the frame, not to the
number 0.81. Under a panel the sky, the ridge and the trekkers are all outside
the painted box.

The panel is **not opaque**: 0.81 is well under the ≥0.95 the plan set as the
threshold for going solid, so the photograph still reads faintly through it.

## §8 Gate results after Phases 1–4

| gate | result |
|---|---|
| `verify-homepage-contract` | **PASS — 20 checks** (was FAIL 1 of 20 at the Phase 1 red) |
| `verify-contrast` | **PASS — 257 runs** across 4 routes; `/` contributes 83 flat + 22 media, and every media run is at or above the floor |
| `npm run build` | ✓ compiled, TypeScript ✓, 10/10 static pages |
| `npm run lint` | clean — 1 pre-existing warning (`verify-phase15.mjs:99`, unused `VIS`) |
| `npx tsc --noEmit` | clean |

⚠ `verify-contrast` prints only failures plus a summary, so the PASS is the
evidence that `purpose`'s runs cleared 9.22 — there is no per-marker line to
quote. `measure-purpose.mjs` is where the per-run p5 numbers live.

## §9 `measure-purpose.mjs` had to learn what a panel is

The instrument found the scrim **by its paint** — the first element in the
section whose `backgroundImage` contains a gradient. D-2 removed the gradient, so
the probe reported `scrim: null` and the report printed `scrim band undefined =
undefined% of section`: a live instrument quietly measuring nothing.

Widened rather than repointed: gradient first, then fall back to the
`[data-over-media]` element if it carries a non-transparent background colour. A
new `groundKind` field records which was found, so a before/after pair reads
`gradient` → `panel` instead of `something` → `nothing`. `panelAlphaVar` and
`backgroundColor` are recorded beside it.

⚠ **Editing this file is booby-trapped.** Most of the probe body is a template
literal evaluated in the browser, so **a backtick in a comment closes the
string** — it cost one `SyntaxError: missing ) after argument list` at line 815
during Phase 1. The same applies to `${`. Both edited regions now carry a note
saying so.

## §10 The panel measured (Phase 5)

`node scripts/measure-purpose.mjs`, after two instrument fixes (§11):

| width | section | body lines | words | panel painted | worst p5 over panel | floor |
|---|---|---:|---:|---:|---:|---:|
| 390 | 1052px (1.247vh) | 13 (5+8) | 56 | 77.5% | **10.72** | 9.22 |
| 768 | 1024px (1.0vh) | 8 (3+5) | 56 | 56.2% | **11.39** | 9.22 |
| 1440 | 900px (1.0vh) | 8 (3+5) | 56 | 49.3% | **11.41** | 9.22 |
| 1800 | 1000px (1.0vh) | 8 (3+5) | 56 | 49.6% | **11.46** | 9.22 |

`CREDIBILITY funding=true ours=true partners=true forbidden done=false
community=false` at **all four widths**.

**No clipping at 390.** The section grew to 1052px against an 844px viewport —
`min-h-screen` with the copy in normal flow, exactly the behaviour the fixture
route exists to prove. 13 body lines is more than the retired 6B budget ever
allowed and it costs nothing, which is the whole point of D-2.

### What the old treatment could not do, for comparison

| | 46 words under the gradient | 56 words on the panel |
|---|---|---|
| 390 profile | 70% of the frame's light removed, **3 of 24 bands untouched** | 63.3% mean, **4 of 24 untouched**, top third −47.1% |
| 390 verdict | could not be fixed at any alpha | **p5 10.72**, clears by 1.5 |
| desktop top third | 0% darkened | **0% darkened** (unchanged — 768/1440/1800 all −0%) |

⚠ At 390 the panel still darkens the top third by 47.1%, because a phone screen
is mostly panel: the copy stacks to one column, the panel takes 77.5% of the
section, and there is not much frame left beside it. That is a real cost and it
is the honest one to report — but it is **the panel's box being large on a small
screen**, not a scrim spreading across the photograph, and unlike the gradient it
gets no worse as the copy grows. Desktop is untouched at 0%.

## §11 Two instrument bugs found by this work — both false alarms, not defects

`measure-purpose.mjs` reported a **worst p5 of 1.11 against a 9.22 floor** on a
page `verify-contrast` passes with 257 runs. Neither was a page defect; both were
the instrument measuring the wrong thing after the treatment changed under it.

**Bug 1 — the profile hid the panel along with the type.** `hideType` set
`visibility: hidden` on `[data-over-media]` so the photograph could be sampled
without the copy on it. That was right while the ground was a gradient on the
*parent*. Under D-2 the ground is painted *on that element*, so hiding it took
the panel too: `delivered` came back identical to `raw`, and the profile reported
**0% darkened, 24/24 bands untouched**. Fixed by hiding the marked element's
**children** — equivalent under the old shape, correct under the new one.

**Bug 2 — `COPY BANDS` sampled the full section width.** `bandProfile` scans
every `x` from 0 to the section width. Under a full-bleed gradient every pixel in
a band sat under the same scrim, so that was sound. **A panel is inset**, so each
band mixed panel pixels with undarkened photograph from the side gutters — and
since p5 is the *worst 5%* of a band, the gutters set it. Fixed with a
`groundProfile`: the same profile over the ground's own columns, cropped via
`sharp.extract`. `COPY BANDS` now reads that when a panel exists and says which
region it used.

Result after both fixes: **10.72 / 11.39 / 11.41 / 11.46**, agreeing with
`verify-contrast` instead of contradicting it.

⚠ **The generalisable lesson:** both bugs are the same shape as the one this
repo already recorded as *"a check that cannot see its subject must not report
ok"* — inverted. A check that has silently lost its subject can also report
**catastrophe**, and a false alarm is the more expensive failure here, because
the obvious response is to darken a panel that was already correct.

### Also retired

`ink top Npx ABOVE the flat band (in the ramp)` printed at every width. There is
no ramp and no band under a panel, so it is now suppressed unless
`groundKind === 'gradient'` rather than asserting a confident `0px` about
geometry that no longer exists.

## §12 The same mistake in four places

The word count kept reappearing as a stand-in for scrim area. Each instance had
its own number, its own file, and its own justification, and all four justified
themselves by how much photograph the copy darkened:

| # | where | form | disposition |
|---|---|---|---|
| 1 | `home.ts` § 8 docblock | 103 → 46 → 25 words, "priced in lines the scrim has to pay for" | history, marked superseded |
| 2 | `measure-purpose.mjs` | 6B, "approximately 2–3 short lines" | retired, replaced by overflow-at-390 |
| 3 | `types/content.ts` | `HOMEPAGE_COPY_BUDGET.purpose: 48` | raised to 75 with a **different** constraint |
| 4 | `verify-phase10-wide-container.mjs` | section must be *exactly* one viewport | relaxed to a floor |

Only #1 and #2 were found by reading. **#3 and #4 were found by the sweep**, and
neither would have been found by reasoning about the change — which is the
argument for running every gate rather than the ten a plan predicts.

⚠ **#3 is the one to watch.** It is still a word count, and a word count still
cannot see geometry. Its comment now says so and points at
`measure-purpose`'s `painted % of section` at 390 as the measurement that
actually decides the question.
