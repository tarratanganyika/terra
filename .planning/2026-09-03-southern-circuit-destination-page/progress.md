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
