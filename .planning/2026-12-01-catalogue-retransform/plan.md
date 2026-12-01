# Catalogue Retransform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The site sells exactly the catalogue's 8 journeys in its two collections. It adds park profiles, lodges, a season chart and travel information, all in the catalogue's voice and in English. Every old URL redirects to a page that exists.

**Architecture:** Catalogue content lives in typed data files under `src/content/catalogue/`, and `index.ts` validates every cross-reference at import, so a bad slug fails `npm run build`. Pages are thin Astro templates over that data. They reuse the existing `SiteLayout`, `Photo`, reveal system and `global.css` tokens. Removed routes become 301s in `public/_redirects`, which Workers static assets serves from `dist/`.

**Tech Stack:** Astro 6 (static), TypeScript, Cloudflare Workers static assets (wrangler 4), Playwright (already a devDependency), PyMuPDF in the session scratch venv (catalogue extraction only, not a project dependency).

**Spec:** `.planning/2026-12-01-catalogue-retransform/design.md`. Source text: `catalogue-en-blocks.txt` (positioned blocks; use this one) and `catalogue-en.txt`, same folder.

## Global Constraints
- English only. No visible "Italy", "Italian", "iCREATOURS", "Emirates", "Milan", "Rome", "viaggiaresicuri" anywhere in `dist/`.
- First day of each journey = "Arrival in <city>"; last day = "Departure"; no weekday names; guide line = "With a professional local guide".
- Copy is edited from the catalogue text only. No new facts. Drop the exchange rate.
- Selous shown as "Selous Game Reserve (Nyerere National Park)" on first mention per page.
- The current design system stays: `--font-display`/`--font-sans`/`--font-script`, `--paper`, `--accent`, the `.wrap`/`.eyebrow`/`.kicker`/`.pill`/`.text-link` classes, and `data-reveal` motion.
- No divider lines (border/hr/rule between sections or content). Motion varies by content and goes through `src/scripts/reveal.ts` + `src/styles/reveal.css`.
- Collection accents, used only as small labels and markers: `--undiscovered` (catalogue blue) and `--classic` (catalogue orange). Each must reach ≥ 4.5:1 on `--paper` as text.
- `trailingSlash: 'always'`; every internal link ends in `/`.
- No new npm dependencies.
- Commits only when the user asks (session rule). Each task ends with a working build instead.

## Review Focus
1. **Phone widths 390 and 320.** The 12-column season chart and the day-by-day lists must not cause horizontal page scroll; the chart scrolls inside its own box. → Task 6 verify step.
2. **Old bookmarks and Google results.** `/destinations/…`, `/mt-trekking/`, `/faqs/`, `/cultural/`, `/travel-with-purpose/save-the-mountains/` and every old `/itineraries/<slug>/` must return 301 to a page that exists in `dist/`. → Task 7 verify script.
3. **A park or lodge without a photograph.** The page still builds and shows the README's placeholder, not a crash. → Task 2 data rule + Task 4 template.
4. **Enquire from a journey page.** The email draft names that journey. → Task 4.
5. **Leftover old-story copy** (regions, Mahale, Kilimanjaro routes, Italy). It must not survive in nav, footer, home or meta descriptions. → Task 7 verify script greps `dist/`.

---

### Task 1: Stage catalogue assets

**Files:**
- Create: `src/assets/images/lodges/<lodge-slug>.jpg` (one per lodge where the catalogue has a photo)
- Create: `src/assets/images/catalogue/rubondo-*.jpg`, `burigi-chato-*.jpg` (the library has none for these)
- Create: `.planning/2026-12-01-catalogue-retransform/seasons.json` (17 rows × 12 values)
- Scratch only: `$SCRATCH/scripts/extract-images.py`, `$SCRATCH/scripts/season-colours.py`

**Interfaces:**
- Produces: image paths relative to `src/assets/images/` for Task 2. Also `seasons.json` = `{ "<row name as printed>": ["best"|"good"|"rain", ×12] }`.

- [ ] **Step 1:** Export every embedded image with its page number and size: `page.get_images()` → `pymupdf.Pixmap`, saved as JPEG q90, RGB (convert CMYK).
- [ ] **Step 2:** Pick by eye from the contact sheets. Lodge photos: the largest image per lodge. Rubondo and Burigi-Chato: the 2–3 largest. Copy them into the folders above with descriptive hyphenated names. Skip anything under 400 px on its short side. The p4 illustrated map goes to `catalogue/tanzania-map.jpg` only if its short side ≥ 1000 px (used on `/parks/`); otherwise omit.
- [ ] **Step 3:** Render p3 at 200 dpi. Sample the centre pixel of each cell (17 rows × 12 months). Classify by nearest colour to the legend: green → `best`, yellow/orange → `good`, red/deep orange → `rain`. Write `seasons.json`.
- [ ] **Step 4:** Verify by viewing p3 at 200 dpi next to a printed grid of `seasons.json`. Every row must match by eye.

### Task 2: Catalogue data + integrity

**Files:**
- Create: `src/content/catalogue/types.ts`, `journeys.ts`, `parks.ts`, `lodges.ts`, `seasons.ts`, `travel-info.ts`, `index.ts`

**Interfaces (Produces):**
```ts
// types.ts
export type Collection = 'undiscovered' | 'classic';
export type Season = 'best' | 'good' | 'rain';
export interface Day { day: string; route: string; text: string[] }   // day: "1", "3–4", "6–11"
export interface Journey { slug: string; collection: Collection; title: string; nickname: string; days: number; nights: number;
  intro: string; image: string; alt: string; position?: string; note?: string; programme: Day[]; parks: string[]; lodges: string[] }
export interface Park { slug: string; name: string; summary: string; body: string[]; image?: string; alt?: string; position?: string; gallery?: { image: string; alt: string }[] }
export interface Lodge { slug: string; name: string; place: string; stars?: number; note?: string; body: string[]; image?: string; alt?: string }
export interface SeasonRow { name: string; park?: string; months: Season[] }   // months.length === 12
// index.ts
export const collections: Record<Collection, { name: string; tagline: string; intro: string[]; href: string }>;
export { journeys, parks, lodges, seasons, travelInfo };
export function journeysIn(c: Collection): Journey[];
export function park(slug: string): Park;          // throws on unknown slug
export function lodge(slug: string): Lodge;        // throws on unknown slug
export function journeysVisiting(parkSlug: string): Journey[];
export function seasonFor(parkSlug: string): SeasonRow | undefined;
```
- `collections.undiscovered`: name "Undiscovered Tanzania", href `/itineraries/#undiscovered`, intro from catalogue p2 box. `collections.classic`: name "Tanzania Classic", href `/itineraries/#classic`.
- `travelInfo: { title: string; sections: { heading: string; body: string[] }[] }[]` with two groups, "On safari" (pp. 73) and "Before you travel" (pp. 74–75).

Slugs (fixed):
- Journeys: `rubondo-burigi-chato`, `katavi-gombe`, `ruaha-kitulo`, `mikumi-udzungwa-saadani`, `selous-mafia`, `kilimanjaro-manyara-ngorongoro-serengeti`, `zanzibar-saadani`, `manyara-ngorongoro-serengeti-zanzibar`.
- Parks: `lake-victoria`, `rubondo-island`, `burigi-chato`, `gombe-stream`, `katavi`, `ruaha`, `kitulo`, `udzungwa`, `mikumi`, `saadani`, `selous`, `mafia-island`, `lake-manyara`, `ngorongoro`, `serengeti`, `kilimanjaro`, `zanzibar`.
- Lodges: `ramada-encore`, `rubondo-island-camp`, `kigoma-hilltop`, `mbali-mbali-gombe`, `mbali-mbali-katavi`, `ruaha-river-lodge`, `utengule-coffee-lodge`, `vuma-hills`, `saadani-safari-lodge`, `rufiji-river-camp`, `kinasi-lodge`, `arusha-serena`, `lake-manyara-serena`, `ngorongoro-sopa`, `serengeti-sopa`, `kichanga-lodge`.

- [ ] **Step 1: Write the integrity checks first, in `index.ts`, run at module load.**
  - 8 journeys: 5 `undiscovered`, 3 `classic`.
  - 17 parks.
  - Every `journey.parks`/`journey.lodges` slug resolves.
  - Every park is visited by ≥ 1 journey.
  - Every `SeasonRow.months.length === 12`.
  - Every `image` resolves in `import.meta.glob('../../assets/images/**/*')`.
  - No string in the data matches `/\b(Ital(y|ian)|iCREATOURS|Emirates|Milan|Rome|Saturday|Friday|Tuesday|Thursday)\b/i`.

  Each failure is `throw new Error(<what and where>)`.
- [ ] **Step 2:** Transcribe journeys 1–5 (Undiscovered) from `catalogue-en-blocks.txt` pp. 8–49.
  - Day headings become `route`. Each day's routine sentence and its description paragraph become separate `text[]` entries.
  - Dar es Salaam / Kigoma city blurbs go into the matching day.
  - Closures go in `note`, e.g. "Rubondo Island Camp is closed from 1 April to 31 May."
- [ ] **Step 3:** Transcribe journeys 6–8 (Classic), pp. 51–65.
- [ ] **Step 4:** Transcribe the 17 park profiles (pp. 13–15, 23–24, 31–33, 37–41, 47–48, 66–73) and the 16 lodges.
  - Parks with no library photo keep `image` undefined, and the template shows a placeholder.
  - Library picks: north/south/west/coast folders. Selous = `destinations/south/nyerere-*`.
- [ ] **Step 5:** Fill `seasons.ts` from `seasons.json`, mapping each printed row to its park slug. Tarangire has no `park`.
- [ ] **Step 6:** Fill `travel-info.ts` from pp. 73–75 with the Global Constraints rewrites. iCREATOURS becomes "we".
- [ ] **Step 7: Verify.** Import the module from a throwaway page, or run Task 3 first, then `npm run build`. Expected: the build passes. Temporarily misspell one park slug in a journey → the build fails with that slug in the message. Revert.

### Task 3: Itineraries index + journey cards

**Files:**
- Rewrite: `src/pages/itineraries/index.astro`
- Rewrite: `src/components/JourneyCard.astro` (props `{ journey: Journey; index: number }`)
- Modify: `src/styles/global.css` (add `--undiscovered`, `--classic` tokens + `.collection-label`)

**Interfaces:** Consumes `journeysIn`, `collections` from Task 2.

- [ ] **Step 1:** Card content:
  - photo, "N days · N nights" badge, collection label in its accent, title, nickname line (script `em` style for the quoted part is not required; plain italic is fine)
  - intro clipped to 3 lines
  - "View itinerary →"
- [ ] **Step 2:** Page layout:
  - intro (catalogue cover lines)
  - `<section id="undiscovered">` with the collection intro + 5 cards
  - `<section id="classic">` with intro + 3 cards
- [ ] **Step 3:** Verify. `npm run build`, then `npm run preview`, then open `/itineraries/` at 1440 and 390. Expected: two chapters, 8 cards, no console errors.

### Task 4: Journey page

**Files:**
- Rewrite: `src/pages/itineraries/[slug].astro` (`getStaticPaths` over `journeys`)
- Modify: `src/components/Enquiry.astro` (prefill from `data-enquire` value)

**Interfaces:** Consumes `park`, `lodge`, `collections`.

- [ ] **Step 1:** Page sections, in order:
  1. Hero (image, collection label, title, nickname, days/nights, note)
  2. Intro
  3. "Day by day": an ordered list; each day shows a `Day N` label, the route as h3, and the `text[]` paragraphs
  4. "Parks on this journey": cards → `/parks/<slug>/`
  5. "Where you stay": the lodge name, stars as text ("4-star"), the place, the body, the photo or placeholder
  6. Enquire button `data-enquire={journey.title}`
- [ ] **Step 2:** Add `TouristTrip` JSON-LD: name, description = intro, `itinerary` = park names.
- [ ] **Step 3:** In `Enquiry.astro`, when a trigger's `data-enquire` is non-empty, set the message textarea to `I'd like to know more about the journey "<title>".` and set the subject to `Enquiry: <title>`.
- [ ] **Step 4:** Verify. Build, then visit all 8 journey pages. Click Enquire on one → the textarea contains the journey title. Check at 390: no horizontal scroll.

### Task 5: Parks

**Files:**
- Create: `src/pages/parks/index.astro`, `src/pages/parks/[slug].astro`
- Create: `src/components/SeasonStrip.astro` (props `{ row: SeasonRow; compact?: boolean }`; 12 cells, each with month initial and accessible text, e.g. "January: best")

- [ ] **Step 1:** Index: parks grouped "Undiscovered Tanzania" / "Tanzania Classic". A park belongs to the collection(s) of the journeys visiting it; a park in both (Saadani) is listed under both.
- [ ] **Step 2:** Park page:
  - hero (or placeholder)
  - profile paragraphs
  - `SeasonStrip` when `seasonFor()` returns a row
  - "Journeys that visit" cards (reuse `JourneyCard`)
- [ ] **Step 3:** Verify. Build. All 17 pages exist in `dist/parks/`. Saadani lists 2 journeys, plus every other park that appears on two journeys.

### Task 6: When to go + Travel information

**Files:**
- Create: `src/pages/when-to-go.astro` (climate text from p3 + full chart: 17 rows, each row's name links to its park when `park` is set; legend uses words, not colour alone)
- Create: `src/pages/travel-information.astro` (renders `travelInfo` groups; anchor per section)

- [ ] **Step 1:** Chart = `<table>` inside `<div class="chart-scroll" tabindex="0" role="region" aria-label="Season chart">`, with `overflow-x:auto`. Cell colours: best = green, good = amber, rain = muted clay. Each cell's text is visually hidden: "best" / "good" / "rainy".
- [ ] **Step 2:** Verify at 320 and 390: `document.documentElement.scrollWidth <= innerWidth`, and the chart scrolls inside its box.

### Task 7: Home, Our story, nav/footer, removals, redirects

**Files:**
- Rewrite: `src/pages/index.astro`, `src/pages/terra-tanganyika.astro` (add `#purpose` section; reuse 1–2 `purpose/` photos), `src/content/site.ts`
- Modify: `src/components/Footer.astro`, `src/components/Header.astro` (only if nav markup depends on `regions`), `src/components/Manifesto.astro` (slides: replace Mahale and Natron with catalogue places), `src/pages/contacts.astro` (copy), `astro.config.mjs` (sitemap filter), `package.json` (drop `itineraries:data`), `README.md`, `src/content/credits.ts`
- Create: `public/_redirects`, `scripts/verify-catalogue.mjs`
- Delete:
  - `src/pages/destinations/`, `src/pages/mt-trekking.astro`, `src/pages/cultural.astro`, `src/pages/faqs.astro`, `src/pages/travel-with-purpose/`
  - `src/content/itineraries/`, `src/content/trekking.ts`, `src/content/coast-geography.ts`, `src/content/faqs.ts`
  - `src/components/CoastAtlas.astro`, `ZanzibarHistory.astro`, `PlaceRail.astro` (unless reused), `src/scripts/journey-finder.ts`
  - `scripts/build-itineraries.mjs`, `verify-regions.mjs`, `verify-southern-circuit.mjs`, `verify-trek-chooser.mjs`, `verify-itinerary-guidance.mjs`; also any other verify script that only targets deleted routes
  - unreferenced images + their `credits.ts` rows

- [ ] **Step 1: Generate the redirects BEFORE deleting the old data.** For each old published itinerary slug, pick a target by matching its `destinations` (first match wins):
  - mafia | nyerere | selous → `selous-mafia`
  - mikumi | udzungwa → `mikumi-udzungwa-saadani`
  - ruaha | kitulo → `ruaha-kitulo`
  - katavi | gombe | mahale | kigoma → `katavi-gombe`
  - zanzibar | saadani → `zanzibar-saadani`
  - kilimanjaro + climbing → `/parks/kilimanjaro/`
  - serengeti | ngorongoro | manyara | tarangire → `kilimanjaro-manyara-ngorongoro-serengeti`
  - else → `/itineraries/`

  Then add the static page rows from design.md, with `/destinations/northern-tanzania/` → `/itineraries/kilimanjaro-manyara-ngorongoro-serengeti/` (no fragments). Write `public/_redirects` as `<old> <new> 301`. Assert no old slug equals a new journey slug.
- [ ] **Step 2: Write `scripts/verify-catalogue.mjs`** (node, no deps; reads `dist/`). Assertions:
  - (a) every `href="/…"` in `dist/**/*.html` resolves to `dist/<path>/index.html` or a file;
  - (b) every `_redirects` target resolves the same way, and no source exists in `dist/`;
  - (c) no banned word (Global Constraints list + "Mahale", "Lemosho", "Northern Tanzania", "Southern Tanzania", "Western Tanzania") in visible text of `dist/**/*.html`, with tags and `<script type="application/ld+json">` stripped;
  - (d) `dist/itineraries/*/index.html` count = 8 and `dist/parks/*/index.html` count = 17.

  Add `"verify": "node scripts/verify-catalogue.mjs"`, replacing the old `verify` script if it targets deleted pages.
- [ ] **Step 3:** Rewrite home per design.md:
  1. hero: "Undiscovered Tanzania and Classic", "safari meets sea", tagline
  2. who we are
  3. two collections with cards
  4. Why Tanzania: 6–8 condensed points from p2
  5. When-to-go teaser
  6. enquire

  Keep the `TravelAgency` JSON-LD. Then do nav (`primaryNav` = Itineraries, Parks, When to go, Travel information, Our story), the footer (replace the Regions column with Collections + Parks links, and the footer blurb in catalogue voice), Our story (catalogue p2 history + `#purpose`), and contacts copy.
- [ ] **Step 4:** Delete the files listed above. Run `npx astro check && npm run build && npm run verify`. Expected: 0 errors, then build OK, then the verify script exits 0.
- [ ] **Step 5:** Run `npx wrangler dev --port 8787` (serves `dist` with `_redirects`). Run `curl -sI localhost:8787/mt-trekking/` → `301` with `location: /parks/kilimanjaro/`, and do the same for one old itinerary slug.
- [ ] **Step 6: Final browser pass.** Rebuild, then preview on a free port (3000 may be another session's), then screenshot `/`, `/itineraries/`, one journey, one park, `/when-to-go/`, `/travel-information/`, `/terra-tanganyika/` at 1440/390/320. Check:
  - no horizontal scroll
  - no divider lines
  - reveal motion still present
  - collection accent contrast ≥ 4.5:1 (`scripts/verify-contrast.mjs` if it accepts routes; else compute)
