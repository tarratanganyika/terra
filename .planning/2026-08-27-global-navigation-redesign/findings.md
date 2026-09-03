# Findings & Decisions

## Requirements
- Top-level order requested: Home; Safaris; Itineraries; Enhancing Lives;
  Gallery; About Us; Contact.
- Hovering “Safaris” on desktop must reveal Southern Circuit, Western Circuit,
  and Northern Circuit.
- The user explicitly identified `src/content/site.ts` as the content path.
- Existing design language should be preserved unless the approved design calls
  for a focused navigation adjustment.
- About Us must remain a dropdown containing Terra Tanganyika and FAQs.
- Unbuilt destinations should use their intended future-facing URLs now rather
  than being rendered as inert labels or redirected to unrelated existing pages.
- Visible spelling will be normalized to Northern Circuit, Itineraries, and
  Gallery; the user told us to proceed after that proposed cleanup.

## Research Findings
- `src/content/site.ts` is currently untracked and already has a partially
  modified `header.nav` array.
- Both `SiteHeader` and `NavDrawer` consume `HeaderContent.nav`; one content edit
  can drive desktop and mobile navigation.
- The current array has visible spelling problems (`NOTHERN`, `ITINERAIES`) and
  an incorrect Western Circuit destination pointing to `/northern-circuit/`.
- `ABOUT US` already has nested children (`Terra Tanganyika`, `FAQ’s`), proving
  the data type and both renderers support more than one dropdown parent.
- The working tree contains many pre-existing modified and untracked files;
  edits must stay tightly scoped and must not overwrite unrelated work.
- `SiteHeader` already implements a state-driven accessible disclosure: pointer
  hover opens it, pointer leave closes it, click/Enter toggles it, Escape closes
  and restores focus, and focus remains usable inside the submenu.
- `NavDrawer` renders every parent’s children in its existing sliding second
  panel, so the Safaris children will work on mobile without hover.
- Current app routes are `/`, `/cultural/`, `/faqs/`, and
  `/terra-tanganyika/`, plus internal gallery routes `/components/` and
  `/foundation/`. Circuit, itinerary index, enhancing-lives, gallery, and
  contact pages do not yet exist in `src/app`.
- The requested navigation would reduce the current desktop list from eight
  top-level items to seven while moving the three circuit links under Safaris.
- The current data comments still describe the old 11-item Elementor menu and
  only one parent; they will need updating with the data to avoid stale docs.
- The bundled Next.js 16 guide identifies `next/link` as the primary internal
  navigation element because it enables prefetching and client-side transitions;
  the existing chrome still uses native anchors. Converting every chrome link is
  broader than the requested content change and should only be included if the
  approved approach explicitly calls for it.
- `scripts/verify-phase10.mjs` assumes there is exactly one desktop disclosure:
  it selects the first `header nav button[aria-expanded]`, derives the expected
  children from the old extraction, and later clicks `ABOUT US` in the drawer.
  Adding Safaris before About Us will invalidate those selectors/expectations
  even when the UI is correct, so tests must become parent-specific.
- FAQ verification already calls out header/drawer disclosures in its count.
  The expected chrome disclosure count will increase when Safaris becomes a
  second parent in both renderings, so that assertion needs review.
- `scripts/lib/load-content.mjs` already transpiles and imports `site.ts`; a new
  navigation gate can compare the real `header.nav` value without parsing source
  text or adding runtime dependencies.
- The shared photography contrast probe originally sampled anchors but not
  buttons. With two dropdown parents, this omitted both disclosure labels; an
  unscoped text match then let the About-page banner h1 masquerade as the About
  Us nav item. Sampling buttons and requiring `run.inHeader` closes both gaps.
- Historical link audits need two explicit sources: extracted destinations for
  fidelity and `site.ts` destinations for the user's approved future routes.
  Future nav leaves remain deliberately pinned to 404 until their pages land.
- Affected legacy gates are narrower than the initial search suggested:
  `verify-phase7.mjs` compares the shared nav byte-for-byte to the superseded
  WordPress menu; `verify-phase5.mjs` and `verify-phase10.mjs` inspect the first
  drawer disclosure even after clicking About Us; `verify-phase10.mjs` also
  targets the first desktop disclosure and filters contrast runs using the old
  top-level labels. These must be updated deliberately.
- `verify-phase3.mjs` clicks About Us by name and then discovers any visible
  second-level panel, so its behavior remains valid with two parents. Its
  comments and item-count wording are stale but not functionally coupled.
- `verify-phase4.mjs` and `verify-phase9.mjs` carry old nav labels only to model
  historical extraction text. Those constants should remain unchanged; editing
  them would falsify the archived source rather than verify the new navigation.
- `verify-phase12.mjs` finds the FAQ child by destination but explicitly requires
  the old `FAQ’s` label. The approved design uses `FAQs`, so that intentional
  copy correction and the now-stale comments in `src/content/faqs.ts` and
  `src/app/faqs/page.tsx` must be updated. `verify-phase14.mjs` scopes FAQ
  identity to `h3` disclosures; its pass condition is unaffected, though its
  explanatory chrome count becomes stale.
- The implementation can use one new focused gate for the approved menu and
  both parent interactions, while making surgical compatibility updates to the
  old phase gates that would otherwise fail for obsolete selector assumptions.

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| Use the existing `NavItem.children` shape for Safaris | It already powers accessible desktop and drawer submenus, avoiding a new data model. |
| Keep the existing state-driven desktop dropdown | It satisfies hover behavior without sacrificing keyboard and screen-reader accuracy. |
| Keep About Us nested | Explicitly confirmed by the user. |
| Use conventional destination paths | Explicitly confirmed by the user; navigation can be ready before each page is implemented. |
| Correct spelling in all visible labels | Prevents the current `NOTHERN` / `ITINERAIES` defects from shipping in the redesigned menu. |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| `docs/*` is ignored, so the new design spec was invisible to normal staging | Force-add only the specific spec path; do not alter `.gitignore` or stage unrelated docs. |

## Resources
- `src/content/site.ts`
- `src/components/SiteHeader.tsx`
- `src/components/NavDrawer.tsx`
- `src/types/content.ts`
- Existing navigation checks in `scripts/verify-phase10.mjs`
- `scripts/lib/load-content.mjs`
- `scripts/verify-phase5.mjs`
- `scripts/verify-phase7.mjs`
- `scripts/verify-phase10.mjs`
- `scripts/verify-phase12.mjs`
- `src/content/faqs.ts`
- `src/app/faqs/page.tsx`
- `docs/superpowers/specs/2026-08-27-global-navigation-redesign-design.md`
