# Progress: Escapora restyle

## 2026-12-01
- Committed catalogue rebuild first (8cb594f).
- Measured Escapora with headless Playwright (tokens, section order) -> findings.md.
- Poppins 300-600 self-hosted; Bodoni/Sacramento/Open Sans removed.
- global.css rewritten to Escapora system; header transparent on hero; footer night-rider; enquiry underline fields.
- JourneyCard -> package card (days/nights, title, ticked parks, pill). New Reach component (WhatsApp line).
- Homepage rebuilt in Escapora order; Manifesto component replaced by "Tanzania is beyond" park cards.
- Inner pages: centred heads, 10px cards, sentence-case labels, one H2 size.

## Checks
| Check | Result |
|-------|--------|
| astro check | 0 errors, 0 warnings |
| astro build | OK, 34 pages |
| npm run verify | OK: 34 pages, 182 redirects, 8 journeys, 17 parks |
| verify-site-consistency (all routes, 1440/390/320) | Only remaining: screen-reader month labels in season cells (pre-existing, invisible text) |
| verify-site-consistency (/, /itineraries/, journey) | 0 failures, 1267 contrast runs |
| Interactions (playback, enquiry, menu, journey preselect, email draft) | PASS |

## 2026-12-01 — Ship
- Re-ran gates: astro check 0 errors, build 34 pages, verify OK.
- Committed restyle on terra-asilia-redesign, pushed, merged into main via PR (same flow as #6–#8).
- Catalogue PDFs (~12 MB each) left untracked: supplied originals, not app source.
