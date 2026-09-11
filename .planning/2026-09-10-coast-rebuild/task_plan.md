# Coast destination rebuild

## Goal and design
Rebuild `/destinations/coast-and-islands/` to the editorial depth and polish of the current north, west and south. Follow `islands and the coast.md`: an inhabited, ocean-facing Tanzania with Swahili history, architecture, marine ecology and practical travel choices. Existing design system and the user's request authorize implementation in place; preserve unrelated work and leave changes uncommitted.

## Approach
Use the existing Astro layout, Photo and JourneyCard components and plain scoped CSS. An editorial atlas with geographically positioned destinations introduces the coast. A compact chapter rail leads through Unguja/Stone Town, Pemba, Mafia, Kilwa and the mainland. Each chapter gets its own composition. Finish with seasonal guidance, real published journeys and the shared enquiry flow.

Considered: a minor expansion would leave the current shallow structure; equal destination cards would contradict the supplied brief. Chosen: a full editorial rebuild with native accessible navigation, photographic briefs where real assets are unavailable, and no new dependencies.

## Tasks
- [x] Read current destination pages, source brief, asset inventory and prior planning context.
- [x] Verify geography, history and ecology with authoritative sources; record references.
- [x] Build orientation, practical comparison and chapter navigation.
- [x] Write and compose five destination chapters, seasonal guidance and real journey links.
- [x] Run Astro check, production build and focused browser verification across phone/tablet/desktop, keyboard, no-JS and reduced motion.
- [x] Inspect screenshots, fix issues and document remaining photography needs.

## File boundaries
- `src/pages/destinations/coast-and-islands.astro`: page composition, copy, scoped layout.
- `src/components/CoastAtlas.astro`: geographic orientation SVG and accessible links.
- `src/components/ZanzibarHistory.astro`: recovered history chapter, source corrections and reading links.
- `src/content/coast-geography.ts`: recovered Natural Earth coastline data.
- `src/components/PlaceRail.astro`: small reusable native-anchor rail with scroll state, if existing logic warrants extraction; otherwise keep page local.
- `.planning/2026-09-10-coast-rebuild/`: findings, screenshots, verification evidence.

## Verification
Use existing scripts as patterns; a focused Playwright browser audit checks anchor visibility under sticky navigation, active chapter, image loading, overflow at 320/390/768/1440/1800, journey destinations and enquiry focus restoration. Do not introduce unit tests for static copy or styles. Build and typecheck the whole project once implementation is complete.

## Errors
Initial discovery assumed images under public; canonical sources are under src/assets/images. Some combined terminal output was truncated; subsequent reads narrowed.
Continuation: local HTTP sandbox denied sockets; approved retry confirmed preview absent. Started dev server. A read assumed `BaseLayout.astro` / `EnquiryModal.astro`; actual shared components are `SiteLayout.astro` / `Enquiry.astro`.
Browser: Chromium sandbox launch blocked; approved external run succeeded. Initial tablet overflow fixed by explicit hero placeholder width. Screenshot selector narrowed to the first mainland row. Resize assertion corrected after coordinate tracing proved it required the previous chapter despite reflow changing the visible chapter. Final audit passed.

## Completion
All implementation and verification tasks complete. Check: 36 files, no errors/warnings/hints. Production build: 103 pages. Browser audit: 320/390/768/1440/1800, no overflow/broken images/missing anchors/runtime or HTTP errors; native keyboard and pointer navigation, active rail, resize, normal/reduced motion, no-JS and enquiry restoration passed. Independent review approved the final followups. See `progress.md`, `browser/report.json`, build/check logs and `photography.md` for evidence and the nine intentional documentary-photo slots. Changes remain uncommitted in the existing checkout.
