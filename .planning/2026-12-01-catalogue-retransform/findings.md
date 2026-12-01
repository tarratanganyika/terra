# Findings: Catalogue Retransform

## The two PDFs
- `Terra_Tanganyika_Safari_Catalogue_EN.pdf` = English edition, 80 pages (A4-ish 595x794pt).
- `Terra_Tanganyika_Safari_Catalogue_Final.pdf` = **Italian** edition of the same 80 pages (same layout/images).
- Full English text extracted to `catalogue-en.txt` in this plan dir (page markers `===== PAGE n =====`).
- Tooling: no poppler; PyMuPDF installed in a scratch venv (session scratchpad) for text/thumbnail/image extraction.

## Catalogue structure (EN page numbers)
| Pages | Section |
|---|---|
| 1 | Cover: "Undiscovered Tanzania and Classic — safari meets sea"; tagline "Our journeys … dream them, live them, remember them" |
| 2 | About (founded 2014; May 2019 TTB ambassador conversation → "Undiscovered Tanzania" product); Undiscovered Tanzania box (Deep West + South-East parks); "Why is Tanzania the best safari destination?" (11 bullets) |
| 3 | Climate & seasons text + park × month colour table (best/good/rainy) for 20 parks |
| 4 | Illustrated map of Tanzania |
| 5 | Contents |
| 6–7 | Divider: TANZANIA UNDISCOVERED |
| 8–17 | Itin 1: Rubondo Island, Lake Victoria & Burigi-Chato — "Jurassic Park", Fishing and … Safari (11d/8n) + Lake Victoria, Rubondo NP, Burigi-Chato NP, hotels (Ramada Encore DSM, Rubondo Island Camp) |
| 18–27 | Itin 2: Katavi & Gombe — "Africa fever" and … the Chimpanzee (14d/11n) + Gombe, Katavi, hotels (Kigoma Hilltop, Mbali Mbali Gombe, Mbali Mbali Katavi) |
| 28–35 | Itin 3: Ruaha & Kitulo — The "Unspoilt Land" and … the "Garden of God" (11d/8n) + Ruaha, Kitulo, hotels (Ruaha River Lodge, Utengule Coffee Lodge) |
| 36–43 | Itin 4: Mikumi, Udzungwa & Saadani — "Big Five", Waterfalls and … the Sea (11d/8n) + Udzungwa, Mikumi, Saadani, hotels (Vuma Hills, Saadani Safari Lodge) |
| 44–49 | Itin 5: Selous and … Mafia Island — "Wild World" and … the Sea (14d/11n) + Selous, Mafia Marine Park, hotels (Rufiji River Camp, Kinasi Lodge) |
| 50 | Divider: TANZANIA CLASSIC |
| 51–58 | Itin 6: Kilimanjaro, Lake Manyara, Ngorongoro & … the Serengeti — "Roof of Africa", "Jewel", Crater … Legend (13d/10n) + hotels (Arusha Serena, Lake Manyara Serena, Ngorongoro Sopa, Serengeti Sopa) |
| 59–62 | Itin 7: Zanzibar & Saadani — The "Dream" and … the "Sanctuary" (11d/9n) + hotels (Kichanga Lodge, Saadani Safari Lodge) |
| 63–73 | Itin 8: Lake Manyara, Ngorongoro, Serengeti & … Zanzibar — (14d/12n) + Lake Manyara, Ngorongoro, Zanzibar, Kilimanjaro NP, Serengeti, Saadani park pages |
| 74–75 | Technical information (guides, transport, transfers, rights reserved) |
| 76–77 | Useful information (plastic ban, entry, vaccinations, time, currency, electricity, hotels, meals, comms, tips) |
| 77–79 | Travel notes (blank lines) |
| 80 | Back cover: logo, +255 787 929 161, www.terratanganyikasafari.com, info@terratanganyikasafari.com |

## Catalogue visual language
- Brochure style: colour-coded banners (blue = Undiscovered itineraries, orange = Classic itineraries, green/teal/red park headers, lime-green HOTEL tabs), circular photo crops, hand-lettered display font for dividers ("TANZANIA UNDISCOVERED", "CONTENTS").
- Itineraries are day-by-day with each day as a heading (DAY n + places), park name in caps.
- Every itinerary: "With Italian-speaking local guide", Emirates flights from Milan/Rome, Ramada Encore Dar es Salaam as hub hotel.

## Current site (before)
- Astro 6 static, Cloudflare (wrangler). 12 main pages + ~90 itinerary pages (`src/content/itineraries/*.ts`, programmes.ts 4.8k lines).
- IA: regions (Northern / Southern / Western + Coast & Islands), Itineraries catalogue, Kilimanjaro trekking, Travel With Purpose, Our story, FAQs, Contacts.
- Image library in `src/assets/images/` (~200 files), credits in `src/content/credits.ts`.
- Memory constraints: no divider lines (except map scale bars); motion must not look generic; rebuild before browser checks on :3000.

## Constraint: catalogue photos
- 163 unique embedded images; only 2 have a short side >= 1000px, 10 are 600-999px, 151 are smaller. Mostly too small for full-bleed web use; fine for small/circle crops only. Site's own library should carry the big imagery.

## Overlap with current site
- Current itineraries already cover Gombe, Katavi, Kitulo, Mafia, Mikumi, Saadani, Udzungwa, Nyerere/Selous; none for Rubondo/Burigi-Chato. Catalogue uses old name "Selous"; site uses "Nyerere".
- Site is organised by region (North/South/West/Coast); catalogue by collection (Undiscovered vs Classic) with 8 named signature itineraries.
