# North page polish review

Full review of `src/pages/destinations/northern-tanzania.astro`, using Astro and the existing plain CSS system. Existing photography and all 23 shot briefs are preserved. The south page belongs to the user's other agent.

| Category | Evidence inspected | Result |
| --- | --- | --- |
| Typography | Hero, all chapter headings, map/key, practical rows, image briefs, journey introduction | Readability, hierarchy and narrow-width fixes applied |
| Surfaces | Desktop/mobile screenshots, image crops, chapter bar, map targets | Responsive compositions and touch targets improved |
| Animations | Atlas hover at 10% speed; chapter feedback; normal and reduced motion | Only specific color/fill/stroke transitions; no new movement |
| Icons | Native arrow glyphs, atlas markers and chapter numbering | Decorative markers hidden from assistive technology where redundant |
| Performance | Page script, image loading, resize/scroll behavior | No dependencies; scroll updates batched in requestAnimationFrame |

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| LOW | `northern-tanzania.astro:77` | Small hero title with no chapter entry | Larger responsive headline and 44px index link | Establish hierarchy and a clear reading action |
| MEDIUM | `northern-tanzania.astro:94` | 620px map scrolled inside a 342px phone container | Fitted numbered map, HTML key, readable line legend | All seven places remain visible on phones |
| MEDIUM | `northern-tanzania.astro:106` | Small SVG links inside an image role | Group role, named links, larger targets, clear hover/focus | Expose and support keyboard interaction |
| MEDIUM | `northern-tanzania.astro:150` | Unlabelled stacked practical rows; long nights value did not wrap | Labelled mobile rows with dedicated nights column and linked place names | Preserve comparison meaning and improve scanning |
| MEDIUM | `northern-tanzania.astro:166` | Tiny floating rail, hidden below 1440px | 54px sticky chapter links at every size with underline and aria-current | Usable navigation on a long page |
| MEDIUM | `northern-tanzania.astro:198,371` | Crater gallery outside its chapter; state disappeared between sections | Grouped gallery and persistent section tracking, active link stays visible after resize | Maintain reading context |
| MEDIUM | `northern-tanzania.astro:282` | Manyara opening was only a paragraph | Native h2 retaining the existing appearance | Include the chapter in heading navigation |
| LOW | `northern-tanzania.astro:474,549` | Low-contrast seasonal labels and dark shot briefs | Darker seasonal labels and lighter dark-surface briefs | Improve small-text legibility |
| LOW | `northern-tanzania.astro:528,537` | Mkomazi label abutted image; Kili portrait grew excessively tall | Label spacing and bounded mountain crop | More measured section pacing |
| LOW | `northern-tanzania.astro:546` | Photo boundaries lacked edge definition | Subtle black/white inset outlines | Define images without increasing elevation |
| MEDIUM | `northern-tanzania.astro:551` | Mid-size map labels shrank with the split layout | Atlas stacks through 1200px, capped at 820px | Preserve map legibility |
| LOW | `northern-tanzania.astro:571` | Mobile Serengeti began with small tiles; Tarangire photos stacked individually | Wide opening plain and paired Tarangire photos around full-width copy | Preserve distinct horizontal/vertical compositions |
| LOW | `northern-tanzania.astro:600` | Mobile crater images became a long stack | Offset paired rim/floor with rim visibly above floor | Retain the geological relationship |
| MEDIUM | `northern-tanzania.astro:606` | Journey intro overflowed by 4px at 320px | Scoped single-column mobile grid | Remove horizontal overflow |

Considered but rejected: replacing photographs or removing shot briefs (user supplies missing images later); adding reveal/parallax effects (no useful purpose in this reading flow); turning destinations into cards (conflicts with supplied editorial direction).

Verification: `npm run check` passed with 0 errors, warnings and hints across 33 files. `npm run build` produced 103 pages. `node .planning/2026-09-08-north-polish/verify.mjs` passed at 320, 390, 768, 1024 and 1440px with no overflow, missing images, unresolved anchors, page errors or failed responses. Tested all seven chapters by keyboard, map/key navigation, gallery state, resize visibility, enquiry open/Escape/focus return, normal/reduced motion and native anchor navigation with JavaScript disabled. Desktop/mobile screenshots inspected. `git diff --check` passed. Source comparison confirms all 11 explicitly named Photo components and all 23 shot briefs retained, with the existing ascent photo data unchanged.

Verdict: Approve for the requested polish. Remaining photography is intentionally pending the user's uploads. Physical-device and non-Chromium browser checks were not run.
