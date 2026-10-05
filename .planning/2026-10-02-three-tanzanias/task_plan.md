# Three Tanzanias

## Goal and design
Use Northern Tanzania, Southern Tanzania and Western Tanzania consistently on every region surface. Remove Coast & Islands as a destination and catalogue region; retain safari journeys that include island stays. Change Four Tanzanias to Three Tanzanias. Keep the current regional itinerary counts honest. Reuse a shared region definition for navigation, footer, filters and enquiry options. Preserve unrelated workspace changes and stable itinerary slugs. Redirect the retired coastal destination to the homepage region section.

## Plan
- [x] Inspect navigation, homepage, destinations, catalogue, detail pages and enquiry forms.
- [x] Verify the current region inconsistency with content regression checks.
- [x] Centralize names and remove the fourth destination from site choices and publication.
- [x] Update destination headings, links, itinerary titles and homepage filtering.
- [x] Run content checks, Astro check/build and desktop/mobile interaction checks.
- [x] Review changes and record results. Leave local edits uncommitted.

## Constraints
Existing workspace edits cover styling and itinerary timing; preserve them. Coastal source records and imagery remain archived so previous content edits are retained. No new trips, deployment or commits requested.

## Verification
- Four region content checks and seven existing itinerary-guidance checks pass.
- Astro check: 0 errors, 0 warnings, 0 hints.
- Production build: 97 pages.
- Browser checks pass at 1440, 390 and 320 pixels: names, homepage filters and catalogue links, tab counts, invalid legacy region fallback, enquiry values and draft text, regional page titles and links, coast redirect and mobile menu. No browser errors or horizontal page overflow.
- Generated HTML audit: 97 pages contain no old region labels; 92 distinct internal link targets resolve.
- git diff --check passes. Edits remain local and uncommitted.
