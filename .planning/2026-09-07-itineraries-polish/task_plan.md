# Itineraries polish and eight homepage journeys

## Goal
Polish the itinerary catalogue and replace six enquiry-only homepage cards with eight linked, published journeys.

## Approach
Preserve Astro, plain CSS, the editorial typography, existing photography and homepage carousel. Use canonical itinerary records for homepage titles, summaries, durations and links. Improve catalogue hierarchy with compact image shortcuts, region counts, clearer controls and consistent card footers. Support regional URLs and link itinerary breadcrumbs back to their regional collection.

## Tasks
- [x] Inspect existing pages, data, prior plan and current changes.
- [x] Capture browser baseline and confirm navigation/filter gaps.
- [x] Select eight published journeys and wire homepage navigation.
- [x] Polish catalogue, shared cards, filters and regional links.
- [x] Run Astro check/build and browser checks at desktop, tablet and phone widths.

## Final status
Complete. Eight linked homepage itineraries and catalogue polish verified at 1440, 768 and 390px. Astro check: 0 diagnostics. Production build: 103 pages. Browser report: 0 failures, including URL-selected region visibility. Changes left uncommitted.

## Decisions
- Existing work is uncommitted and must be preserved; make changes in place without committing.
- User asked whether cards should open individual itineraries or regional collections; default to individual itineraries if no reply, with separate contextual regional links.
- Avoid duplicated journey facts and photographs that misrepresent destinations.

## Errors
- Sandbox prevented a local preview socket; escalated read-only preview access succeeded.
- Sandbox prevented Chromium startup; escalated local browser checks succeeded.
- First browser pass stalled decoding lazy images outside the carousel viewport, then HMR navigation interrupted it during CSS edits. Corrected screenshot loading to scroll each image into view; fresh pass completed successfully.
- Review found URL-selected mobile region tabs could be offscreen. Added horizontal scroll-to-selection without moving the page vertically.
