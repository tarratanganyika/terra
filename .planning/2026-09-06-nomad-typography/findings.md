# Findings

- The supplied Nomad screenshot pairs prominent serif headings with clear sans-serif body text and generous leading.
- Shared Astro CSS currently uses 16px body / 20px lede, with a 15px mobile body override.
- About, culture, itineraries, FAQs, contact and purpose pages retain local 12–14px paragraph styles (and 9–11px supporting text).
- Header has eight compact navigation labels and changes to the drawer below 1241px; check fit after enlargement.
- Root AGENTS.md is empty. The workspace contains extensive uncommitted Astro migration work; all changes must be incremental.

- The initial 60-case audit (360, 390, 768, 1241, 1440px wide) passed for horizontal overflow, header overlap and body sizes.
- Short-screen checks reproduced hero clipping: home at 360×640 had 553.84px copy in a 537.59px hero; trekking had 492.94px copy in 448px. Both used fixed height with overflow hidden. A browser-only grid/min-height experiment made each hero exactly contain its copy. Applied that content-sized pattern to all six photo heroes, retaining their former heights as minimums.
