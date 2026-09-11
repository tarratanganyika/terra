# Findings

- Astro with plain component CSS and shared motion tokens. AGENTS.md is empty.
- Existing uncommitted work spans most pages, shared reveal scripts and homepage playback. Preserve it.
- The current drawer has no entrance/exit motion, a 40px menu target, and independent scrolling only in its link list. Contact/CTA can consume most of a short viewport.
- Desktop primary navigation starts at 1241px; inspect its intrinsic fit with seven labels and branding.
- Existing landing verification already covers reveals, autoplay, reduced motion, no-JS and filtering.

## Verified implementation

- Fourteen viewport checks (320, 360, 390, 600, 700, 768, 844 landscape, 900, 1024, 1240, 1241, 1440, 1800, 2560) show no horizontal overflow, correct logo aspect ratio, unobstructed header controls, and completed photo reveals.
- Landscape now shows six complete links in the 844×390 screenshot, with remaining navigation and contacts available in the same scroll area. Close remains visible.
- Menu CSS transitions were checked at 10% speed in both directions. Escape interrupts the exit, backdrop press closes it, empty internal space does not, keyboard opens immediately and resizing to desktop releases scroll lock.
- Native dialog allows focus through browser chrome; verified it does not reach background controls.
- Reduced motion exposes the page and opens/closes the menu immediately. Nested itinerary pages identify Itineraries in navigation.
- Inspected phone/desktop hero, mosaic, regions and experience screenshots. Kept the existing photography, palette and script/display typography; no new visual system or animation dependency.

## Deliberately omitted

- No stagger on repeated menu opening: moving the drawer itself provides enough spatial context.
- No scroll-linked parallax: native scrolling and the existing controlled photography crossfades remain.
- No global style or reveal-system refactor: only the targeted active-photo readiness correction in the shared helper.
