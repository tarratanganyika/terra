# Site consistency pass

## Objective
Resolve the user's cross-page typography, palette, contrast, labels, CTA, slideshow control, itinerary card, grid, spacing, Coast design/copy, and heading punctuation findings.

## Design
Keep the established Astro/plain CSS system. Use seven typography roles: label 15px, UI/caption 16px, body 20px, lede 24px, subheading/card 32px, section heading 60px, page title 80px (responsive heading clamps). Script words inherit their heading size. Use gold #805900 for text on paper/band, brand gold #c78c00 for fills and accents on slate/images; hover states use the same palette. All dark bands use slate. Eyebrows use 15px/600/.08em. Primary buttons have 12px/20px padding; secondary buttons share dimensions. Underlined links indicate navigation, down arrows indicate in-page targets, right arrows indicate routes. All slideshow controls use a shared Pause/Play pill. Use JourneyCard for all itinerary collections. Align every shell with the header and give top-level editorial sections balanced spacing. Bring Coast hero/script/punctuation into the destination family and shorten existing sourced prose. The user confirmed shortening; the concurrent retirement/restoration decision remains pending.

## Phases
- [x] Inspect existing page/component CSS and capture baseline computed styles.
- [x] Consolidate shared tokens, labels, buttons, layout and dark surfaces.
- [x] Standardize slideshow controls and itinerary cards.
- [x] Normalize published headings and prepare an aligned, shortened Coast draft.
- [ ] Apply the Coast publication choice after the user resolves the concurrent retirement.
- [x] Run Astro check/build and browser checks for hierarchy, contrast, alignment, responsive layout and interactions.
- [x] Review implementation and record independent responsive evidence.
- [x] Deliver verified published-page changes and Coast draft/status. The public Coast decision is pending.

## Constraints
Preserve pre-existing changes in JourneyCard, itinerary content/pages, credits, South and reveal.css. No deployment or git commit requested. Do not add libraries. Scope is reversible local edits, so execute inline without approval gates or implementation delegation. The requesting-code-review skill explicitly requires a read-only reviewer; that review found no material issues.

## Errors
Initial file discovery included nonexistent docs/agents and docs/adr; neither exists and AGENTS.md is empty.

## Concurrent scope change
A separate authorized workspace task switched to three regions and replaced Coast with a redirect. Preserve it. User confirmed shortening Coast copy on 2026-10-02; asked asynchronously whether to keep the retirement or restore an aligned shorter Coast. Independent verification continues.

## Additional errors
- Chromium launch was blocked by sandbox; approved browser script prefix resolves it.
- Concurrent publication changes briefly caused homepage to throw on the retired Zanzibar card; the regional task removed that card.
- First after audit mismeasured fixed header pseudo-element and sibling photograph backgrounds as paper. Added explicit over-media marking and pixel sampling, including script words and span labels.
- Trek chooser selected-state day label inherited light-surface gold on slate; fixed selected-state accent at the button.
