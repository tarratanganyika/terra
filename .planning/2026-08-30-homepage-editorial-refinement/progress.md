# Progress Log: Homepage Editorial Refinement

## Session 1 — 2026-08-30

### Phase 0: Recon & decisions — in_progress

**Context restored.** Found an existing active plan,
`.planning/2026-08-27-homepage-nav-redesign/`, Phases 0–4 complete and 5–6 open.
The homepage this brief critiques is that plan's Phase 4 output, shipped
2026-08-28. Created a **new** plan directory rather than appending phases,
because the predecessor's Phase 5 (`/travel-with-purpose/save-the-mountains`) is
unrelated to this brief and must stay independently runnable. Active plan pointer
moved to `2026-08-30-homepage-editorial-refinement`.

**Recon performed** (no files edited):

| Read | For |
|---|---|
| `src/app/page.tsx`, `src/components/HomepageEditorial.tsx` | the shipped 12-section sequence |
| `src/content/home.ts` (757 lines) | hero, manifesto, destinations, experiences, journeys, travelWithPurpose |
| `src/app/globals.css` (312 lines) | palette tokens + type scale |
| `scripts/verify-contrast.mjs` | the gate floors this pass must clear |
| `public/assets/` (39 files) + `find` over `old/` (3,522 images) | photography against the brief's named subjects |

**Five findings that changed the shape of the plan:**

1. **The brief reverses three settled decisions** (findings §2). "Tanzania. The
   Whole Book." and CHAPTER 01–04 were explicitly dropped by decision H; Kitulo
   was explicitly removed by decision L; palette changes were an explicit
   non-goal. All three come back. None is a contradiction in the code — it is the
   user changing their mind — but decision H is load-bearing: `DestinationCard`
   was deliberately built **with no field to hold a chapter number**, and
   `beyondTheIconic`'s copy was written to carry **no book metaphor** precisely so
   the dropped concept would not creep back. Restoring it is a type change plus a
   copy rewrite.

2. **Two of the brief's six manifesto lines have no clean photograph**
   (findings §3). Kitulo: **zero files** anywhere in the repo, `old/` included.
   Whale sharks: one file exists at 2000px, but **its filename embeds three
   third-party credits** — a named marine biologist, a named photographer and a
   named operator. That is a decision-K-class rights question, and decision K was
   answered by the user before those files were allowed to ship.

3. **"Secondary links can just be text + arrow" is a contrast problem, not a
   styling one** (findings §5). Gold `#c78c00` on paper `#f1f1f1` measures
   ≈**3.2:1** against the gate's **6.89** accent floor — it fails by more than 2×.
   Either the text is ink/slate with gold on the arrow only, or gold is
   re-derived darker. The predecessor hit this exact class of error twice, both
   times found by running the gate rather than reading the CSS.

4. **The brief's palette diagnosis is correct at the token level.**
   `--color-paper: #f1f1f1` is R=G=B — perfectly neutral, zero warmth — and
   `--color-stone: #dedede` likewise. The alternating grey bands the brief
   objects to are those two tokens.

5. **The manifesto is more than half the length problem** (findings §10). At ~6
   viewports of a ~17-viewport page, collapsing it to 1.5–2.0 accounts for ~4 of
   the ~7 viewports that have to go. Even so the budget lands at **≈11.2**,
   over the 8–10 target — which is why Q3 (`reasons` and `newsletter`, named
   nowhere in the brief) is a blocking question rather than a detail.

**Also noted, non-blocking:**
- No `--text-statement` tier exists; the scale jumps `h2` 48 → `h3` 24. The
  brief's 40–56px editorial statement is a **new token**.
- `--text-body` is global — 16 → 18px re-flows five routes, not one.
- A text+arrow secondary is a **fourth button shape**, where locked decision #5
  says variants differ by fill, not shape.
- `reviews` is lorem ipsum with two typos in the eyebrow, carried **on purpose**
  under decision F. Phase 6 restyles the block; the copy stays as found.

**Plan written:** 8 phases. Tokens first (palette, type) because they change the
ground every later phase is measured against, and because neither depends on a
user answer.

**Files created:**
- `.planning/2026-08-30-homepage-editorial-refinement/task_plan.md`
- `.planning/2026-08-30-homepage-editorial-refinement/findings.md`
- `.planning/2026-08-30-homepage-editorial-refinement/progress.md`

**No source files touched.**

### Next

Put Q1, Q2, Q3 and Q5 to the user. Start Phase 1 in parallel — the palette
derivation depends on none of them, and it answers Q4 by measurement.

### Errors

None.

---

### Phase 0: Recon & decisions — complete

All four questions put to the user were answered, and Q4 stays a Phase 1
measurement. **Three of the user's own earlier decisions are now formally
reversed** — H (Whole Book / chapter numbering), L (Kitulo), and the palette
non-goal — recorded as decisions A, B and G so no later phase re-litigates them.

| Q | Answer | What it changed in the plan |
|---|---|---|
| Q1 | **Restore both** | `beyondTheIconic` moves from *re-layout* to **copy rewrite** — its body was written with no book metaphor precisely to keep this concept out. `DestinationCard` gains a numbering field. |
| Q2 | **Substitute both** | Udzungwa + Lake Tanganyika take the two slots; both flagged in content as swap slots. Decision B is re-affirmed, not reversed. The credited archive whale shark file stays out. |
| Q3 | **Keep both, compressed** | Budget lands at **≈11.2vh against an 8–10 target**, so the manifesto ceiling tightened **2.0 → 1.5vh** and the remainder comes out of card padding. |
| Q5 | **Destination page only** | `DestinationCard` **loses `body`** — a type narrowing, so the compiler locates every render site. No hover-only text ships. |

**Worth naming: Q3's answer is the one that costs something.** Keeping two
sections the brief never mentioned is the right call — cutting content the user
did not ask to cut is not mine to make — but it spends the entire slack in the
length budget before a single component is built. The manifesto now has to hit
1.5vh rather than 2.0, and if Phase 8 measures over 10vh, `reasons` and
`newsletter` are where the plan looks first. That will be a decision on measured
evidence, which is the right time to make it.

**Nothing is blocked. All eight phases can run to completion.**

### Next

**Phase 1 — palette.** Derive three warm off-white candidates for
`--color-paper` (plus a warm partner for `--color-stone`) and run each through
`verify-contrast.mjs`'s 274 runs. It goes first because it changes the ground
every later phase is measured against, and because it settles the question Phase
7 depends on: gold `#c78c00` on `#f1f1f1` measures ≈3.2:1 against a 6.89 accent
floor, so whether a text+arrow secondary can carry gold at all is decided by
these numbers rather than by Phase 7's judgement.

### Errors

None.

---

## Session 2 — 2026-08-30

### Re-plan against the *visual journey* brief

**Context restored** from `task_plan.md`, `findings.md`, `progress.md` before
anything else. State on arrival: Phase 0 complete, **Phase 1 in_progress** with
steps 1–2 already done and recorded in findings §13–15 — three warm off-white
candidates derived, each applied, built and put through both the 42-pairing
palette audit and the 274-run rendered gate, **all three passing**, with
`globals.css` restored to `#f1f1f1` and nothing committed.

**Recon performed before touching the plan** (no source files edited):

| Read | For |
|---|---|
| `src/app/globals.css` | confirmed paper is still `#f1f1f1`; read the 19 type tokens |
| `git diff src/app/globals.css` | the 28-line uncommitted diff is the contrast-uplift comment work, **not** a committed candidate |
| `src/components/HomepageEditorial.tsx` | the shipped 12-section wiring |
| `src/content/home.ts` | **counted 26 photographs**, per block — findings §16 |
| `ls scripts/` | 23 gates confirmed; `derive-scrim.mjs` and `measure-type-scale.mjs` both exist |

**Three questions put to the user, all answered:**

| Q | Answer | What it changed |
|---|---|---|
| Q6 | **One index screen only** | The 4-tile mosaic and the 3-up experiences grid become sequential full-bleed screens. **`DestinationGrid`, `DestinationCard` and `ExperienceGrid` are all deleted.** Journeys survives as the page's single multi-item screen. |
| Q7 | **Retire charcoal from the body** | Two materials: warm off-white + full-bleed photography. Footer keeps charcoal and is the stated boundary. Removes 14.7% of today's background treatment. |
| Q8 | **10–12 screens at ~1vh** | Replaces the 8–10 viewport target. The budget lands at **13**, one over — flagged in the plan with three levers, not absorbed. |

**Four things the re-plan discovered that the brief does not say:**

1. **The new brief inverts a rule this plan was gating on** (findings §18.1).
   Phase 1 and Phase 8 both asserted *"no two adjacent sections share a
   background"*; the brief asks for a **consistent** ground with photography
   making the transitions. The operative word is *consistent* — one ground
   **colour**, not one background **treatment** — so the rule inverts cleanly to
   **no two adjacent warm-white screens**, and both adjacency violations §15
   measured on the shipped page are still violations under the new wording.

2. **The 70/20/10 split is not missed — it is overshot** (findings §18.2). §15
   measured photography at 5.6% against a 20% target and called it *the* deficit.
   Q6 and Q7 together project **~73%**. That is defensible for a page made of
   full-bleed photographs, but it is not what a 20% target describes, so the
   number is retired for a structural rule that holds at any ratio. **The risk it
   was guarding is now unguarded and is named**: screens 3–9 are seven
   consecutive photographs with one rest among them, which is a slideshow rather
   than a page. Phase 8 reports the split and screenshots the result; the lever
   is written down.

3. **The contrast problem moved off the ground and onto the photographs**
   (findings §17) — the largest unbudgeted consequence of the two answers.
   Screens whose text sits on a solid ground go **10 of 12 → 3 of 13**; the
   governing floor for most page text goes from `primary` 12.57 to
   **`read-over-photo` 9.22**. Findings §13 spent its whole effort on
   `slate-on-paper` headroom, and that headroom now applies to three screens.
   **Eight scrims need deriving and none exist.** This is the exact error the
   predecessor already made once at a quarter of the scale.

4. **"Fewer images" is almost entirely a statement about the top of the page**
   (findings §16). Of the twelve photographs removed, **ten come from the hero
   and the manifesto**. `destinations` loses none at all — the same four
   photographs go from tiles to full-bleed and occupy roughly six times the area,
   which is *much larger* winning over *fewer* in the one place they conflict.

**Also recorded, as an error rather than a silent fix:** the Q6 option preview
showed three region screens for four regions (West and Coast merged). That was a
preview error, not a decision — resolved to **four chapter screens**, since one
subject per screen is what was chosen. The merge survives only as a length lever.

**Plan rewritten.** Still 8 phases, but Phases 4–7 are substantially different
work: the mosaic is gone, `beyondTheIconic` is absorbed into the manifesto
screen, `reasons` / `trust` / `newsletter` become strips rather than screens,
and Phase 1 gained two jobs (retire charcoal, derive eight scrims) while losing
one (the 70/20/10 audit). Decisions **I, J, K, L, M** added; **A, C, E** amended
in place with what Q6 changed about them.

**Files updated:**
- `.planning/2026-08-30-homepage-editorial-refinement/task_plan.md` — rewritten
- `.planning/2026-08-30-homepage-editorial-refinement/findings.md` — §16, §17, §18
- `.planning/2026-08-30-homepage-editorial-refinement/progress.md` — this entry

**No source files touched.**

### Next

**Phase 1, step 3 — pick the ground**, default **W2 linen `#fcf6ec` /
`#ebe2d9`**, commit it to `globals.css` and re-run the 274. Then derive the eight
scrims against **9.22**, not WCAG's 4.5.

### Errors

| Error | Attempt | Resolution |
|---|---|---|
| Q6 preview merged West + Coast into one screen | 1 | Preview error, not a decision. Resolved to four chapter screens; the merge is recorded as a length lever instead |

---

## Session — 2026-08-30 · Phase 1 executed

### What ran

**Step 3 — the ground is picked and committed.** Decision D's default was taken:
`--color-paper: #fcf6ec`, `--color-stone: #ebe2d9` (W2 linen), both derived
rather than chosen, both with the derivation written into `globals.css` at the
point of temptation rather than left in this folder. Rebuilt, then:

- `contrast-audit.mjs` — **PASS**, 42 pairings, 9 documented dead ends, 0
  undocumented failures. `stone text on brown` moved 7.91 → 8.31 and stayed a
  documented fail, which is the correct outcome.
- `verify-contrast.mjs` — **PASS, 274/274**. `slate on paper` 12.71 → **13.35**,
  headroom +0.14 → +0.78.

**Steps 4–5 — charcoal and stone are off the homepage body.** Measured on the
built page, not asserted (findings §20). `destinations` and `trust` came off
stone; `reasons` came off ink and inverted its type to slate/ink with
`border-slate/15` hairlines; and `itineraries` came off **`#ffffff`** — a third
non-photographic ground that neither brief and neither plan had counted. Grounds
now measure **84.4% paper · 10.0% charcoal · 5.6% hero**, and both charcoal
sections have a full-bleed photograph over them.

**Step 6 — eight scrims derived, plus two levers and their composition.** Added
`JOURNEY_CASES` and `LEVER_CASES` to `scripts/derive-scrim.mjs`, against **9.22**
and against each screen's own photograph, before any of the components exist.

**Step 7 — all 23 gates re-run.**

### What was found, and it is not good news for the brief

**The flat scrims land at 0.78–0.87 where the hero ships 0.60.** At 85% slate the
photograph is a texture behind a dark rectangle — the opposite of a page built
from full-bleed photography. The cause is one line of the tiering rule:
`DISPLAY_PX = 40`, so the 96–140px name solves at 0.28–0.54 while **the 12px
label beside it solves at 0.78–0.87**. The small type is the entire scrim budget.

Two levers, measured rather than argued (findings §21):

- **Lever 1** — chapter number at display size — takes chapters to **0.47–0.50**.
- **Lever 2** — a bottom gradient — barely moves the peak, and is *worse* on
  Mikumi where the bottom of the frame is bright grass. Read as alpha it fails.
  Read as **area of photograph preserved** it is the strongest lever there is:
  70% of the frame untouched at the same peak. The manifesto caption precedent
  does not transfer because that caption crosses 4–7% of its band, not 30%.
- **Composed**, a chapter screen ships a gradient peaking **~0.51**, and Lake
  Tanganyika needs **no scrim at all** across the rows its copy would cross.

**Decision P is the finding that matters most.** Experience screens 7–9 cannot
use Lever 1, because Phase 6 puts a *sentence* on each and a sentence cannot be
display-scale. The way out is the one decision L already names for the unrelated
slideshow risk: convert them to **W** screens with one very large image, where
the sentence sits on the ground at 12.57 and needs no scrim. Contrast and
composition arrive at the same three screens from unrelated directions. **The
call is Phase 6's and was not taken here.**

Also surfaced: **three of the eight photographs are under the 1600px full-bleed
floor**, where the plan flagged only one. `zebra-at-mikumi` (1243×822) and
`zanzibar-3` (1443×960) join `chimpanzee-at-mahale` (1552×873).

### Files changed

- `src/app/globals.css` — W2 linen committed, derivation documented in place
- `src/components/ReasonsSection.tsx` — ink ground → paper, type inverted
- `src/components/TrustLogoStrip.tsx`, `DestinationGrid.tsx` — stone → paper
- `src/components/ItineraryCarousel.tsx` — white → paper
- `scripts/derive-scrim.mjs` — `JOURNEY_CASES` + `LEVER_CASES`
- `scripts/verify-cultural.mjs`, `scripts/verify-phase2.mjs` — palette literals
- planning files — findings §19–21, decisions N/O/P, Phase 1 checklist

### Errors

| Error | Attempt | Resolution |
|---|---|---|
| `verify-cultural` and `verify-phase2` failed on `rgb(241, 241, 241)` | 1 | **Not a bug — the gates working.** Both pin the palette as a literal, which is the whole point of pinning it. Updated to `rgb(252, 246, 236)` / `rgb(235, 226, 217)` |
| Lever 2 derived *worse* than flat on Chapter 02 (0.86 vs 0.85) | 1 | Not an error in the derivation — a real property of the Mikumi frame, whose bottom third is bright grass. Recorded, and it is why the lever is argued on preserved area rather than on alpha |
| Plan says "eight full-bleed screens", target sequence shows ten P screens | 1 | Both correct, and reconciled in findings §21: hero and `plan` already carry derived treatments, so **eight are new derivations and ten are P screens** |

---

## Session 3 — 2026-08-30

### Plan corrected against the seven-moment editorial brief

The user approved the compliance review's recommended correction and asked for
the active plan to be updated. Re-read the active planning files and inspected
the current homepage composition, component consumers, palette tokens, body
grounds, package scripts, and dirty-worktree state before editing.

The old plan was replaced with an implementation-ready version that:

- restores Beyond the Iconic as a separate 55–65% image editorial moment;
- replaces four chapter screens with one asymmetric `ChapterMosaic`;
- replaces three full-screen experiences with one varied
  `FeaturedExperiences` editorial sequence;
- restores approximately 70/20/10 as a warm-white-dominant guardrail;
- changes the 13.6vh estimate to an enforced ≈9.9vh desktop budget;
- removes the `no two adjacent W screens` rule;
- makes the middle rhythm
  **Editorial → Gallery → Editorial → Gallery → Cinematic**;
- reduces scrim work to the hero and Travel With Purpose;
- converts final length, palette, mode order, image count, and CTA limits into
  automated completion gates rather than post-build observations;
- records exact source/component responsibilities and verification commands.

Reconciled the plan with newer Phase 1 progress that the old plan header had not
yet reflected: W2 is already applied, reusable base sections are migrated, and
all 23 existing gates were rerun. Phase 1 is now correctly marked complete and
Phase 2 is the next phase.

Self-review removed an implementation ambiguity: the plan now explicitly creates
the static Server Component `Hero.tsx`, migrates both consumers, and deletes
`HeroSlider.tsx`; it no longer leaves rename-versus-rewrite to the implementer.
The manifesto claim also has a deterministic authoritative-source check and an
explicit non-numeric fallback.

**Files changed in this session:**

- `.planning/2026-08-30-homepage-editorial-refinement/task_plan.md`
- `.planning/2026-08-30-homepage-editorial-refinement/findings.md` — §22
- `.planning/2026-08-30-homepage-editorial-refinement/progress.md` — this entry

**No source files were changed in this session.** Existing user/source changes
in the dirty worktree were preserved.

### Next

Phase 2: capture the current type scale, implement the brief-bounded responsive
type tokens, reflow-check all routes using global typography, and rerun the type,
contrast, and build gates.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| Patch tool rejected a same-file delete/add replacement | 1 | Wrote `task_plan.md.revised`, verified required/stale directives, then atomically replaced the original |

### Plan verification

Fresh structural verification completed after the final edits:

- active pointer resolves to `2026-08-30-homepage-editorial-refinement`;
- no staged `task_plan.md.revised` file remains;
- all three planning files exist and are non-empty;
- nine phase headings are present, with Phases 0–1 complete;
- all required alignment directives are present: independent Beyond the Iconic,
  `ChapterMosaic`, `FeaturedExperiences`, the five-mode middle rhythm, 8–10vh
  desktop / 10–12vh mobile limits, warm-white-dominant ranges, and the
  14-photograph ceiling;
- placeholder scan for `TBD`, `TODO`, `FIXME`, `implement later`, and
  `fill in details` returned no matches;
- exactly 23 `scripts/verify-*.mjs` files are present, matching the plan;
- `check-complete.sh` reports the expected implementation state: **2/9 phases
  complete, 7 pending**.

The verification command exited 0. The plan is ready for Phase 2; the homepage
implementation itself is intentionally not marked complete.

---

## Session 4 — 2026-08-30

### Phase 1 independent revalidation — in_progress

Restored the named planning files and ran the session catch-up helper; it found
no unsynchronised context. Confirmed that Phase 1 is already implemented and
marked complete, while Phase 2 is the next implementation phase. Per the user's
request to use subagents, this session will independently audit Phase 1's spec
compliance and code quality, fix only verified Phase 1 defects, and rerun the
full Phase 1 verification evidence before closing the audit.

Read the relevant repository-local Next.js v16 CSS and Server/Client Component
guides before any possible source edit. The current dirty working tree is being
preserved in place because it contains the predecessor and Phase 1 changes under
review.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| Initial planning-file patch used an incomplete wrapped-line context and was rejected | 1 | Retried with the exact final line from each file; no source or planning content was partially changed |
| Sandboxed contrast gate could not bind port 3141; approved retry then reported the port occupied | 1 | Read-only process investigation plus subagent confirmation showed the spec reviewer was concurrently running the same gate. Its run exited and released the port; no process was killed and no product change was needed |

Enumerated the current verification inventory: exactly 23 verification scripts,
including the site-wide contrast gate and the two palette-sensitive route gates.
Dispatched a read-only Phase 1 spec-compliance subagent with the full requirements
and explicit instructions not to trust the prior implementation report.

Fresh baseline production build completed successfully under Next.js 16.2.12:
compile, TypeScript, and all 10 static pages finished with exit code 0. This is
intermediate evidence only; the build will be rerun if review produces any source
or verification-script change.

The independent Phase 1 spec reviewer returned **spec compliant** after checking
the exact tokens, all four section-root migrations, deferred structural surfaces,
and palette gates. Its own fresh evidence included `verify-contrast` at 274/274
rendered checks and `contrast-audit` at 42/42 pairings. Dispatched a separate
read-only code-quality reviewer; final verification remains orchestrator-owned.

Orchestrator-owned focused verification is now fresh: `node
scripts/contrast-audit.mjs` passed 42 measured pairings with 9 documented unused
failures and 0 undocumented failures; `node scripts/verify-contrast.mjs` passed
274 rendered runs across 4 routes at the repository's measured floors.

The independent code-quality reviewer returned **with fixes**: no critical
issues, but two important test gaps (no direct paper-root assertions; no
route/request/non-empty-probe invariants in the site-wide contrast gate) plus
stale palette ratios in comments. Inspected the current scripts and accepted the
findings on technical evidence. A TDD remediation task will add the failing
assertions first, prove the red state with controlled regressions, then make the
minimal gate and comment changes.

### Phase 1 quality remediation — implemented, under review

A subagent implemented the accepted review findings in
`scripts/verify-contrast.mjs`: direct computed-ground checks now pin the four
Phase 1 homepage sections, and each route must return HTTP 200, have no failed or
error requests/page errors, and yield non-empty flat and media probe evidence.
The pass summary is derived from healthy route evidence rather than `ROUTES.length`.

Mutation-based TDD evidence:

- **Paper RED:** temporary `ReasonsSection` `bg-white` produced exactly one
  `reasons ground` failure (`rgb(255, 255, 255)` vs linen) with 0/274 ratio
  failures. Restored to `bg-paper`.
- **Route RED:** temporary `/__phase1-missing-route__/` produced HTTP 404,
  HTTP-error-response, and zero-media-evidence failures with 0/230 ratio
  failures. Restored the real `/cultural/` route.
- **Green:** fresh `npm run build` completed compile, TypeScript, and all 10
  static pages; the strengthened contrast gate passed 274 runs across 4 verified
  routes with explicit per-route evidence; `contrast-audit` passed 42 pairings,
  9 documented unused failures, and 0 undocumented failures.

Stale current-palette measurements were corrected in comments only across
`globals.css`, `DestinationGrid`, `ReasonsSection`, `ItineraryCarousel`,
`ManifestoSection`, and `contrast-audit.mjs`. No temporary mutation remains.

The TDD worker was interrupted twice while waiting at the local-port permission
boundary; this was an orchestration delay, not a product failure. It restored
the paper mutation before continuing, restored the route mutation after its red
run, and handed final green verification back to the orchestrator.

The remediation's independent spec review returned **spec compliant** after
checking the exact selectors, route lifecycle/evidence requirements, current
palette comments, and restored source state. A fresh code-quality reviewer is
now evaluating the remediation control flow; the full 23-gate run remains the
last verification step.

The remediation quality reviewer returned **with fixes**. Assertions and PASS
logic are sound, but the static server is not deterministically closed if
Chromium launch or browser cleanup rejects. The same implementer will fix this
with nested cleanup and a forced-launch-failure red/green check, then narrow two
misleading comments (`ReasonsSection`'s whole-homepage claim and the gate's
historical 178-run baseline).

Cleanup remediation completed with behavioral evidence: the pre-fix forced
launch failure timed out at 124 because the server stayed open; nested cleanup
made the identical test exit 1 in 0.87 seconds. Temporary launch/catch mutations
were restored, syntax and diff checks passed, and the original quality reviewer
re-reviewed the final source and returned **approved with no open issues**.

Only the fresh full 23-gate suite remains before this Phase 1 revalidation can
close. Phase 2 has not started.

---

## Session 5 — 2026-08-30 · Phase 1 revalidation closed

### What was open

Session 4 completed the Phase 1 spec audit, the code-quality remediation, and
the cleanup fix, and left exactly one item: **the fresh full 23-gate suite**.
Nothing else was outstanding, and no source change has landed since the last
reviewer approval.

### What ran, in order

| Command | Result |
|---|---|
| `npm run build` | **exit 0** — Next.js 16.2.12, compile 3.3s, TypeScript 5.0s, 10/10 static pages |
| all 23 `scripts/verify-*.mjs`, sequentially | **23/23 exit 0** |
| `node scripts/contrast-audit.mjs` | **PASS** — 42 pairings, 9 documented unused, 0 undocumented failures |
| `npm run lint` | **exit 0** — 0 errors, 1 pre-existing warning |

Gates were run sequentially, not in parallel: sixteen of the twenty-three launch
Chromium against a static server on the same port, and Session 4's recorded
port-binding error was two gates racing rather than a product fault.

Full per-gate logs: `<scratchpad>/gates/*.log`, summary in `gates/summary.txt`.

### The 23 gates, all exit 0

`verify-contrast` · `verify-cultural` · `verify-homepage-assets` ·
`verify-homepage-components` · `verify-homepage-composition` ·
`verify-homepage-contract` · `verify-navigation` · `verify-phase1` …
`verify-phase15` · `verify-typography`

### Evidence that pins Phase 1 specifically

- **Ground tokens are the W2 linen the plan approved.** `src/app/globals.css`
  holds `--color-paper: #fcf6ec` (line 33) and `--color-stone: #ebe2d9`
  (line 46), each with its derivation written at the point of temptation.
- **The four migrated homepage grounds are asserted directly, not inferred.**
  `verify-contrast.mjs` pins `destinations`, `itineraries`, `reasons` and
  `trust` section roots to a computed `rgb(252, 246, 236)`; the gate exited 0,
  so all four resolved to linen. Session 4 already proved the RED state by
  mutation (`bg-white` on `ReasonsSection` → exactly one `reasons ground`
  failure), so the passing state is a measurement rather than an absence.
- **Rendered contrast holds on the warmer ground.** 274 runs across 4 verified
  routes — `/` 77 flat + 39 media, `/terra-tanganyika/` 43 + 14, `/faqs/` 44 +
  11, `/cultural/` 34 + 12 — all at or above the measured nomad floors
  (primary 12.57 · accent 6.89 · reversed 9.22 · display-over-photo 3.35 ·
  header-over-hero 2.85).
- **Palette-sensitive route gates pass on the new literals.** `verify-cultural`
  53/53, `verify-phase2` 37 checks — both pinning the linen values Session 3
  updated them to.
- **`stone text on brown` remains a documented fail at 8.31:1**, which is the
  correct outcome: it moved up from the retired stone's 7.91 and stays out of
  use. W2 did not quietly launder a known dead end into a pass.

### One thing left unfixed, deliberately

`npm run lint` reports one warning: `'VIS' is assigned a value but never used`
at `scripts/verify-phase15.mjs:95`. **Pre-existing and outside Phase 1** —
`verify-phase15.mjs` is not among this pass's modified files and no Phase 1
change touched it. Lint exits 0. Fixing it here would mean editing a gate this
phase has no business in; it is recorded so Phase 8's lint run does not mistake
it for a regression it introduced.

### Files changed this session

Planning files only:
- `.planning/2026-08-30-homepage-editorial-refinement/progress.md` — this entry
- `.planning/2026-08-30-homepage-editorial-refinement/task_plan.md` — Phase 1
  revalidation marked closed, next step refreshed

**No source files were changed.** The dirty worktree carrying the predecessor
and Phase 1 work is preserved exactly as found.

### Errors

None. Every command exited 0 on its first attempt.

### Next

**Phase 2 — the editorial type scale.** First action: capture the current scale
with `node scripts/measure-type-scale.mjs` and save the before-measurement path,
because the phase's own gate is a `--compare <before> <after>` run and the
before-state stops being capturable the moment `globals.css` is edited.

---

## Session 6 — Phase 2: the editorial type scale

**Status at end: Phase 2 complete.** The scale is set, measured before and
after, and every type-carrying gate passes. Six gates fail for a cause that
predates this phase and is proven independent of it (findings §26).

### The scale, as shipped

| Token | ≤540 | 541–768 | ≥769 | ≥1800 | Brief's band |
|---|---:|---:|---:|---:|---|
| `--text-hero` (h1) | 52 | 60 | **72** | **86.4** | hero 72–96 |
| `--text-h2` | 40 | 40 | **52** | **62.4** | headings 48–64 |
| `--text-statement` *(new)* | 36 | 36 | **44** | **52.8** | statement 40–56 |
| `--text-body` | 18 | 18 | **18** | **19** | body 17–19 |
| `--text-label` | 12 | 12 | **12** | **13** | eyebrow 11–13 |
| `--text-lead` | 22 | 22 | 22 | 26.4 | — |
| `--text-h3` | 24 | 24 | 24 | 28.8 | — |
| `--text-script` (h1 `em`, 1.4em) | 72.8 | 84 | 100.8 | 121 | — |

Each banded token sits at its band's floor on desktop and is carried up by the
wide step, so the band is spanned rather than asserted at one width.

Two things in that table are decisions rather than arithmetic, and both are
written into `globals.css` at the point of temptation:

- **The `-sm` / `-md` steps are below their band on purpose.** Measured: at
  390px a heading has a 351px container and the display face sets
  `Conservation` at 393px at 64px and `Experiences` at 400px at 72px. A word
  wider than its container overflows. Full table in findings §24.
- **Body, small and label do not take the ≥1800 zoom.** ×1.2 puts an 18px
  paragraph at 21.6 and a 12px eyebrow at 14.4, both outside their bands, and no
  starting value fixes it — 17px still becomes 20.4. They are pinned in px above
  1800 (19 / 15 / 13). Findings §25.

### What ran, in order

| Command | Result |
|---|---|
| `npm run build` (baseline) | exit 0 |
| `measure-type-scale.mjs --out before-phase2.json` | 5 routes × 4 widths; **0 heading overflows, 0 sideways scroll** |
| word-width probe at 40–80px against the 351px container | the ceiling in findings §24 |
| edits to `globals.css`, `utils.ts`, `content.ts`, 4 gates | — |
| `npm run build` | exit 0 |
| `measure-type-scale.mjs --out after-phase2.json` | ladder lands exactly as designed |
| `measure-type-scale.mjs --compare before after` | **30 heading reflows, 0 new overflows** |
| all 23 `scripts/verify-*.mjs` | **17 exit 0, 6 exit 1** — all six are findings §26 |
| bisect: old scale restored, rebuilt, 6 gates re-run | failing check names **byte-identical**; 11 extra ladder failures |
| `globals.css` restored, `npm run build` | exit 0 |
| `verify-phase2` · `verify-typography` · `verify-contrast` | **exit 0** on the shipped build |
| `npm run lint` | **exit 0**, 1 pre-existing warning |

Artefacts: `<scratchpad>/phase2/` — `before-phase2.json`, `after-phase2.json`,
`compare.txt`, `word-widths.mjs`, `gates/*.log`, `gates/summary.txt`,
`gates/bisect-*-oldscale.log`.

### The comparison, in three numbers

- **0 new overflows** and **0 pages scrolling sideways** across 5 routes × 4
  widths. The baseline was also 0, so nothing was traded away.
- **30 heading reflows** — every one a line-count change from larger type, e.g.
  `Terra Tanganyika Safaris` 2 → 3 lines at 390. None is a clip.
- **Measure −10.5%** on body paragraphs at 390/768/1440, from 65.3 to 58.4
  chars/line at 1440. That is the expected cost of 16 → 18px in the same
  containers and lands in the comfortable range rather than below it. At 1800 it
  is −0.9%, because the body pin holds 19px against the old 19.2.

### Evidence that the ladder rows are not passing vacuously

The bisect that proved findings §26 also put the old 36/40/56 · 32/48 scale back
and re-ran `verify-phase5`: **11 ladder rows failed**, one per width, each
naming the old value and the wanted new one (`h1 36 want 52`). The 22 ladder
rows now passing across `verify-phase5` and `verify-phase10` are therefore
measuring the tokens, not agreeing with themselves.

`verify-phase10`'s coupling check also moved on its own: *"cn() knows all **13**
font-size tokens"* — 11 before, plus `statement` and `statement-sm`. That check
exists because `tailwind-merge` silently drops a size it reads as a colour, so
the new tier was registered in `src/lib/utils.ts` rather than discovered later.

### Files changed

- `src/app/globals.css` — the scale, `--text-statement`, and the ≥1800 pin block
- `src/lib/utils.ts` — `statement` / `statement-sm` added to `FONT_SIZES`
- `src/types/content.ts` — `HOMEPAGE_COPY_BUDGET`
- `scripts/verify-phase2.mjs` — `LADDER` re-pinned, incl. `body: 19` at 1800
- `scripts/verify-phase5.mjs`, `verify-phase10.mjs`, `verify-phase15.mjs` —
  `expected()` ladders and the stale `scale()` doc comment

### Errors

None. Every command exited as expected on its first attempt; the two
non-zero exits were the pre-existing navigation failures, diagnosed rather than
retried.

### Next

**Phase 3 — the hero.** Its first action carries a Phase 2 measurement with it:
once `Tanzania. The Whole Book.` replaces `Terra Tanganyika Safaris`, no hero
word exceeds 316px at 72px, so a hero-scoped mobile step above 52px becomes
available — but it must be scoped to the hero, because the global `h1` also
dresses the page banners on `/terra-tanganyika`, `/cultural`, `/faqs` and
`/foundation`, where `Experiences` and `Remarkable` still clip above ~56px.

---

## Session 7 — 2026-08-31 · Status reconciliation

A status question, not a build session. Phase 3 had shipped on 2026-08-30 after
Session 6 was written and nothing had been logged, so the plan said "next" about
work that was already on disk. This session re-ran the evidence and reconciled
the two.

### What was already on disk, unlogged

| Phase 3 item | State |
|---|---|
| `src/content/home.ts` hero copy | `TERRA TANGANYIKA` / `Tanzania. The Whole Book.` / `Serengeti and Zanzibar are just the beginning.`, `image: img.katavi` |
| `HeroContent` in `src/types/content.ts` | narrowed to one `image`; `ctas` is a two-tuple, so "no more than two" is a type rule |
| `src/components/Hero.tsx` | created, 6.4KB, no `'use client'`, no state, no timers |
| `src/components/HeroSlider.tsx` | deleted; `HomepageEditorial.tsx` and `src/app/components/page.tsx` import `Hero` |
| CTAs | `Explore Tanzania` gold primary, `Plan my journey` text-arrow secondary |
| Scrim | derived two-band vertical gradient on `--color-slate` channels, dark at both ends, clear through the photograph's middle |
| `src/app/components/fixtures.ts` | hero fixture on the new shape, deliberately long eyebrow kept as the hard case |

### What ran

| Command | Result |
|---|---|
| `npm run build` | **exit 0** — compiled in 4.6s, TypeScript clean, 10 static pages |
| `npm run lint` | **exit 0**, the one pre-existing `verify-phase15` warning |
| all 23 `scripts/verify-*.mjs` | **15 exit 0, 8 exit 1** |

### The gate split

Session 6 closed at 17 pass / 6 fail. It is now 15 / 8, and the two new
failures are stale assertions rather than regressions:

- `verify-phase3` — 40 of 41 checks pass. The one failure is `HeroSlider
  renders — absent`, which is Phase 3 succeeding: the slider was deleted on
  purpose. Everything the hero actually has to hold still passes inside the same
  gate — 191 DOM text pairings with 0 below threshold, 57 pixel-sampled runs
  over photography with 0 below threshold, and 0px of horizontal overflow at
  390/768/1440.
- `verify-homepage-contract` — 11 of 12 pass. The one failure is `hero keeps
  Terra Tanganyika`, asserting the copy **decision A** superseded.

The other six are findings §26's uncommitted navigation redesign, unchanged and
still that plan's to close.

### Errors

None. The build, lint and gate sweep each ran once and exited as expected; the
two non-zero gates were diagnosed rather than retried.

### Next

Re-point the two stale assertions at the shipped hero, re-run the sweep, and
close Phase 3. Then Phase 4 — the manifesto and Beyond the Iconic — which opens
by writing a failing structural assertion in a
`scripts/verify-homepage-journey.mjs` that does not exist yet.

---

## Session 8 — 2026-08-31 · Phase 3 closed

Phase 3's build work was already on disk and verified in Session 7. This session
closed it by re-pointing the assertions that had outlived the composition they
were written against.

### The stale set, as found

Session 7 named two gates. Reading every failing check rather than the exit codes
found four, because `verify-phase4` and `verify-phase5` were already red for
navigation reasons and had gained hero failures underneath a summary line that
said `FAIL` before and after. Findings §29.

`verify-phase5` was the one that mattered: it was **crashing**, not failing. A
`locator.click` on a slideshow dot deleted in Phase 3 timed out after 30s and
threw, 13 checks into a gate that has 55. The remaining 42 never ran.

### What changed

| File | Change |
|---|---|
| `scripts/verify-phase3.mjs` | `HeroSlider` → `Hero` in `COMPONENTS`, and a new check: one photograph, two CTAs, zero slideshow controls |
| `scripts/verify-homepage-contract.mjs` | the hero copy assertion re-pointed at decision A, plus the image and CTA-variant budget, plus `tagline` asserted gone rather than dormant |
| `scripts/verify-phase4.mjs` | section-order needle → `Tanzania. The Whole Book.`; `Terra Tanganyika Safaris` and `Read more of us` named in `NOT_CARRIED` with the decisions that dropped them; `katavi.jpg` added to `EXPECTED_SRCS` |
| `scripts/verify-phase5.mjs` | hero contrast measured once instead of per slide; advance / dot / pause replaced by two observed stillness checks; reduced-motion auto-advance replaced by "nothing in the hero animates"; fragments now resolve against the page's ids |

No application or component code was touched. The hero shipped in Session 7 was
correct; only the assertions were behind it.

### What ran

| Command | Result |
|---|---|
| `npm run lint` | **exit 0**, the one pre-existing `verify-phase15` warning |
| `verify-phase3` | **PASS — 42 checks** (was 41, one failing) |
| `verify-homepage-contract` | **PASS — 13 checks** (was 12, one failing) |
| `verify-phase4` | 1/28 failing, down from 4 — the survivor is navigation |
| `verify-phase5` | **completes all 55 for the first time since Phase 3**; 2 failing, both navigation |
| all 23 `scripts/verify-*.mjs` | **17 exit 0, 6 exit 1** |

### The gate ledger

17 / 23, back to the Session 6 baseline, and every one of the 10 failing checks
is the uncommitted global navigation redesign:

| Gate | Failing checks |
|---|---:|
| `verify-navigation` | 4 |
| `verify-phase5` | 2 — drawer submenus, and the link sweep |
| `verify-phase4`, `verify-phase7`, `verify-phase9`, `verify-phase10` | 1 each |

One more than the nine Session 6 counted. The extra is `verify-phase5`'s link
sweep, which had never run far enough to be reached: the homepage's
`/destinations/…` and `/experiences/…` links are no longer in the approved set
`src/content/site.ts` derives.

### Errors

None new. The three defects found were in the gates, are recorded in
`task_plan.md`'s error table, and were each fixed on the first attempt.

### Next

**Phase 4 — the manifesto and Beyond the Iconic.** It opens by writing a failing
structural assertion in `scripts/verify-homepage-journey.mjs`, which does not
exist yet: the two must be independent `data-home-section` moments. Write it,
watch it fail, then rewrite `ManifestoSection.tsx` as one compact warm-white
cinematic composition.

---

## Session 7 — 2026-08-31

### Phase 4: Moments 2–3 — manifesto and Beyond the Iconic — in_progress

**Context restored** from `task_plan.md`, `findings.md`, `progress.md` (legacy
mode, no `.mode` file). Phase 3 closed at 17 pass / 6 fail on the 23 gates, all
10 failing checks belonging to the uncommitted navigation redesign.

**Opening recon** (no files edited):

| Read | For |
|---|---|
| `src/components/ManifestoSection.tsx` | the six-`Beat` chain this phase replaces |
| `src/components/MediaTextSection.tsx` | the `split`/`stacked` layouts Beyond the Iconic must join |
| `src/components/HomepageEditorial.tsx` | the two `data-home-section` wrappers already independent |
| `src/components/Hero.tsx`, `src/lib/section.ts` | the Phase 3 shape and the shared padding/ground tokens |
| `src/types/content.ts` | `ManifestoContent`, `MediaTextContent`, `HOMEPAGE_COPY_BUDGET` |
| `src/content/home.ts` | the six lines, the six photographs, `beyondTheIconic`'s 3-paragraph body |
| `scripts/` | `verify-homepage-journey.mjs` **does not exist** — this phase creates it |

**Fact-check first**, because it gated the copy. `947,300 km²` **verifies
exactly** — World Bank `AG.SRF.TOTL.K2` (surface area), country `TZA`, reports
947,300 sq. km for 2020–2023, queried directly rather than read off an aggregator
page. Findings §30. The plan's conditional fallback `A whole country of stories.`
is **not** taken, and §8's note that the figure is "commonly given as 947,303" is
corrected: the series is 947,300, so the copy quotes a source rather than
rounding one. `cia.gov` returns HTTP 403 to WebFetch and is cited at one remove.

**Then the gate, red before the code.** `scripts/verify-homepage-journey.mjs`
created and run against the shipped build: **12 of 30 failing**. The plan's named
first assertion — the two moments must be independent — passed on arrival, since
`HomepageEditorial` already wraps them separately, so the real red was the shape
of each moment. Recorded rather than glossed: writing an assertion that is
already true is not a failed TDD step, but it is not evidence either, and the
other eleven were.

### Phase 4: Moments 2–3 — complete

| | before | after | budget |
|---|---:|---:|---:|
| manifesto height (1440×900) | 7,251px · **8.06vh** | 1,230px · **1.37vh** | ≤1.5vh |
| manifesto photographs | 6 | **1** | 1 |
| manifesto copy | 79 words | **46** | ≤65 |
| Beyond the Iconic image share | 37.5% | **60.0%** | 55–65% |
| Beyond the Iconic copy | 119 words | **40** | ≤45 |

**The manifesto alone gives back 6.69 viewport heights**, more than findings §15
projected and more than the plan budgeted.

**Files changed**

| File | Change |
|---|---|
| `scripts/verify-homepage-journey.mjs` | **created** — 28 checks, budgets parsed out of `HOMEPAGE_COPY_BUDGET` rather than restated |
| `src/types/content.ts` | `ManifestoLine` → `ManifestoExample` (no `image` field); `ManifestoContent` rewritten; `image` no longer nullable; `layout` gains `editorial` |
| `src/components/ManifestoSection.tsx` | rewritten — one statement, one inline run of six examples, one 2:1 photograph, one sourced statement, one kicker |
| `src/components/MediaTextSection.tsx` | third layout `editorial`: a `60vw` grid track bleeding to a page edge, outside the 1280px container |
| `src/content/home.ts` | manifesto rewritten to 46 words; `beyondTheIconic` cut 119 → 40 and moved onto `editorial` with a text-arrow CTA |
| `src/app/components/fixtures.ts` | manifesto fixture rebuilt as deliberately longer copy; `beyondTheIconic` fixture moved to `editorial` |
| `scripts/verify-homepage-components.mjs` | 8 stale beat assertions rewritten |
| `scripts/verify-homepage-contract.mjs` | `manifesto.lines` check replaced; statement/kicker pinned to the sourced strings |
| `scripts/verify-phase4.mjs` | by-copy section order re-keyed to `Tanzania is beyond.` |

**Verification**

- `verify-homepage-journey` **PASS — 28 checks** (both routes)
- `verify-homepage-composition` **PASS — 28**; `verify-homepage-contract` **PASS — 14**;
  `verify-homepage-components` **PASS — 28**; `verify-contrast` **PASS — 273 runs**
- Full 24-gate sweep: **18 pass / 6 fail, 10 failing checks — byte-identical to
  the Phase 3 baseline, every one navigation** (`verify-navigation` 4,
  `verify-phase5` 2, `verify-phase4`/`7`/`9`/`10` 1 each)
- `npm run build` exit 0; `npm run lint` exit 0 with one pre-existing
  unused-variable warning in `verify-phase15.mjs`
- Screenshotted `manifesto` and `beyond-iconic` at 1440×900 and 390×844

### Errors

**Two, and the first one is the important one.**

1. **The gate went green over a photograph that had lost its subject**
   (findings §31). First build: 1.11vh, one image, 46 words — every assertion
   passing — and the rendered picture was a hazy blue mountain over empty water,
   two lines under copy reading `Lake Natron pink with flamingos`. `natron.jpg`
   keeps its flock in the bottom third; the section was taking a centred 21:9
   band out of the middle. **This is decision B's failure mode reached through a
   crop instead of through a filename**, and no gate here can see it — the file,
   the alt text and the geometry were all correct. Compounded by a
   `max-h-[46vh]` cap that clamped the declared 21:9 to a rendered 1.34:1, so
   the crop was being tuned against a ratio not in effect. Fixed as
   `aspect-[2/1]` + `object-bottom`, which is what took the section from 996px to
   1,230px. Caught only by looking at the render.

2. **Ten stale checks across three gates** (findings §32). The suite went
   6 gates/10 checks → **8/20** after the rewrite; every new failure was an
   assertion about the composition just replaced. Same class as Phase 3's stale
   hero failures, at four times the size. Two of the ten would have passed while
   measuring an empty set: the over-photo contrast check printed `0 failures`
   over four photographs where it expected ten, and the CLS image-load probe —
   the thing that stops a never-loaded lazy image scoring a perfect CLS —
   reported `0 of 0` after being repointed at `[data-component="ManifestoSection"]`,
   which exists only on the component gallery while the probe runs on the staged
   homepage. Kept the exact counts rather than loosening them to `>=`, and
   repointed the probe at `[data-manifesto]`.

### Next

**Phase 5 — the four-chapter gallery.** Add failing journey-gate assertions for
one `destinations` gallery, four items and overlay-only labels; create
`ChapterMosaic`; narrow `DestinationsContent`; delete `DestinationGrid`.

Carry both of this phase's errors into it. Phase 5 places four more photographs
**with type over them**, so both the crop and the scrim need looking at rather
than only measuring — and `DestinationGrid` is asserted by name or shape in at
least three gates, so deleting it will strand checks exactly as the manifesto
beats did. Expect gate rewrites inside the phase, not after it.

---

## Session 4 — 2026-08-31

### Phase 5: Moment 4 — four-chapter gallery — in_progress

**Context restored** from `task_plan.md`, `progress.md` and `findings.md`.
Phases 0–4 complete; Phase 5 opened.

**Recon of everything that touches the component being deleted**, before writing
a line — Phase 4's second error was exactly this class:

| Gate / file | What it asserts about `DestinationGrid` |
|---|---|
| `scripts/verify-homepage-components.mjs:42` | `['DestinationGrid', 'Northern Tanzania']` renders its fixture |
| `…:143–144` | `[data-component="DestinationGrid"] [data-destination]` is 1/2/4-up, count 4 |
| `…:174–177` | no chapter language in the section's text — **decision A reverses this** |
| `…:220` | over-photo contrast selector names `DestinationGrid`, expects 4 sections / ≥16 runs |
| `scripts/verify-homepage-contract.mjs:125` | four cards, none carrying a `chapter` field — **also reversed by decision A** |
| `scripts/verify-phase4.mjs:489` | by-copy order keyed on `Four Tanzanias, and they are not alike` |
| `scripts/verify-phase5.mjs:337` | `[data-home-section="destinations"] ul > li` is 1/2/4 per row |
| `scripts/verify-contrast.mjs:30` | `[data-home-section="destinations"] > section` is paper ground |
| `scripts/verify-navigation.mjs:183` | reads `home.destinations.cards[].cta.href` — **the CTA field is being removed** |
| `scripts/derive-scrim.mjs:533` | `DestinationGrid` 4:5 card derivation, three reading runs |

Ten call sites across nine files, and **four of them assert the opposite of what
Phase 5 ships** (no chapter numbering, four equal columns, a per-card CTA).

### Phase 5: Moment 4 — three-chapter gallery — complete ✅

**Built TDD.** 24 failing assertions first, then the component. One of those 24
passed vacuously on the red run — `chapterImages === 4 && tiles.every(...)` is
`true` over an empty tile array while the *outgoing* grid still rendered four
photographs — and was tightened before any implementation was written. Findings
§32 for the third time.

**Scope changed mid-phase.** The user removed the coast: three chapters, north,
south and west (decision V). That is not a tile deleted from the arrangement, it
is a different arrangement — with four the composition was two rows at 8/4 and
5/7 and the asymmetry lived in four distinct spans; with three, The North takes
8 of 12 columns across **both** rows and the other two stack beside it. It reads
better (The North is now 3.4× the next tile's area, against 1.8× before) and it
moved the gate's measure of asymmetry from **width** to **area**, because The
South and The West share a column by design.

It also closed half of a real disagreement: `src/content/site.ts` ships three
circuits and never had a coast, so `/destinations/coast-and-islands/` left
`verify-phase5`'s links failure along with the tile.

| File | Change |
|---|---|
| `src/components/ChapterMosaic.tsx` | **created** — 12-col asymmetric gallery, whole-tile links, derived px-banded scrim |
| `src/components/DestinationGrid.tsx` | **deleted** (untracked; `rm`, not `git rm`) |
| `src/types/content.ts` | `DestinationCard` → `ChapterTile` `{id, number, name, image, href}`; `DestinationsContent` loses `intro` |
| `src/content/home.ts` | three numbered chapters; `tagline`/`body`/`cta` gone; heading `Four` → `Three Tanzanias` |
| `src/app/components/fixtures.ts` | long-copy fixture rebuilt on the new contract |
| `src/components/HomepageEditorial.tsx` | migrated; `scroll-mt` added to the `#explore-tanzania` wrapper |
| `src/app/components/page.tsx` | migrated |
| `scripts/derive-scrim.mjs` | `MOSAIC_CASES` (12 cases, 4 files, 3 regimes); `DestinationGrid` cases removed as superseded |
| `scripts/verify-homepage-journey.mjs` | moment 4 — 24 new checks, 62 total |
| `scripts/verify-homepage-components.mjs` | 5 assertions rewritten, one **inverted** by decision A |
| `scripts/verify-homepage-contract.mjs` | chapter contract check rewritten |
| `scripts/verify-navigation.mjs` | reads `chapters[].href`, not `cards[].cta.href` |
| `scripts/verify-phase5.mjs` | `welcomeCards` 1/2/4 → `chapterRowOne` 1/2 |
| `scripts/verify-phase4.mjs` | by-copy order re-keyed to `Three Tanzanias…` |

**Verification**

- `verify-homepage-journey` **PASS — 62**; `-components` **PASS — 29**;
  `-contract` **PASS — 14**; `-composition` **PASS — 28**; `-assets` **PASS — 17**
- `verify-contrast` **PASS — 262 runs**; `verify-typography` **PASS — 20**;
  `verify-cultural` **PASS — 53**
- Full 24-gate sweep: **18 pass / 6 fail, 10 failing checks — byte-identical to
  the Phase 3 and Phase 4 baselines, every one navigation**
- `npm run build` exit 0; `npm run lint` exit 0 with the one pre-existing warning
- Measured: gallery **1.13vh** of a 1.2 budget; areas 518,636 / 150,440 / 97,431;
  scrim derived at 0.81 worst case, shipped 0.86
- Screenshotted at 1440×900, 768×1024 and 390×844, and at the anchor's landing

### Errors

**Three, and two of them were invisible to every gate in the suite.**

1. **The scrim washed half the largest photograph on the page** (findings §33).
   62 journey checks, 29 component checks and 262 contrast runs green, and The
   North rendered as a brown field. Percentage gradient stops scale with the tile;
   the 113px overlay they serve does not, so `50%` meant 130px on the shortest
   tile and **340px** on the tallest. The derived alpha was right the whole time —
   0.81 measured, 0.86 shipped, unchanged before and after — and the *region* was
   wrong, which no contrast probe can see, because it samples the pixels behind
   the glyphs and those were correctly covered throughout. Fixed with px stops on
   a `--scrim-band` that steps 95px → 130px at `nav`, with the derivation slices
   computed from the same number.

2. **The hero's own CTA landed the section behind the fixed header**
   (findings §34). `#explore-tanzania` has existed since Phase 3 with no
   `scroll-margin-top` anywhere in the build. Where a jump link puts the reader is
   not a property any gate here asserts. Found by clicking the CTA in the
   screenshot script instead of calling `scrollIntoViewIfNeeded`.

3. **`textContent` boundary blindness, twice in one phase** (findings §35).
   `CHAPTER 01` + `The North` reads as `01The`: the overlay word budget
   under-counted by one per tile — a 5-word budget that was really 6 — and
   `/CHAPTER\s+01\b/` could not match in either gate. The regex failed loudly;
   **the budget did not**, which is the one worth remembering.

### Next

**Phase 6 — experiences and journeys.** Six experience cards become three
editorial stories; journeys stay three and get more air. Carry Phase 5's three
lessons: screenshot the way a reader arrives, insert element boundaries before
reading `textContent`, and derive scrims against the region the component paints
rather than the one that is convenient to express.

---

## Session — 2026-08-31 · Phase 6 (experiences and journeys) + the coast restored

### What the user asked for

Three requests, in order: proceed with Phase 6; take the itineraries from
`kanuthadventures.com` (screenshot supplied); also look at
`nomad-tanzania.com/safaris/itineraries`, "so we get the excellent idea"; and —
mid-phase — **bring back the coast deleted in Phase 5**.

### The two reference sites did different jobs

Read both screenshots section by section (findings §36). Kanuth's homepage
carries six real Tanzanian itineraries, each with a duration in the title and a
`PRICE FROM $X Pp` line under a photograph, in a six-card grid — the shape the
brief objects to, carrying the content this moment needed. Nomad's itineraries
page carries the same kind of content in the shape the brief wants: a days badge
reversed out over the photograph, the regions in small caps, and **no price
anywhere on the page**.

That settled the one question worth asking. Kanuth's prices are another
operator's; on Terra's page they would be a claim with no source — the same test
`947,300 km²` passed in §30, failed. Duration and region are descriptions the
itinerary's own name states, so they carry over. Decisions Y and Z.

### The coast (decision X, reversing V)

Restored as Chapter 04 on `zanzibar-3.jpg`, and it was not a revert — the
geometry of every other tile moved with it. Under three, The North spanned both
rows at 752x680; under four it sits on row one at 752x404, a different aspect and
a different crop of the same file. So `derive-scrim.mjs` was re-run over fifteen
cases across five files rather than taken on trust: worst case **0.81**, the
shipped band is 0.86, no change needed.

`site.ts` gained the fourth `SAFARIS` child in the same edit, which is how the
`verify-navigation` disagreement closes from the other side. Its own docblock had
said "these four hrefs" over a list of three since the removal.

One check failed on the way through and is the reason the pins are worth having:
the overlay contrast check went red reporting **`4 photographs, 8 text runs, 0
failures`** against a pinned 3 and 6. Nothing was wrong with the contrast; the
count had moved. A `>= 1` floor would have gone green over a gallery it was no
longer measuring.

### Phase 6

RED first: 41 new assertions across the two moments, all failing, before any
implementation. Then `FeaturedExperiences` (three alternating stories stepping
7/6/5 of twelve columns, no per-item CTA) and `JourneyGallery` (three cards,
duration badge, region line, no price, `EXPLORE JOURNEY →`). `ExperienceGrid` and
`ItineraryCarousel` deleted after both consumers migrated. The reasons strip moved
from below Travel With Purpose to **under the journeys**, where the rhythm table
puts it, and compressed from 0.95vh to 0.34.

⚠ **The three experience stories are not the three the plan named.**
`flamingos-at-lake-natron.jpg` is the manifesto's photograph and `udzungwa.jpg`
is Beyond the Iconic's, one and two moments above. Mahale, Ruaha and Mafia
instead — three of the manifesto's own six examples, each on an unused,
place-accurate file. Findings §37.

### Verification

- Journey gate **104 checks green** (was 62). Experiences 1.86vh of 2.1; journeys
  + reasons 1.09vh of 1.1; the pair 2.67vh of 3.2; the strip alone 0.34 of 0.35.
- Component 33, composition 28, contract 16, assets 17, typography 20, contrast
  261 runs — all green.
- **Suite: 18 pass / 6 fail — 8 failing checks, down from 10.** All eight are the
  navigation redesign's. Build and lint exit 0 with the one pre-existing warning.
- Five gates carried stale assertions; all five re-pinned in-phase.

### Four things learned

1. **Read a gate's total, not just its failures** (findings §39). `verify-phase5`
   threw on the deleted carousel and reported 14 failures of 50 checks — **36
   never ran**. Second crash-not-fail in this gate, different route. Both skipped
   checks turned out to have real things to say about this phase's work.
2. **A threshold that only just passes may be measuring the implementation**
   (findings §40). `imageShare >= 0.25` read 24.8% because three cards in the
   shared container are 357px by construction. Replaced with two derived
   properties, not a smaller number.
3. **Hover has to change the hovered element.** The card moved its photograph and
   its arrow and left the anchor inert. The gate was right and the design was
   weak; fixing it improved both.
4. **The screenshot found what the gates could not, again.** The badge scrim
   ramped past the type it served and washed a quarter of the card — decision W's
   percentage-stop mistake, one phase later, on a diagonal.

### Next

**Phase 7 — Travel With Purpose and the compact close.** It already holds
`kilimanjaro-ascent.jpg`, which is the swap that frees `kilimanjaro.jpg`.

---

## Session 8 — 2026-08-31

### Phase 7: Moment 7 and the compact close — in_progress

**Context restored** from `task_plan.md`, `findings.md` and the Phase 6 entry
above. Recon before any edit (no files changed):

| Read | For |
|---|---|
| `src/components/HomepageEditorial.tsx`, `src/app/page.tsx`, `src/app/components/homepage/page.tsx` | the twelve wired sections and the two routes that render them |
| `src/components/CtaBand.tsx`, `ReviewsCarousel.tsx`, `TrustLogoStrip.tsx`, `NewsletterBand.tsx`, `Button.tsx` | the four components this phase rebuilds, and the `text-arrow` variant that already exists |
| `scripts/verify-homepage-journey.mjs` (866 lines) | the RED shape to extend — moments 2–6 are populated, 7–9 deliberately absent |
| `scripts/verify-homepage-{composition,contract,components,assets}.mjs`, `verify-phase4/5/9/12` | what already pins the close: order, `Trusted & Recognised`, `Subscribe to Our Newsletter`, the `main form` submit path |
| `scripts/derive-scrim.mjs` | the two `Screen 11` cases, both derived against `kilimanjaro.jpg` — the file this phase swaps out |
| `public/assets/kilimanjaro-ascent.jpg` (viewed) | 1920×1280, already pinned in `verify-homepage-assets`' `ARCHIVE` |

**Four facts recon changed the plan's shape with:**

1. **The `text-arrow` Button variant already exists.** Phase 3 added it for the
   hero's second action; the Phase 7 checkbox that asks for it is already
   satisfied, and what is left is the *sweep* — which CTAs use it.
2. **`CtaBand` and `NewsletterBand` are shared with four other routes**
   (`/faqs`, `/cultural`, `/terra-tanganyika`, `/components`). Neither can be
   rewritten in place, so both take a `variant` and keep their current shape as
   the default.
3. **The photograph's subject is in the bottom half.** `kilimanjaro-ascent.jpg`
   is trekkers on the saddle under a bright sky: sky and summit occupy the top
   third, and every human figure sits between 51% and 96% of the frame height.
   Any bottom-anchored scrim heavy enough for a 12px eyebrow at the 9.22 floor
   lands on the people. This is the composition question the phase has to answer
   with a screenshot, not a gate.
4. **Moment 9 already carries two filled CTAs** — Plan My Journey's gold pill and
   the newsletter's gold Subscribe. The rhythm table makes those one moment, so
   the CTA sweep has to demote one of them.

### What shipped

**RED first.** 19 new assertions across moment 7 and the close, plus two new
`HOMEPAGE_COPY_BUDGET` entries (`purpose: 48`, `close: 105`) written *before* the
copy they measure — 19 of 138 failing, all 138 running, nothing crashing.

**Moment 7 — Travel With Purpose.** `CtaBand` gained a `variant` prop and a
`CinematicScreen`: a full viewport of `kilimanjaro-ascent.jpg`, a derived bottom
band, eyebrow, the approved headline, two sentences and one `text-arrow`. The
copy went from 103 words to **47**, and that cut is a contrast decision — every
word sits over the photograph at the 9.22 `read-over-photo` floor, so each line
is another band of frame the overlay has to pay for.

| | |
|---|---:|
| height | **900px at 1440 — 1.00vh exactly** |
| overlay | brown-deep **0.83**, flat across `--scrim-band`, ramping out over 200px |
| band | **580px**, stepping to **400px** at `nav` |
| rendered contrast | **10.57 – 11.85:1** across five runs, against 9.22 |
| photographs | 1, full-bleed |

**The close.** Four sections, no photographs, one gold pill.

| Moment | Was | Now | Budget |
|---|---:|---:|---:|
| 8 · reviews + recognition | 666px | **481px (0.53vh)** | 0.6 |
| 9 · plan + newsletter | 947px | **425px (0.47vh)** | 0.5 |

- **Reviews** is one pull quote. The 26-word lorem is the moment's dominant type
  and the unfinished "Trip Advisor Reviews here" heading drops to `text-h3` —
  it had been set at 52px, twice the size of the testimonial it introduces. Both
  decorative photographs are gone, and `ReviewsContent.images` with them.
- **Recognition** keeps its three logos and loses its `h2`: two headings inside
  one moment is two dominant ideas.
- **Plan My Journey** is `variant='close'` — warm ground, no photograph, the
  page's last gold pill.
- **The newsletter** is `variant='strip'`: heading beside the form on one row,
  `outline-dark` submit, `newsletterImage` removed from the homepage contract
  but still exported by `site.ts` for the three routes that render the band.

**The CTA sweep**, as an inventory of every action on the page:

```
hero            GOLD PILL        Explore Tanzania
hero            text-arrow       Plan my journey
beyond-iconic   text-arrow       Explore Tanzania
destinations    4 photographic tiles
experiences     3 photographic tiles + text-arrow  Discover all experiences
itineraries     3 photographic tiles + text-arrow  All itineraries
travel-purpose  text-arrow       Discover Save the Mountains
plan            GOLD PILL        PLAN MY JOURNEY
newsletter      outline          Subscribe
```

Two gold pills on the whole page, and they bracket it.

### Verification

- Journey gate **138 checks green** on both routes (was 104).
- Contrast **264 runs green**, including the five new over-media purpose runs at
  10.57–11.85:1. Component 33, composition 28, contract 20, assets 17,
  typography 20 — all green.
- **Suite: 18 pass / 6 fail — 8 failing checks, unchanged from Phase 6.** All
  eight are the uncommitted navigation redesign's. Build and lint exit 0 with the
  one pre-existing warning.
- Page height: **9.25vh at 1440 · 9.58 at 1800 · 10.07 at 768 · 11.58 at 390.**
- Screenshotted at all four widths before calling it done.

### Six things learned

1. **A gate's first red run tests the gate.** Three of the new assertions were
   wrong before any component changed: a chapter tile counted as a filled CTA
   (`destinations:4`), a fixture's deliberate `type="text"` defect failed an
   email-type pin, and three accreditation logos counted as photographs. RED is
   the only run where a wrong assertion is cheap.
2. **Measure the page, not the moment.** Every moment passed its own budget while
   the **mobile page** sat at 12.09vh against a 12 ceiling. The cause was the
   36px pull quote costing 806px at 390 wide — eleven lines of four words, which
   is a bad measure whatever the budget says. Stepped to `--text-lead` below
   `tablet`: 11.58vh.
3. **A CSS transform can rewrite copy.** `label-ui` uppercases, and it had never
   changed a rendered string because every other eyebrow is already uppercase in
   the content layer. `verify-phase4` reads `innerText` and reported the section
   missing.
4. **The photograph decides where the copy can go.** Every human figure in
   `kilimanjaro-ascent.jpg` sits between 51% and 96% of the frame height, so a
   bottom-anchored scrim heavy enough for a 12px eyebrow lands on the subject.
   The band is what makes it survivable — 38% of the screen instead of 100% — and
   only the screenshot could confirm the trekkers still read through it.
5. **Do not reuse another crop's number.** `ChapterMosaic` ships 0.86 and reusing
   it "for one page-wide density" was tempting; it was solved for a 130px label
   band on four other photographs. Re-derived here it is 0.78, and 0.83 ships.
6. **A token without a paired line-height inherits one.** `--text-statement-sm`
   pairs no leading, so the 36px quote was set on a 22px token's ratio. It looked
   right and was an accident; now it is stated.

### Next

**Phase 8 — verification and delivery.** The whole-page gate: ordered modes, the
per-moment image budget, rendered height at four widths, and the palette share.
The mobile total is the number to watch — 11.58vh of a 12 ceiling.

---

## Session 9 — 2026-08-31 · Phase 8 verification and newsletter removal

### Phase 8 — in_progress

Restored the named planning files and the dirty feature-branch state before any
source edit. The worktree contains the uncommitted implementation from Phases
1–7, so Phase 8 remains in place; a fresh worktree would omit the exact page it
must measure. The prior Phase 7 evidence is 9.25vh at 1440, 9.58 at 1800, 10.07
at 768, and 11.58 at 390, with 18 of 24 gates passing and eight known
navigation-owned checks failing.

The user added and then clarified one Phase 8 requirement: remove the newsletter
from every page, including the component gallery. This supersedes the newsletter
half of decision C, shared-component decision AA, and the Phase 7 strip wiring.
Findings §42 records the affected consumers and the boundary around enquiry-form
primitives that remain. Phase 8 will add a failing site-wide absence assertion
first, remove all route wiring, delete `NewsletterBand` after its last consumer,
narrow newsletter-only content/contracts, complete the whole-page gate, and
rerun the full verification inventory.

### Errors

| Error | Attempt | Resolution |
|---|---:|---|
| Combined planning patch missed the exact findings tail context | 1 | Split updates by file and applied against each file's actual final lines; no partial source change occurred |

Phase 8 gate recon found that the 1,222-line journey gate contains the Phase
4–7 moment checks but none of the named whole-page delivery checks. Findings
§43 records the non-vacuous implementation shape: rendered `data-home-mode`
semantics on the nine primary wrappers, with reasons and trust treated as
attachments, followed by four-width height measurement, grouped heading/image
budgets, and dominant-treatment shares.

The site-wide newsletter task completed its RED/GREEN cycle. RED was exactly six
failures across the six former rendered consumers. After removal, the focused
gate passed 19/19, the spec reviewer approved, and the quality reviewer found
one blocking false-negative: the detector scanned `<main>` only and could miss
shared header/footer chrome. The fix added an outside-main sanity probe first;
it failed 1/20 as expected, then the scanner moved to the full rendered body,
pinned the exact unique route set, made browser launch cleanup safe, removed the
newsletter-only `TextField` light tone, and corrected the About route's body
count.

Fresh controller evidence after the fix: `npm run build` exited 0 in the
implementation pass; `node scripts/verify-newsletter-absence.mjs` exited 0 with
**20/20** checks, including `outsideMainCaught: true`, `probeRemoved: true`, and
zero newsletter sections/forms/copy on every route. The first controller run
hit sandbox `listen EPERM` on `127.0.0.1:3228`; the permitted localhost rerun is
the passing evidence. Quality re-review is in progress before this task is
closed.
