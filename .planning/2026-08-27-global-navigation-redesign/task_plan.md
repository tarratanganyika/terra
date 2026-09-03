# Task Plan: Global navigation redesign

> # ⛔ SUPERSEDED — 2026-08-28, at Phase 5
>
> **Replaced by `.planning/2026-08-27-homepage-nav-redesign/`, Phase 2.**
>
> This plan reached Phase 5 (implementation complete, verification pending) with
> a menu the homepage brief replaces almost entirely: only `ITINERARIES`,
> `ABOUT US` and `CONTACT` survive out of seven items, and the three-member
> *circuit* taxonomy is replaced by a four-member *region* taxonomy under
> `/destinations/`. Finishing this plan's verification would have pinned gates to
> a menu that was about to be rewritten, then pinned them again — see the
> replacement plan's Decision A and findings §4 / §51.
>
> **What was kept.** All of its behavioural work: the state-driven disclosure,
> `aria-expanded` / `aria-controls`, Escape-restores-focus, the drawer's
> second-level panels and focus trap, and the one-row fit measurement. Only
> labels, children and routes changed. `scripts/verify-navigation.mjs` survives
> as the gate for that behaviour, re-pinned to the new taxonomy.
>
> **What was dropped.** `src/content/site.ts`'s circuit menu, `HOME` and
> `GALLERY` as top-level items, and the `Enquire` header CTA label.
>
> Nothing below this banner is current. Do not resume it.

## Goal
Reorder the shared navigation from `src/content/site.ts` and make “Safaris” an
accessible submenu containing Tanzania’s three safari circuits on desktop and
mobile, while preserving the existing site design and interaction patterns.

## Next Step
**None — superseded.** See the banner above.

## Current Phase
**Superseded at Phase 5.**

## Phases

### Phase 1: Requirements & Discovery
- [x] Capture the requested top-level order and Safaris submenu
- [x] Confirm `src/content/site.ts` is the requested source of truth
- [x] Inspect navigation components, routes, tests, and Next.js guidance
- [x] Resolve labels and link destinations with the user
- [x] Document initial findings in findings.md
- **Status:** complete

### Phase 2: Design & Written Specification
- [x] Present 2–3 implementation approaches and recommend one
- [x] Present the interaction/content design for approval
- [x] Write and self-review the approved design specification
- [x] Obtain user review of the written specification
- **Status:** complete

### Phase 3: Implementation Planning
- [x] Create a detailed implementation plan using `writing-plans`
- [x] Obtain approval to execute the plan
- **Status:** complete

### Phase 4: Test-Driven Implementation
- [x] Add or update navigation behavior tests first
- [x] Update the shared navigation content and only the components required
- [x] Preserve keyboard, focus, hover, and mobile submenu behavior
- **Status:** complete

### Phase 5: Verification & Delivery
- [ ] Run targeted navigation verification, lint, and build
- [ ] Inspect desktop and mobile rendering
- [ ] Record final results and deliver the change
- **Status:** in_progress

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Use an isolated plan at `.planning/2026-08-27-global-navigation-redesign/` | The repository already has a large completed legacy plan and unrelated uncommitted work; isolation preserves both. |
| Treat `src/content/site.ts` as the navigation source of truth | The user explicitly identified this file, and both desktop and mobile renderers consume its `header.nav` data. |
| Keep About Us as a dropdown | The user confirmed it should retain its current Terra Tanganyika and FAQs children. |
| Use intended future page URLs | The user confirmed unbuilt destinations should still receive their conventional routes now. |
| Correct visible spelling | “Proceed” confirmed the proposed corrections: Northern Circuit, Itineraries, and Gallery. |
| Approve the focused data-led design | The user said “proceed” after reviewing the proposed menu, interactions, routes, and verification scope. |
| Approve the written specification | The user reviewed the committed spec and said “proceed”. |
| Choose subagent-driven execution | The user selected option 1, explicitly authorizing subagent delegation and review agents. |
| Execute inline in the current workspace | After worktree detection, the user overrode the earlier subagent choice with “continue inline”; no subagents or worktree will be used. |

## Errors Encountered
| Error | Resolution |
|-------|------------|
| New design spec did not appear in `git status` | `.gitignore` intentionally ignores `docs/*`; stage this single approved spec with `git add -f`, matching the existing tracked spec pattern. |
| `git add` could not create `.git/index.lock` in the sandbox | Re-ran the already approved, path-scoped staging command with managed escalation. |
| Staged whitespace check found the Markdown date's hard-break spaces | Replaced the trailing-space line break with a blank line and re-run the staged check. |
| Plan self-review shell command ended on unescaped Markdown backticks | The fence-count expression was inside shell double quotes; re-run it with single-quoted JavaScript so backticks are data, not command substitution. |
| Sandboxed Next build panicked while its CSS worker tried to bind a local port | Re-ran `npm run build` with managed escalation; it compiled and exported all 9 static routes successfully. |
| Combined progress patch used context from the wrong planning file | Split the update into file-specific patches with exact local anchors. |
| Multi-file Task 2 checkpoint patch contained an empty hunk header | Re-issued smaller patches without a context-free hunk. |
| Focused browser gate appeared to hang with no output | Recovered the buffered trace: the first run correctly rejected a stale export; after rebuilding, a mobile loop variable and an unbounded focus diagnostic caused the next failure/noisy output. Corrected both and the gate passed 24/24. |
| Phase 5 rejected approved future navigation URLs as absent from the historical extraction | Added the shared `site.ts` nav paths as the second explicit allow-list; Phase 5 passed 56/56. |
| Phase 10 sampled only six of seven top-level labels | Instrumentation showed Safaris was omitted because the photography probe ignored buttons, while the banner h1 falsely matched About Us. Added visible buttons to the shared pixel probe and scoped nav runs to the header; Phase 10 passed 69/69. |
| Phase 14 treated approved unbuilt nav routes as shipped pages | Derived future nav paths from `site.ts` and folded them into its explicit 404 pins; Phase 14 passed 22/22. |
