# Itineraries motion and responsive polish

## Goal
Bring the catalogue (/itineraries/) and every journey page up to the landing page's motion standard. Fix phone and tablet rough edges and keep reading areas calm. Leave changes uncommitted; add no dependencies.

## Design
Motion follows the type of content, not one fade-up on everything. Save the Mountains puts a fade-up on nearly every kicker, paragraph and list item; don't repeat that here.
- Opening copy enters on load: the catalogue hero (existing `.hero-copy`) and the journey heading (new `data-enter` hook in reveal.css).
- Photographs unmask and settle: shortcut tiles and journey-card photos. Card frames and titles stay still so the grid stays readable. Rows stagger left to right (stagger cap raised to six steps).
- Text rises once as whole units: section headings, journey sections, summary card, closing call to action. Never per line or per list item.
- Controls: a gold rule draws under the chosen region; the phone filter sheet rises from the bottom edge (and leaves that way where the browser keeps closing dialogs on top); day-by-day entries open at their own height; link arrows nudge on fine-pointer hover.
- Journeys shown by a filter or "Show more" unmask when they first appear: reveal.ts leaves unrendered targets pending.
- The photo settle becomes a CSS animation, so components keep their own hover transitions.

Responsive:
- The region strip runs edge to edge up to 1000px.
- Section headings stack up to 1000px.
- The phone plan dock hides while the hero actions show and from the closing call to action onwards.
- Day titles balance and keep numeric ranges whole.

## Tasks
- [x] Baseline screenshots and overflow checks (320–1920px; catalogue and day, hour and prose journeys). No overflow; dock overlaps hero/closing buttons; tablet tabs clipped short of the screen edge.
- [x] Shared reveal extensions and drawer token.
- [x] Catalogue, card and journey page changes.
- [x] Browser verification, Astro check, production build.
- [x] Review screenshots; record evidence.

## File boundaries
- src/styles/reveal.css, src/scripts/reveal.ts: shared reveal system (also used by home and Save the Mountains).
- src/styles/global.css: `--ease-drawer` token only.
- src/components/JourneyCard.astro, src/pages/itineraries/index.astro, src/pages/itineraries/[slug].astro.
