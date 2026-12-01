# Design: Retransform the site around the catalogue

Date: 2026-12-01 · Branch: `terra-asilia-redesign` · Source: `Terra_Tanganyika_Safari_Catalogue_EN.pdf` (English) and `…_Final.pdf` (Italian edition of the same 80 pages). Extracted English text: `catalogue-en.txt` in this folder.

## Intent and why
The catalogue is what Terra Tanganyika actually sells. The website currently sells something else: ~90 itineraries organised by region. The user wants the whole site to share the catalogue's **vision** (their word for "language"), in **English**.

The vision, in the catalogue's own words:
- "Undiscovered Tanzania **and** Classic — safari meets sea."
- "Our journeys … dream them, live them, remember them."
- Journeys for travellers who are "curious to go beyond the standard". The Tanzania of "Africa fever", authentic and unspoilt, where you "go out and meet nature or sit back and wait for nature to come to you".
- Two collections:
  - **Undiscovered Tanzania**: the Deep West and the South-East, little-known parks as an alternative to the north.
  - **Tanzania Classic**: the famous northern parks and Zanzibar.

## Goals
1. The site sells the 8 catalogue journeys and nothing else, grouped in the catalogue's two collections.
2. Every page reads as part of one story: the catalogue's names, nicknames ("Jurassic Park", "Africa fever", "Garden of God", "the Jewel", "the Dream"), facts and tone.
3. Catalogue content that helps a traveller decide gets a home: park profiles, lodges, the season chart, practical information.
4. No dead links. Every removed URL redirects to the closest page that still exists.

## Non-goals
- No Italian version. The site is English only.
- No visual rebrand. The site keeps its current design system: Bodoni / Open Sans / Sacramento, the paper background, gold accent, photography and the reveal motion system.
- No prices, booking engine or new enquiry flow. Enquiries keep using the existing `Enquiry` component.
- No "travel notes" pages (the blank pages in the brochure).

## Anti-goals (a failure even if it works)
- **A brochure pasted onto the web.** Circle crops, hand-lettered banners and colour slabs everywhere.
- **Invented facts.** Copy is edited for the web from the catalogue text, never extended with claims it doesn't make.
- **Leftover pages that tell the old story.** Regions, other itineraries, Kilimanjaro climbs.
- Breaking the standing rules in memory:
  - no divider lines (map scale bars are the only exception);
  - motion that varies by content through the shared reveal system, never generic.

## Approaches considered
| | Approach | Trade-off | Verdict |
|---|---|---|---|
| **A** | The catalogue's structure and content, in the site's current design. Collection colours appear only as small accents. | Biggest content change. Keeps the premium look and the existing design and motion work. | **Chosen.** The user defined "language" as vision, not look. |
| B | A, plus the brochure's visuals: hand-lettered headings, circular crops, coloured title banners. | Exact match to print, but replaces most of the current design and reads like a brochure. | Rejected. |
| C | Keep the regions and the 90 itineraries, and rewrite the copy in catalogue voice. | Least work, but the structure still sells what the user doesn't sell. | Rejected. It contradicts "the catalogue reflects what I actually sell". |

## Information architecture
```
/                          Home
/itineraries/              The two collections (replaces the filterable catalogue)
/itineraries/<slug>/       8 journey pages
/parks/                    Park index, grouped by collection
/parks/<slug>/             17 park profiles
/when-to-go/               Climate text + park-by-month season chart
/travel-information/       Technical + useful information (replaces /faqs/)
/terra-tanganyika/         Our story (rewritten; absorbs Travel With Purpose as a section)
/contacts/                 Unchanged apart from copy
/photo-credits/            Pruned to images still in use
/404                       Unchanged
```
Primary nav: **Itineraries · Parks · When to go · Travel information · Our story**, plus the existing enquire action.

### Journeys (slugs are the builder's to finalise; titles from the catalogue)
| # | Collection | Title | Nickname line | Length |
|---|---|---|---|---|
| 1 | Undiscovered | Rubondo Island, Lake Victoria and Burigi-Chato | "Jurassic Park", Fishing and … Safari | 11 days / 8 nights |
| 2 | Undiscovered | Katavi and Gombe | "Africa fever" and … the Chimpanzee | 14 / 11 |
| 3 | Undiscovered | Ruaha and Kitulo | The "Unspoilt Land" and … the "Garden of God" | 11 / 8 |
| 4 | Undiscovered | Mikumi, Udzungwa and Saadani | "Big Five", Waterfalls and … the Sea | 11 / 8 |
| 5 | Undiscovered | Selous and … Mafia Island | "Wild World" and … the Sea | 14 / 11 |
| 6 | Classic | Kilimanjaro, Lake Manyara, Ngorongoro and … the Serengeti | The "Roof of Africa", the "Jewel", the Crater … and the Legend | 13 / 10 |
| 7 | Classic | Zanzibar and Saadani National Park | The "Dream" and … the "Sanctuary" | 11 / 9 |
| 8 | Classic | Lake Manyara, Ngorongoro, Serengeti and … Zanzibar | The "Jewel", the Crater, the Legend and … the "Dream" | 14 / 12 |

**Journey page layout:** cover photo, title and nickname line, length, and a short intro. Then the day-by-day programme, which is the catalogue's day headings and text. Then "Parks on this journey" (cards linking to `/parks/…`) and "Where you stay" (the lodges, each with its catalogue description and photo). End with enquire.

### Parks (17)
Lake Victoria, Rubondo Island NP, Burigi-Chato NP, Gombe Stream NP, Katavi NP, Ruaha NP, Kitulo Plateau NP, Udzungwa Mountains NP, Mikumi NP, Saadani NP, Selous Game Reserve, Mafia Island Marine Park, Lake Manyara NP, Ngorongoro Conservation Area, Serengeti NP, Kilimanjaro NP, Zanzibar Island.

**Park page layout:** catalogue profile text, a 12-month season strip from the chart, "Journeys that visit", and photos from the library.

### Lodges (16, shown on journey pages, not their own pages)
Ramada Encore (Dar es Salaam), Rubondo Island Camp, Kigoma Hilltop Hotel, Mbali Mbali Gombe Lodge, Mbali Mbali Katavi Lodge, Ruaha River Lodge, Utengule Coffee Lodge, Vuma Hills Tented Camp, Saadani Safari Lodge, Rufiji River Camp, Kinasi Lodge, Arusha Serena, Lake Manyara Serena, Ngorongoro Sopa, Serengeti Sopa, Kichanga Lodge.

Seasonal closures stay visible where the catalogue states them: Rubondo Island Camp and Kinasi Lodge are closed 1 April – 31 May.

### Home
1. **Hero:** "Undiscovered Tanzania and Classic", with "safari meets sea" and the tagline. The current slideshow mechanics stay; slides are re-chosen from catalogue places.
2. **Who we are:** founded 2014; "beyond the standard".
3. **The two collections:** each with its intro and its journey cards.
4. **Why Tanzania:** the catalogue's p2 list, condensed.
5. **When to go:** teaser linking to `/when-to-go/`.
6. **Enquire.**

The Manifesto slideshow keeps its component but swaps out Mahale and Natron, which aren't in the catalogue, for catalogue places.

### Collection colours
- Undiscovered = the catalogue's blue. Classic = the catalogue's orange.
- Used only as small accents: the collection label, a marker on cards, and the season-chart key.
- Tuned to pass contrast via `scripts/verify-contrast.mjs`.

## Content model
New typed data files in `src/content/`, each written once and referenced by slug:
- `journeys.ts`: slug, collection, title, nickname, days/nights, intro, cover image, `days[]` ({label: "Day 3", places, text}), `parks[]` (park slugs), `lodges[]` (lodge slugs).
- `parks.ts`: slug, name, collection(s), profile paragraphs, images, season row (12 values: best/good/rain).
- `lodges.ts`: slug, name, place, stars (where the catalogue gives them), description, image, closure note.
- `travel-info.ts`: sections from catalogue pp. 73–75.
- Season values come from the p3 table: render the page and sample each cell's colour (green = best, yellow/orange = good/shoulder, red-orange = rains; confirm against the legend icons). The chart lists 20 rows incl. Tarangire, which has no profile — it appears in `/when-to-go/` but unlinked.
- Dar es Salaam and Kigoma city blurbs (catalogue pp. 11, 21) stay inside the relevant day entries, not as parks.

The day-by-day and profiles are transcribed from `catalogue-en.txt` and lightly edited for web English: fix translation stiffness and keep every fact.

## Removed (each gets a redirect in `public/_redirects`, Cloudflare Workers static assets)
| Old | → New |
|---|---|
| `/destinations/northern-tanzania/` | `/itineraries/#classic` |
| `/destinations/southern-tanzania/` | `/itineraries/<ruaha-kitulo>/` |
| `/destinations/western-tanzania/` | `/itineraries/<katavi-gombe>/` |
| `/destinations/coast-and-islands/` | `/itineraries/<zanzibar-saadani>/` |
| `/mt-trekking/` | `/parks/kilimanjaro/` |
| `/cultural/` | `/terra-tanganyika/` |
| `/faqs/` | `/travel-information/` |
| `/travel-with-purpose/save-the-mountains/` | `/terra-tanganyika/#purpose` |
| each of the ~90 old `/itineraries/<slug>/` | closest catalogue journey by region, else `/itineraries/` (generated from the old data before deletion) |

Code that goes with them:
- `programmes.ts`, `northern/southern/western/coast/across.ts`, `trekking.ts`, `coast-geography.ts`, `faqs.ts`
- `CoastAtlas`, `ZanzibarHistory`, `PlaceRail` (unless reused), `journey-finder.ts`
- `scripts/build-itineraries.mjs` and the page-specific `verify-*.mjs` scripts (regions, southern-circuit, trek-chooser, itinerary-guidance)
- the `itineraries:data` npm script
- README sections describing the old structure

Images no longer used are deleted, along with their `credits.ts` rows.

## Constraints
- Astro 6 static build on Cloudflare Workers; `trailingSlash: 'always'`; the sitemap integration's filter needs updating.
- Images go through `Photo` from `src/assets/images/`. Catalogue photos are mostly small (151 of 163 under 600 px), so:
  - big imagery comes from the library;
  - catalogue photos are only for lodges and for places the library lacks (Rubondo, Burigi-Chato), shown small.
  - Lodge/catalogue images go in `src/assets/images/lodges/` and `…/catalogue/`.
  - Anything still missing uses the README's `class="placeholder"` "image needed · …" convention.
- Structured data: keep the home `TravelAgency`; journey pages get `TouristTrip`.
- Port 3000 may be serving another session's preview. Rebuild before browser checks.

## Builder's calls (decided here, can be overridden)
- **Kilimanjaro climbs and cultural visits are removed**, following "the catalogue reflects what I actually sell" and "the whole site speaks the same language". Kilimanjaro survives as the catalogue's park and Classic journey 6; Maasai village visits survive inside journey days where the catalogue has them.
- **Catalogue claims are kept as claims** (e.g. "most stable and safe country on the African continent") — they are the user's own published copy.
- **Selous naming:** "Selous Game Reserve (Nyerere National Park)", because the catalogue says Selous and the official name of its northern part is now Nyerere.
- **Travel With Purpose** becomes a short `#purpose` section of Our story. The long page is removed.
- **"iCREATOURS"** in the technical information becomes "we" / Terra Tanganyika.
- **Collections** live as two chapters of `/itineraries/` with anchors `#undiscovered` and `#classic`, not separate pages.
- **The catalogue's illustrated map (p4)** is used on `/parks/` only if it extracts at a usable resolution; otherwise it's left out.

## Resolved (user said "proceed" to the proposed defaults, 2026-12-01)
1. Italy-specific content is neutralised for international English readers: first day = "Arrival in Dar es Salaam" (or Kilimanjaro/Zanzibar per journey), last day = "Departure"; flights = "international flight to …"; no weekday names; guide line = "with a professional local guide" (no language claim — the user did not state one); visa/time-zone/comms lines rewritten without Italy references; viaggiaresicuri.it dropped.
2. Exchange rate dropped; other practical facts kept as written in the catalogue.
3. Design approved as written.
