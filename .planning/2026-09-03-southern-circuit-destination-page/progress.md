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
| Initial plan-update patch missed the exact Phase 8 line break | Located stable anchors with `rg` and applied a narrower patch |

---

## Session — 2026-09-03 — 100× editorial polish pass

### Current Status
- **Phase:** 9 — complete
- Restored the existing plan, research findings, image ledger and prior verification state.
- Confirmed the worktree has no tracked modifications before the new pass; unrelated
  untracked user files remain untouched.
- Recorded the brief's chosen direction: subtract/recompose, no new sections or effects.

### Errors
| Error | Resolution |
|---|---|
| A second `next dev` launch selected port 3001 and exited because this repo already has PID 18750 serving port 3000 | Reuse the existing repo-local server on port 3000; do not disturb the user's process |
| Chromium crashed inside the managed sandbox (`sandbox_host_linux.cc`, operation not permitted) | Re-ran the exact audit capture with approved browser escalation; all seven captures and section frames completed |
| `jq` is not installed while summarising capture geometry | Used a read-only Node JSON summary instead; no dependency added |
| A multi-pattern `rg` used unescaped JSX braces and failed regex parsing | Re-ran with separate escaped `-e` patterns; no source impact |
| First build after making chapter media optional failed because the Udzungwa branch passed `content.media` without narrowing | Added a branch-local presence guard; actual content still supplies the image and rendered media checks remain |
| Generated CSS search assumed `out/_next/static/css/`, but Next 16 emitted assets elsewhere | Use `rg --files out/_next` before any follow-up; HTML class evidence already isolated the radius conflict |

### Implementation pass 1
- Removed public commissioning data/frames from Southern content and render paths.
- Rebuilt Nyerere as a horizontal type-led chapter; Ruaha as the largest type moment with
  landscape phone/tablet photography; Udzungwa as a photograph-led caption composition;
  Mikumi as compact image-before-body on small screens.
- Rebuilt Iringa as text-only and Ways as a tight semantic movement index; removed duplicate
  photography.
- Removed hero gradient/index and nine uniform section reveals; kept one explanatory atlas
  reveal. Added Southern-specific squared header/closing controls.
- Source scan now finds exactly three Southern `ImageFrame` calls, all real chapter images;
  no `brief.*`, old chapter-head or hero-gradient/index references remain.
- First post-change gate: 26/28. Remaining reds are header radius (custom token not merged
  against arbitrary radius) and 360 hero wrap (five lines at 46px).
- **GREEN:** `npm run build` PASS; `verify-southern-circuit` PASS 28/28 after forcing the
  page-scoped 2px radius and adding the 360-only 42px hero step.

### TDD / diagnosis
- **RED:** focused browser repro expects the fixed header to become opaque after `scrollY >
  20`; all scripted and real-wheel cases remain transparent. Exact class/background captured
  before any production edit.
- **Root cause:** the repro origin (`127.0.0.1`) was blocked by the repo's live Next dev
  server, so no client boundary hydrated. `localhost` proves header scroll and drawer state
  work. Corrected only the planning capture harness; no production header change.

### Editorial TDD baseline
- `npm run build`: PASS against the unchanged first draft.
- `verify-southern-circuit`: expected RED, 17/28. Eleven failures exactly match the audit:
  public briefs, duplicate images, hero index, gradient, 10 reveals, Ways images, 40px CTA,
  53-word close, five-line narrow hero, portrait responsive crops and excessive page length.
- No production code was changed before this failing gate was observed.

---

## Session — 2026-09-04 — 100× pass complete

### Final implementation
- Replaced public asset-gap panels and repeated visual modules with bespoke, type-led
  compositions; shipped only the three place-accurate Southern Circuit photographs.
- Repositioned the hero river system east of the copy at 1024–1440px and authored a separate
  in-flow phone/tablet map treatment.
- Corrected the 360px hero wrap, landscape tablet crops, short desktop half-states, phone
  atlas width, compact close, button silhouette, and 44px header tap targets.
- Removed obsolete placeholder types/rendering and left future commissions in the planning
  image ledger only.

### Final visual evidence
- Re-captured full pages and all top-level section entrances at 1440 / 1280 / 1024 / 768 /
  430 / 390 / 360 from the freshly built static export. All widths have zero overflow.
- Inspected normal, reduced-motion, no-logo, grayscale and 2px-blur variants. Static hierarchy
  and brand point of view survive all four adversarial tests.

### Final verification
| Check | Result |
|---|---|
| `npm run build` | PASS — Next 16 static export |
| `node scripts/verify-southern-circuit.mjs` | PASS — 28/28 checks, eight widths |
| `node scripts/verify-contrast.mjs` | PASS — 403 runs / five routes |
| `interaction-audit.mjs` | PASS — focus, 44px targets, trap/restore, scroll lock, Escape, sticky header |

### Errors resolved
| Error | Resolution |
|---|---|
| Audit against `127.0.0.1:3000` did not hydrate the client boundary | Verified the dev-origin mismatch with a control capture; used the correct origin, then the production static export on an isolated port. |
| Existing dev server stopped responding after a production build | Left the user-owned PID untouched and served `out/` on isolated port 4173 for final checks. |
| Large cleanup patch accidentally removed `ImageFrame.tsx` while shortening it | Detected by an explicit worktree check, restored the simplified file, then forced a fresh optimized build and gate run. |
| Blur test prevented its one observed reveal from entering | Forced the already-settled reveal state only in the audit stylesheet; re-capture shows the complete atlas and intended macro hierarchy. |

---

## Session — 2026-09-03 — Southern Circuit page, built

**Shipped:** `/destinations/southern-tanzania/`, 11 sections, 8 new components,
1 new content module, 1 new gate. Route inherited from `site.ts` and `home.ts`;
`verify-phase9`'s `NOT_BUILT_YET` pin lifted in the same commit.

### What the research changed about the design
The page was going to be four park chapters. The geography made it one: the Great Ruaha
crosses Ruaha NP and runs east, the Kilombero collects what falls off the Udzungwa
escarpment, they and the Luwegu become the Rufiji, and the Rufiji crosses Nyerere to reach
the sea opposite Mafia. Mikumi is the exception — its Mkata drains to the **Wami** — and
checking that rather than assuming it is what turned the fifth chapter from a weak
"another park" into the threshold the whole idea closes on.

### What the photography decided
Three usable Southern Circuit files; five frames missing; `ruaha.png` still blocked. The
user chose labelled placeholders over CC-licensed sourcing, which forced a **typographic**
art direction — and made the page better: with `udzungwa.jpg` as the only full-bleed
photograph, the fourth chapter's cut actually lands.

### Defects found by looking, not by building
| Defect | Why nothing caught it |
|---|---|
| Hero map `preserveAspectRatio="slice"` scaled a 1.3:1 system into a tall band until three unreadable diagonals remained | A valid attribute rendering a valid SVG |
| `max-w-[26ch]` on wrappers — `ch` resolves against 18px Montserrat, so a 72px heading was capped at ~250px and ran six words tall | Five sections had it; the class was "correct" |
| `ImageFrame`'s inline `aspect-ratio` beat any caller class, so travel modes staggered for photographs and not for briefs | Inline style always wins; nothing errors |
| The phone hero's map fitted to almost nothing and crossed the word "optional" | Desktop was fine |
| The Udzungwa crop kept only forest — the headline is about the *boundary* | The image was correct; the crop illustrated the wrong noun |
| The thesis ran ten lines at 44px | "Statement tier" used as a paragraph |

### Defects found by the gates
`verify-contrast` caught **69 failing runs**, every one a rule already written down:
gold-hover on brown at 4.63:1 (accent floor 6.89), gold route arrows at 2.92:1,
`paper/55–/85` on dark at 5.79–8.21 (reversed floor 9.22), and slate-on-stone at 11.22:1
— which `contrast-audit.mjs` has said in words for two phases. All fixed at source: full
colour strength with hierarchy carried by size and weight, stone dropped as a text ground,
and the gold arrows redrawn as a route rule (non-text, 3:1).

`verify-southern-circuit.mjs` then caught a defect **in its own reduced-motion check** —
it sampled `.river-draw` outside any `Reveal` and asserted `transitionProperty !== 'all'`,
which is what a *stopped* transition reports. Rewritten to sample a settled reveal and read
the duration.

### Final state
- `verify-southern-circuit` 21/21 · `verify-contrast` PASS on 5 routes, 430 runs
- `verify-typography`, `verify-cultural`, `verify-homepage-composition` PASS
- 17 tab stops, every one with a visible focus indicator
- No horizontal overflow at 360/390/430/768/1024/1440/1800; no console errors
- Nav marks `Southern Circuit` `aria-current` in both surfaces

### Pre-existing failures, verified not ours
`verify-navigation` (4), `verify-phase9` (1) — both assert the pre-redesign nav taxonomy
against the menu `site.ts` ships. Identical at `04f7133`.
`verify-homepage-journey` (2) — homepage CTA focus ring. Identical with `globals.css`
reverted to `04f7133`.
