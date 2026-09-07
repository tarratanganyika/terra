# Interface polish review

## Goal

Run a read-only, full-mode interface-polish review of the current Terra application across typography, surfaces, animations, icons, and performance.

## Scope and constraints

- Review the current dirty worktree without changing or reverting product code.
- Framework: Next.js 16.2.12 / React 19.2.4.
- Identify the established styling and motion conventions before suggesting changes.
- Read the relevant bundled Next.js documentation before making framework-specific claims.
- Cap findings at 15 and include exact locations, actionable replacements, verification, rejected candidates, and verdict.

## Phases

1. **Setup and project inventory** — complete
2. **Read polish references and relevant Next.js guidance** — complete
3. **Static audit of all active UI source** — complete
4. **Runtime review of responsive and interactive states** — complete
5. **Synthesize findings and verdict** — complete

## Errors encountered

| Error | Attempt | Resolution |
| --- | --- | --- |
| Localhost socket access denied by managed sandbox while probing port 3000 | 1 | Re-run the read-only probe with approved escalation; if no server exists, start the repo-local dev server. |
| Chromium sandbox host failed with `Operation not permitted` | 1 | Re-run the same audit outside the managed sandbox, matching the established project audit workflow. |
| Drawer CTA click timed out at 0.1× playback | 1 | Finished the drawer transition before clicking; this removed instability but exposed a second selector problem. |
| Global `PLAN MY JOURNEY` locator selected the off-screen page CTA rather than the drawer CTA | 2 | Scope the same accessible-name locator to the `Site menu` dialog. |
| Representative image-view batch referenced a missing FAQ-open screenshot | 1 | List actual runtime artifacts and inspect the recorded FAQ state from the report; correct the audit selector only if a fresh visual is required. |
| Mobile top screenshots retained the modal during its 0.1× exit | 1 | Finish the inspected exit transition after triggering close, before capturing the next state. |
| FAQ-open selector assumed an `faq-` ID prefix but the component uses a generated React prefix | 1 | Select the first disclosure semantically within `main` via `aria-expanded` + `aria-controls`. |
| State probe's global `ITINERARIES` role query matched header, inert drawer, and “All itineraries” page CTA | 1 | Treat repeated ambiguity as a harness-design issue: scope every locator to its named surface; header link now resolves within `nav[aria-label="Primary"]` with an exact name. |
| State probe's global `EXPLORE TANZANIA` query matched both hero and next editorial section | 2 | Audited the remaining probe locators; scope this CTA to the first section in `main` and require an exact accessible name. |
| `main section:first` did not resolve the hero CTA within the probe timeout | 3 | After the architecture stop/review, use the component's explicit stable boundary (`data-home-section="hero"`) plus the CTA's destination rather than infer hierarchy from generic section order. |
| Trusted card mouse-up followed the real link and destroyed the probe context | 1 | Preserve the real mouse-down `:active` measurement but prevent only the next click inside the diagnostic page. Product navigation remains unchanged. |
| 0.1× drawer transition left its CTA off-screen when the harness tried to click it | 1 | Root cause confirmed from the 500ms drawer duration becoming 5s. Capture the slowed mid-state, finish current animations deterministically, then interact with the CTA. |
| Six original-resolution screenshots in one viewer call exceeded the useful visual context window | 1 | Limit visual inspection to one or two frames per call and persist observations immediately. |
| Requested `mobile-menu-focus.png`, which the probe does not emit | 1 | Enumerated the actual artifacts and inspected the emitted drawer-close focus state instead. |
| `next start` rejected the project's `output: export` configuration | 1 | Used the established `next dev` path for fresh local browser probes; the production build itself was verified separately. |
