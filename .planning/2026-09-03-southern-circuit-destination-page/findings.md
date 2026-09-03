# Findings & Decisions

## Requirements
-

## Research Findings
-

## Technical Decisions
| Decision | Rationale |
|----------|-----------|

## Issues Encountered
| Issue | Resolution |
|-------|------------|

## Resources
-

---

## §1 — Codebase reconnaissance (2026-09-03)

### Framework & build
- **Next.js 16.2.12**, React 19.2.4, TypeScript, App Router.
- `output: "export"` — fully static. **No server at runtime.**
- `trailingSlash: true` — every route emits `<slug>/index.html`. All internal hrefs end in `/`.
- `images: { unoptimized: true }` — `next/image` optimizer is OFF. Assets served raw from `public/assets`.
  Implication: **image weight is our problem**; must size files deliberately, and always
  declare width/height to avoid CLS.
- Tailwind **v4** (CSS-first `@theme static`), no tailwind.config.js. `@source not "../../.planning"`.
- Deploy target: Cloudflare (`wrangler.toml`, `@opennextjs/cloudflare`).
- `AGENTS.md` mandate: read `node_modules/next/dist/docs/` before writing code — this Next is
  not the training-data Next.

### The route already exists in the navigation
`src/content/site.ts` → `header.nav` → `SAFARIS` → **`Southern Circuit` →
`/destinations/southern-tanzania/`**.
`src/content/home.ts` → `destinations.chapters[1]` (`id: 'south'`, `CHAPTER 02`, "The South")
→ same href.

**So this page must be built at `src/app/destinations/southern-tanzania/page.tsx`.**
Inventing `/southern-circuit/` would orphan two existing link surfaces.

⚠ The route is currently **pinned as deferred** in two gates:
- `scripts/verify-phase9.mjs:348` — `'/destinations/southern-tanzania/'` in `NOT_BUILT_YET`,
  which *fetches* each pinned path and **fails if one starts resolving**.
- `scripts/verify-phase9.mjs:243` and `scripts/verify-phase4.mjs:243` — `'Southern Tanzania'`.
Building the page will therefore **break `verify-phase9` unless the pin is lifted in the same
change**. This is by design ("a page landing without its pin being lifted is caught").

### Design tokens (`src/app/globals.css`, `@theme static`)
Palette (Terra-specific names, contrast-audited by `scripts/contrast-audit.mjs`):
| token | value | role |
|---|---|---|
| `--color-paper` | `#fcf6ec` | warm ivory page ground (13.35:1 vs slate) |
| `--color-stone` | `#ebe2d9` | secondary surface |
| `--color-stone-dark` | `#b1a7a6` | hairlines, borders |
| `--color-gold` | `#c78c00` | brand accent |
| `--color-gold-hover` | `#d9a21a` | AA-safe gold at body size on brown |
| `--color-ink` | `#161a1d` | body text |
| `--color-ink-muted` | `#7a7a7a` | **RETIRED as a text colour** — 3.99:1, fails AA. Do not paint text with it. |
| `--color-slate` | `#242b30` | headings, dark nav surfaces |
| `--color-brown` | `#523a14` | deep panels |
| `--color-brown-deep` | `#2b1e0a` | copyright bar |
De-emphasis is done **with size and weight, not with grey**. That is an explicit rule.

Typography: **Petrona** (display serif, `--font-display`), **Sacramento**
(`--font-script`, rare accent), **Montserrat** (`--font-sans`). All self-hosted, all with
measured `size-adjust`.
Core device: **`<em>` inside h1–h4/blockquote switches to the script face** (1.4em in h1).
Which run takes the `<em>` is *content*, carried as `SplitHeading` data.

Type scale (rem, ×1.2 above 1800px for display tiers only; body/small/label pinned in px):
`hero` 72 / `hero-md` 60 / `hero-sm` 52 · `display` 64 / 52 / 48 · `h2` 52 / 40 ·
`statement` 44 / 36 · `h3` 24 · `lead` 22 · `body` 18 · `small` 14.4 · `label` 12.
Base rules already step h1/h2 by width — a bare `<h1>` is correctly sized without utilities.

Breakpoints (asilia's, measured, **not Tailwind defaults**):
`phone: 541px`, `tablet: 769px`, `nav: 1241px`, `wide: 1800px`.

Radii: `--radius-pill: 40px` (buttons), `--radius-card: 6px`. **Small radii — no big rounding.**

Motion: `--default-transition-duration: 250ms`, `--duration-fade: 400ms`.
Easings **override Tailwind's names**: `--ease-out` = expo-out `cubic-bezier(.23,1,.32,1)`
(the workhorse for entrances), `--ease-in-out` = expo-in-out, `--ease-drawer` = iOS sheet curve
(reserved for the nav panel).

### Existing motion vocabulary (already built — reuse, do not reinvent)
- `.reveal[data-reveal=hidden|shown]` + `<Reveal>` — 600ms opacity + 12px translate entrance.
- `.reveal-stagger` — opacity-only cascade, 50ms steps, capped at the 6th child.
  **Opacity-only on purpose**: staggered translate made grid geometry unmeasurable mid-animation
  and produced intermittent gate failures.
- `.btn-motion` — 160ms `scale(.97)` press.
- `.card-press` — 160ms `scale(.98)` press.
- `.dialog-motion` — modal enter/exit with `@starting-style` + `allow-discrete`.
- Every one has a `prefers-reduced-motion` branch that **keeps the crossfade and drops the
  movement**. Match that split for anything new.
- ⚠ Rule learned the hard way (D22): never leave a non-`none` `transform`/`translate` on a
  settled state — it makes the element a containing block for `fixed` descendants, and the site
  has a `fixed` header + drawer.

### Layout constants (`src/lib/section.ts`)
- `SECTION_PADDING = 'py-16 tablet:py-18'` (64px phone, 72px tablet+).
- `SectionGround = 'paper' | 'white'`, `GROUND_CLASS` — **grounds alternate as a page-level
  decision**, because four consecutive `bg-paper` sections read as one unbroken field.
- `HOME_WIDE_CONTAINER = 'mx-auto w-[90%] max-w-[1440px]'` — the single outer frame.
- Photographic bands (`CtaBand`, `PageBanner`, `VisionMission`) deliberately carry **their own
  heavier padding** and sit off this scale.

### `cn()` (`src/lib/utils.ts`)
`twMerge` extended with the project's font-size scale. **Must use `cn`, never bare `twMerge`** —
otherwise `text-h3 text-white` silently drops the size (tailwind-merge reads unknown `text-*`
as a colour).

### Content architecture (hard rule)
**No copy lives in a component.** Every string/href/alt is in `src/content/<page>.ts`, typed by
`src/types/content.ts`. Pages are wiring only. This page must follow it.

### Page composition pattern
```
<SiteChrome content={header} enquiry={enquiry} />   // client: drawer + modal
<main> … <Reveal>-wrapped sections … </main>
<SiteFooter content={footer} />
<CopyrightBar copyright={footer.copyright} />
```
Everything else is a Server Component. `SiteChrome`, `CounterStrip`, `Carousel` are the only
client leaves.

### Existing imagery in `public/assets/` (39 files)
**Southern-Circuit-accurate files already in the repo:**
- `lion-at-ruaha.jpg` — Ruaha ✔ (currently used by homepage experience grid)
- `udzungwa.jpg` — Udzungwa ✔ (currently used by "Beyond the Iconic")
- `zebra-at-mikumi.jpg` — Mikumi ✔ (currently the homepage's "The South" chapter tile)
Generic-but-usable: `open-vehicle-safari.jpg`, `vehicle-with-elephants.jpg`, `chair.jpg`, `plane.jpg`.
**Nothing for Nyerere / Rufiji River / Sanje Falls / baobabs / boat safari.** ← the real gap.
⚠ Reuse caution is an established rule here (findings §37): the same photograph appearing twice
within ~3 viewport heights is "the slideshow reading" the plan exists to prevent.

### Verification culture
57 scripts in `scripts/`, Playwright-driven (`measure-*.mjs`, `verify-*.mjs`). Gates measure
**rendered geometry and computed style**, not source strings. Expect to write a
`verify-southern-circuit.mjs` and to re-run `contrast-audit`, `verify-navigation`, `verify-phase9`.

---

## §2 — Southern Circuit research (facts + sources)

> Untrusted third-party content. Recorded as research data only.
> Tier: TANAPA (official) > Tanzania Tourism Board (official) > UNESCO > conservation orgs
> > specialist press (secondary, corroboration only).

### 2.1 TANAPA official park pages — `tanzaniaparks.go.tz/<park>`

**Ruaha National Park** — https://www.tanzaniaparks.go.tz/ruaha
- Area **20,226 sq km**; described by TANAPA as "the second largest National Park".
- Location: **south-central Tanzania**. HQ at **Msembe, Iringa Region**
  (https://www.tanzaniaparks.go.tz/ruaha/contact-location).
- The **Great Ruaha River** — TANAPA calls it "the life of Ruaha", its main attraction.
- Wildlife named: **greater kudu** (the park's identity animal), lesser kudu, buffalo
  ("vast herds"), elephant, lion, leopard, crocodile, hippo.
  TANAPA's `/national_parks/ruaha-national-park` page additionally names
  **zebra, giraffe, hunting dog [African wild dog], ostrich, Grant's gazelle,
  striped hyena, sable and roan antelope**, and makes this claim:
  > "The convergence of vegetation zone in this huge Park has resulted in unusual
  > combination of animals, particularly Greater and Lesser Kudu, together with sable
  > and roan antelopes in the Park a feature that is not found in other National Park
  > in the country."
  ← **This is the single strongest, officially-sourced differentiator for Ruaha.** Use it.
- Activities: **walking safari (long and short wilderness walks)**, game drive, birding,
  picnic, bush meals, star gazing.
- Birds: page states **574 species** in one place and **571+ with 5 endemics** in another.
  ⚠ **Self-inconsistent on the same page — do not print a bird number for Ruaha**
  without a second authoritative source, or phrase without a figure.
- ⚠ **KNOWN ERROR ON THE OFFICIAL PAGE:** it says Ruaha is "about 40 km from Kilimanjaro
  International Airport". That is false — Ruaha is in Iringa Region, ~1,000 km from KIA.
  Clearly boilerplate copy-paste. **Do not use any TANAPA access/distance figure for Ruaha.**

**Nyerere National Park** — https://www.tanzaniaparks.go.tz/nyerere
- Area stated as **"30,000+ sq km"**. Located in southern Tanzania,
  "carved from the legendary Selous landscape".
- **Rufiji River**: "5+ lakes & channels on Rufiji"; "1 iconic river system";
  described as **"one of East Africa's last great wild river systems"**.
- Wildlife named: lion, elephant, buffalo, hippo, crocodile, **African wild dog**,
  leopard, hyena, giraffe; birds — fish eagle, skimmer, bee-eater, kingfisher.
  **440+ bird species recorded.**
- On wild dogs TANAPA says it is **"one of the best places in Africa to look for
  African wild dogs"** ← officially sourced, use it.
- Activities: **boat safari**, guided walking safari, game drive, photographic safari.
  "Dawn and dusk drives offer the best light and sightings."
- Access: **fly from Dar es Salaam (DAR) to park airstrips — Mtemere, Siwandu or
  Beho Beho**; road access also possible ("long dry-season drive").

**Mikumi National Park** — https://www.tanzaniaparks.go.tz/mikumi
- Area **"3,230+ sq km"** (approx). Protected **50+ years**.
- **Mkata Floodplain** is the park's primary feature — "prime ground for elephants,
  lions, and buffalo".
- Vegetation: "wide-open savannahs and seasonal pans", acacia woodland.
- Wildlife named: elephant, lion, buffalo, zebra, wildebeest, giraffe, hippo;
  birds — rollers, bee-eaters, hornbills, eagles, seasonal waterbirds. **400+ bird species.**
- Access: **~3–5 hrs by road from Dar es Salaam** (TANAPA's own wording, "traffic
  dependent"); road links from Dar and Morogoro; scheduled/charter flights to Mikumi Airstrip.
  ← **This is the officially-sourced access fact that makes Mikumi "the doorway south".**
- Best time: **dry season June–October** for concentrated wildlife; green season for
  "dramatic skies and great birding".
- Activities: game drives, walking safaris **in designated areas**, birding.

**Udzungwa Mountains National Park** — https://www.tanzaniaparks.go.tz/udzungwa
- Area **"1,990+ sq km"**. Eastern Arc rainforest region.
- "A chain of ancient forests and ridges"; **2+ core ecosystems (montane & lowland forest)**.
- Endemic primates named by TANAPA: **Udzungwa red colobus** and **Sanje mangabey**.
- **400+ bird species recorded.**
- **"2+ iconic waterfalls (incl. Sanje)"**; Sanje described as "tiered cascades" with
  "natural plunge pools". ⚠ **TANAPA gives no height for Sanje Falls** — needs a second source.
- Activities: **Sanje Waterfalls hike**, guided forest & canopy walks, birding & viewpoints.
  "Trails vary from easy to strenuous." "Early starts beat heat and increase chances of
  primate/bird sightings."
- ⚠ No altitude range, no plant-endemism figure, no season on the TANAPA page.

### 2.2 Cross-cutting notes on source reliability
- TANAPA's per-park microsites carry **boilerplate stat tiles** ("5+", "2+", "30,000+",
  "50+") that read as CMS placeholders rather than measured figures. Treat every `+`-suffixed
  number as **approximate at best**, and prefer prose claims over the tiles.
- The Ruaha/Kilimanjaro distance error proves the microsites are not individually fact-checked.
  **Corroborate every number against a second authoritative source before printing it.**
- Ruaha "second largest" — TANAPA says second; Nyerere at 30,000 km² is larger, consistent.
  Older sources call Ruaha "largest" (pre-Nyerere-gazettement, 2019). **Use "second largest"
  or avoid the ranking.**

### 2.3 Open research gaps after this pass
- [ ] Sanje Falls height (needs a non-TANAPA authoritative source)
- [ ] Udzungwa endemism / Eastern Arc biodiversity framing (UNESCO? WWF? CEPF?)
- [ ] Nyerere's exact gazetted area + relationship to Selous GR (UNESCO WHS)
- [ ] Rufiji River — length, catchment, delta
- [ ] Seasonality across the circuit (dry/green season dates)
- [ ] Iringa and the human landscape around Ruaha
- [ ] The north/south experiential difference — visitor-number evidence, not assertion

### 2.4 TANAPA official Ruaha brochure (PDF) — the best source found so far
`https://www.tanzaniaparks.go.tz/uploads/publications/en-1634496032-RU-ENG.pdf`
(TANAPA publication "RU-ENG". Text extracted locally — the PDF embeds subsetted fonts,
decoder at `scratchpad/pdftext.py`.)

**⭐ The differentiator, in TANAPA's own words:**
> "Ruaha lies on the convergence zone of northern and southern [flora] and animals."
> "…one can enjoy to see greater and lesser Kudu, Roan and Sable antelope in one park…
> this unique fact is because this is the **southernmost limit for Lesser Kudu**."
> "It is also possible to see Sable and Roan antelope, Lichtenstein's Hartebeest, Topi,
> both Southern and Bohor reedbuck and it is the **southernmost limit of Grant's Gazelle**."
> "Geographical location of Ruaha National Park ensures it is visited by **both southern
> and northern migrants**."
← **This is the page's strongest single idea.** Ruaha is the seam where northern and
southern African wildlife overlap. Officially sourced, specific, and exactly on-theme:
"this is another Tanzania" rather than "the north is worse."

**Predators/large mammals:** "a healthy population of Wild Dogs, Leopard, Lions, Cheetah,
Buffalo, and Elephant".

**Vegetation (specific, usable):**
- Ruaha Valley: open grassland → mixed **Combretum** woodland → areas of **Acacia**.
- Higher escarpment plateau: "predominantly composed of beautiful mixed, **Brachystegia**
  woodland".
- **Isunkaviola Plateau** (western): two areas of **Drypetes forest** on high ridges, plus
  mixed **riverine forest in the Kilola Valley**.
- **Usangu plains and wetland**: "highland forest, Miombo woodlands, lowland savannah with
  Acacia and mixed woodland… vast wetland and plains which are home to an enormous array
  of water birds."
- "Baobabs dot the rocky hillsides, the cool green shade along the River, the open grassy
  plains" ← TANAPA's own phrasing. **Baobabs are officially attested for Ruaha.**

**Altitude:** 750 m–1,000 m along the Great Ruaha River and Usangu wetlands; rises north
and west up an escarpment to an average of **1,400 m**; **Isunkaviola plateau 1,868 m**.

**Dry season:** "During the dry season, when game viewing is at its best, animals are drawn
to the Great Ruaha River and other water sources."

**Climate (precise):** one rainy season, **end of November to May**. Rainfall **500 mm**
around Msembe HQ in the rift valley → **800 mm** on the western high plateau. Coolest
**June to end of July**: max **30 °C** day, low **8 °C** night. Hottest just before the
November/December rains: up to **40 °C** day, ~**25 °C** night.

**Access (authoritative — supersedes the microsite's Kilimanjaro error):**
> "Ruaha National Park is **108 km from Iringa**, which is easily passable all year round.
> It is about **625 km from Dar es Salaam** as well as **480 km from Mbeya City**."
> "Most roads within the park are all weather though a 4x4 wheel drive vehicle is highly
> recommended."
> By air: "From Dar es Salaam and Arusha is the easiest way to travel to Ruaha. Airstrips
> are located at **Msembe** and **Jongomero**. Coastal Aviation, Auric Air and Safari Link
> all have schedules to Ruaha."

**Gazettement history:** German occupation **1910** → part became the Saba Game Reserve;
**1946** British extended it as the Rungwe Game Reserve; **1964** the southern portion was
declared **Ruaha National Park**; **1974** a section south-east of the Great Ruaha River
added; **2008** enlarged to include the **Usangu wetland**.

**Human landscape (§9 of the brief — this is the specific, grounded material):**
> "The Gogo Chief, Mapenza has his burial site in the Park… on the road to Mpululu."
> Historical and cultural sites include **Ganga la Mafunyo, Nyanywa, Chahe and Painting
> rock**. Other historical sites near the Park include **Isimila pillars near Iringa town,
> Kalenga, Mlambasi, Lugalo and God's bridge**.
← Also: the park's name is **Hehe for "river"**, and Iringa is Hehe country; Kalenga was
Chief Mkwawa's capital. **Iringa is the human landscape, and TANAPA names it.**
⚠ Verify Mkwawa/Kalenga separately before printing — the brochure names the site, not the story.

**Activities:** walking safaris "(short and long) with a ranger-guide" — "While on walk
visitor can enjoy the smaller elements of the bush, tracking animals by their footprints…
without the noise and disturbance of a vehicle"; **night drives** ("a ranger has to be
obtained from Park HQ and booked in advance"); balloon safari; sport fishing (catch and
release); game viewing; cultural tourism; bush meals; birding; star gazing; picnicking.
**Gate hours: opens 06:00, closes 18:00.**

### 2.5 TANAPA official Udzungwa brochure (PDF) — `en-1634494001-UDZ-ENG.pdf`
`https://www.tanzaniaparks.go.tz/uploads/publications/en-1634494001-UDZ-ENG.pdf`

- **Gazetted 1992**, area **1,990 sq km**.
- ⭐ Name origin: "The word *Udzungwa* originated from the word **'Wadsungwa'**, referring to
  one of the native sub-tribes of the **'Hehe'** people who once lived on the lower slopes
  of the mountains." ← **The Hehe connect Udzungwa to Ruaha and to Iringa.** Ruaha's name is
  the Hehe word for river. One people, three chapters. Strong, sourced, non-performative
  human thread.
- TANAPA calls the park a **"centre of endemism"**, "the Galapagos of Africa", and one of
  the world's remaining **"biodiversity hotspots"**.
- ⭐ **Sanje waterfall "plunges 170 metres through a misty spray into the forested valley
  below. This waterfall is the highest waterfall in the national parks system in Tanzania."**
  ← the height gap from §2.3 is now closed, from TANAPA itself.
  Other falls: **Prince Bernhard, Njokamoni, Mwaya, Sonjo, Msolwa**.
- **Primates: 11 species**, two found nowhere else — **Sanje Crested Mangabey**
  (*Cercocebus galeritus sanjei*) and **Iringa Red Colobus**.
  ⚠ TANAPA's brochure says "Iringa Red Colobus"; its microsite says "Udzungwa red colobus".
  Same animal, two accepted names. **Prefer "Udzungwa red colobus"** for a page about Udzungwa.
- **Birds: 400 species**, two endemic — **Udzungwa forest partridge** and
  **Rufous-winged sunbird**.
- Plants: a rainforest hosting **approximately 2,500 plant species/communities**.
- Endemic herpetofauna: *Cnemaspis udzungwae*, *Phrynobatrachus udzungwensis*, endemic
  chameleons.
- Vegetation: "closed canopy cover, woodland and moorland at higher altitude."
- **Climate:** short rains **October–November**; heavy rains **mid-March to May**;
  **dry season June–September**. Max **31 °C** (October), min **21 °C** (July).
- **Peaks: Luhomero and Mwanihana** — summits with views over the farms of the
  **Kilombero valley**.
- ⭐ **Access:** "By Road: the park can be accessed by road network from **Dar es Salaam
  (380 km)** or from Arusha, Kilimanjaro and Mbeya. **By Train: TAZARA railway from Dar es
  Salaam to Zambia that passes through the local town of Mang'ula takes you close to the
  park's gate.**" ← *A train to a rainforest.* Specific, true, and unlike any northern-circuit
  fact. Park HQ is at **Mang'ula, Morogoro**.
- ⭐ Cultural (specific and sourced — this is §9 of the brief, answered):
  > "Udzungwa Mountains National Park contains **more documented cultural and historical
  > sites than any other Tanzanian Park**."
  - **Mwanaluvele salt caves** (western side) and the **Magombelema caves** — "both were used
    by the locals during the colonial wars as hideouts".
  - **Bokela and Mwanihana Mountain** (eastern side) — sacred, "still used by the villagers
    as a place of worship during different times of hardship such as famine, drought and
    diseases".
  - **Chavemba and Nyumbanitu** — ritual sites on the western side.
  - "The forest itself is also considered of great spiritual value to adjacent communities."
- Hiking "is mostly done throughout the year but more ideal during dry season."

### 2.6 TANAPA official Mikumi brochure (PDF) — `en-1653583793-MI_ENG.pdf`
`https://www.tanzaniaparks.go.tz/uploads/publications/en-1653583793-MI_ENG.pdf`
(Partial extraction — some fonts in this file carry no ToUnicode map.)
- ⭐ Vegetation: "The vegetation of this area is **savanna dotted with acacia, baobab,
  tamarinds and some palm trees**." ← baobabs are attested at Mikumi too, which ties it
  visually to Ruaha rather than to the north.
- Dry-season concentration: "wildlife is easier to spot because vegetation is thinner and
  animals gather around water sources such as the **Mkata river, hippo pools, Mwanambogo
  pool** and other waterholes. These waterholes are constantly visited by **big herds of
  buffaloes, elephants** as well as other wild animals."
- "Its closeness to Dar es Salaam makes it an ideal place for **weekend visitors who don't
  have to spend a long time on an extended safari itinerary**." ← the officially-sourced
  basis for Mikumi as "the doorway south".
- Activities: game viewing, **walking safari**, birding, hippo pool.
- ⚠ TANAPA's own copy uses "unforgettable experience" — **banned register, do not echo.**

### 2.7 Tanzania Tourist Board (official) — corroborating facts
- **Mikumi**: "Mikumi is Tanzania's **fourth-largest national park** and the **most
  accessible from Dar es Salaam**." — https://www.tanzaniatourism.go.tz/destination/PARK/47
- **Udzungwa**: "a chain of a dozen large forest-swathed mountains that rise majestically
  from the flat coastal scrub of eastern Tanzania" — TTB. ← excellent editorial phrasing of
  the *visual* interruption the brief asks Chapter 04 to stage.

### 2.8 Nyerere brochure — extraction blocked
`en-1717683069-Nyerere brochure -Eng 2024.pdf` downloads but its content stream carries no
extractable text (no ToUnicode, single opaque stream — likely image-set). Nyerere facts
therefore rest on the TANAPA microsite (§2.1) plus UNESCO/conservation sources below.

### 2.9 ⭐ THE SPINE — the south is organised by one river system (verified)

This is the page's central idea, and every element of it is sourced.

| Fact | Source |
|---|---|
| The **Rufiji** forms at the confluence of the **Kilombero** and the **Luwegu**; the **Great Ruaha** is its principal tributary | Rufiji River, Wikipedia (geographic, uncontested) |
| Rufiji length **~600 km (370 mi)**; catchment **177,429 km²**; Tanzania's largest river | ibid. |
| It reaches the **Indian Ocean opposite Mafia Island**, Pwani Region, ~200 km south of Dar es Salaam | ibid. |
| Its delta holds **the largest mangrove forest in eastern Africa** | ibid. |
| The **Great Ruaha** is **~475 km**, rises in the **Kipengere Range**, crosses the **Usangu plains**, flows **through Ruaha National Park**, then east into the Rufiji | Great Ruaha River, Wikipedia |
| Udzungwa's summits (**Luhomero, Mwanihana**) look out over the **Kilombero valley** | TANAPA UDZ-ENG brochure |
| Ruaha NP was enlarged in **2008 to include the Usangu wetland** — the Great Ruaha's own headwater plain | TANAPA RU-ENG brochure |

**→ The water a visitor watches in Ruaha is the water they later ride a boat on in Nyerere.**
The Great Ruaha leaves the park, joins the Kilombero-and-Luwegu confluence, becomes the
Rufiji, crosses Nyerere, and reaches the sea opposite Mafia. Udzungwa's escarpment looks
down on the Kilombero, the Rufiji's other parent. **Three of the four chapters are one
drainage.** Nothing about this is invented and nothing about it is true of the north.

**⚠ Mikumi is the exception, and the exception is useful.**
The **Mkata River drains north-east into the Wami**, not the Rufiji. So Mikumi is **not**
part of the Rufiji basin — do **not** write that it is.
What is true, and better: **"Mikumi National Park borders Selous Game Reserve on the
south, the two areas forming a unique ecosystem"** (Wikipedia, Mikumi NP), and it also
borders the **Udzungwa Mountains** and the **Uluguru Mountains**. A **surfaced highway
crosses the park and divides it in two**. Mikumi is therefore literally the **doorway**:
the place the road south passes through, touching the forest on one side and the great
southern wilderness on the other. Its own water still runs to the coast the northern way.
That is Chapter 05's whole argument, and it is geographic fact rather than sales copy.

### 2.10 Mikumi — corroborated details
- Area **3,230 km²**, **established 1964** (the same year as Ruaha) — Wikipedia, Mikumi NP.
- TTB: "Tanzania's **fourth-largest** national park and **the most accessible from Dar es
  Salaam**."
- Northwest section is "characterized by the **alluvial plain of the river basin Mkata**".
- Wildlife: African bush elephant, zebra, impala, **common eland**, kudu, wildebeest,
  African buffalo, hippopotamus; **more than 400 bird species**.

### 2.11 Ruaha — conservation significance (recognised organisations)
- **Lion Landscapes / Ruaha Carnivore Project** (lionlandscapes.org/ruaha):
  - "one of the **largest remaining lion populations in the world**"
  - "**globally important populations of cheetahs and African wild dogs**"
  - "at over **20,000 km² is the second largest in East Africa**"
  - "The **village land supports over 40,000 people**, many of whom rely heavily on livestock"
- ⚠ A widely-repeated secondary claim is "**over 10% of the world's lions**" (safaribookings
  quoting RCP). The organisation's own current page says "one of the largest remaining lion
  populations in the world" without a percentage. **Use the organisation's own wording, not
  the percentage.**

### 2.12 Nyerere — area and status
- **30,893 km²**, formally gazetted **2019** from the northern part of the **Selous Game
  Reserve** (Wikipedia, Nyerere NP). Described there as **"the largest national park in
  Tanzania"** — ⚠ *not* "in Africa"; that stronger claim appears only in secondary travel
  sources. **Use "Tanzania's largest national park", or avoid the superlative.**
- ⚠ TANAPA's own microsite says "30,000+ km²" — consistent.
- **African wild dog**: TANAPA — "one of the best places in Africa to look for African wild
  dogs." Conservation science: the **Selous–Nyerere landscape** holds "one of Africa's largest
  remaining populations of wild dogs", part of the transboundary **Selous–Niassa** population
  spanning southern Tanzania and northern Mozambique (Lion Landscapes; and
  *African wild dog population status in the Selous-Nyerere landscape*, camera-trap study,
  ScienceDirect S2351989425002227 / NM-AIST 2025). IUCN status: **Endangered**; wild dogs
  occupy **~7%** of their former range.
- Access (Wikipedia, weaker citation): 184–230 km from Dar es Salaam by road, ~6 hours to
  most gates; daily scheduled flights under one hour.
  **Prefer TANAPA's own wording**: fly from Dar to **Mtemere, Siwandu or Beho Beho**
  airstrips; road access possible, "a long dry-season drive".

### 2.13 Facts deliberately NOT used
- **Ruaha visitor numbers.** The only figure found is **21,267 (2012)** — thirteen years old
  and from a secondary source. Serengeti 589,300 (2024) and Ngorongoro 515,961 (2023) are
  recent, but pairing a 2024 northern figure against a 2012 southern one would be dishonest
  arithmetic. **The page will convey "quieter" through concrete detail, not a statistic.**
  This also protects the brief's rule about never diminishing the north.
- **The Great Ruaha's seasonal drying.** Documented and serious — no flow for several months
  a year by 2019, attributed largely to upstream irrigation. True, but it is a conservation
  story that a destination page cannot tell honestly in one line, and using it as atmosphere
  ("a shrinking river") would be exploiting a crisis for mood. **Excluded.** Dry-season
  concentration around remaining water is TANAPA's own framing and is used instead.
- **"10% of the world's lions"** — see §2.11.
- **"Largest national park in Africa"** for Nyerere — see §2.12.
- **Any TANAPA microsite distance for Ruaha** — the Kilimanjaro error, §2.1.

---

## §3 — Narrative outline

### The thesis, and why it is this one

The brief offers *"the further south you go, the quieter Tanzania becomes"* and asks for
something stronger from the research. The research gives it:

> **The south is a drainage, not a plain.**

The north's organising fact is grass — *Serengeti*, the endless plains, and a migration
across them. The south's organising fact is **water finding its way to one sea**. The Great
Ruaha crosses Ruaha National Park and flows east into the Rufiji. The Kilombero, the valley
Udzungwa's summits look down on, is the Rufiji's other parent. The Rufiji crosses Nyerere
and reaches the Indian Ocean opposite Mafia Island. **The water a visitor watches from a
bank in Ruaha is the water their boat sits on in Nyerere.**

This is better than "quieter" for four reasons:
1. It is a **fact**, checkable, not a mood.
2. It **connects the chapters** instead of listing them, which is exactly what turns four
   park descriptions into one journey.
3. It **never mentions the north**, so the page cannot be read as diminishing it. The
   comparison is structural, not competitive: the north is a plain, the south is a basin.
4. It **pays off across the page** rather than being announced once — the river appears in
   chapter 02 as the thing you travel on, in 03 as the same water 600 km upstream, in 04
   seen from above, and in 05 as a deliberate inversion.

**The second thesis, carried underneath:** in the south the safari does not have to stay in
the vehicle. TANAPA lists walking safaris for all four parks and boat safaris for Nyerere.
That is the experiential difference, and it is sourced rather than asserted.

### Chapter order — the brief's, kept

Nyerere → Ruaha → Udzungwa → Mikumi. Two warm open chapters, then the green interruption,
then the doorway. The river spine works *with* this order: introducing the Rufiji at full
size in 02 lets chapter 03 land the connection as a **discovery** ("this is that river, 600
km upstream") rather than as an announcement.

### The sequence

| # | Moment | Role | Ground |
|---|---|---|---|
| — | **Hero** | Establish another Tanzania in two lines and one photograph | photograph |
| 01 | **The south begins** | Proposition + geography + the editorial map | paper |
| 02 | **Nyerere — the Rufiji** | Water changes the safari | dark / photographic |
| 03 | **Ruaha — the Great Ruaha** | The emotional centre. Space. The convergence | paper, widest, quietest |
| 04 | **Udzungwa — the Kilombero, from above** | The interruption. Green. On foot | dark green / full bleed |
| 05 | **Mikumi — the Mkata** | The doorway, and the water that runs the other way | white |
| — | **Iringa and the Hehe** | The human landscape. Not a "meet the people" band | stone |
| — | **Ways to travel** | Drive / boat / walk / climb, editorially | paper |
| — | **Understand the south** | Orientation, after desire | white |
| — | **Close** | Resolve, then one action | brown / photographic |

### Chapter copy — direction and the facts each rests on

**HERO**
- Eyebrow `SOUTHERN TANZANIA`
- `The parks get larger.` / `The vehicle becomes optional.`
- Rests on: Nyerere 30,893 km² and Ruaha 20,226 km² are Tanzania's two largest parks (S14,
  S1); TANAPA lists walking safaris in all four and boat safaris in Nyerere (S1–S7).
- No paragraph, no centred button stack. Copy sits low and left; a hairline; one quiet line.

**01 — THE SOUTH BEGINS**
- `Tanzania's other half` / the map.
- Body carries: most safaris happen on a northern circuit of famous names close together;
  south and west of Dar the map opens out — fewer roads, the country's two largest parks,
  and a set of rivers that all end on the same stretch of coast.
- Then the spine, plainly: the Great Ruaha and the Kilombero become the Rufiji; the Rufiji
  reaches the sea opposite Mafia. (S11, S12)
- **The editorial map lives here** — geographic integrity, no invented road geometry.

**02 — NYERERE / THE RUFIJI**
- `Tanzania's largest park, and its largest river.` (S14, S11)
- The turn: the road is not the only way through. Boat safaris are the defining activity
  (S3). Hippo, crocodile, elephant on the bank, fish eagle / skimmer / bee-eater /
  kingfisher (S3). 440+ birds.
- Wild dogs: TANAPA — "one of the best places in Africa to look for African wild dogs" (S3);
  the Selous–Nyerere landscape holds one of Africa's largest remaining populations, part of
  the transboundary Selous–Niassa population (S9, S10). IUCN Endangered, ~7% of former range.
- 30,893 km², gazetted 2019 from the northern Selous (S14).
- ⚠ Told as **one story**, not six icon cards. Boat → what the boat passes → why the dogs
  matter → and that you can also walk and drive.

**03 — RUAHA / THE GREAT RUAHA — the emotional centre**
- `Two Africas meet in one valley.`
- Rests on TANAPA's own words (S2): "Ruaha lies on the **convergence zone of northern and
  southern** [flora] and animals"; "the **southernmost limit for Lesser Kudu**"; "the
  **southernmost limit of Grant's Gazelle**"; and greater + lesser kudu alongside sable and
  roan is "a feature that is not found in other National Park in the country" (S1).
  ⚠ Do **not** write that Ruaha is the *northern* limit of sable or roan — TANAPA does not
  say that, and it would be invented.
- Space: 20,226 km², second largest (S1); "over 20,000 km² … the second largest in East
  Africa" (S9). Baobabs on rocky hillsides, Combretum and Acacia in the valley, Brachystegia
  on the escarpment (S2). Altitude 750 m at the river to 1,868 m at Isunkaviola (S2).
- Dry season draws animals to the river (S2). Lions: "one of the largest remaining lion
  populations in the world" (S9). Cheetah and wild dog "globally important" (S9).
- **The reveal:** this is the Rufiji, 600 km upstream. (S11, S12)
- Layout: physically wider and quieter than anything else on the page. Longest image field,
  fewest elements.

**04 — UDZUNGWA / THE KILOMBERO, FROM ABOVE**
- `Then the plain hits a wall of forest.`
- Rests on TTB: "a chain of a dozen large forest-swathed mountains that rise … from the flat
  coastal scrub of eastern Tanzania" (S8).
- On foot, not in a vehicle. Sanje falls **170 m**, "the highest waterfall in the national
  parks system in Tanzania" (S4). **11 primate species, two found nowhere else** — Sanje
  crested mangabey and the Udzungwa red colobus (S4). ~2,500 plant species; 400 birds, two
  endemic (S4). TANAPA calls it a "centre of endemism" and "the Galapagos of Africa" (S4).
- The summits (Luhomero, Mwanihana) look down on the Kilombero — **the river again, seen
  from above** (S4).
- Visual: hard cut from warm dust to green. This transition is the page's most memorable
  moment and the layout should stage it — full bleed, no paper margin.

**05 — MIKUMI / THE MKATA**
- `Where the water still runs the other way.`
- The inversion that closes the spine: the **Mkata drains north-east into the Wami**, not the
  Rufiji (S13 + Wami basin sources). Mikumi is outside the basin — and it **borders Selous
  Game Reserve on the south**, "the two areas forming a unique ecosystem" (S13), with the
  Udzungwa and Uluguru mountains alongside. **A highway crosses it and divides it in two**
  (S13). It is the threshold, geographically and literally.
- Accessibility without overselling: "Tanzania's fourth-largest national park and the most
  accessible from Dar es Salaam" (S8); ~3–5 hours by road (S7). Established 1964 (S13).
- Mkata floodplain; savanna "dotted with acacia, baobab, tamarinds and some palm trees" (S6);
  dry-season herds at the Mkata river, hippo pools and Mwanambogo pool (S6).
- ⚠ Not sold against Ruaha or Nyerere. Its role is **immediacy**.

**IRINGA AND THE HEHE — the human moment**
- Not a "meet the local people" band. A single grounded observation: **the people who named
  these places are still here.**
- Ruaha is the Hehe word for river (widely attested; TANAPA's brochure gives the park's Hehe
  context). Udzungwa comes from *Wadsungwa*, "one of the native sub-tribes of the Hehe
  people who once lived on the lower slopes" (S4).
- Kalenga was **Chief Mkwawa's** capital, walled about **4 m high and 5 km round**; he led
  Hehe resistance to German conquest **1891–1898** (S15). TANAPA names Kalenga, Lugalo and
  Isimila among the historical sites near Ruaha (S2).
- **Isimila**, ~20 km from Iringa: Acheulean hand axes, and sandstone pillars standing in the
  bed of a lake that dried long ago (S16).
- Udzungwa "contains more documented cultural and historical sites than any other Tanzanian
  Park" — salt caves used as hideouts in the colonial wars, and forest still used for worship
  in times of famine and drought (S4).
- **40,000 people** live on the village land beside Ruaha (S9).
- ⚠ No performative imagery. If no respectful, place-accurate photograph is available, this
  moment runs on **typography and a rule alone** — which suits it better than a stock portrait.

**WAYS TO TRAVEL**
Four modes, each one photograph, one line, one factual note. Not four equal cards.
- **Boat** — Nyerere. The Rufiji and its lakes and channels. (S3)
- **On foot** — all four parks. TANAPA: walking safaris "short and long, with a ranger-guide"
  (S2); Mikumi in designated areas (S7).
- **Drive** — dawn and dusk (S3); night drives in Ruaha by arrangement, ranger from park HQ
  (S2).
- **Climb** — Udzungwa. Sanje's half-day hike; Luhomero and Mwanihana for longer. (S4)

**UNDERSTAND THE SOUTH**
Two honest approaches, not one fixed itinerary:
- **By road and rail** — Dar → **Mikumi** (~3–5 h, S7) → **Udzungwa** (380 km from Dar; the
  TAZARA line to Mang'ula stops near the gate, S4) → **Iringa** → **Ruaha** (108 km from
  Iringa, 625 km from Dar, S2).
- **By air** — Dar → **Nyerere** (Mtemere, Siwandu, Beho Beho, S3); Ruaha's airstrips are
  **Msembe** and **Jongomero**, served from Dar and Arusha (S2).
- Seasons, per park, from TANAPA only: Ruaha's single rains **end Nov–May**, coolest
  **June–July** (S2); Udzungwa short rains **Oct–Nov**, heavy **mid-Mar–May**, dry
  **June–Sept** (S4); Mikumi dry **June–Oct** (S7).

**CLOSE**
- Resolve on space and time rather than on a call to adventure. The river reaches the sea
  opposite Mafia; the distances here are real and that is the point.
- Direction: *the south asks for time, and gives it back.* Final wording written against the
  finished page, not now.
- Action: **`PLAN MY JOURNEY`**, the site's existing verb (header CTA and the homepage's
  closing band both use it) — one verb for one action site-wide. A `text-arrow` secondary.

### Register — enforced
Banned outright: hidden gem, bucket-list, breathtaking, unforgettable, pristine, paradise,
once-in-a-lifetime, something for everyone, where adventure meets, immerse yourself,
untouched, nature's masterpiece, discover the magic, experience like never before, and
"Ready for your next adventure?". ⚠ TANAPA's own brochures use "unforgettable experience"
and "absolutely pristine" — **do not echo the source's marketing register while quoting its
facts.** A gate will grep for the list.

---

## §4 — Image ledger

Every asset measured with `scripts/lib/image-size.mjs`. **Decision K stands**: nothing enters
`public/assets/` while its provenance is open.

### What the repo already owns that is genuinely Southern Circuit

| File | Size | Subject | Verdict |
|---|---|---|---|
| `udzungwa.jpg` | 2333×1360, 545 KB | ⭐ The Udzungwa escarpment rising straight off flat farmland, a waterfall in the middle distance, cloud caught on the forest | **Outstanding, and it is exactly the chapter's argument** — TTB's "mountains that rise from the flat coastal scrub", the wall of forest, the falls and the Kilombero valley farms in one frame. Large enough for full bleed. Carries Chapter 04 on its own. |
| `lion-at-ruaha.jpg` | 1524×933, 345 KB | A lioness at a water's edge, dry grass behind | Place-accurate and useful as Ruaha's **detail** frame — she is at the water, which is the dry-season fact. **But it is a portrait: it carries no scale**, and Chapter 03 is the scale chapter. |
| `zebra-at-mikumi.jpg` | 1243×822, 128 KB | A zebra in tall dry grass | Place-accurate; a portrait again, and the smallest of the three. Fine as Mikumi's detail frame, **not** as a band. |

Generic but honest (no place claimed): `open-vehicle-safari.jpg` (1522×976),
`vehicle-with-elephants.jpg` (1806×1015), `chair.jpg`, `plane.jpg`.

### The gaps

| Slot | Need | Have |
|---|---|---|
| **Hero** | A Southern Circuit frame carrying **scale**, not an animal portrait | ✗ |
| **Ch 02 — Nyerere / Rufiji** | The river: channels, sandbanks, a boat low on the water, hippos | ✗ **nothing at all** |
| **Ch 03 — Ruaha** | Baobabs and open country — the scale frame | ✗ (see below) |
| **Ways to travel — boat** | A boat on the Rufiji | ✗ |
| **Iringa / the Hehe** | Something specific and non-performative — Isimila's pillars, Kalenga, the Iringa highlands | ✗ |

### `ruaha.png` — the one that would solve most of this
`.planning/2026-09-01-homepage-credibility-fixes/asset/ruaha.png`, **1420×947**, user-supplied
2026-09-01. Baobabs, two lionesses, impala scattered through dry grass, hills behind. It is
precisely the "lion pride beneath baobabs" frame the brief describes and precisely the scale
Chapter 03 and the hero need. Accepted on content by the previous plan; **blocked on
licence** — open item **I1b** there, open item **I1** here. Cannot be resolved by research.

`nyerere.png` (678×452) was rejected on resolution by the previous plan and is still too small.

### Rule being applied
Per the brief §15 and repo decision K: **no Serengeti, Ngorongoro, Mara, Kruger or generic
African wildlife standing in for the south, and no AI-generated wildlife as filler.**
Where a slot cannot be filled honestly it gets a **clearly-labelled placeholder** carrying the
exact commissioning brief, and the layout is designed so a missing photograph reads as a
deliberate typographic panel rather than as a hole.

---

## §5 — Page architecture

### Route
`src/app/destinations/southern-tanzania/page.tsx` → `/destinations/southern-tanzania/`
(`trailingSlash: true` emits `destinations/southern-tanzania/index.html`).
⚠ Lift the pin in `scripts/verify-phase9.mjs` `NOT_BUILT_YET` in the same change, or that
gate fails by design.

### The map's geometry — published anchor points, generalised courses

Coordinates are stored as `[lon, lat]` arrays in the content module and **projected at render
time**, so the geography is auditable by reading the data rather than by trusting a path
string. Equirectangular with a `cos(meanLat)` correction on x.

Published anchors (verified):
| Place | Coordinates | Source |
|---|---|---|
| Ruaha National Park | 7.500°S 35.000°E | Wikipedia |
| Msembe airstrip | 7.685°S 34.922°E | Wikipedia |
| Udzungwa Mountains NP | 7.800°S 36.683°E | Wikipedia |
| Mikumi National Park | 7.200°S 37.133°E | Wikipedia |
| Nyerere National Park | 9.000°S 37.400°E | Wikipedia |
| Kilombero / Shuguli confluence | ~8.52°S 37.341°E | Kilombero River, Wikipedia |
| Stiegler's Gorge | ~7.79°S 37.85°E | Julius Nyerere Hydropower Station |
| Dar es Salaam | 6.792°S 39.208°E | — |
| Iringa | 7.770°S 35.699°E | — |
| Morogoro | 6.821°S 37.661°E | — |
| Mafia Island | ~7.85°S 39.75°E | — |

⚠ **Honesty of the drawing.** The anchor points above are published coordinates. The vertices
between them are a **generalisation of each river's course**, not a survey trace — enough to
give the Rufiji, Great Ruaha, Kilombero and Luwegu their real shapes and their real relative
positions. It is a diagram and is drawn to read as one: no roads, no borders, no basemap.
"Do not invent road geometry" is honoured by drawing **no roads at all** — the routes in
"Understand the South" are a typographic list, not lines on the map.

Also usable, and verified: the **Kilombero valley floor sits at 210–250 m** and is "the largest
seasonally freshwater lowland floodplain in East Africa" (Kilombero River, Wikipedia) — which
is what makes the Udzungwa escarpment's rise off it so abrupt.

### Component inventory

**Reused unchanged:** `SiteChrome`, `SiteFooter`, `CopyrightBar`, `Reveal`, `Button`/`CtaButton`,
`SplitHeadingRuns`, `cn`, `SECTION_PADDING`, `HOME_WIDE_CONTAINER`, `GROUND_CLASS`.

**New, and why each earns its existence:**

| Component | Why it is not an existing one |
|---|---|
| `RiverSystem` | The page's thesis as a drawing. Two registers off one geometry: `hero` (sparse, unlabelled, the form alone) and `atlas` (labelled with parks, towns and airstrips). Nothing like it exists. |
| `SouthHero` | `PageBanner` is a title centred over a darkened photograph — the exact composition the brief rules out, and we have no scale photograph anyway. This one is typographic over the warm ground with the river behind it. |
| `SouthChapter` | The shared chapter *voice* — park name, its river, a hairline, heading, body — with the **media treatment passed in as children**, so the four chapters share a furniture and differ in composition. This is what stops the page reading as one component repeated four times. |
| `ConvergenceFigure` | Ruaha's "two Africas" as a typographic diagram rather than a claim in a paragraph. Species at their southern limit against the combination TANAPA says exists in no other park. |
| `ImageBrief` | The labelled placeholder. Must read as a deliberate editorial panel, not a hole — a ruled frame carrying the commissioning brief in the site's own label type. |
| `SouthWays` | Four modes, asymmetric, one line and one fact each. Not four cards. |
| `SouthAtlas` | Orientation: the labelled map, the two honest approaches, and per-park seasons. |
| `SouthClose` | `CtaBand` needs a photograph and we have none to spare. Brown ground, statement, one action. |

### Composition per chapter — deliberately unlike each other

| Chapter | Ground | Composition |
|---|---|---|
| 02 Nyerere | `brown-deep` | Full-width dark band. Copy left, a wide cinematic image field right that runs off the page edge. The river label set vertically. |
| 03 Ruaha | `paper` | The widest, quietest moment. Heading alone on one screen, then the `ConvergenceFigure`, then the lioness as a **narrow cinematic crop** — the only place a portrait is cropped hard. Most whitespace on the page. |
| 04 Udzungwa | full bleed | `udzungwa.jpg` edge to edge, no container, copy inset over the lower third. The page's only big photograph and its only hard visual cut. |
| 05 Mikumi | `white` | Compact, two columns, small. Deliberately the least room — it is the doorway, not the destination. |

### Content and types
All copy in `src/content/southern-tanzania.ts`. New types appended to `src/types/content.ts`:
`RiverGeometry`, `MapPlace`, `SouthChapterContent`, `ConvergenceContent`, `ImageBriefContent`,
`TravelMode`, `AtlasRoute`, `SouthernPageContent`. Chrome re-exported from `./site`.
