# South motion and responsive polish

## Goal
Bring /destinations/southern-tanzania/ up to the landing, itineraries, trekking and coast motion standard, and fix phone and tablet rough edges. Not the Save the Mountains look (a fade-up on nearly every kicker, paragraph and list item). Leave changes uncommitted; add no dependencies.

## Design
The page is organised around water, so photographs unmask the way water moves. The shared reveal system stays as it is; the page only changes where a mask starts.
- Opening copy enters on load: hero (`.hero-copy`, via the reveal.css import).
- Chapter openers rise once as whole blocks: why you fly, Nyerere, Ruaha title, Udzungwa, Uluguru, Mikumi, Saadani, journeys heading, closing call to action. The intro lede, Ruaha's paragraphs and figures, captions, notes and the facts table hold still.
- Photographs unmask and settle (shared `photo` variant), every one of them. Placeholders stand in for their photographs.
  - Follow the river east: the atlas plate and Nyerere's aerial and waterline strip open left to right. The atlas doesn't settle, so its labels never zoom.
  - Sanje Falls opens top down.
  - Everything else rises (shared default).
- Bare `<img>` photographs gain a `.shot` frame so the settle stays inside rounded corners.
- Controls: link arrows lean the way they lead on fine pointers.

## Tasks
- [x] Baseline: overflow 320–1920px, grid shapes, contact sheets (reduced motion).
- [x] Page changes.
- [x] Verify script, Astro check, build.
- [x] Review screenshots; record evidence.

## File boundaries
- src/pages/destinations/southern-tanzania.astro only. Shared reveal files are read, not changed. Other sessions own north, west, trek and coast.
