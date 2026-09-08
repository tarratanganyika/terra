# Kanuth Adventures — Itineraries Page Blueprint

## The core decision

Do not place the 93 complete itineraries on one page.

Build two layers:

1. **The itineraries catalogue** helps a traveller discover, filter and compare trips.
2. **An individual itinerary page** contains the complete overview, day-by-day programme, accommodation, inclusions, exclusions and enquiry action.

This keeps the catalogue useful and prevents the same destination descriptions, wildlife lists, inclusions and calls to action from appearing repeatedly.

---

## Recommended catalogue page

### 1. Hero

Use one strong, full-width photograph. Avoid a collage, generic gradient or several competing text blocks.

**Eyebrow**

ITINERARIES

**Headline**

# Find your way through Tanzania.

**Supporting copy**

From a single day in the wild to a journey across mountains, savannah and coast, explore routes shaped around the way you want to travel.

**Primary action**

EXPLORE THE JOURNEYS ↓

**Secondary action**

PLAN A PRIVATE JOURNEY →

Do not repeat a second introduction immediately below this hero.

---

### 2. Experience shortcuts

Use the heading:

## Begin with what calls you.

Show six image-led shortcuts. These are filters, not additional itinerary cards:

| Shortcut | Supporting line | Filter applied |
|---|---|---|
| The Great Migration | Follow the herds across the northern plains. | Migration |
| Remote Southern Wild | Rivers, predators and wide-open wilderness. | Southern Circuit |
| Mountains & Highlands | Kilimanjaro, Meru and Tanzania's green highlands. | Climbing & trekking |
| Chimps & Tanganyika | Forest trails and remote lake shores. | Chimpanzee trekking |
| Coast & Islands | Swahili history, reefs and Indian Ocean calm. | Coast & islands |
| Grand Journeys | Combine more than one side of Tanzania. | 15+ days / multi-region |

Each shortcut should update the catalogue below. It should not open another block containing copies of the same trips.

---

### 3. Journey finder

Place the filter bar directly above the itinerary grid. Make it sticky on desktop after the user scrolls into the catalogue.

**Heading**

## Explore all journeys

**Subline**

Choose a region, travel style or trip length—or leave everything open and wander.

**Primary region tabs**

- All journeys
- Northern Circuit
- Southern Circuit
- Western Circuit
- Coast & Islands
- Across Tanzania

**Additional filters**

| Filter | Values |
|---|---|
| Experience | Wildlife safari; Great Migration; climbing; hiking; chimpanzees; culture & history; beach & marine; honeymoon |
| Duration | Day trip; 2–4 days; 5–8 days; 9–14 days; 15+ days |
| Starting point | Arusha/Moshi; Dar es Salaam; Zanzibar; Iringa; Kigoma |
| Comfort | Budget; mid-range; luxury |
| Travel mode | Drive; fly-in; SGR train; ferry/boat |

Use a result count, a **Clear filters** control and one sort menu. Recommended sorting should be the default. Do not offer price sorting until the prices have been verified.

Important taxonomy correction: **“Tanzania & Zanzibar” is not a region.** Zanzibar-only journeys belong under **Coast & Islands**. A safari that starts in Zanzibar but visits Mikumi, Nyerere or Serengeti belongs to the destination's circuit and carries **Starts in Zanzibar** as metadata. Trips spanning several circuits belong under **Across Tanzania**.

---

### 4. Itinerary grid

Use three columns on large screens, two on tablet and one on mobile. Load 12 journeys initially, followed by **Show more journeys**. Do not render all 93 cards at once.

Each itinerary should exist only once in the catalogue data. Region tabs, experience shortcuts and filters should reference that same record rather than create duplicate cards.

#### Card anatomy

1. One 3:2 image
2. One small category line
3. Clean itinerary name
4. One metadata line
5. One sentence describing what makes this route distinct
6. Price only when verified
7. One action: **View itinerary →**

#### Example card

**SOUTHERN CIRCUIT · WILDLIFE & HIKING**

### Mikumi, Ruaha & Udzungwa

**7 DAYS · STARTS DAR ES SALAAM · MID-RANGE**

Move from open savannah and predator-rich plains into the rainforest trails and waterfalls of the Udzungwa Mountains.

**From $2,750 per person**  
VIEW ITINERARY →

#### When a price is not verified

Do not show **From $1,200**. Use:

**Private journey · Price on request**  
VIEW ITINERARY →

#### Do not put these on cards

- Full day-by-day text
- Long destination descriptions
- Wildlife inventories
- Accommodation lists
- Included/excluded lists
- More than two tags
- Two different enquiry buttons

All of those belong on the detail page.

---

### 5. One closing planning block

Place only one conversion section after the catalogue. Do not repeat “customise your safari,” “talk to an expert,” and “plan your trip” as three separate sections.

**Eyebrow**

TAILOR-MADE TANZANIA

**Headline**

# The right journey may be the one we build with you.

**Copy**

Tell us how long you have, what you want to experience and how you like to travel. We will shape the route, pace and places around you.

**Primary action**

START PLANNING →

**Secondary action**

WHATSAPP A TRAVEL SPECIALIST

If the sustainability message already appears on the homepage, do not repeat its full paragraph here. A small link in the footer or enquiry block is enough.

---

## Page order at a glance

| Order | Section | Purpose | Approximate height |
|---:|---|---|---|
| 1 | Hero | Establish emotion and page purpose | 60–70vh |
| 2 | Experience shortcuts | Help undecided travellers begin | 1 screen |
| 3 | Journey finder | Narrow the catalogue | Compact/sticky |
| 4 | Results grid | Compare real itineraries | Expands on demand |
| 5 | Planning CTA | Capture travellers who need help | 50–60vh |
| 6 | Footer | Standard site navigation | Existing footer |

---

## How the page should feel

### Visual direction

- Use real Tanzanian photography as the dominant design material.
- Use warm off-white or soft sand for the page background, charcoal for text and one restrained brand accent.
- Pair an editorial serif for major headings with a quiet sans-serif for metadata and filters.
- Use whitespace and thin dividers instead of placing every element in a rounded box.
- Keep card images consistent in aspect ratio, but vary subject matter: people, landscape, wildlife, trekking and coast.
- Use subtle image movement or a small hover crop only. Avoid multiple parallax effects, gradient glows and decorative animation.

### Desktop

- The hero copy occupies approximately five columns of a twelve-column grid.
- Experience shortcuts may use one large tile plus five smaller tiles, or a clean horizontal row that wraps into two lines.
- The catalogue uses a left filter rail only if there are many active filters; otherwise use a horizontal sticky bar.
- The itinerary grid uses three generous columns with visible breathing room.

### Mobile

- Keep the hero between 65 and 75vh so the first action remains visible.
- Make shortcuts horizontally scrollable or arrange them in a two-column grid.
- Collapse filters into one **Filter journeys** sheet, with the active region shown above the grid.
- Use one itinerary card per row and keep key metadata visible without opening the card.
- Keep a small persistent **Plan my journey** action near the bottom edge, but do not cover catalogue content.

---

## Clean content system

Each trip needs one canonical record with these fields:

| Field | Purpose |
|---|---|
| `id` and `slug` | Stable identity and URL |
| `status` | Draft, published, archived or needs correction |
| `title` | Clean, human-facing name |
| `duration_days` | Filtering and metadata |
| `primary_region` | One catalogue home only |
| `destinations` | Search and route display |
| `experience_tags` | Secondary filtering without duplication |
| `start_location` / `end_location` | Distinguish otherwise similar routes |
| `comfort_level` | Budget, mid-range or luxury |
| `transport_mode` | Drive, fly-in, SGR or ferry |
| `card_summary` | One unique sentence, ideally 20–30 words |
| `overview` | Short detail-page introduction |
| `highlights` | Four to six scannable reasons to choose the trip |
| `days` | Structured day-by-day entries |
| `included` / `excluded` | One occurrence on the detail page |
| `price_status` | Verified, request quote or unavailable |
| `price_from` | Used only when verified |
| `season` | Evergreen or fixed seasonal window |
| `hero_image` | Catalogue and detail-page visual |

A trip can have many experience tags but only one canonical record and one primary catalogue region.

---

## Duplicate and overlap decisions

### Consolidate or archive

| Source entries | Recommended action |
|---|---|
| #51 and #88 — 3-day Mikumi from Zanzibar | Keep #51 as the canonical journey because its day-by-day matches the title. Redirect or archive #88. |
| #82 — 3-day Zanzibar to Nyerere | Keep it unpublished until its incorrect Ngorongoro/Lake Natron day-by-day text is replaced. |
| Mkomazi 2-day listing shown in more than one circuit | Keep one canonical Northern Circuit record and one price source. |
| Repeated Saadani day-trip listings/prices | Keep one record per actual origin and duration; remove duplicate price cards pointing to the same trip. |

### Keep, but make the difference obvious

| Related entries | Clearer presentation |
|---|---|
| #13 and #93 — both 22 days with Kilimanjaro, safari and Zanzibar | They follow different routes. Rename them **22-Day Lemosho, Northern Migration & Zanzibar** and **22-Day Machame, Classic Northern Safari & Zanzibar**. |
| #18 and #19 — Mount Meru in 4 or 3 days | Present under a **Mount Meru Climbs** family with duration options. |
| #22 and #23 — Ngorongoro Highlands in 9 or 7 days | Present under a **Ngorongoro Highlands Treks** family with route-length options. |
| #35, #40, #45, #55, #82 and #83 — Nyerere trips | Use specific labels for origin, duration and comfort: from Dar, from Zanzibar, budget or honeymoon/luxury. |
| #53, #54, #63, #70, #84 and #86 — Saadani trips | Group under **Saadani: Bush & Beach**, then distinguish 1–4 days and Dar/Zanzibar departures. |
| #34, #68 and #69 — Ruaha-only trips | Distinguish fly-in from Dar/Zanzibar from road departures in Iringa. |
| #75–#80 — chimpanzee and remote-west trips | Keep Gombe and Mahale as separate destinations. Move #78 Wami-Mbiki out of the Western Circuit because it is not part of the Lake Tanganyika/Western cluster. |

These “families” are presentation groups. Individual routes may keep their own SEO URLs, but the catalogue should make variants easy to compare instead of displaying near-identical cards without context.

---

## Content to correct before publishing

1. **Remove the default $1,200 price.** It appears across unrelated trips and is not credible catalogue pricing.
2. **Resolve price mismatches.** A card and its detail page must read from the same verified price field.
3. **Standardise duration.** Fix the 7/8-day conflict on entry #7, the 6/7-day conflict on #32 and the 4/5-day slug conflict on #67.
4. **Repair the wrong day-by-day content.** Entries #82 and #88 currently carry content from a different trip.
5. **Complete entry #10.** It has highlights but no day-by-day itinerary.
6. **Remove the stray Marangu Day 7 block.** It belongs to Lake Natron, not Kilimanjaro.
7. **Do not publish broken listings.** The six 404 pages and the Nyerere–Mikumi listing without a URL should remain hidden until repaired.
8. **Remove year-specific naming unless departures are fixed.** Rename “Great Wildebeest Migration Safari (Jun–Sep 2026)” to an evergreen seasonal title if the route continues in future years.
9. **Modernise community language.** Use respectful, specific wording such as **Hadzabe community**, **traditional hunting practices** and **community-hosted cultural visit**. Remove dated terms such as “primitive customs” and generic descriptions of communities as attractions.
10. **Fact-check superlatives and protected-status claims.** Avoid unsupported phrases such as “the only,” “the highest” or “UNESCO-listed” until verified.

---

## Recommended individual itinerary page

Every itinerary should use the same information hierarchy.

### 1. Breadcrumb and hero

**Southern Circuit / Wildlife Safari**

# 7-Day Southern Circuit: Mikumi, Ruaha & Udzungwa

One distinct sentence explaining why this itinerary exists.

Hero metadata:

**7 days · Starts and ends in Dar es Salaam · Mid-range · Private journey**

Actions:

**PLAN THIS JOURNEY**  
**DOWNLOAD ITINERARY**

### 2. At a glance

Use a compact route strip or small map followed by:

- Destinations
- Best for
- Travel style
- Activity level
- Best time to travel
- Starting and ending point

### 3. Why this journey

Use four to six short highlights. Do not repeat the hero sentence or reproduce the complete overview.

### 4. Day by day

Use an accordion or editorial timeline. Each day needs:

- Day number and meaningful title
- One concise paragraph
- Accommodation
- Meals
- Transfer time or walking distance where useful

Do not repeat a general park description on every day spent in the same park. Explain the place once, then make later days specific: river circuit, walking safari, northern plains, waterfall trail, cultural visit or relaxation.

### 5. Stay and travel

Summarise accommodation level, vehicle type, internal flights/trains and what may change. This prevents the same logistics from being repeated in every day entry.

### 6. Included and excluded

Show one two-column section or two accordions. Use a shared standard list plus trip-specific additions. Do not repeat inclusions in the overview, price panel and FAQ.

### 7. Practical information

Only show information relevant to the trip:

- Fitness and accessibility
- Seasonal notes
- Luggage limits for fly-in routes
- Mountain equipment
- Visa, insurance and tipping guidance
- Child or minimum-age requirements

### 8. One enquiry block

Use one sticky summary card on desktop and one final full-width CTA. They should open the same enquiry flow, not competing forms.

### 9. Related journeys

Show no more than three genuinely useful alternatives:

- Shorter version
- Longer or upgraded version
- Different region with a similar travel style

Do not repeat the current itinerary in related results.

---

## What to remove from the current source when adapting it

- The complete index table from the public page
- Raw source URLs
- Scraping notes and data-quality appendices
- Duplicate destination introductions
- Long animal lists repeated across several days
- Repeated “unforgettable,” “thrilling,” “breathtaking” and “adventure” phrasing
- Technical product codes such as NC25, WC02 and TS04 from visible titles; retain them only internally
- Placeholder prices
- Contradictory group sizes, dates and durations

The catalogue should feel like a considered collection of journeys, not a database dump. The database can remain comprehensive behind the interface; the visitor only sees the information needed for the decision in front of them.
