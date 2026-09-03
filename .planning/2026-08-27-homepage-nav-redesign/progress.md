# Progress Log: "Tanzania. The Whole Book."

## Session 1 — 2026-08-27

### Context restored
- Root planning files are the **completed legacy** Asilia rebuild (Phases 0–15,
  homepage + About + FAQs all green). Not this work.
- Two prior isolated plans exist: `2026-08-27-contrast-uplift` (complete) and
  `2026-08-27-global-navigation-redesign` (**Phase 5, in_progress**).
- Session-catchup recovered the tail of the contrast-uplift session, which had
  already noticed the nav plan running concurrently and left it alone.

### Actions
| # | Action | Result |
|---|---|---|
| 1 | Read root + active planning files, ran `session-catchup.py` | Prior state recovered |
| 2 | Inventoried routes / components / content / tokens | 6 routes, 30 components, 5 content modules, Tailwind v4 `@theme static` |
| 3 | Read `src/app/page.tsx` and `src/content/site.ts` | Confirmed the 9-section order and the just-shipped nav |
| 4 | Mapped all 12 brief sections to existing components | 11 reuse/extend, **1 genuinely new** (manifesto) |
| 5 | Audited photography: `public/assets/` (30) + `old/wp-content/uploads` (3,522) | **Blocking gap found** — see below |
| 6 | Initialized isolated plan `2026-08-27-whole-book-redesign` | 3 files created, active pointer set |
| 7 | Wrote `findings.md` and `task_plan.md` | Phase 0 closed as complete |

### Key results
- **The build is smaller than the brief looks.** 11 of 12 sections map to
  components that already exist. The work is re-ordering, re-proportioning and
  content — not a rebuild.
- **Photography is the blocking risk.** Natron, Kitulo, Katavi, Lake Tanganyika,
  Pemba/Pangani/Saadani/Udzungwa and community/impact: **0 originals each**.
  Mahale: 1, and it is a hippo. The manifesto and hero both name six places;
  three cannot be illustrated.
- **The nav plan conflicts head-on.** It is built and awaiting verification with
  a menu the brief replaces 4/7 of. Resolving after the fact means writing
  `site.ts` twice.

### Blocked on
Decisions A–E in `task_plan.md`. A and B are hard blockers; C–E shape scope.

### Next
Put A–E to the user, then Phase 1.

### Session 1, part 2 — Save the Mountains clarification

| # | Action | Result |
|---|---|---|
| 8 | User clarified Travel With Purpose = philosophy, Save the Mountains = programme | Nav becomes parent+child; deep page enters scope |
| 9 | Searched repo for the source presentation | **Zero** PDF/PPTX/DOCX anywhere; no `kinapa`/`bergamo`/`expedition` match |
| 10 | Re-audited Kilimanjaro photography | **13 originals**, four of them Umbwe route — the 2024 expedition's route |
| 11 | Put 4 decisions to the user | All answered |
| 12 | Rewrote `task_plan.md` with 7 phases and the credibility rules | Phase 0 closed; Phase 1 ready |

### Error logged
Bash cwd drifted after a `cd` inside an earlier compound command. `ls
public/assets/` failed and a photography search returned a **false zero** for
Kilimanjaro. Re-running from an absolute path found 13 originals — the finding
that made the Save the Mountains page buildable. Had it gone unchecked, the plan
would have deferred a section that was ready to build. All later shell calls use
absolute paths.

### Decisions taken this session
- **A** fold in the nav plan, land `site.ts` once
- **B** build only what we can photograph, no substitutions
- **C** homepage + nav + Save the Mountains page
- **D** draft "Beyond the Iconic" only; defects and lorem carry verbatim; no external fact-check
- **E** the erroneous lines are not in this repo — a copy note back to the user
- **F** the user will share the presentation and expedition photography

### Next
Phase 1 — the content contract.

## Session 2 — 2026-08-28

### Photography assets delivered and audited

| # | Action | Result |
|---|---|---|
| 1 | Restored context — read `task_plan.md`, `findings.md`, `progress.md` | Active plan `2026-08-27-homepage-nav-redesign`, Phase 0 complete |
| 2 | Listed `.planning/2026-08-27-homepage-nav-redesign/assets/` | 5 PNGs, 9.6 MB total |
| 3 | Read PNG IHDR headers for true dimensions | 786×416 → 2333×1360; no ImageMagick needed |
| 4 | **Opened all five images and verified subject against filename** | 4 correct, **1 is not a photograph** |
| 5 | Scanned PNG `tEXt`/`iTXt`/`zTXt`/`eXIf`/`tIME` chunks | **All metadata stripped** — no provenance recoverable |
| 6 | Compared against `public/assets/` conventions | 25 `.jpg` photos, PNG only for logos; lowercase kebab-case naming |
| 7 | Wrote findings §30–37 | Gap ledger revised, three new risks recorded |
| 8 | Updated `task_plan.md` | Decision B revised; Decisions **K** and **L** opened; Phase 1 and 3b amended |

### Key results

- **Four of the five are genuine, correctly-labelled photographs.** Lake Natron
  (flamingo flock), Katavi (zebra + giraffe), Udzungwa (rainforest escarpment
  and waterfall — 2333×1360, the best image in the project) and, at last, a real
  **Mahale chimpanzee** shot replacing the hippo that §3 flagged.
- **The manifesto goes from three unillustrated lines to one.** Only **Kitulo**
  is left. Recommended fix: rewrite that line to name **Udzungwa** — not a
  substitution, because the line would then name what the photograph shows.
- **`Lake Tanganyika.png` is a satellite composite, not a photograph.** A
  directory listing would have counted this as a solved gap. It cannot carry a
  full-bleed editorial statement; Lake Tanganyika still has zero usable
  landscape photography, for the lake the company is named after.
- **Three of five are too small for full-bleed.** Natron 1024px and Katavi 786px
  are card-scale; Mahale 1600px clears 1× at 1440 with no retina headroom. Only
  Udzungwa is a full-bleed statement image.
- **Provenance is unknown and one file carries a visible © mark.** All five have
  stripped metadata and web-display dimensions. Nothing ships to
  `public/assets/` until Decision K answers source and licence.
- **Format work is required before use:** all five are PNG (udzungwa alone is
  5.1 MB) with spaces and capitals in the filenames.

### Errors logged

None this session. The §3 Mahale lesson — a file named for a place that showed a
different animal — was the reason every image was opened rather than counted, and
that check is what caught the satellite image.

### Next

Decisions **G**, **K** and **L** to the user. Phase 1's homepage content contract
can start now regardless.

### Session 2, part 2 — three images re-supplied

| # | Action | Result |
|---|---|---|
| 9 | Re-listed assets after the user replaced katavi, lake natron, lake tanganyika | Set grew 9.6 MB → **16.4 MB** |
| 10 | Re-read PNG headers | 786→**1920×1080**, 1024→**2048×1366**, 900→**2048×1502** |
| 11 | **Re-opened all three and re-verified subjects** | All three are genuine photographs |
| 12 | Re-scanned metadata chunks on the three new files | **Still stripped** — Decision K unchanged |
| 13 | Wrote findings §38–42; superseded §33 and §34 | Satellite finding resolved; resolution ceiling lifted |
| 14 | Updated `task_plan.md` | Current Phase, waiting-on table, Decision B, Decision K, Phase 1 intake, Phase 3b |

### Key results

- **§33 is resolved.** `lake tanganyika.png` is no longer a satellite composite —
  it is a real elevated landscape frame: forested escarpment falling to sand
  shoreline, deep blue water, cloud over the ridge. The lake the company is named
  after can finally be shown.
- **§34's ceiling is largely lifted.** Four of five are now full-bleed capable.
  Katavi arrives at **exact 16:9** (1920×1080) and needs no crop. Natron is now a
  far stronger frame — a breeding colony with grey juveniles and a bird in
  flight, which is Natron-specific rather than generic flamingos.
- **`mahale chimpanzee.png` is now the smallest asset in the set** at 1600×900 —
  the only one not re-supplied. Fine contained; weakest for a full-bleed hero.
- **Lake Tanganyika is the squarest at 1.364.** A 16:9 crop still clears 2048×1152
  but discards the sky, which is where the depth is. It wants a taller band.

### What did not change

- **Provenance.** All three replacements have stripped metadata too. Decision K
  is untouched and is now the largest remaining risk on this track.
- **Format.** Still five PNGs, now heavier; two filenames still contain spaces.
- **Coverage.** Kitulo, community/impact, expedition documentary and Gombe are
  all exactly where they were.

### Next

Unchanged: Decisions **G**, **K**, **L**. Phase 1 can start on the homepage
content contract.

## Session 3 — 2026-08-28 — Phase 1: the content contract

### Context restored
- Read `task_plan.md`, `progress.md`, and findings §1–20, §30–42.
- Read the live code the contract must fit: `src/types/content.ts` (all shapes),
  `src/app/page.tsx` (9-section order), `src/content/site.ts` (the just-shipped
  nav), and the `src/content/` module set (5 files, 1,377 lines).
- Confirmed asset state: 5 PNGs / 16.4 MB in the plan's `assets/`, 30 files in
  `public/assets/` (25 `.jpg` photographs, 5 PNG logos).

### Phase 1 opened
Six tasks. Three are gated on open decisions and were put to the user first:
**G** (Terra's role) gates the Save the Mountains contract, **K** (provenance)
gates asset intake, **L** (the manifesto's sixth line) gates the manifesto shape.

### The nomad reference changed the shape of the work

The user supplied `screencapture-nomad-tanzania-enhancing-lives-2026-08-28-11_15_25.png`
(1912 × 19245) with: *"the enhancing lives section in nomad is like the save the
mountain to us."* Sliced into 13 frames with ffmpeg and read in full.

| # | Action | Result |
|---|---|---|
| 1 | Read all 13 slices | Full band order recovered — findings §43, §46 |
| 2 | Catalogued the project-stream mechanism | Sticky chapter label + story cards in 4 rotating shapes — §44 |
| 3 | Read every headline on the page | **All are counted results nomad owns** — §45 |
| 4 | Cross-read against R1/R2/R3 | The reference **corroborates** the credibility rules — §47 |
| 5 | Counted the photography | 25+ images, essentially all people; ~1 landscape — §48 |

**Two findings that changed decisions:**

- **§47 — the reference argues *for* the credibility rules, not against them.**
  Nomad's own honest register is on the page verbatim: *"we team up with our
  project partners, Lion Landscapes"*, *"in collaboration with our partner, Elle
  Peut Naidim, we engaged with 460 girls"*, and the closing *"the projects and
  initiatives **we support**"*. That is R3's recommended wording, used by a
  company holding far more evidence than Terra. It settled Decision G.
- **§48 — it raises the photography bar rather than lowering it.** The page is
  built of documentary photographs of people. Terra's community/impact count is
  still **zero**, and none of the five delivered files (four landscapes, one
  chimpanzee) can appear on a page built this way.

### Decisions taken

| # | Answer |
|---|---|
| **G** | **"A project we support."** In partnership with CAI Bergamo and TANAPA/KINAPA. R3 is now the specified wording, not a fallback. |
| **K** | **Hold the five out.** Contract names the paths; nothing moves to `public/assets/`. |
| **L** | **Kitulo → Udzungwa.** Six lines, six photographs, nothing unillustrated. |
| **M** (new) | **Nomad's structure, ambition register.** Category-stream layout; headline slots carry sourced facts about the mountain, never counted outcomes Terra does not own. |

### Phase 1 delivered

| # | Action | Result |
|---|---|---|
| 6 | Extended `src/types/content.ts` | 14 new shapes, all additive; no existing shape altered |
| 7 | Wrote the homepage contract into `src/content/home.ts` | 8 new exports, additive |
| 8 | Wrote `src/content/save-the-mountains.ts` | Full page: hero, mission, 4 matter panels, 7 pillars, 3-chapter stream, 8-step timeline, closing CTA, 1 deferred section |
| 9 | Extracted slides 3/5/10/19/20/21/34/36/37/52 from the `.pptx` XML | Every figure read from source, not recalled — §49 |
| 10 | Measured and eye-verified archive photography | Ruaha, Mafia, 2× Kilimanjaro — §50 |
| 11 | Created `src/content/pending-assets.ts` | All 8 pending photographs, measured + verified, two intake routes |
| 12 | `tsc` · `build` · `lint` · all 18 gates | Clean, clean, clean, **16/18 green** — §51 |

### Errors logged

| Error | Attempt | Resolution |
|---|---|---|
| Declaring not-yet-existing photographs inside `home.ts` broke `verify-phase4`'s two image-manifest checks | 1 | **The gate was right** — it asserts every image literal in `home.ts` matches a real file on disk. Moved them to `src/content/pending-assets.ts`, which the gate does not scan. Invariant intact, gate not weakened, pending set gets one discoverable home. |
| `git stash push -- <paths>` including an untracked file errored out and stashed **nothing**, so a "does this failure predate my change" test silently proved nothing | 1 | Caught because the second run's output was identical to the first. Re-established the answer by reading the gates' own expectations instead: every failing string is a nav label or route from `site.ts`, which is untracked and which Phase 1 never touched. |

### Two things want a user answer — neither blocking

1. **The "Beyond the Iconic" draft** (~110 words) is written and marked as a
   draft. It needs approval or edits.
2. **The deck lists seven project aims, not six** (findings §49). All seven ship
   rather than guessing which to drop; the two most plausibly merged in the
   brief's six are *mountaineering* and *wellbeing*.

### Next

**Phase 2 — navigation.** It now also owns re-pinning `verify-phase4` and
`verify-phase9`, which fail on the header the untracked `site.ts` replaced.

## Session 4 — 2026-08-28 — Phase 2: navigation

### Context restored
Read `task_plan.md`, `progress.md`, findings §4 and §51, then the live code the
nav has to fit: `site.ts`, `SiteHeader`, `NavDrawer`, `SiteChrome`, `SiteFooter`,
`lib/nav.ts`, `types/content.ts`, and every gate that mentions a nav label.

### Baseline measured before any edit
`npm run build` clean, then all 18 gates: **16 green, `verify-phase4` and
`verify-phase9` red** on exactly the six strings and five routes §51 named.
Recorded so that anything red afterwards is provably this phase's.

### Actions

| # | Action | Result |
|---|---|---|
| 1 | Marked the superseded nav plan | Banner on its `task_plan.md` plus both `docs/superpowers/` documents, naming what was kept and what was dropped |
| 2 | Rewrote `header.nav` | Six top-level items, four disclosure parents, 16 leaves |
| 3 | Relabelled `header.cta` | `Enquire` → `PLAN MY JOURNEY` — decision N |
| 4 | Moved Gallery to the footer | New optional `FooterContent.links`, rendered under the brand blurb — decision P |
| 5 | Checked whether `SiteHeader`/`NavDrawer` needed extending | **They did not** — findings §55 |
| 6 | Measured the header's horizontal budget | `scripts/measure-nav-fit.mjs`; +139px slack at the binding width — findings §53 |
| 7 | Re-pinned seven gates | Ledger in findings §54; nine checks added, none removed |
| 8 | Mutation-tested every new check | Five mutations, each caught by the check that should catch it |
| 9 | Re-ran the full suite, `tsc`, `build`, `lint` | **18 of 18 green**, clean, clean, clean |
| 10 | Screenshotted 1440 / 768 / 390, both dropdowns, the drawer's two levels, the footer | All read correctly; the six-child panel and the 19-character label both fit |

### Key results

- **The nav landed once.** Decision A's whole argument — write `site.ts` a single
  time rather than ship the circuit menu and rewrite it — held: the taxonomy
  changed, and not one line of disclosure behaviour did.
- **18 of 18 for the first time in this plan.** The two gates Phase 1 handed over
  red are green, and no gate that was green went red.
- **The re-pins grew the suite.** `verify-phase4` 22 → 25, `verify-phase9`
  32 → 35, `verify-navigation` 40 → 46. The archived WordPress menu left the
  required sets and `APPROVED_NAV` replaced it, so the coverage moved rather than
  shrank — proved by mutating `site.ts`, not by a green re-run.
- **Six items cost the same ink as the old seven**, 743px at 1800px to the pixel.
  The labels grew; dropping `HOME` and `GALLERY` paid for it exactly.

### Errors logged

| Error | Attempt | Resolution |
|---|---|---|
| `verify-phase3` re-pinned to the new CTA label, then timed out | 1 | It drives `/components`, which has its own fixture header — reverted, reason written at the call site. Findings §54. |
| `loadContentModule('home')` could not resolve `./pending-assets` | 1 | The loader now reads `src/content/` instead of a hard-coded list, so Phase 5's module cannot repeat it. |
| Nav ink read 662px at 1600 and 743px at 1800 for the same labels | 1 | `--breakpoint-wide` scales the type ×1.2. A real font-settle bug was hiding behind it and was fixed too; the numbers themselves were correct. |

### Two open, neither blocking

1. **Decision O** — "Protecting Tanzania's mountains, communities and cultural
   heritage" was read as a gloss, not nav copy, and is rendered nowhere. One
   optional `NavItem` field and two render sites if the user wants it shown.
2. Carried forward: the **"Beyond the Iconic" draft** needs approval, and the
   deck's **seventh project aim** (findings §49) is still unreconciled.

### Next

**Phase 3 — typography.** It must precede composition. The header now has
+139px of slack at 1241px, so Montserrat's +11% width lands directly on it.

## Session 5 — 2026-08-28 — Phase 4: homepage re-composition

### Context restored

Read the active `task_plan.md`, `progress.md`, and the Phase 3 findings addendum,
then ran the planning skill's session catch-up (no unsynchronised transcript was
reported). The repository is the shared `terra-asilia-redesign` feature branch
with the uncommitted work from Phases 1–3; a fresh worktree would not contain
those dependencies, so this session continues in place.

### Interrupted Phase 3 handoff

The Phase 3 implementation and its real-page measurements exist in the working
tree and `findings.md` §56–58, but the Phase 3 checklist and this progress log were
not closed. Before opening Phase 4, this session will verify the typography gate,
reconcile the checklist, and establish a fresh green baseline.

### Phase 3 reconciliation in progress

- Read the relevant Next.js 16.2.12 local guides for App Router pages,
  server/client boundaries, images, local fonts and Tailwind/global CSS.
- Inspected the live typography diff and the new `verify-typography` gate.
- Fresh `npm run build`: **exit 0**, all seven shipped routes statically
  generated and TypeScript completed cleanly.

### Phase 3 reconciled; Phase 3b opened

- Fresh targeted evidence: `verify-typography` **20/20**, `verify-contrast`
  **239 rendered runs**, `verify-phase8` **40/40**, `verify-phase13` **42/42**.
- `measure-nav-fit`: one row and no overflow at every width; the binding 1241px
  margin remains **+76px**.
- Fresh `npm run lint`: exit 0 with the one pre-existing unused `VIS` warning in
  `verify-phase15.mjs`.
- The live plan already contained the complete Phase 3 handoff from the prior
  session; it was preserved. Phase 3b is now marked `in progress`.

### Phase 4 blocker found before implementation

The editorial content contract references Decision-K-held images in four
homepage sections. Publishing it now would either request missing files, copy
unlicensed assets, substitute false subjects, or silently reduce approved item
counts. None is allowed. Findings §62 records the exact dependency table.

Autonomous progress continues on the reusable components, the four unblocked
archive assets, test gates, and the asset-independent page slices. The final
asset-dependent Server Component switch remains gated on provenance or an
explicitly approved content reduction.

### Phase 3b / 4 test-first slice

- Added `scripts/verify-homepage-components.mjs` before production code.
- RED confirmed: **18 of 23 checks failed** because `ManifestoSection`,
  `DestinationGrid`, `ExperienceGrid`, and `ReasonsSection` were absent; the
  five infrastructure checks stayed green, so the failure was the missing
  behavior rather than a broken harness.
- Implemented the four typed Server Components and mounted on-disk fixtures on
  the noindex component gallery. The manifesto skips null images and contains
  sources below 1600px; destination geometry is 1/2/4-up; experiences use two
  feature-width beats plus four large stories; reasons are a ruled text list.
- Fresh `npm run build`: exit 0, including static export of `/components`.
- GREEN confirmed: homepage component gate **23/23**. It measured 49
  solid-ground text runs and 22 over-photo runs across 10 photographs with zero
  contrast failures; 390/768/1440 all have zero horizontal overflow.

### Archive asset intake

- Wrote the asset gate first. RED confirmed: the four approved archive files
  were missing while all five Decision-K-held destinations were absent as
  required.
- Extended the existing `copy-assets.mjs` intake rather than hand-copying binary
  files. It now brings in Ruaha, Mafia and two Kilimanjaro photographs with
  measured alt text and provenance notes.
- GREEN confirmed: asset gate **9/9**. The four archive assets match their
  promised dimensions; every held supplied asset remains outside
  `public/assets/`.

### Staged homepage composition

- Added a second browser gate before its route existed. RED confirmed:
  `/components/homepage` returned 404 and 8 of 14 composition checks failed.
- Added `HomepageEditorial`, a Server Component that owns the approved body
  order, plus a noindex staged route wired only to on-disk fixtures.
- Extended `ItinerariesContent` with an optional section CTA and rendered it in
  `ItineraryCarousel`, enabling the required three journeys + View all shape.
- Fresh build: exit 0; `/components/homepage` is statically exported.
- GREEN confirmed: composition gate **14/14**. Exact order, one `h1`, three
  journey cards, Trust directly after reviews, Travel With Purpose directly
  after itineraries, four Sacramento runs, 78.8-character Beyond measure, no
  failed requests, and no overflow at 390/768/1440.

### Production content contract

- Added a content-module gate first. RED confirmed on the missing `journeys`
  export and seven routine headings that still used Sacramento.
- Added the three-card `journeys` subset with `/itineraries/` View all CTA.
- Demoted script from manifesto, Beyond, destinations, experiences, journeys,
  reasons, Trust and the closing band. Travel With Purpose keeps the one
  editorial accent; the hero and reviewer retain their established uses.
- GREEN confirmed: homepage contract gate **10/10**, including the support /
  ambition credibility register and the no-chapter data shape.

## Session 5 — 2026-08-28 — Phase 3: typography

### Context restored
Read `task_plan.md`, `progress.md` and findings §27–29 (the face decisions and
the isolation measurements) and §53 (the header's budget), then the code the
swap has to fit: `fonts.ts`, the type block in `globals.css`, and every gate
that mentions a font.

### Baseline measured before any edit
`npm run build` clean, then `scripts/measure-type-scale.mjs` over 5 routes × 4
widths with the **outgoing** faces. Re-taken twice as the probe was corrected,
each time by reverting `fonts.ts`, rebuilding, and measuring — so both sides of
every diff describe the same markup with only the faces different.

### Actions

| # | Action | Result |
|---|---|---|
| 1 | Wrote `scripts/measure-type-scale.mjs` | Computed sizes, line counts, measures and on-page face metrics per route per width |
| 2 | Read the `fvar` axes out of all five shipped woff2 files | **Petrona has no `opsz` axis** — findings §56 |
| 3 | Swapped `fonts.ts` | Petrona 106.2%, Montserrat 102%, Sacramento untouched; weight ranges widened to each face's real span |
| 4 | Removed the `opsz` binding from `globals.css` and four component utilities | Dead declarations, reason written at each site |
| 5 | Re-measured and diffed | **3 heading reflows, all shrinking; 0 new overflows** — findings §57 |
| 6 | Re-measured the header | Still one row everywhere; slack at 1241px **+139 → +76px** — findings §58 |
| 7 | Audited every rendered Sacramento run | Mechanically compliant; **frequency is not** — findings §59 |
| 8 | Wrote `scripts/verify-typography.mjs` | 20 checks |
| 9 | Mutation-tested every new check | **7 mutations, each caught by the check that should catch it** |
| 10 | Re-pinned `verify-phase8` and `verify-phase13` | `opsz 11` → weight 400, same 136 runs |
| 11 | Re-ran the full suite, `tsc`, `build`, `lint` | **19 of 19 green**, clean, clean, clean |
| 12 | Screenshotted 390 / 768 / 1440 and `/foundation` | Read correctly — and caught a real defect no gate had |

### Key results

- **The rem scale did not need re-deriving.** `verify-phase2`'s ladder passes
  unchanged. That was the point of matching x-height at 106.2% rather than
  cap-height at 119.7%, and it is now measured rather than argued.
- **The display face shortens lines**: 3 reflows across 20 route × width
  combinations, every one `2 → 1` or `4 → 3`. Nothing gained a line anywhere.
- **The body face costs +8.9% advance.** The measure narrows 4–8%, which moves
  the over-long paragraphs toward the comfortable band. `--text-body` stays at
  1rem: shrinking the face to buy characters would fix a container problem
  everywhere except in the containers.
- **The header's margin halved** — +139px to +76px at the binding width. Still
  one row, but future nav copy has about one ten-character label of headroom.
- **Two gates were asserting a string about a property that had left.** The
  `opsz` check would never have gone red on a face without the axis. Coverage
  moved to a general axis-existence check and was proved by mutation.

### Errors logged

| Error | Attempt | Resolution |
|---|---|---|
| All 16 FAQ headings reported gaining a line | 1 | The probe counted inline boxes, not lines — a flex button's three children on one row. Rewritten to walk text nodes and cluster by vertical centre. 75 reflows became 3. |
| A −25% measure on a paragraph that gained one near-empty line | 1 | Chars ÷ lines is quantized. Replaced with container width ÷ the face's own average advance. |
| The new gate read a loaded Montserrat as a fallback | 1 | 1582px vs 1581px — a genuine collision on one specimen. Now three metrics plus `document.fonts` registration. |
| `/foundation` labelled its specimens with the retired faces | 1 | Caught by eye on a screenshot, on the page built to make faces visible. Relabelled and now gated. |

### Two things Phase 3 hands to Phase 4, both measured

1. **Sacramento's frequency** — 8 runs across 8 homepage sections. `script` is an
   optional field, so the demotion is content-only.
2. **The homepage intro at 126 characters per line at 1440px** — a composition
   defect the face swap softened from 137 and cannot fix.

### Next

**Phase 3b — the manifesto component.** First of the two new builds, and the
first place the new faces have to hold over photography.

## Session 6 — 2026-08-28 — Phase 3b: the manifesto component

### Context restored
Read the live plan, the progress tail and the code Phase 3b owns:
`ManifestoSection`, its fixtures, `verify-homepage-components`,
`derive-scrim.mjs` and the two gradient precedents (`SignatureMosaic`'s derived
ramp, `TeamGrid`'s note on why a gradient hides text from both contrast probes).

Found the component already built by the previous session and four of the
phase's items already met — alternating beats, the contained treatment for
sub-1600px sources, lazy loading, reserved dimensions. Three were not: the scrim
was **not derived**, CLS was **not measured**, and reduced motion was asserted
in one direction only.

### Actions

| # | Action | Result |
|---|---|---|
| 1 | Broke Phase 3b into 3b.1–3b.3 in the plan before touching code | The three unmet items, named |
| 2 | Extended `region()` in `derive-scrim.mjs` with a `slice` | Measures the rows the copy crosses, not the whole frame |
| 3 | Worked out the caption geometry at both widths | 390px binds: line box 11%–22% up a 219px band. First pass used a 20% slice and would have missed it |
| 4 | Added 11 manifesto cases + a case filter to the script | Six fixtures, six shipping, three read in place under decision K |
| 5 | Ran the derivation | Worst **0.59**, best **0.00**; seven of eleven need less than their whole file — findings §64 |
| 6 | Shipped 0.64 as a bottom-weighted gradient, constant to 32% | The photograph is visible again |
| 7 | Removed the place name's second render | It was an eyebrow *and* a figcaption in every beat |
| 8 | Added reduced-motion at both settings, CLS on the staged homepage, and a second over-photo contrast pass at 390px | Gate 23 checks → 28 |
| 9 | Mutation-tested every new check | Four mutations; two found real defects |
| 10 | Swept all 23 gates, `tsc`, `build`, `lint` | 23/23 after fixing one that was already red |
| 11 | Screenshotted the beats at 390 and 1440 | The change is visible, not only measured |

### Key results

- **0.80 was never derived for these photographs.** It is `CtaBand`'s number,
  and `CtaBand` earns it. The manifesto's only type is a corner caption, so the
  measured requirement is 0.59 at worst and **nothing at all** over Mafia at
  dusk (6.33:1 unscrimmed).
- **The band was the right subject.** Seven of eleven photographs need *less*
  over the caption's rows than over the whole file — the bright part of a
  landscape is its sky, and the caption never goes there.
- **The derivation and the rendered probe agree.** Under the weakened-scrim
  mutation the pixel gate named Mikumi as its worst run, which is the photograph
  the derivation had already picked out as binding.
- **The 390px contrast pass earns its place**, proved by mutation: pulling the
  gradient's constant zone from 32% down to 8% leaves 1440px **clean** and fails
  390px on six runs. One width would have measured the easy end of the property
  the derivation exists for.

### Two greens that were not real

1. **The CLS check could not fail.** It reported `0.0000 over 0 shifts`, and
   reported the same with the reserved aspect box deleted. `next/image` reserves
   from its attributes, so that mutation was inert — and underneath it,
   `scroll-behavior: smooth` meant every `scrollTo` was animating: the probe
   injected its test shift at **scrollY 11691** while believing it was at the
   top. Now `behavior: 'instant'`, with the observer proved live at `scrollY 0`
   in the same run that reports the number.
2. **`verify-phase2` had been red since the archive intake.** Four assets failed
   to decode — the tail of an alphabetical list, all four intact on disk. Adding
   four files made `/foundation` taller and pushed the last row past the lazy
   horizon. The gate scrolls its gallery now. 37 of 37.

### Verification

`tsc --noEmit` exit 0 · `npm run build` exit 0 · `npm run lint` exit 0 with the
one pre-existing `verify-phase15` warning · **23 of 23 gates green**:
`verify-homepage-components` **28**, `verify-phase2` **37**, `verify-navigation`
46, `verify-contrast` 239 runs, `verify-typography` 20, and the rest unchanged.

### Next

**Phase 4 — homepage re-composition.** The staged sequence is already green at
`/components/homepage`; the `src/app/page.tsx` switch is blocked on Decision K
(findings §62). The asset-independent parts — the `TrustLogoStrip` move, the
itinerary trim, the Sacramento demotion — can proceed.

## Session 7 — 2026-08-28 — Phase 4: the homepage re-composition

### Context restored
Read the live plan, the progress tail, `findings.md` §61–65, and the code Phase 4
owns: `app/page.tsx`, `HomepageEditorial`, `home.ts`, `pending-assets.ts`, and
the four gates that drive `/`. Confirmed the blocker was exactly as the plan
described — five supplied photographs off disk, four of them load-bearing.

Found one thing the plan had not recorded: **`verify-phase4` pins the legacy
homepage's verbatim copy and section order**, so the switch would make it red by
design under either answer, and Phase 4 also owned a re-pin.

### The decision
Put the blocker to the user with three options. **Answer: clear decision K** —
source and licence confirmed for all five supplied photographs.

### Actions

| # | Action | Result |
|---|---|---|
| 1 | Wrote `scripts/intake-supplied.mjs` — PNG→JPEG, one crop, re-measure, merge | Five files landed, 0.09–0.18 B/px, inside the archive band |
| 2 | Measured the © glyph and cropped from (48, 27) | 1552×873, **exactly 16:9**, mark gone |
| 3 | Opened every converted file | **Two declared subjects were wrong** — see below |
| 4 | Made `copy-assets.mjs` merge instead of rewrite | A silent five-entry clobber that had never fired |
| 5 | Deleted `pending-assets.ts`, moved its nine into `home.ts` and `save-the-mountains.ts` | The four archive photographs are back under the manifest check |
| 6 | Switched `app/page.tsx` to `HomepageEditorial` and deleted the five superseded exports | Build clean |
| 7 | **Swept all 23 gates before touching one of them** | 19 green, 4 red — and the sweep is what separated re-pins from defects |
| 8 | Fixed three real defects and one shipped bug | Clipped heading, slate-on-stone, two under-derived scrims, `aria-current` |
| 9 | Re-pinned four gates | Every deletion replaced by an assertion in the opposite direction |
| 10 | Mutation-tested every new check | **Six mutations, six caught** |
| 11 | Re-ran the suite, `tsc`, `build`, `lint` | **23/23**, clean, clean, one pre-existing warning |
| 12 | Screenshotted 390 / 768 / 1440 full-page | The sequence reads as intended |

### What the switch found that two phases of green could not

The staged route had been green on fixtures since Phase 3b. Landing the real copy
and the real photographs surfaced four things in one sweep:

1. **`DestinationGrid` clipped its own `h3` out of existence.** `aspect-[4/5]
   overflow-hidden` with absolutely-positioned copy: the longest card's text grew
   upward past the top edge and the region name was clipped away. The contrast
   probe reported **1.35:1** — the number a heading makes when it renders outside
   its own clipping box, over the page's stone ground. The fixture set could not
   have caught it, because fixture copy is shorter than shipping copy.
2. **`text-slate` on `bg-stone` is 10.67:1** against a 12.57 floor. Nothing before
   Phase 4 had put type on stone.
3. **Phase 3b derived the manifesto's scrim against WCAG's 4.5**, where
   `verify-contrast` enforces nomad's **9.22** for reading copy over a photograph.
   It went unnoticed for a whole phase because the manifesto lived at
   `/components/homepage`, a route that gate has never visited. Re-derived: 0.81,
   not 0.64. `CtaBand`'s wash needed the same treatment — 0.82, not 0.80 — and
   moved three other pages' bands with it.
4. **`useCarousel` under-reported `aria-current` on a partial last page.** Six
   itinerary cards divide evenly at every breakpoint; the brief's trim to three
   gave the component its first odd remainder, and the bug appeared.

### Two "verified" subjects that were not

`pending-assets.ts` states every subject was opened and verified by eye. Opening
the converted files found the Mahale frame holds **two** chimpanzees, not one,
and the Katavi frame holds **no zebra at all** — the dark shapes between the
giraffes are their own tails. The second is the worse error: alt text describing
an animal that is not there, in content the reader who needs it cannot check.

Third time this rule has caught a claim already written down as verified.

### Errors logged

| Error | Attempt | Resolution |
|---|---|---|
| `verify-phase4`'s retired-label check red on `ZANZIBAR` | 1 | The manifesto eyebrow, not a resurrected nav item. First fix still failed — `drawerText` is the whole document. Now reads the two nav subtrees. |
| The itinerary CTA reported missing while present in the HTML | 1 | `innerText` applies `text-transform`; the button is uppercased in CSS. Moved to `textContent`. |
| A mutation left `DestinationGrid.tsx` mutated | 1 | The file is untracked, so `git checkout` silently did nothing. Reversed the edit by hand and re-ran the gate. |
| `verify-phase4` refused to run mid-mutation | 1 | Its own staleness guard, working correctly. Rebuilt. |

### Verification

`tsc --noEmit` exit 0 · `npm run build` exit 0 · `npm run lint` exit 0 with the
one pre-existing `verify-phase15` warning · **23 of 23 gates green**:
`verify-contrast` **274 runs** (was 239), `verify-phase4` **28** (was 25),
`verify-phase5` **57** (was 56), `verify-homepage-assets` **17** (was 9),
`verify-homepage-composition` **28** (was 14), `verify-homepage-contract` **12**
(was 10). Six mutations, all caught.

### Next

**Phase 5 — `/travel-with-purpose/save-the-mountains`.** Its contract is written,
its framing is settled by decision G, and both its Kilimanjaro photographs are on
disk. §6 still waits on expedition originals; §7 still waits on community
photography.
