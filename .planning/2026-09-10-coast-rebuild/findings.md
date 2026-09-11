# Findings

- AGENTS.md is empty. Working tree contains substantial user edits, including all three reference destination rebuilds. Work in place; no commits or broad refactoring.
- Astro 6, plain CSS with Bodoni Moda, Sacramento and Open Sans. Shared neutral/gold palette. Photo generates responsive WebP assets.
- Current coast has ~150 lines, three image briefs, generic offer cards and no atlas or chapter navigation. It omits the existing published coast itinerary catalogue.
- User's coast brief asks for Stone Town, independent Pemba/Mafia character, Kilwa architecture/history, mainland relevance and geographically honest orientation.
- Available coast sources: mafia-island-aerial.jpg, mafia-beach.jpg, zanzibar-beach.jpg. Prior north polish records the user's intention to supply missing imagery later. Preserve explicit photo briefs rather than invent photography or mislabel other places.
- Existing journeys: 7 published coast itineraries, including Zanzibar stays, Kilwa and mainland heritage. Recommend varied routes using shared data rather than fictional offers.

## Source ledger
- UNESCO Stone Town: https://whc.unesco.org/en/list/173/ — Swahili foundations, coral rag/lime, 18th/19th century urban fabric, Indian Ocean exchange, slave-trade history.
- UNESCO Kilwa/Songo Mnara: https://whc.unesco.org/en/list/144/ — island locations, 13th–16th century trading connections, Great Mosque/Husuni Kubwa, coral and lime mortar. Keep source-derived copy under 200 words per source.
- Tanzania Marine Parks: https://www.marineparks.go.tz/parks/mafia-island — authoritative marine park reference (further read pending).

## Design
Tight Stone Town columns and tall architecture; quiet Pemba landscape/forest; dark Mafia marine spread; open Kilwa architecture with short historic chronology; mainland documentary rows; a useful seasonal table. Keep photographs' blue out of UI tokens. Native anchors and details remain useful without JavaScript.

## Completed source review
- Detailed primary-source ledger is in `source-research.md`. Independent review confirms major atlas coordinates and scale. Natural Earth does not resolve tiny Kilwa Kisiwani separately: keep the correct offshore marker and label the coastline as simplified.
- Removed unsupported Persia reference; replaced broken history references with National Archives, AKDN conservation and Tanzania Embassy links. Preserve distinct 1873 market closure / 1897 abolition milestones.
- Whale-shark surface sightings commonly concentrate October–February, with variable timing and year-round residency. Kilindoni trips are distinct from Chole Bay habitats. Sea Sense confirms operator briefing / encounter code: https://seasense.or.tz/sea-sense-projects/whale-shark-conservation .
- The prior ZanzibarHistory component inherited script emphasis and warm placeholders, conflicting with the coast brief. Page-local overrides now use serif italic emphasis and neutral photography briefs.

## Visual review
- Desktop hero and Stone Town composition preserve clear editorial hierarchy and varied image ratios. Photography remains the main intentional visual limitation.
- Inspection confirmed no overflow after the hero width correction at 768/1440/390.
- Mobile map’s vertical mainland label collided with Dar es Salaam; changed to a small two-line label in clear inland space. Mobile seasonal comparison was cramped in three columns: it now reads by period with full-width regional notes, retaining table roles and headers for assistive technology.
- Reviewed close-ups of desktop Kilwa and Mafia plus tablet Pemba. Typography stays within the shared system, column measures remain readable, and the dark marine section separates the island landscape from Kilwa’s open architectural section.
