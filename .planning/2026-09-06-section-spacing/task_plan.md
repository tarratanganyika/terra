# Section spacing audit

Goal: answer the user's question about the section gaps from hero to footer on every page. Read-only audit of application source; no design change requested yet.

- [x] Inspect shared spacing utilities, page-specific styles, and current project state.
- [x] Measure all 12 pages plus 404 at desktop and mobile widths.
- [x] Explain the largest gaps and recommend a consistent spacing rhythm.

Scope: Astro and plain CSS; preserve all existing uncommitted work. Use the interface review skill and planning-with-files for recorded evidence. Limit review to vertical layout and spacing; typography, animation, icons, and performance are outside this question.

Errors: sandbox denied local socket access. Elevated access found no running preview; starting the existing development command.

Browser launch also blocked by sandbox (Chromium sandbox host shutdown Operation not permitted). Rerun with escalation.

## Approved implementation — 2026-09-06

User approved proceeding after clarification: 64–80px desktop / 40–48px mobile are baseline total content gaps, with larger breaks allowed where composition benefits. The 96px chapter token is a choice for this implementation, not a universal maximum. Existing typography, heroes, images, content and interactions stay intact.

Implement in the current workspace: the Astro rebuild is existing uncommitted/untracked work, so a checkout of HEAD would omit the actual application. Preserve that work and record a source snapshot for a focused diff. No commit or deployment requested.

- [ ] Snapshot current source and preserve the original browser audit.
- [ ] Add shared section, half-section, chapter, CTA and footer spacing tokens in `src/styles/global.css`. Keep the existing plain CSS utilities; use explicit half-spacing modifiers where neighboring sections share the allowance.
- [ ] Update `src/pages/index.astro`, all four destination pages, and `src/pages/mt-trekking.astro` to replace local section clamps and split band transitions. Use the chapter token for Ruaha and half-spacing around the West CTA divider.
- [ ] Update About/Culture tinted bands, itinerary rows, FAQ bottom spacing, Contacts/404 endings, and the purpose page to use the shared tokens. Update `src/components/Footer.astro` to 40–48px vertical insets. CTA bottom and page-ending insets are 32–48px.
- [ ] Reuse `measure.mjs` with a separate output directory and 390/768/1440px widths. Inspect representative desktop/mobile screenshots and compare before/after gaps, page heights and overflow. Adjust spacing only where those checks justify it.
- [ ] Run `npm run check`, `npm run build`, and existing browser verification. Record outcomes and final design decisions in findings/progress.

Verification uses existing browser measurements and checks; no implementation-mirroring CSS unit tests for this reversible visual change.
