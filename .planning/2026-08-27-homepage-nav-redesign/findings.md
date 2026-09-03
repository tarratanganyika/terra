# Findings: "Tanzania. The Whole Book."

> All content below is internal reconnaissance of this repo plus the archived
> WordPress export in `old/`. No external/untrusted content has been ingested.

## 1. Where the codebase actually is

| Fact | Detail |
|---|---|
| Branch | `terra-asilia-redesign`, 5 commits ahead; **large uncommitted working tree** (44 files, +4192/-576) |
| Built routes | `/`, `/terra-tanganyika/`, `/faqs/`, `/cultural/`, plus `/foundation/` and `/components/` (dev-only gallery pages) |
| Content modules | `src/content/{site,home,about,faqs,cultural}.ts` — **all copy lives here; no page file contains strings** |
| Components | 30 in `src/components/` |
| Design system | Tailwind v4 `@theme static` in `src/app/globals.css`; tokens `paper/stone/gold/ink/slate/brown/brown-deep`; faces Bodoni Moda (display) + Sacramento (script) + Open Sans (body) |
| Verification | 15 `scripts/verify-phase*.mjs` Playwright gates already exist and are the repo's definition of "done" |

### The section→component map that already exists

The current homepage (`src/app/page.tsx`) renders 9 sections in this order:

`HeroSlider` → `TrustLogoStrip` → `MediaTextSection`(welcome) → `ExperienceCarousel`
→ `ItineraryCarousel` → `SignatureMosaic` → `ReviewsCarousel` → `CtaBand` → `NewsletterBand`

This is exactly the "hero → credentials → reasons → packages → experiences →
reviews → enquiry" shape the brief identifies as the problem.

## 2. Reusable vs new — the honest count

| Brief section | Existing component | Verdict |
|---|---|---|
| 01 Hero — cinematic | `HeroSlider` | **Reuse.** Already a rotating slider; needs copy + image swap, and a reduced text load. |
| 02 Manifesto — scroll typography | — | **New.** `StatementSection` is close in spirit but is not the full-bleed image/line alternation the brief describes. |
| 03 Beyond the Iconic — asymmetric | `MediaTextSection` | **Reuse.** This is precisely its shape (large photo one side, editorial text the other). |
| 04 Explore Tanzania — 4 chapter cards | `SignatureMosaic` | **Probably reuse, extended.** Mosaic already does large photographic tiles; needs a `chapter` eyebrow + 4-up layout. To be measured in Phase 1. |
| 05 Beyond Safari — 6 experiences | `ExperienceCarousel` | **Reuse or replace.** Brief wants six *large* items, not a carousel of small cards. Layout decision, not a new data shape. |
| 06 Journeys — 3 itineraries | `ItineraryCarousel` | **Reuse, trimmed to 3.** |
| 07 Why Terra Tanganyika — 3 reasons | `VisionMission` / `MediaTextSection` | **Reuse candidate**, needs Phase 1 measurement. |
| 08 Travel With Purpose — full-bleed dark | `CtaBand` | **Reuse candidate** — already a full-width band; needs an image + label + long body. |
| 09 Reviews | `ReviewsCarousel` | **Reuse, moved down.** |
| 10 Trusted & Recognised | `TrustLogoStrip` | **Reuse, moved down** — this is the single highest-value, lowest-cost change in the brief. |
| 11 Plan My Journey close | `CtaBand` | **Reuse.** |
| 12 Newsletter + footer | `NewsletterBand`, `SiteFooter` | **Reuse unchanged.** |

**Implication: the brief is mostly a re-ordering and re-proportioning job, not a
rebuild.** One genuinely new component (the manifesto), two layout extensions.
That is a much smaller build than the brief's length suggests — and it means the
risk sits in *content and photography*, not in engineering.

## 3. ⚠ THE BLOCKING RISK — photography does not exist

The concept is photography-led. Measured against `public/assets/` (30 files) and
the full archived WordPress library (`old/wp-content/uploads`, 3,522 images),
counting **originals only** (derivative `-WxH` crops excluded):

| Place the brief requires | Originals available |
|---|---|
| Serengeti | 20 ✅ |
| Zanzibar | 16 ✅ |
| Tarangire | 12 ✅ |
| Mafia | 10 ✅ |
| Ngorongoro | 7 ✅ |
| Kilimanjaro | 5 ✅ |
| Ruaha | ~5 ✅ |
| Selous (= Nyerere) | ~6 ✅ (named "selous", the park's former name) |
| Mikumi / Manyara | 4 / 4 ✅ |
| Gombe | 1 ⚠ (a bird, not chimpanzees) |
| **Mahale** | **1 ⚠ — a hippo, not a chimpanzee** |
| **Lake Natron** | **0 ❌** |
| **Kitulo** | **0 ❌** |
| **Katavi** | **0 ❌** |
| **Lake Tanganyika** | **0 ❌** (all "tanganyika" hits are the logo) |
| **Pemba / Pangani / Saadani / Udzungwa** | **0 ❌** |
| **Community / impact photography** | **0 ❌** (only generic stock coffee shots + one stock "insurance policy" image) |

### Why this matters more than anything else in the brief

The manifesto (§3) names **Kilimanjaro → Natron → Mahale → Ruaha → Kitulo →
Mafia** and asks for a full-width photograph after each line. Three of those six
have no photograph. The hero rotation names the same six. "Travel With Purpose"
asks for "a full-width photograph of the actual community/project" — there is
none.

**A photography-led design cannot be built from photography that does not
exist.** Every other decision in this plan is downstream of how this is
resolved. This is Phase 1's first job, and it is a user decision, not a build
decision.

## 4. ⚠ Direct conflict with the in-flight navigation plan

`.planning/2026-08-27-global-navigation-redesign/` is at **Phase 5
(in_progress)** — implementation complete, verification pending. It shipped this
menu into `src/content/site.ts`:

`HOME · SAFARIS(Southern/Western/Northern Circuit) · ITINERARIES · ENHANCING
LIVES · GALLERY · ABOUT US(Terra Tanganyika/FAQs) · CONTACT`

The brief **replaces almost all of it**:

| Nav plan just built | Brief wants |
|---|---|
| `SAFARIS` + 3 circuit children | `DESTINATIONS` + 4 regions (North/South/West/Coast) |
| — | `EXPERIENCES` + 6 children (new top-level item) |
| `ENHANCING LIVES` | `TRAVEL WITH PURPOSE` (rename) |
| `GALLERY` in main nav | removed from main nav, kept in footer |
| no CTA button | `PLAN MY JOURNEY` gold CTA |
| `ITINERARIES`, `ABOUT US`, `CONTACT` | unchanged ✅ |

Only 3 of 7 items survive. The circuit taxonomy (Southern/Western/Northern
*Circuit*) is replaced by a region taxonomy (Northern/Southern/Western
*Tanzania* + Coast & Islands) — related but not identical, and the routes differ
(`/southern-circuit/` vs a `/destinations/southern-tanzania/` shape).

**This must be resolved before any code is written**, or the nav is rewritten
twice. Raised as Decision A.

## 5. Factual corrections the brief flags — verification status

The brief supplies four corrections plus three supporting facts. These are
**claims to verify against TANAPA/Marine Parks in Phase 1**, not facts to
paste. Recording them here as unverified inputs:

| Claim in brief | Status |
|---|---|
| ❌ "deepest lake on earth" → Lake Tanganyika is **Africa's deepest**, world's **second-deepest freshwater** (after Baikal) | to verify |
| ❌ "30 national parks" → TANAPA lists **21** | to verify |
| ✅ Kitulo: ≥350 plant species, "Garden of God" | to verify |
| ✅ Nyerere: Africa's largest national park, 30,893 km² | to verify |
| ✅ Mafia whale sharks supported by Marine Parks authority | to verify |
| "947,300 km² of stories" (hero manifesto line) | **not flagged by the brief but needs the same check** — this is Tanzania's total area incl. water |

**Where the erroneous lines live is unknown** — they are in "the campaign
content", which may be draft copy the user holds, not text in this repo. Phase 1
must locate them. `grep` over `src/content/` for "deepest" / "30 national parks"
is the first check.

## 6. Copy the brief has not supplied

The brief gives finished copy for the hero, manifesto, chapter cards, six
experiences, three "Why Terra" reasons and the closing line. It does **not**
supply:

- The 100–150 word "Beyond the Iconic" body (it gives an opening clause + an ellipsis)
- The "Saving the Mountains and Their Cultural Heritages" explanatory body
- Itinerary titles beyond three names, and no prices/durations
- Any real review text (the existing lorem testimonial defect is still open)

Carried forward from the legacy plan and **still unresolved**: "WHAT THE SAY
ABVOUT US", "Trip Advisor Reviews here", "Our Most selling Safaris Itineraries",
the lorem testimonial, and four social URLs.

## 7. Scope beyond the homepage

The brief's navigation implies **at least 5 new page trees** that do not exist:
`/destinations/` (+4 region children), `/experiences/` (+6 children),
`/itineraries/`, `/travel-with-purpose/`, `/gallery/`, `/contacts/`. Plus the
45–60s brand film (§11), which is video production, not web work.

The homepage redesign is deliverable on its own. The page trees are not, and
sizing them is Phase 1's job — see Decision C.

---

# Addendum — Save the Mountains (user clarification, 2026-08-27)

## 8. The correction that reshapes the plan

Travel With Purpose is **not** a broad sustainability section. It is the
gateway into one real, named initiative:

> **Save the Mountain and Their Cultural Heritage** — connected to Kilimanjaro,
> with documented engagement with TANAPA/KINAPA, CAI Bergamo, Moshi Cooperative
> University, and official 2024/2025 Kilimanjaro expeditions.

The distinction the user drew, which every downstream decision follows:

| | Meaning | Where it lives |
|---|---|---|
| **Travel With Purpose** | the philosophy — leave something positive behind | nav parent, homepage section |
| **Save the Mountains** | the programme — the actual initiative | nav child, its own deep page |

Future programmes sit under Travel With Purpose alongside Save the Mountains.
So the nav item needs to be a **disclosure parent with children** from the
start, not a leaf — same pattern as the existing `SAFARIS` / `ABOUT US` items.

**Brand architecture this produces:**
`Tanzania. The Whole Book.` (discover more) + `Travel With Purpose` (leave more
behind) → *Discover more. Understand more. Leave more behind.*

## 9. ⚠ Two credibility rules — these are build constraints, not style notes

The user drew a hard line between **what the initiative has proven** and **what
the source material merely describes**. Both rules constrain what the content
files may say:

| Rule | Must NOT say | May say |
|---|---|---|
| **Funding mechanism unproven** | "A portion of every Terra booking directly supports coffee and banana farmers" / any "X% of every booking" | "Our *ambition* is to connect responsible tourism with the preservation of the mountain environment, traditional knowledge and the livelihoods of communities…" |
| **KINAPA practices are not Terra's activities** | Presenting forest restoration, invasive-species removal or Trash In/Trash Out (TITO) under "What We Have Done" | Presenting them under **"Conservation We Support"** as the broader context |

These move into `task_plan.md` as a Phase gate, because they are exactly the
kind of thing that is easy to write and hard to catch on review. A section
heading of "What We Have Done" must not appear until the initiative has done it.

## 10. Revised homepage order (supersedes the 12-section list in §2)

The user's revision places purpose **after desire is built**, not woven early:

`Hero → Beyond the Iconic → Destinations → Experiences → Itineraries →
Travel With Purpose → …`

Homepage Travel With Purpose section is copy-complete as supplied:
eyebrow `TRAVEL WITH PURPOSE`, headline **"Save the Mountains. Preserve the
Stories."**, three short paragraphs, CTA `DISCOVER SAVE THE MOUNTAINS →`.
Visual: **one large full-width Kilimanjaro/community photograph — explicitly
not three icon cards.** Maps to the existing `CtaBand`.

## 11. The new deep page: `/travel-with-purpose/save-the-mountains`

Nine sections specified by the user:

| # | Section | Component fit | Blocker |
|---|---|---|---|
| 1 | Hero — label / headline / support / `EXPLORE THE INITIATIVE` | `PageBanner` or `HeroSlider` | — |
| 2 | Why the mountain matters — WATER / NATURE / PEOPLE / HERITAGE | 4-up; `SignatureMosaic` candidate | — |
| 3 | The challenge — "A mountain under pressure", 3–4 facts | `MediaTextSection` | facts need sourcing |
| 4 | What Save the Mountains stands for — 6 pillars | grid | copy supplied ✅ |
| 5 | From Italy to Tanzania — 5-step timeline | **NEW component** | dates//detail from presentation |
| 6 | The expeditions — 2024 & 2025, "View Story" | needs article stubs | **photography ❌** |
| 7 | Communities & cultural heritage | `MediaTextSection` | ambition-only wording (§9) |
| 8 | Conservation We Support | `MediaTextSection` | must not read as Terra's own (§9) |
| 9 | Travel Differently → `PLAN A JOURNEY WITH PURPOSE` | `CtaBand` | — |

**This is a second full page build**, comparable in size to the About or FAQs
pages already delivered. It invalidates the provisional "homepage + nav only"
scope answer — see Decision C-revised.

## 12. ⚠ The source presentation is not in this repo

Searched the whole tree: **zero** `.pdf` / `.pptx` / `.ppt` / `.docx` files, and
no match for `save the mountain`, `kinapa`, `bergamo` or `expedition` anywhere
in `src/`, `docs/` or `old/`.

Everything known about the initiative comes from the user's message. Sections
3 (the challenge facts), 5 (the timeline dates) and 6 (the expeditions) cannot
be written accurately without that document. **It needs to be supplied, or those
three sections get built as typed-but-empty slots.**

## 13. Photography — Kilimanjaro re-audited ✅ (revises §3)

The Save the Mountains material is Kilimanjaro-centred, and Kilimanjaro is one
of the **well-covered** places. Originals found:

```
Kilimanjaro.jpg · Kilimanjaro-scaled.jpg · kilimanjaro-1.jpg
mount-kilimanjaro-climb.jpg · Kilimanjaro-girrafee.jpg
umbwe-1.jpg · umbwe-2.jpg · Umbwe-new-2.jpg · Umbwe-route-1.jpg   ← 2024 expedition route
rongai-1.jpg · rongai-2.jpg · Rongai-1.jpg · Rongai-new-2.jpg · rongai-new-1.jpg
```

13 originals, four of them **Umbwe route** — the route the 2024 expedition
used. Plus `public/assets/kilimanjaro.jpg`, `umbwe-1.jpg`, `rongai-1.jpg`
already shipped.

**So the homepage Travel With Purpose section is fully buildable today.**

Still missing for the deep page: expedition documentary photography (participants,
CAI Bergamo, TANAPA/KINAPA meetings, Moshi Cooperative University) and community
photography. These are dated `2024/09` marketing uploads, not expedition records.
Section 6 ("The expeditions") has **no photography at all**.

---

# Addendum 2 — the source presentation, reviewed (2026-08-27)

`Kinapa report-Italian Embassy ITA.pptx` — 18 MB, **54 slides**, 68 embedded
images, Italian language. Author metadata: `Dr.Gonza's PC`; last modified by the
user. Text extracted to scratchpad `kinapa/slides.txt`.

## 14. ⚠⚠ What the deck is — and whose project this is

Slide 1: **"PARCHI NAZIONALI DELLA TANZANIA — KINAPA PRESENTATION CAI
CORSICO-MILANO"**. This is a **KINAPA (park authority) presentation to an
Italian audience** — CAI Corsico-Milano, and per the filename the Italian
Embassy. It is not a Terra Tanganyika project document.

**Terra Tanganyika is not mentioned once in 54 slides.** A case-insensitive
search for `terra|tanganyika` returns exactly one hit — the Italian phrase *"via
terra"* (by land) in the rescue-services slide. Zero mentions of the company.

The named 2025 expedition team (slide 47) is entirely **CAI Bergamo**:

> Dario Nisoli — *Presidente CAI Bergamo* · Paolo Valoti — *Capo spedizione* ·
> Damiano Carrara — *Delegato IV zona orobica CNSAS* · Benigno Carrara —
> *Presidente commissione medica CAI BG* · Elisabetta Valoti · Francesca Masper ·
> Laura Ruberti · Lorenzo Cuni · Monica Brembilla

**On this evidence, "Save the Mountain and Their Cultural Heritage" is a CAI
Bergamo initiative delivered with TANAPA/KINAPA, with Italian diplomatic
involvement.** Terra's role may be real — the user holds the deck and may be the
Tanzanian operator partner — but *this document does not evidence it*.

This extends R2 into a third rule:

> **R3 — Terra's own role must not be overstated.** The page must not imply
> Terra founded, owns or runs the initiative unless that is separately
> evidenced. Honest framings available today: *"a project we support"*,
> *"an initiative we are part of"*, *"in partnership with CAI Bergamo and
> TANAPA/KINAPA"*.

This is exactly the failure mode the user's own R1/R2 guard against, one level
up: R1 is about unproven funding, R2 about borrowed activities, **R3 about
borrowed authorship**. It needs the user's answer before §5 or §6 is written.

## 15. The deck confirms the brief's TANAPA correction ✅

Slide 3: *"Attualmente, TANAPA si estende a **21 parchi** in tutto il paese"* —
**21 national parks**, exactly as the brief said. UNESCO World Heritage since
1989.

## 16. Facts now available — §2, §3 and §4 are unblocked

**Park scale and status** (slides 3, 5, 6, 7)
- UNESCO World Heritage 1989; one of the Seven Natural Wonders of Africa (2013);
  World Travel Awards best destination 2016, 2017, 2018
- Africa's highest mountain and the world's largest free-standing mountain
- Three volcanic cones: Kibo **5,895 m**, Mawenzi **5,149 m**, Shira **3,962 m**
- KINAPA manages from ~1,700 m to the summit; **1,712 km²** after the 2005
  boundary expansion (from 756 km² at 1973 designation)
- **179** highland bird species · **~140** mammal species · **>2,500** plant species

**§2 WATER / NATURE / PEOPLE / HERITAGE** (slides 10, 19, 20, 21)
- Water: domestic supply, hydroelectric power, irrigation
- **The coffee-banana agroforestry belt sits at 1,100–1,700 m** — this is the
  citation that validates the user's coffee/banana concept
- Coffee named as *"a valid economic opportunity for the young people and women
  of Kilimanjaro"*
- Employment direct and indirect; revenue 2023/24: **84 billion TZS**; community
  support; a study area for local and international institutions

**§3 The challenge** (slide 34) — the user's four pressures, confirmed and expanded
- Adjacent land use, invasive species, fires, climate change
- **Glacier retreat from global warming**
- Human pressure: illegal harvesting, boundary encroachment, blocked migration
  routes and dispersal areas
- Human–wildlife conflict
- High cost of high-altitude infrastructure development
- Slide 18 is titled *"Climatic changes: Vanishing icecap"*
- Tourism context: **201,366 visitors 2019–2024**, COVID collapse then recovery

**§4 The six pillars** (slides 36–37, "From Italy to the World / We share
objectives") — the user's six, confirmed as the project's actual stated aims.
Note the Italian original carries typos (`sostenibillita'`, `motagna`,
`Promovere`, `Offire`, `Promore`, `vitadi`) and needs a clean translation.

**§8 Conservation We Support** (slide 52, *"Buone pratiche"*) — **confirms R2
exactly.** These appear under a KINAPA presentation as the *park's* practices:
promoting the montane forest from reserve to national-park status; lower-montane
forest restoration removing invasive species and replacing them with indigenous
trees; the **Trash In Trash Out (TITO)** waste strategy; plastic bag and water
bottle disposal. **None is a Terra activity.**

## 17. §5 timeline — richer than the five steps assumed

The deck documents **eight** events, with names:

| Slide | Event |
|---|---|
| 38–39 | **2024** — CAI Bergamo meeting at Ponte San Pietro with **Hon. Mahmoud Thabit Kombo**, then Tanzania's Ambassador to Italy, *now Minister of Foreign Affairs*, and Mayor **Matteo Macoli** |
| 40–41 | **2024** — First Kilimanjaro expedition, **Umbwe route** |
| 42 | Meetings with **TANAPA** to share the project |
| 43 | Meeting with **Moshi Cooperative University** |
| 44 | Evening with Italian Ambassador **Giuseppe Coppola**, Dar es Salaam — International Day of Italian Sport |
| 45–46 | New Ambassador **Hon. Mbarouk Nassor Mbarouk** at the University of Bergamo and Palamonte–CAI Bergamo |
| 47 | **2025** — Official Kilimanjaro expedition, team named above |
| 48–51 | Umbwe arrival; Materuni Falls and Tarangire visits; **official TANAPA + KINAPA meeting**; official meeting with Ambassador **Giuseppe Coppola** |

⚠ These name **living public figures** — two ambassadors, a sitting foreign
minister, a mayor, nine named individuals. Publishing them on a commercial site
is a different act from showing them in an embassy report.

## 18. ⚠ The deck does NOT solve the photography problem

Measured every embedded image. **All 33 expedition images are too small for
editorial use:**

| | |
|---|---|
| Largest expedition photo | **1,194 × 844** (slide 47, the 2025 team) |
| Typical | 600–1,100 px wide; several **211 × 515** and **341 × 833** slivers |
| ≥2000 px wide, whole deck | **2 of 68** |
| ≥1600 px wide, whole deck | 16 of 68 — and those are the botany slides, not the expedition |

The best images in the deck are the **altitudinal-vegetation photographs**
(slides 11–18: Ocotea forest, Podocarpus, Erica bush, *Lobelia deckenii*,
Helichrysum cushion, alpine desert, the crater, the vanishing icecap) at
~1,995 × 1,130. Genuinely good, and usable at moderate size for §2 — but not
full-bleed at 1440 px and above.

**Conclusion: the presentation unblocks the facts, not the pictures.** The
expedition photography request stands — originals are needed from whoever shot
them, not the deck's downscaled copies.

## 19. Rights and consent — unresolved

The deck is KINAPA's work product, authored by a third party, containing
photographs of identifiable people including serving diplomats. Nothing in it
grants Terra Tanganyika commercial publishing rights. **Before any of these
images or names ships, permission is needed** from KINAPA/TANAPA (the deck),
CAI Bergamo (the expedition), and the individuals shown. This is a user
decision, not a build one.

## 20. Language

The deck is **Italian**; the site is English. Every fact used needs translation,
and the six pillars need a clean rewrite rather than a literal rendering of copy
that contains typos in its source.

---

# Addendum 3 — nomad as visual source of truth (2026-08-27)

Reviewed `screencapture-nomad-tanzania-2026-08-27-15_51_49.png` (1912 × 8550,
sliced into 6 for reading) against the archived
`docs/research/nomad-tanzania.com/{home.html,theme.min.css}` already in the repo.

⚠ The capture is nomad's **Enhancing Lives** page, not its homepage — `ENHANCING
LIVES` is the active nav item and the hero label reads `LIFE ENHANCED`. Useful
either way: it is the closest analogue to Terra's own Travel With Purpose page.

## 21. Nomad's type system — measured, not eyeballed

| Role | Face | Notes |
|---|---|---|
| Display | **RocaOne-Light**, serif — 28 declarations | Soft, low-contrast, gently rounded. Self-hosted `RocaOne-Lt.{woff2,woff,ttf}` |
| Body / UI | **Montserrat** 400/600 — 16 declarations | Google Font, loaded `family=Montserrat:wght@400;600` |
| Also present | `Avenir-Light` (home.html), `linotype-didot` (1 use), `fontello` (icons), `slick` (carousel) | |

**Headings are sentence case, never uppercase** — "Our camps", "Life changing
experiences", "Tanzania safari accommodation", "Nomad people", "Newsletter sign
up". Uppercase with wide tracking is reserved for **nav, eyebrows and buttons**
(`SERENGETI`, `RUAHA`, `TENTED CAMPS`, `DISCOVER MORE`).

### ⚠⚠ Roca One is a commercial licensed font

Roca One (Latinotype) is not free and not on Google Fonts. Nomad self-hosts it
under their own licence. **Terra cannot copy those font files** — that is
someone else's webfont licence, and it is the same class of problem as R1–R3:
an asset outrunning its rights. Two honest routes: **license Roca One**, or pick
a licensable face with the same character (soft, low-contrast, humanist serif).

This also means "nomad for the font" is a real change to Terra's current display
face. Terra ships **Bodoni Moda** — a high-contrast Didone, sharp hairlines,
formal. Roca One is its near-opposite: soft, warm, rounded, low contrast. They
are not interchangeable, and swapping one for the other changes the brand's
whole register.

## 22. Nomad's palette — measured from `theme.min.css`

| Hex | Uses | Role | Terra equivalent (palette is kept) |
|---|---|---|---|
| `#ffffff` | 199 | page ground | white / `--color-paper` `#f1f1f1` |
| `#b2191a` | 141 | **the accent** — buttons, arrows, dots, links | `--color-gold` `#c78c00` |
| `#20373b` | 73 | ink + dark bands | `--color-slate` `#242b30` |
| `#eee` / `#f9f9f9` / `#f4f4f4` | 21 | panel greys | `--color-stone` `#dedede` |
| `#7e8266` | 14 | olive — the newsletter band | `--color-brown` `#523a14` |
| `#9e744c` | 4 | tan/bronze | — |

The mapping is clean and honours the brief's "keep your brand colours": nomad's
*structure* transfers, Terra's *hues* stay.

## 23. The composition grammar — what actually makes it feel premium

Thirteen bands, and **no two adjacent sections share a layout**. This is the
concrete answer to the brief's "not heading → three small cards, repeated":

| # | Band | Pattern |
|---|---|---|
| 1 | Hero | Full-bleed photo, **almost no text**, small-caps label low-left |
| 2 | Intro | Centered: logo mark → 2-line serif headline → narrow centered body. Heavy whitespace |
| 3 | Our safaris | **Asymmetric 50/50** — photo with overlay caption + red arrow \| serif heading, body, outline button |
| 4 | Nomad people | Full-bleed photo band, centered heading, **solid** red button |
| 5 | Our camps | Left heading + body, **right** button; then a carousel that **bleeds off the right edge** |
| 6 | Accommodation | Reverse asymmetric — text left, photo right |
| 7 | Life changing experiences | Centered heading → **3 full-bleed photo tiles**, overlay eyebrow + title |
| 8 | Hub | **Dark teal band**, left text + image cards |
| 9 | Reviews | **Textured grey**, carousel, bleeds right |
| 10 | Follow us | 4-image strip + outline button |
| 11 | Newsletter | **Olive band**, inline form |
| 12 | Press logos | **Dark band** — Times · Telegraph · Condé Nast · FT · AFAR · Travel+Leisure |
| 13 | Footer | Columns, legal, tiny ATTA badges bottom-right |

**Three findings that directly validate the brief:**

1. **Press logos sit at band 12 of 13** — second from the bottom, in a dark band
   below reviews. Exactly the brief's "move the newspaper and regulator logos
   much lower". Accreditation badges are *tiny*, footer bottom-right.
2. **Gallery is not in the main nav** — it is in the small top utility row
   (`REVIEWS · FAQS · OFFERS · VIDEOS · GALLERY · PARTNER LOGIN`). Confirms the
   brief's demotion of Gallery.
3. **Carousels bleed off the right edge** rather than sitting inside a centered
   max-width. That single choice is most of what separates "editorial magazine"
   from "ecommerce catalogue" — the cards read as a continuing strip, not a
   closed grid of three.

Header is **two-tier**: utility row + social icons above, main nav + search
below, transparent over the hero.

## 24. ⚠ This reopens legacy Decision 1

The completed legacy plan locked **"Design donor is asilia, not nomad"** and
removed 15 nomad components (they survive in commit `5bd9d86`). The contrast
uplift then partly reversed that, taking nomad as the source of truth for
contrast — `scripts/measure-nomad.mjs` exists for exactly that.

Treating nomad as the source of truth for **type and composition** as well is a
larger reversal. It is defensible — the brief's whole argument is nomad's
editorial grammar — but it should be recorded as a decision, not absorbed
silently. Raised as Decision I.

## 25. ⚠ The hero line appears to have changed

The user's message reads: *"the hero terre tanganyika and beyond serengeti and
zanzibar but other content change should change"* — i.e. **the hero keeps "Terra
Tanganyika" / "Beyond Serengeti and Zanzibar"**, and the rest of the content
changes.

That reverses the original brief, which argued *"Tanzania. The Whole Book. is
much more memorable and should become the central campaign line"*, replacing
"Beyond Serengeti and Zanzibar".

This plan is **named after** the Whole Book concept, and chapter eyebrows
(`CHAPTER 01 — THE NORTH`) run through the destination cards. Whether the
concept is dropped entirely or merely demoted out of the hero changes several
sections, so it is confirmed with the user rather than assumed — Decision H.

## 26. Decision I answered — nomad supplies the font, nothing else

The user: *"the font is only thing that change from the nomad"*.

So §23's composition grammar is **reference, not contract**. Legacy Decision 1
("design donor is asilia, not nomad") **stands**, and no component already built
and gated against asilia's measurements gets re-derived. Layout follows the
brief's prose description; nomad's 13-band analysis stays in findings as useful
corroboration (press logos low, Gallery demoted, carousels bleeding) rather than
as a spec to implement.

**This makes the font question the whole of the nomad change** — and therefore
sharper, not softer. Three sub-questions it exposes:

1. **Which roles?** Nomad runs **two** faces: RocaOne-Light (display) and
   Montserrat 400/600 (body). Terra runs **three**: Bodoni Moda (display),
   Open Sans (body), Sacramento (script).
2. **Sacramento has no nomad counterpart.** Nomad uses *no* script face at all.
   The brief separately said to demote the script to an accent. "Take nomad's
   font" and "keep a script face" cannot both be fully true.
3. **Roca One is commercial** (§21) — licensing is unavoidable if an exact match
   is wanted.

## 27. Typography decisions — and what they actually cost

**Answered:** display **and** body both change (Bodoni Moda → a Roca One match;
Open Sans → Montserrat). Sacramento **kept as a rare accent**. The Roca One
match is a **free lookalike chosen by comparison**, not a licence purchase.

### ⚠ This is a bigger engineering change than a font swap looks

`src/app/fonts.ts` and `globals.css` make two things explicit that constrain it:

**1. Fonts are self-hosted. No runtime request leaves the origin.**
All three faces load via `next/font/local` from `src/app/fonts/*.woff2`. Phase
3's gate asserts **zero failed requests**, and decision E in the legacy plan
dropped a third-party embed specifically so no gate would depend on someone
else's uptime. **The replacements must be self-hosted woff2 too** — a
`fonts.googleapis.com` link would break that invariant. (Google Fonts are fine
for a *comparison* page; not for the app.)

**2. The type scale was calibrated against Bodoni Moda *as adjusted*.**
`fonts.ts` carries `size-adjust: 102.3%` on the display face, and its own comment
says the rem scale in `globals.css` "was measured against Bodoni Moda *as
adjusted*". That adjustment was originally calibrated to match **PP Fragment**,
a commercial face Terra never used. Swapping the display face means:

- the 102.3% value becomes meaningless — it describes a face being replaced
- `--text-hero` 3.5rem, `--text-h2` 3rem, `--text-h3` 1.5rem and the 541/768px
  step-downs were all measured against the outgoing face
- **the scale must be re-derived, not carried over**

**3. Open Sans → Montserrat changes body metrics too.**
`fonts.ts` notes Open Sans deliberately carries *no* `size-adjust` because it is
"the intended face". Montserrat is wider at the same nominal size and has
different vertical metrics, so line lengths, `--text-body` 1rem/1.75 and the
measure of every paragraph shift. The existing contrast and layout gates were
measured against Open Sans.

**Consequence: typography needs its own phase, before composition.** Re-deriving
the scale after the sections are laid out would mean measuring twice.

### Candidate shortlist for the Roca One match

Target character: soft terminals, low stroke contrast, warm, slightly rounded,
light weight. Bodoni Moda is the opposite on every axis, so this is a real change
of register.

| Candidate | Why it is a candidate |
|---|---|
| **Fraunces** | Variable, with explicit `SOFT` and `WONK` axes — tunable *toward* Roca One rather than merely near it |
| **Petrona** | Warm, low contrast, light weights available |
| **Faustina** | Humanist, warm, gentle terminals |
| **Newsreader** | Soft, low contrast, designed for reading |
| **Literata** | Sturdy, warm, very low contrast |
| **Zilla Slab** | Geometric soft slab — closest to Roca One's slab-ish structure |

To be rendered with **Terra's real headings** and compared side by side before
anything is committed.

## 28. Display face chosen: **Petrona** (2026-08-28)

Picked from the rendered comparison of six candidates against Terra's real
headings. Petrona's read in that comparison: warm, low contrast, light weights
that hold at hero size, quietest of the six — it will not fight the photography.
Recorded trade-off: less distinctive than Fraunces.

**Final type system:**

| Role | Was | Now |
|---|---|---|
| Display | Bodoni Moda (variable) | **Petrona** |
| Body | Open Sans (variable) | **Montserrat** |
| Script accent | Sacramento | **Sacramento**, demoted to rare accent |

Both new faces are Google-hosted **variable** fonts and must be self-hosted as
woff2 in `src/app/fonts/`, matching the existing `next/font/local` setup —
`fonts.ts` guarantees no runtime request leaves the origin.

## 29. Typeface metrics measured — `scripts/measure-typefaces.mjs`

Both faces downloaded, latin subset, **self-hosted** in `src/app/fonts/`
(`Petrona-Variable.woff2` 43 KB, `Montserrat-Variable.woff2` 37 KB) alongside
the three already there. Measured in Chromium at 100px/weight 400, fonts inlined
as data URIs so the bytes measured are provably the bytes that ship.

### Display — Bodoni Moda → Petrona: **the old scale cannot be carried over**

| | x-height | cap-height | x:cap | specimen width |
|---|---|---|---|---|
| Bodoni Moda @102.3% (effective) | 47.06 | 76.72 | **0.613** | 1449.59 |
| Petrona (unadjusted) | 44.30 | 64.09 | **0.691** | 1353 |

The two faces are **differently proportioned**. Matching x-height wants
**106.2%**; matching cap-height wants **119.7%** — a **13.5-point disagreement**.
No single `size-adjust` satisfies both, so option (b) — "hide the swap behind an
adjustment and keep the measured rem scale" — **is not available**. This
confirms the plan's original position: the scale needs re-deriving.

Bodoni Moda is a Didone with an unusually small x-height relative to its
capitals; Petrona is a normally proportioned text serif. That difference is
precisely why Petrona reads warmer, so it is not a defect to correct away.

**Recommended starting point: `size-adjust: 106.2%` (match x-height).**
- Moves display line length by **−0.9%** — effectively unchanged, so headings
  keep their measured line breaks and the 541/768px step-downs survive.
- Capitals render smaller than Bodoni's. Acceptable: x-height governs perceived
  text size, and Terra's headings are sentence/title case, not all-caps.
- Matching cap-height instead (119.7%) would set headings **+11.7% wider** and
  break every measured line break.

Still a starting point, not a final value — it must be confirmed visually on the
real page, which is Phase 3's gate.

### Body — Open Sans → Montserrat: vertical size is free, **width is not**

| | x-height | cap-height | x:cap | specimen width |
|---|---|---|---|---|
| Open Sans | 53.52 | 71.38 | 0.750 | 1453 |
| Montserrat | 52.50 | 70.00 | 0.750 | 1582 |

Identical proportions, so **`size-adjust: 102%`** preserves vertical size
cleanly — the targets agree to 0.0 points.

**But the specimen sets +11.0% wider.** This is the real cost of the body swap
and it is not fixable with `size-adjust`, which scales both axes together.
Consequences to work through in Phase 3:

- ~10% fewer characters per line at any given container width
- `--text-body` 1rem/1.75 and every paragraph measure need re-checking
- The existing contrast and layout gates were all measured against Open Sans
- Montserrat's wide, geometric caps will make uppercase nav labels and eyebrows
  noticeably wider — the header has a fixed horizontal budget

### ⚠ Error caught: the first measurement was confidently wrong

Version 1 linked the faces as `file://` URLs from a `page.setContent` document.
Chromium refuses `file://` subresources from a non-`file://` origin, so **all
four faces silently fell back to the default serif** — and the script reported
four *identical* metric sets (x-height 55, cap 73, width 1579 for every face)
with a clean, plausible-looking `size-adjust: 102.3%` recommendation.

Two fixes, both kept: faces are now **inlined as data URIs** so there is no
request to block, and the script **asserts the rows are distinct** before
reporting — identical metrics across four different typefaces now throw instead
of printing. A measurement that cannot fail loudly is not a measurement.

---

# Addendum 4 — five missing photographs supplied (2026-08-28)

Delivered to `.planning/2026-08-27-homepage-nav-redesign/assets/`. Every file was
opened and **visually confirmed against its filename** before being counted —
§3's Mahale entry is the standing reminder that a filename is not evidence.

## 30. What arrived — measured, not assumed

| File | Pixels | Bytes | Subject — verified by eye | Verdict |
|---|---|---|---|---|
| `udzungwa.png` | **2333×1360** | 5.10 MB | Rainforest escarpment, cloud, a tall waterfall (reads as Sanje), cane field and a roofed building in the foreground | ✅ **Best asset in the set** — full-bleed capable |
| `mahale chimpanzee.png` | 1600×900 | 2.57 MB | **Two chimpanzees** in dense green undergrowth | ✅ Genuine chimps — supersedes the hippo |
| `lake natron.png` | 1024×567 | 595 KB | Large flamingo flock on shallow water, blue escarpment behind | ⚠ Right subject, **too small for full-bleed** |
| `katavi.png` | 786×416 | 510 KB | Zebra herd with two giraffe on dry floodplain | ⚠ Right subject, **card-scale only** |
| `Lake Tanganyika.png` | 900×584 | 1.05 MB | **Satellite/orbital composite** of the rift lake — not a ground photograph | ❌ Wrong *kind* of image (see below) |

## 31. The photography gap ledger, revised

§3 listed four places at zero originals plus a wrong-subject Mahale. Three of
those four are now solved and Mahale is solved properly:

| Place | §3 status | Now |
|---|---|---|
| Lake Natron | 0 ❌ | **1 ✅** (small) |
| Katavi | 0 ❌ | **1 ✅** (small) |
| Udzungwa | 0 ❌ | **1 ✅** (large) |
| Mahale | 1 ⚠ hippo | **1 ✅ chimpanzees** |
| Lake Tanganyika | 0 ❌ | 1 ❌ satellite, not photography |
| **Kitulo** | 0 ❌ | **0 ❌ — still zero** |
| **Pemba / Pangani / Saadani** | 0 ❌ | **0 ❌ — still zero** |
| **Gombe (chimpanzees)** | 1 ⚠ a bird | **1 ⚠ — unchanged** |
| **Community / impact photography** | 0 ❌ | **0 ❌ — still zero, and it is what Travel With Purpose and Save the Mountains §7 need** |

**§3 is no longer the blocking risk it was.** It is now a short, specific list.

## 32. What this does to the manifesto (§3 of the brief)

The manifesto names **Kilimanjaro → Natron → Mahale → Ruaha → Kitulo → Mafia**.

| Line | Photography |
|---|---|
| Kilimanjaro | ✅ 13 originals (§13) |
| Lake Natron | ✅ **new** — but 1024px wide |
| Mahale | ✅ **new** — 1600px, correct species |
| Ruaha | ✅ ~5 originals |
| **Kitulo** | ❌ **the only line still unillustrated** |
| Mafia | ✅ 10 originals |

Decision B said build only what we can photograph. **Five of six lines are now
buildable.** One decision remains and it is a copy decision, not a build one:

- **Drop to a five-line manifesto** — reads fine; the brief's rhythm survives.
- **Replace the Kitulo line with Udzungwa** — the strongest recommendation.
  Udzungwa is the highest-resolution image in the entire project, it is the same
  editorial register Kitulo was chosen for (Southern Highlands, forest, endemism,
  not a Big Five cliché), and rewriting the line to name Udzungwa is **not** a
  substitution — the line would name what the photograph actually shows.
- **Hold the sixth slot** until Kitulo photography exists.

This does not violate Decision B. What Decision B forbids is a *line naming
Kitulo over a photograph taken elsewhere*.

## 33. ⚠ Lake Tanganyika is a satellite image, not a photograph

It is an orbital composite of the rift valley — green-and-ochre land, deep blue
lake, cloud. Verified by eye; unmistakable.

It cannot do the job §3 needs. A photography-led editorial page uses satellite
imagery as **cartography**, never as a full-bleed emotional statement. Dropped
into the manifesto or hero rotation it reads as a map that has lost its labels.

Where it *could* earn a place: an orientation/geography panel, a "where we
operate" graphic, or a Save the Mountains context diagram. Those are all
deliberate design decisions, not slots that exist in the current plan.

**Lake Tanganyika still has zero usable landscape photography** — which matters,
because the company is named after it.

## 34. ⚠ Resolution: three of the five cannot go full-bleed

A full-bleed section at a 1440px viewport needs ≥1600px of real pixels to avoid
visible upscaling, and roughly double that to hold up on a 2× display.

| File | Full-bleed @1440 (1×) | Retina (2×) | Honest ceiling |
|---|---|---|---|
| `udzungwa` 2333px | ✅ | ⚠ sharp to ~1166 CSS px | Full-bleed statement |
| `mahale` 1600px | ✅ just | ❌ | Full-bleed at 1×, no headroom |
| `lake natron` 1024px | ❌ | ❌ | Contained / asymmetric pair / large card |
| `katavi` 786px | ❌ | ❌ | **Card only** |
| `Lake Tanganyika` 900px | ❌ | ❌ | Not for photographic use at all |

Natron and Katavi are real, correct, usable images that **cannot carry a
full-width composition**. Either they sit in the asymmetric-pair and card
positions, or larger originals are requested. Upscaling them is not an option:
the brief's whole premise is that the photography is the argument.

## 35. Format and naming — these are not shippable as-is

Every file is **PNG**. `public/assets/` holds 25 `.jpg` photographs and PNG only
for the five logos — the repo already treats PNG as a logo format.

- `udzungwa.png` is **5.1 MB** for one image. As JPEG q82 it should land near
  400–600 KB; AVIF/WebP lower still. Shipping 5 MB above the fold would undo
  every performance property the existing gates protect.
- Filenames carry **spaces and capitals** (`Lake Tanganyika.png`,
  `mahale chimpanzee.png`). The convention in `public/assets/` is lowercase
  kebab-case, frequently `<subject>-at-<place>` — `hipo-at-mahale.jpg`,
  `zebra-at-mikumi.jpg`.

Phase 1 intake step: convert to JPEG (or WebP/AVIF), rename to
`kebab-case.jpg`, move into `public/assets/`, and **retire
`hipo-at-mahale.jpg` from any chimpanzee context** — it is a hippo and is
already shipped.

## 36. ⚠ Provenance is unknown — and one file carries a © mark

This is §19's rights question landing on concrete files.

- `mahale chimpanzee.png` has a **visible `©` glyph in the top-left corner** of
  the image itself.
- **All five have had their metadata stripped** — no `tEXt`, `iTXt`, `eXIf` or
  `tIME` chunk survives in any file. Nothing about author, source or licence can
  be recovered from the files.
- All five are PNGs at web-display dimensions (786–2333px), not camera
  originals. That shape is consistent with images saved from web pages.

Stated plainly: **these are not established as Terra's own photography or as
licensed stock.** The plan already refuses to publish unproven claims (R1/R2/R3);
publishing a photograph whose licence is unproven is the same failure in a
different medium, and it is the one that carries legal exposure.

Before any of these five reaches `public/assets/`, each needs a source and a
licence. This is now **Decision K**.

## 37. What is still needed — the short list

1. **Kitulo** — one landscape original (or approve the Udzungwa swap in §32).
2. **Community / impact photography** — still zero, and Travel With Purpose on
   the homepage plus Save the Mountains §7 both require it. Unchanged since §3.
3. **Expedition documentary photography** — unchanged since §18; §6 stays out.
4. **Larger originals for Natron and Katavi**, if either is wanted full-bleed.
5. **A real Lake Tanganyika photograph** — the satellite image does not replace one.
6. **Gombe chimpanzees**, if Gombe is to appear at all.
7. **Source and licence for all five delivered files** (§36).

---

# Addendum 5 — three images replaced (2026-08-28, later)

Katavi, Lake Natron and Lake Tanganyika were re-supplied. All three re-opened and
re-measured. **This supersedes §33 and §34.**

## 38. The replacements — measured and verified

| File | Was | Now | Subject — verified by eye |
|---|---|---|---|
| `lake tanganyika.png` | 900×584 **satellite composite** | **2048×1502**, 3.39 MB | ✅ **A real photograph** — elevated view along a forested escarpment falling to the lake, pale sand shoreline, deep blue water to a hazy horizon, cumulus over the ridge |
| `lake natron.png` | 1024×567 | **2048×1366**, 2.45 MB | ✅ Huge flamingo colony **with grey juveniles**, one bird in flight, volcanic massif behind, mirror-flat water |
| `katavi.png` | 786×416 | **1920×1080**, 3.10 MB | ✅ Two giraffe on green floodplain, **borassus palms**, and a **hippo pod** in the channel at lower right |

## 39. ✅ §33 is resolved — Lake Tanganyika now has a photograph

The satellite composite is gone. The replacement is a genuine landscape frame and
a strong one: it carries depth, a horizon, and the escarpment-into-water geology
that makes the rift lake legible without a caption.

This closes the finding that mattered most in Addendum 4. **The lake the company
is named after can now be shown.** It is also the natural image for a Lake
Tanganyika brand moment anywhere on the site — nothing else in the library
depicts it at all.

One compositional note: at **1.364** it is the squarest asset in the set. Cropped
to a 16:9 full-bleed band it yields 2048×1152 — still comfortably above the
1600px threshold — but the crop eats most of the sky, and the sky is where the
depth lives. It rewards a taller band (3:2 or 4:3) or a portrait-leaning
asymmetric pair more than a thin cinematic strip.

## 40. ✅ §34's resolution ceiling is largely lifted

| File | Pixels | Ratio | Full-bleed @1440 (1×) | Retina (2×) |
|---|---|---|---|---|
| `udzungwa` | 2333×1360 | 1.715 | ✅ | ⚠ sharp to ~1166 CSS px |
| `lake tanganyika` | 2048×1502 | 1.364 | ✅ | ⚠ to ~1024 |
| `lake natron` | 2048×1366 | 1.499 | ✅ | ⚠ to ~1024 |
| `katavi` | 1920×1080 | **1.778 — exact 16:9** | ✅ | ⚠ to ~960 |
| `mahale chimpanzee` | 1600×900 | 1.778 | ✅ just | ❌ |

**Four of five are now full-bleed statement images.** Katavi arrives at exact
16:9 and needs no crop at all for a cinematic band.

`mahale chimpanzee.png` is now the **smallest asset in the set** — the one that
did not get replaced. It clears 1× at 1440 with nothing to spare. It is fine in
an asymmetric pair or a contained figure; it is the weakest candidate for a
full-bleed hero.

## 41. What did NOT change

- **Provenance is still unknown.** All three replacements have **no `tEXt`,
  `iTXt`, `zTXt`, `eXIf`, `tIME`, `pHYs` or `iCCP` chunk** — metadata stripped,
  same as the first delivery. **Decision K stands unresolved** for all five.
  Higher resolution narrows the "saved from a web page" reading but proves
  nothing about licence.
- **Still PNG, and now heavier.** The set is **16.4 MB across five files**, up
  from 9.6 MB. Katavi alone went 510 KB → 3.10 MB. The conversion step in Phase 1
  is no longer housekeeping — at these sizes it is the difference between a fast
  page and a broken one.
- **Filenames still carry spaces.** `Lake Tanganyika.png` → `lake tanganyika.png`
  fixed the capitals but not the space; `mahale chimpanzee.png` unchanged.
- **The gap list of §37 is unchanged:** Kitulo, community/impact photography,
  expedition documentary, Gombe chimpanzees. Nothing in this delivery touches
  those.

## 42. Where the photography question now stands

Of the nine gaps §3 opened, **five are closed with verified, full-bleed-capable
photographs** (Natron, Katavi, Udzungwa, Mahale, Lake Tanganyika). The
photography risk is no longer a threat to the concept — it is a short list of
named absences.

**The binding constraint has moved.** It is no longer resolution or subject
matter. It is:

1. **Licence** (Decision K) — five unattributed files, one with a visible © mark.
2. **Community / impact photography** — still zero, and two sections need it.
3. **Kitulo** (Decision L) — one manifesto line.

Two of those three are answers only the user holds.

---

# Addendum 6 — nomad's "Enhancing Lives" page (2026-08-28)

> Source: `screencapture-nomad-tanzania-enhancing-lives-2026-08-28-11_15_25.png`
> (1912 × 19245), supplied by the user with the note: *"the enhancing lives
> section in nomad is like the save the mountain to us."* Sliced into 13 frames
> and read. This is the **structural** reference for
> `/travel-with-purpose/save-the-mountains`.
>
> ⚠ Read as a competitor's page — a layout grammar to learn from, **not** copy to
> lift. Decision I still stands: nomad supplies the font only. What follows is
> recorded because the user named it the analogue, and because it re-frames the
> R2/R3 problem (see §46).

## 43. The page skeleton, top to bottom

| # | Band | Shape |
|---|---|---|
| 1 | Hero | Full-bleed **documentary portrait** — a craftsman at a workbench, not a landscape. Centred eyebrow `ENHANCING LIVES`, then a three-line serif statement: *"Talent is everywhere, opportunity is not"* |
| 2 | Mission | Flat pale-grey band, centred, **no image**. Sans heading "And so our mission is simple" + three short paragraphs |
| 3 | "Explore our projects" | Section title with a red down-arrow — an explicit reading-direction cue |
| 4+ | **Project stream** | A long scrolling stream of story cards, grouped under sticky left-hand category labels |

## 44. The project stream — the actual mechanism

This is the part worth stealing structurally. It is **not** a grid of equal
cards. It is a two-column stream:

- **Left column** — a large serif **category label** on a grey plate
  (`Lifelong Learning & Growth`), which *sticks* while its stories scroll past.
  A dashed hairline curve runs the full height of the left gutter as a
  connective thread between categories.
- **Right column** — a vertical stream of story cards in **at least four
  different shapes**, deliberately never repeating twice in a row:

| Card shape | Example |
|---|---|
| Asymmetric image **pair** (wide + narrow) over eyebrow/headline/body/link | `222,946 meals provided across remote Tanzania` |
| Same pair, second instance | `Jacky's journey from Kisaki to conservation` → `WATCH JACKY'S VIDEO →` |
| **Side-by-side**: single image left, copy right, no link | `Bridging the supply gap` |
| **Full-width video still** with play button, copy beneath | `181 training days for our rookie guides` |

Every card carries a small uppercase **eyebrow that names the programme strand**
(`INVESTING IN EDUCATION`, `CREATING CAREER PATHS`) above the headline. The
eyebrow is the taxonomy; the left label is the chapter.

## 45. The headline formula — a number that is a *result*

Nomad's strongest device, and the one Terra cannot currently copy:

- `222,946 meals provided across remote Tanzania`
- `181 training days for our rookie guides`
- `over 300 items including sports equipment, pens and pencils`

The headline **is** the achievement, stated as a counted quantity, with the
one-sentence body doing nothing but locating it in time ("has grown again in
2025", "Last year"). No adjectives, no mission language at the card level — the
mission band at the top has already done that job.

## 46. The full band order, and the two closing CTAs

| # | Band | Notes |
|---|---|---|
| 1 | Hero | full-bleed documentary portrait + serif statement |
| 2 | Mission | flat grey, centred, no image |
| 3 | `Explore our projects` + red down-arrow | reading-direction cue |
| 4 | **`Lifelong Learning & Growth`** | sticky label + story stream |
| 5 | **`Health & Wellbeing`** | sticky label + story stream |
| 6 | **`Conservation & Environment`** | sticky label + story stream |
| 7 | Two-up CTA | `Help us make a difference` → **MAKE A DONATION**, beside `Nomad Impact Report` → **DISCOVER MORE** |
| 8 | `Related blogs` | three cards, all eyebrowed `ENHANCING LIVES` |

The eyebrow taxonomy observed across the stream, which is finer-grained than
the three category labels: `INVESTING IN EDUCATION`, `CREATING CAREER PATHS`,
`BEDS FOR MEDS`, `MAKING NOMAD THE ULTIMATE WORKPLACE`, `SUPPORTING
CONSERVATION PARTNERS`, `SHARING OUR LOVE OF THE NATURAL WORLD`, `CONSERVATION
DRIVEN BY TOURISM`.

One further card shape not listed in §44: a **four-image mosaic with no copy at
all** (slice 08) — a pure photographic interlude between two stories.

## 47. ⚠⚠ Nomad's page is the strongest argument yet that R1–R3 are right

The user offered this as a *layout* reference. Read closely, it is also an
**evidence** reference, and it cuts the way the plan already assumed.

**Every headline on nomad's page is a counted result they own:**

> `222,946 meals provided` · `181 training days` · `50 watchtowers built` ·
> `over 7,500 individuals` seen · `over 3,000 people` performed to ·
> `70% of camp teams` recruited locally · `460 girls` engaged · `fourteen
> interns` · `Seventeen guides`

Terra has **none of these**. There is no counted Terra result anywhere in the
KINAPA deck, because Terra is not in the deck. Building this page shape with
Terra's current evidence would produce a page whose every slot demands a number
Terra cannot supply — which is exactly the pressure R1 exists to resist.

**And nomad models the honest register in its own words.** Where nomad's
contribution is support rather than authorship, it says so plainly, and it names
the partner:

| Nomad's wording | What it does |
|---|---|
| *"we team up with our project partners, **Lion Landscapes**, to work with communities…"* | credits the partner, claims only the teaming-up |
| *"using people resources, camp logistics and the camps themselves to help facilitate the projects and initiatives **we support**"* | the closing mission line — the whole page is framed as *support* |
| *"in collaboration with our partner, **Elle Peut Naidim**, we engaged with 460 girls"* | names the partner *before* the number |
| *"This is **Laraposho**, a Nomad scholarship recipient"* | the achievement is the person's; Nomad's claim is the scholarship |

This is R3's recommended wording appearing verbatim in the reference the user
chose. **"A project we support, in partnership with CAI Bergamo and
TANAPA/KINAPA" is not a hedge — it is the same move nomad makes on its own
flagship page**, and nomad makes it while holding far more evidence than Terra
does.

## 48. ⚠ What this reference costs: it is built entirely of people photography

Counted across the 13 slices: **25+ distinct photographs**, and essentially all
of them are documentary photographs of **identifiable people** — schoolchildren
eating, a teacher at a blackboard, a guide in a vehicle, a bartender, a medical
outreach team, rangers, a theatre performance, Maasai community members. There
is roughly **one landscape** in the entire page.

Terra's photography ledger for this category (findings §3, §31, §37, §42) reads:

> **Community / impact photography: zero. Unchanged since §3.**

The five delivered images are Natron, Katavi, Udzungwa, Mahale and Lake
Tanganyika — four landscapes and one wildlife frame. **Not one of them can
appear on a page built to this pattern.** The pattern's subject is people.

**Conclusion:** adopting nomad's Enhancing Lives structure does not reduce the
photography requirement — it raises it, and it re-points it. Landscape and
wildlife photography is the wrong medium for this page entirely. This makes
community/impact photography the single hardest blocker on the Save the
Mountains track, ahead of Decision G.

---

# Addendum 7 — Phase 1, the content contract (2026-08-28)

## 49. ⚠ The deck has **seven** project aims, not six

The brief supplied six pillars and findings §16 recorded the deck as confirming
them. Reading slides 36–37 out of the `.pptx` XML directly during Phase 1 gives
**seven**:

| # | Italian original (typos as found) | Clean translation |
|---|---|---|
| 1 | *Organizzare il progetto di educazione e sostenibillita' in motagna per incoraggiare comportamenti verso IMPRONTA ZERO* | Education toward a zero footprint |
| 2 | *Promovere una cultura della sostenibilita' e dell'economia circolare che "si rigenera da sola"* | A circular economy that regenerates itself |
| 3 | *Offire ai giovani esperienze formativa e di vita su la montagna* | Formative experience for young people |
| 4 | *Elevare il senso di responsabilita verso le generazione future, l'amore per l'ambiente e la ricerca della salute anche nella vitadi tutti i giorni* | Responsibility toward future generations |
| 5 | *Riconoscere il ruolo fondamentale e l'impegno delle organizzazioni di volontariato per montagne* | Recognition for mountain volunteers |
| 6 | *Promore l'alpinismo* | Mountaineering as a discipline |
| 7 | *Incoraggiare l'attivita' fisica, sani stile di vita e di benessere per tutti* | Physical activity and wellbeing for all |

Six of the seven lines carry a typo in the source, which is why §20's "rewrite,
don't render literally" applies to all of them.

**All seven ship.** Dropping one to reach the brief's count would mean guessing
which, and the two most plausibly merged in the user's six are **6
(mountaineering)** and **7 (wellbeing)** — adjacent in the source and adjacent in
meaning. Flagged for the user rather than resolved silently.

## 50. ✅ Archive photography found for Ruaha, Mafia and Kilimanjaro

Measured out of `old/wp-content/uploads/`, originals only, and **opened by eye**:

| Place | File | Size | Verified subject |
|---|---|---|---|
| Ruaha | `lion-at-ruaha.jpg` | 1524×933 | A lioness crouched at a waterhole ✅ |
| Mafia | `mafia-8.jpg` | **2133×1423** | A lantern-lit canopied daybed on the shore at dusk ✅ |
| Kilimanjaro | `rongai-new-1.jpg` | **1920×1280** | Porters and trekkers on the high moorland, Kibo ahead ✅ |
| Kilimanjaro | `machame-1.jpg` | 1600×900 | The montane forest belt |

**This matters because it is unblocked.** These are Terra's own, from the same
WordPress export that `scripts/copy-assets.mjs` already drew the 25 shipped
photographs from — the same provenance, so **decision K does not apply to them**.
Intake is a mechanical copy-and-rename whenever composition needs it.

⚠ **`lion-at-ruaha.jpg` at 1524×933 is below the 1600 px floor** for a full-bleed
band at 1440 px. It is the manifesto's one line whose photograph cannot carry a
full-bleed treatment; `mafia-8` and `rongai-new-1` both clear it.

Also noted and **avoided**: the largest Mafia file after `mafia-8` is
`whale-shark-research-…-ralph-pannell-aqua-firma-2000.jpg`, whose filename names
two third-party photographers. Left alone.

## 51. Gate status at the end of Phase 1 — 16 of 18 green

Full suite re-run against a production build.

**Green (16):** phases 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, plus
`verify-contrast`, `verify-cultural`, `verify-navigation`.

**Failing (2), and neither is Phase 1's:**

| Gate | Failing checks | Cause |
|---|---|---|
| `verify-phase4` | verbatim copy; section order (`absent: hero`) | Both key on strings the **new header** no longer renders — `"Remarkable Safari Territory"`, `"FAQ's"`, `"WILDLIFE"`, `"MT-TREKKING"`, `"ZANZIBAR"`, `"CULTURAL"`. The `hero` check's needle *is* the old tagline. |
| `verify-phase9` | verbatim copy; internal links | Same nav labels, plus `404` on `/southern-circuit/`, `/western-circuit/`, `/northern-circuit/`, `/itineraries/`, `/enhancing-lives/` |

**`src/content/site.ts` is untracked (`??` in git status)** — a new file the
in-flight navigation redesign created and never committed. Every one of these
six failures is a nav label or a nav route from that file. Phase 1 did not touch
it. This is precisely the outstanding verification findings §4 flagged when it
found that plan at "Phase 5, implementation complete, verification pending".

**Phase 2 owns the fix.** When decision A lands `site.ts` once with the new
taxonomy, `verify-phase4`'s `ORDER` needle for `hero` and both gates' verbatim
sets have to be re-pinned to the new header. Chasing them now would mean pinning
them twice.

**Phase 1 caused two failures and fixed them.** Declaring not-yet-existing
photographs inside `home.ts` broke `verify-phase4`'s image-manifest checks, which
assert that every image literal in that file matches a real file on disk. The
gate was right. Resolved by moving them to `src/content/pending-assets.ts`, which
the gate does not scan — the invariant survives intact and the pending set gets a
single discoverable home. **The gate was not weakened.**

## 52. ⚠ §51 was right about the fix and wrong about one cause

§51 attributed both `verify-phase4` failures to the untracked `site.ts`. The
re-measured baseline at the start of Phase 2 — same working tree, nothing
edited — shows that is only true of one of them.

The `section order — absent: hero` failure is **`home.ts`'s**, not `site.ts`'s.
That check's needle for the hero is the string `Remarkable Safari Territory`, and
`home.ts`'s hero already carries decision H's line instead:

```
- eyebrow: 'WELCOME TO YOUR SAFARI PARTNER IN AFRICA'   - tagline: 'Remarkable Safari Territory'
+ eyebrow: 'WELCOME TO'                                 + tagline: 'Beyond Serengeti and Zanzibar'
```

Two consequences, both worth having in writing:

1. **`Remarkable Safari Territory` renders nowhere on the homepage any more.**
   `verify-phase9`'s note explains why: on the live site that string sits in a
   header container hidden at every breakpoint, and it passed the *homepage*
   gate only because `HeroSlider` happened to carry the identical phrase as the
   hero tagline. Decision H ended the coincidence. `header.tagline` still holds
   the string in `site.ts` and `SiteHeader` still never renders it — it reaches
   the page only as serialised props, which is why a source-text grep finds it
   and a text-node walk does not.
2. **Phase 1's "additive, nothing existing was edited" is not quite accurate.**
   The hero was edited. It did not show up as a new failure because the gate
   truncates its failure list at six entries and the six nav labels filled it —
   `WELCOME TO YOUR SAFARI PARTNER IN AFRICA` was missing all along and only
   became visible once the nav labels were re-pinned away.

**The lesson is about the gate output, not about the edit.** A truncated failure
list reads like a complete one. Both strings are now named in `NOT_CARRIED` with
decision H as the reason, so neither can be silently reverted in either
direction.

## 53. The header's horizontal budget, re-measured — `scripts/measure-nav-fit.mjs`

`verify-phase3` and `verify-navigation` both assert the desktop nav sits on one
row without overflow at 1241 / 1440 / 1800px. Both are booleans: they say
*whether* it fits and never *by how much*, so a menu that clears by 4px passes
and breaks on the next label. Phase 2 replaced seven short labels with six longer
ones and `Enquire` with `PLAN MY JOURNEY`, which is exactly the change those
gates cannot report on. Measured instead:

| width | nav column | nav ink | slack | CTA button |
|---|---|---|---|---|
| 1241px | 801 | 662 | **+139** | 159 |
| 1300px | 856 | 662 | +194 | 159 |
| 1440px | 988 | 662 | +326 | 159 |
| 1600px | 1138 | 662 | +476 | 159 |
| 1800px | 895 | 743 | +152 | 189 |

Four things the table says that the booleans do not:

- **Six items cost the same ink as the old seven** — 743px at 1800px, to the
  pixel, against `SiteHeader`'s note from the first cut. The labels grew;
  dropping `HOME` and `GALLERY` paid for it exactly.
- **1241px is the binding width, not 1800px.** It is where the nav appears at
  all, and its +139px is the smallest margin in the table. The intuition that the
  widest viewport is the safest one is backwards here, because the nav column is
  `1fr` and the fixed cells do not shrink.
- **1800px reads wider only because `--breakpoint-wide` scales the type ×1.2.**
  Same six labels, 662 → 743px, and the CTA 159 → 189px. A first pass misread
  this as a font-loading artefact; it is the token.
- **The contact strip still fits one line, not two.** 384px of CTA column holds
  a 189px button and one 166px contact. `SiteHeader`'s "both contacts wanted
  440px into the 378px that leaves" survives the relabel.

## 54. Phase 2's gate ledger — seven re-pins, and one that should not have happened

Seven gates key on the header. Every one that changed is listed with what moved
and why, because "re-pinned the gates" is the sentence under which coverage
quietly disappears.

| Gate | What was re-pinned | Coverage after |
|---|---|---|
| `verify-phase4` | archived `NAV_LABELS` out of the required set; `Enquire` and the hero eyebrow into `NOT_CARRIED`; the `hero` order needle; the modal opener's button text | **+3 checks** (25, was 22) |
| `verify-phase9` | the same label set and `Enquire`; `NOT_BUILT_YET` rebuilt from the new taxonomy | **+3 checks** (35, was 32) |
| `verify-phase14` | `Enquire`; `/cultural/` added to `SHIPPED_NAV_PATHS` | 23, was 22 |
| `verify-phase5` | two drawer disclosure parents → four; CTA label ×3 | 56, unchanged |
| `verify-phase10` | two drawer disclosure parents → four; CTA label ×2 | 69, unchanged |
| `verify-phase7` | the supersession check's needle `SAFARIS` → `DESTINATIONS`, **and a fourth clause added** | 44, unchanged |
| `verify-navigation` | `EXPECTED` rewritten; six new checks | **+6 checks** (46, was 40) |
| `verify-phase3` | **nothing — reverted** | 41, unchanged |

**The `NAV_LABELS` problem, and why deleting them was not an option.** Phases 4
and 9 fed the archived 11-item WordPress menu into their verbatim sets, so the
redesign made them fail on a *decision*. Deleting the labels would have fixed the
red and shrunk what the gates cover — the failure mode `NOT_CARRIED` exists to
prevent. Instead they moved to `ARCHIVED_NAV_LABELS`, and `APPROVED_NAV` took
their place: 19 labels, asserted just as strictly, plus a check that the seven
genuinely retired labels do **not** render and one that `GALLERY` left the menu
for the footer. Proved by mutation, not by a green re-run — relabelling
`ITINERARIES` to `ZANZIBAR` in `site.ts` fails both new checks in both gates, by
name.

**`verify-phase3` is the one to remember.** It was re-pinned to
`PLAN MY JOURNEY` on the assumption that it drives a real page. It does not: it
drives `/components`, whose header comes from `src/app/components/fixtures.ts` —
deliberately independent scaffolding that still carries the archived menu and the
`Enquire` CTA, because its subject is component behaviour under realistic
strings. The gate then timed out looking for a button that exists only on the
shipping pages, and the timeout message named the locator rather than the page,
which is what made it look like a defect in the header. Reverted, with the reason
written at the call site so the next pass does not repeat it. **The header label
appears in three places in this repo and only two of them are the site.**

## 55. ✅ The superseded plan's generic disclosure path paid for itself

Phase 2's task list said "extend `SiteHeader` + `NavDrawer` for the CTA and the
four-child dropdown". Neither component needed extending.

- The dropdown maps `item.children` with no arity assumption, so four children
  and six children work for the same reason two did. The panel is
  `min-w-[220px]` and content-sized above that; `Climbing Kilimanjaro` renders
  without wrapping.
- Two disclosure parents became four with no component change, in both surfaces.
- The header CTA already rendered as a gold `primary` button in the header and at
  the foot of the drawer. `PLAN MY JOURNEY` is a relabel of that field, not a
  second button.

The only component edits Phase 2 made are `SiteFooter` gaining a `links` list,
and two stale measurements in `SiteHeader`'s notes. That is the whole return on
decision A: the superseded plan's *behaviour* was worth keeping precisely because
it was written against `NavItem` rather than against seven specific items.

**The one shape that did change is the footer.** `FooterContent.links?:
NavItem[]` is new — optional, so every existing footer renders unchanged, and
`NavItem[]` rather than a new type so a privacy page or terms link needs no
further type work. Rendered under the brand blurb rather than as a fourth column:
the band is `tablet:grid-cols-3` and measured that way, and one link does not
fill a column.

---

# Addendum 7 — Phase 3, typography measured on the real page (2026-08-28)

## 56. ⚠ Petrona has no `opsz` axis — and two gates assert one

The five shipped faces, axes read straight out of the `fvar` table of the woff2
files in `src/app/fonts/` (brotli stream decompressed and parsed; not looked up):

| Face | Axes |
|---|---|
| Bodoni Moda | `wght 400…400…900`, **`opsz 6…11…96`** |
| **Petrona** | `wght 100…400…900` — **no `opsz`** |
| Open Sans | `wght 300…400…800` |
| **Montserrat** | `wght 100…**100**…900` — note the **default instance is Thin** |
| Sacramento | static, no `fvar` |

### What this breaks

`globals.css` binds `font-variation-settings: "opsz" 11` to
`h1, h2, h3, h4, blockquote`. On Bodoni that is load-bearing: browsers apply
`font-optical-sizing: auto` by default, which drives `opsz` from the *font-size*,
so a 56px heading would otherwise render Bodoni's 56-ish display cut — the thin
hairlines Phase 2 calibrated 11 to hold. The declaration overrides that.

**Petrona has no such axis, so the declaration names nothing.** It is not
harmful; it is dead.

The problem is what depends on it. `verify-phase8` §8b and `verify-phase13` both
assert `cs.fontVariationSettings.includes('11')` over every display-serif run.
`getComputedStyle` returns the **declared string**, not a resolved axis value, so
both checks keep passing on a face that has no `opsz` — asserting a string about
a property that no longer exists. That is precisely the shape of failure §54
warned about: a gate whose subject quietly leaves while the check stays green.

### Resolution

The declaration is removed and the coverage **moves rather than shrinks**:

- `verify-typography.mjs` (new, Phase 3.7) asserts the general invariant —
  **every `font-variation-settings` axis declared anywhere resolves to an axis
  the rendering face actually has**. That check would have caught this on its
  first run; the `opsz 11` assertion could never have.
- `verify-phase8` §8b and `verify-phase13`'s copy are retired with the reason
  written at the call site, pointing at the new gate.

### And a second hazard in the same table

**Montserrat's default instance is `wght 100` (Thin), not 400.** Open Sans
defaults to 400, so `fonts.ts` never had to think about it. The `weight` range
declared in `next/font/local` must span 100–900 for the CSS `font-weight` → wght
mapping to hold; a range copied from Open Sans's `300 800` would clamp, and a
face rendering at Thin is the failure `verify-phase2`'s advance-width check was
written for.

## 57. The swap measured on the real pages — `scripts/measure-type-scale.mjs`

Five routes × four widths (390 / 768 / 1440 / 1800), captured with the outgoing
faces, then again with the incoming ones, and diffed. The build was reverted and
rebuilt to take the baseline rather than reusing an older snapshot, so both sides
describe the same markup and only the faces differ.

### Result: **3 heading reflows, all in the shrinking direction. 0 new overflows.**

| | Bodoni Moda @102.3% | Petrona @106.2% |
|---|---|---|
| x-height @100px | 48 | **47** |
| cap-height @100px | 77 | **68** |
| lowercase advance, running text | — | **−4.3%** |

The x-height match holds on the page: 48 → 47. Caps land 12% shorter, which is
the 0.613 → 0.691 x:cap difference arriving exactly where §29 said it would, and
it is why the three reflows are `2 → 1` and `4 → 3` lines rather than the other
way. **Nothing gained a line at any width.** The 541/768px step-downs survive
untouched; `--text-hero`, `--text-h2` and `--text-h3` are carried over on
evidence rather than on hope.

| | Open Sans | Montserrat @102% |
|---|---|---|
| x-height @100px | 54 | **54** |
| cap-height @100px | 71 | **70** |
| lowercase advance @16px | 8.30px | **9.04px (+8.9%)** |
| measure, body copy | — | **−4% to −8%** |

Vertical size is preserved to a pixel, which is what `size-adjust: 102%` was
derived to do. The width cost is real and lands in the measure. §29 predicted
−10% from a mixed-case specimen; running lowercase text gives −7%.

### `--text-body` stays at 1rem — and the reason is not inertia

The narrowed measure moves the page's paragraphs **toward** the comfortable band,
not away from it, because the widest ones were far outside it already:

| Paragraph | @1440 before | after |
|---|---|---|
| Homepage intro, full-width | **136.9 chars** | 125.7 |
| Closing CTA | 86.3 | 79.2 |
| Itinerary card | 58.8 | 54.0 |
| Reason card | 43.1 | 39.5 |

Shrinking the body face to buy characters back would make every paragraph on the
site smaller in order to fix a handful of **containers**, which is composition's
job. Two things follow instead:

- **⚠ Phase 4 item.** The homepage intro runs at **126 characters per line at
  1440px** — nearly double a comfortable maximum, and that is *after* the swap
  improved it. A full-bleed paragraph in a 1136px column is a composition defect
  the face change only softened.
- At 390px every measure sits at 32–39 characters. Tight, but it was 34–42
  before: the phone column is 351px wide and no face fixes that.

### One number that is not a body number

The 20px paragraph that reads **+4.5%** measure is the reviews testimonial, and
it sits inside a `<blockquote>` — which `globals.css` binds to the *display*
face. It is Petrona getting narrower, not Montserrat getting wider, and it is the
clearest single confirmation that the display swap shortens lines.

### The probe was wrong twice before it was right

Both errors produced confident, plausible numbers, and both are recorded in the
script at the call site:

1. **Counting boxes instead of lines.** Ranging over a whole element and counting
   distinct rect tops reported all 16 FAQ headings gaining a line. They had not:
   each is a flex button holding a number span, a text span and an SVG chevron —
   three boxes, three tops, one line. 75 reflows became 7. Fixed by walking text
   nodes only and clustering rects by vertical centre, which also survives the
   `h1 em` script run sitting 1.4em tall on a shared line.
2. **A quantized measure.** Characters ÷ line count reported −25% on a paragraph
   that gained one nearly-empty line. Replaced by container width ÷ the face's
   own average advance, taken from the alphabet in that element's computed font:
   continuous, and it isolates the width change from line-break luck.

## 58. The header's budget after Montserrat — the binding margin halved

`scripts/measure-nav-fit.mjs`, re-run against the same six labels and the same
`PLAN MY JOURNEY` CTA. Only the body face changed.

| width | nav ink before → after | slack before → after |
|---|---|---|
| **1241px** | 662 → **714** (+7.9%) | **+139 → +76** |
| 1300px | 662 → 714 | +194 → +131 |
| 1440px | 662 → 714 | +326 → +263 |
| 1600px | 662 → 714 | +476 → +413 |
| **1800px** | 743 → **787** (+5.9%) | **+152 → +95** |

The CTA button widens with it: 159 → 170px, and 189 → 208px at `wide:`.

**Still one row at every width, no overflow anywhere** — the fit the two boolean
gates assert is intact. What changed is how much is left over: uppercase
Montserrat costs the nav **+52px** at the binding width, and **the margin that
Phase 2 measured at +139px is now +76px.** That is roughly one more nav label of
ten characters, at 1241px, and it is now the tightest constraint on the menu.
Any future nav copy has to be measured, not eyeballed — which is what §53 built
this script for.

## 61. Phase 4 is composition in a Server Component; interactivity stays at the leaves

The repository ships Next.js 16.2.12, so Phase 4 was checked against the local
guides in `node_modules/next/dist/docs/` before implementation. The relevant
constraints are straightforward but consequential:

- `src/app/page.tsx` remains a Server Component by default. Reordering static
  sections and passing typed content into existing interactive leaf components
  does not justify adding `"use client"` to the page and pulling the whole
  homepage into the client graph.
- Existing `next/image` components should keep explicit dimensions or `fill`
  inside a sized parent so the new photographic composition does not introduce
  layout shift; below-fold images retain native lazy loading.
- The Petrona/Montserrat files continue through `next/font/local`, which is the
  documented self-hosted path and does not create external font requests.
- Tailwind v4 remains imported once through `app/globals.css`; Phase 4 can use
  the established utilities without adding another stylesheet mechanism.

## 62. ⚠ Phase 4's page switch conflicts with Decision K

The additive editorial contract is not yet renderable as a clean exported page.
Four images it references remain deliberately outside `public/assets/` because
Decision K holds their unproven provenance:

| Section | Held image dependency |
|---|---|
| Manifesto | Lake Natron, Mahale chimpanzee, Udzungwa |
| Beyond the Iconic | Udzungwa |
| Destinations | Lake Tanganyika (Western Tanzania) |
| Experiences | Mahale chimpanzee (chimpanzee trekking) |

This is not a TypeScript problem: `next/image` accepts string paths and the
static build can still complete. It becomes a product defect at runtime, where
the exported page requests files that do not exist. Copying the supplied files
would violate Decision K; substituting unrelated archive photographs would
violate Decision B; silently dropping items would violate the six-line,
four-region and six-experience contracts.

The safe autonomous path is therefore to build and gate the new reusable
components against on-disk fixtures, land the four unblocked archive assets, and
prepare the Server Component composition without claiming or publishing the
asset-dependent switch. The final switch remains gated on provenance or an
explicitly approved content reduction.

## 63. Phase 4 component boundaries

The existing components cover the old catalogue shapes, but the new typed
contracts deliberately do not fit them without lossy adapters. The smallest
honest set is four server-rendered leaves:

- `ManifestoSection` consumes `ManifestoContent`: each non-null line is a text
  beat followed by its own wide photograph; sub-1600px sources receive a
  contained treatment rather than being upscaled. Image dimensions reserve
  space, all images are below-fold/lazy, and the component adds no motion.
- `DestinationGrid` consumes `DestinationsContent`: four photographic region
  statements, no chapter field and no chapter copy. It is 1/2/4 columns across
  the existing breakpoint ladder.
- `ExperienceGrid` consumes `ExperienceGridContent`: six photographic stories
  in an editorial two-column rhythm, with feature-width beats so it cannot read
  as another three-small-cards carousel.
- `ReasonsSection` consumes `ReasonsContent`: a single ruled editorial list,
  not three icon cards. The type already makes icons impossible.

All remain Server Components. The interactive `ReviewsCarousel` and existing
carousel primitive stay isolated client leaves. A dedicated gallery gate will
be written red first and exercise rendering, item counts, responsive geometry,
lazy image dimensions, reduced-motion behaviour, contrast and missing assets.

## 64. Staged homepage visual pass — 1440px and 390px

Full-page captures of `/components/homepage/` were inspected at 1440×1000 and
390×844 after the 14-check composition gate passed.

- The page now reads as an editorial sequence rather than repeated card bands:
  long manifesto beats → compact four-region statement → two-feature rhythm →
  three journeys → full-bleed purpose wash → ruled reasons list.
- Mobile preserves the same order and makes every destination and experience a
  full column; no clipped heading, CTA or horizontal drift was visible.
- The manifesto's contained treatment is visibly doing its job: the smaller
  rhino/Mafia/Mikumi fixtures sit within the page rather than being enlarged to
  the edges, while the two suitable sources go full width.
- Several below-fold images appear dark in the synthetic **full-page** desktop
  capture because the CLI capture does not scroll through native-lazy images.
  This is a capture artefact, not an observed runtime failure: the browser gate
  scrolls the manifesto, proves **6/6 photographs loaded**, records zero failed
  requests and measures staged-page CLS at **0.0000**.
- Four Sacramento runs are visually distinct and sparse: hero name, hero
  tagline, Travel With Purpose's second line, and reviewer. Routine section
  headings all read in Petrona.

No visual polish change was warranted from these two captures; the remaining
gap is content photography/provenance, not layout mechanics.

## 59. The Sacramento audit — mechanically compliant, frequently not

Every script-face run **as rendered**, across six routes at 1440px, rather than
grepped out of `src/content/`. 34 distinct runs.

| Test, from the plan's "rare accent" rule | Result |
|---|---|
| a single word or short eyebrow | **holds** — longest content run is 4 words (`Beyond Serengeti and Zanzibar`); most are 1–2 |
| never a full heading | **holds** — every h1/h2 pairs a serif run with the accent |
| never at reading size | **holds** — smallest is 32px (a reviewer's name); the rest are 48px and 78.4px |

The three runs that occupy a whole element are all `<p>`, not headings: the hero
tagline at 56px, the reviewer's name at 32px, and the `/foundation` specimen.
A whole-element run outside a heading is the accent's proper use — it is the role
Terra's live site already gives a script face.

### What does *not* hold is frequency

On the homepage the script face lands on **8 runs across 8 sections** — the hero
h1, the hero tagline, five section h2s and a reviewer's name:

| Heading | Script run |
|---|---|
| `Terra Tanganyika` **Safaris** | h1, 78.4px |
| *(hero tagline)* | `Beyond Serengeti and Zanzibar`, 56px |
| `Welcome to` **Terra Tanganyika** | h2, 48px |
| `Exclusive` **Experiences** | h2, 48px |
| `Our Most selling Safaris` **Itineraries** | h2, 48px |
| `Our Signature Safari` **Experience** | h2, 48px |
| `Help me plan My next safari` **Adventure!** | h2, 48px |
| *(reviewer)* | `Benson`, 32px |

A device on every section heading is a **system**, not an accent. Decision J
demoted Sacramento to "a rare accent"; the mechanical rules were already
satisfied before Phase 3 touched anything, so the demotion that remains is
entirely about how often it appears.

**This is a content edit, and Phase 4 owns it.** `SplitHeading.script` is
optional (`src/types/content.ts`), so dropping the accent from a heading is
deleting one field — no component changes, no type changes. The other four
routes are out of this pass's scope (Decision C) and keep their runs.

The gate pins the three mechanical rules now, at 23 runs across five routes.
**A frequency budget is deliberately not pinned yet**: it would be red until
Phase 4 lands, and a gate that ships red teaches the suite to be ignored.

## 60. Phase 3's gate ledger — one new gate, two re-pins, seven mutations

**19 of 19 green**, up from 18. `verify-typography.mjs` is new; two existing
gates changed; no gate that was green went red.

| Gate | What changed | Checks |
|---|---|---|
| **`verify-typography`** | new | **20** |
| `verify-phase8` §8b | `opsz 11` → **weight 400**, same 136 runs | 40 (unchanged) |
| `verify-phase13` §11 | the same re-pin | 42 (unchanged) |
| `verify-phase2` | **nothing** — see below | 37 (unchanged) |
| the other 15 | nothing | unchanged |

### `verify-phase2` needed no re-pin, and that is the headline result

The plan expected to re-pin its `LADDER` — h1 36/40/56/67.2, h2 32/48/57.6,
h3 24/28.8, body 16/19.2 — because those numbers were measured against Bodoni
Moda *as adjusted*. **Every one of them still passes.** The 106.2% and 102%
adjustments were derived precisely so the measured scale would survive, and the
gate that pins that scale is the proof it did. Its face-loading checks pass too.

### The two re-pins keep the subject and drop the face

The retired check asserted `opsz 11` on every display-serif run. Its *subject*
was display type set in a `<p>` or a `<span>`, which does not inherit the
`h1..h4, blockquote` rule — a bug both TeamGrid and ExperienceCarousel shipped
once. With Petrona the property that rule uniquely supplies is `font-weight:
400`, so the check now asserts that, over the same 136 runs across 7 tag types
(12 `<p>`, 44 `<span>`, 16 `<button>` among them). The axis question moved to
`verify-typography`, generalised.

Four dead `[font-variation-settings:'opsz'_11]` utilities came out of
`TeamGrid`, `CounterStrip`, `NavDrawer` and `ExperienceCarousel` with the reason
written at each site.

### Seven mutations — every new check proved by breaking it

A green run does not prove a check works; the axis check passed its first run
against **zero** declarations.

| # | Mutation | Caught by |
|---|---|---|
| 1 | re-declare `opsz 11` on Petrona | axis check — 92 runs, named the face's real axes |
| 2 | `size-adjust` back to 100% | x-height check — 44 against a 47 ±1.5 target |
| 3 | a heading made entirely script | "no heading is entirely script" |
| 4 | a `fonts.googleapis.com` stylesheet | "zero external requests" |
| 5 | `fonts.ts` pointed back at Bodoni | **5 checks** — source, served file, x-height |
| 6 | display type at weight 700 | both re-pinned gates, naming the four `<p>` |
| 7 | specimen page relabelled "Bodoni Moda" | the `/foundation` label check |

Mutation 7's check exists because the bug was **real**: after the swap,
`/foundation` — the page whose entire job is to make a silent fallback visible —
still labelled its specimens "Bodoni Moda" and "Open Sans" over type that was
demonstrably Petrona and Montserrat. Nothing measured it; it was caught by
looking at the screenshot. It is measured now.

## 64. The manifesto's scrim, derived — `scripts/derive-scrim.mjs manifesto`

`ManifestoSection` shipped `bg-brown-deep/80` over the **whole** photograph. It
was never derived for these files; it is `CtaBand`'s number, and `CtaBand` earns
it — a whole band carrying a heading and body across its middle. The manifesto's
only type is a place name in the bottom corner, so four fifths of every frame was
being darkened for a 12px label in the one section whose stated job is to make
the photograph the composition.

**What was measured.** `region()` gained a `slice`: the rows the copy actually
crosses, as fractions of the displayed band. `label-ui` is 12px on line-height 2,
so the line box is 24px at every width and only the band's height moves —

| width | band (`aspect-[16/9]`) | figcaption padding | line box, up from the bottom |
|---|---|---|---|
| 1440px | 810px | `py-8` | 4.0% – 6.9% |
| 390px | 219px | `py-6` | 11% – 22% |

The narrow viewport binds, because the band shrinks with the viewport and the
type does not. The slice is the **bottom 25%**, which contains every width's
glyphs with room over the widest.

**Eleven photographs**, because the manifesto has two sets: the six fixtures the
gate drives on `/components`, and the six `home.ts` names. Three of those are
held out of the build by decision K and were read in place in the plan's
`assets/` — deriving a number from a file is not shipping it, and finding out
after intake would mean deriving twice.

| photograph | caption band | whole file |
|---|---|---|
| fixture · Kilimanjaro | 0.35 | 0.48 |
| fixture · Serengeti | 0.32 | 0.58 |
| fixture · Mkomazi | 0.53 | 0.60 |
| fixture · migration | 0.45 | 0.39 |
| fixture · Mafia | 0.47 | 0.60 |
| **fixture · Mikumi** | **0.59** | 0.57 |
| shipping · Ruaha (contained) | 0.55 | 0.54 |
| shipping · Mafia (`mafia-8`) | **0.00** | 0.45 |
| shipping · Lake Natron (held) | 0.57 | 0.57 |
| shipping · Mahale (held) | 0.39 | 0.40 |
| shipping · Udzungwa (held) | 0.42 | 0.61 |

**Three results.**

1. **0.59 is the worst case, not 0.80.** Mikumi's pale floodplain grass sets it;
   ships at **0.64**, the worst case plus the margin Phase 5 set. The rendered
   probe then named Mikumi as its own worst run under mutation, which is the
   derivation and the pixel gate agreeing on the binding photograph.
2. **The band was the right subject.** For seven of the eleven the caption's rows
   need *less* than the whole file — Serengeti 0.32 against 0.58, Udzungwa 0.42
   against 0.61 — because the bright part of a landscape is its sky and a
   bottom-left caption never goes there. Deriving against whole frames would have
   answered a question nobody asked and taken the photographs with it.
3. **Mafia at dusk needs no scrim at all**: 6.33:1 unscrimmed. The one file where
   the flat 80% was pure loss.

Shipped as a bottom-weighted gradient in `SignatureMosaic`'s idiom, constant at
0.64 to 32% — clear of the 22% mobile line box, with room for a caption that
wraps to two lines — then ramping out to transparent at 72%.

**Also removed: the place name rendered twice per beat**, once as the text
block's eyebrow and again in the figcaption a few hundred pixels below. It
belongs on the photograph; the line is now the only voice in the text block.

## 65. ⚠ The CLS check that could not fail, and the smooth scroll behind it

The new layout-shift check reported **CLS 0.0000 over 0 shifts** and passed. So
did a build with the manifesto's reserved aspect box deleted — which is when the
number stopped being credible: a clean page and an observer that never attached
print exactly the same zero.

Two separate causes, and the first one hid the second.

**`next/image` reserves the box from its attributes.** Removing `aspect-[16/9]`
is not a layout-shift mutation at all: `width` and `height` are written to the
element, the browser derives the ratio from them, and the space stays reserved.
The mutation was inert, not the check.

**`globals.css` sets `scroll-behavior: smooth` on the root.** Every
`window.scrollTo(0, y)` in the gate was therefore *animating*. The probe injected
its test displacement believing the page was at the top; it was at
**scrollY 11691**, and a layout shift 11,000px above the viewport is correctly
not reported. The gate's own traversal had the same defect — it was chasing a
viewport it had never waited for.

Both fixed with `behavior: 'instant'`, and the liveness check now asserts
`scrollY === 0` alongside the injected shift, so the zero is earned in the same
run that reports it. This is the fourth time in this project a measurement has
returned a confident number about nothing — the nav between two contrast probes,
`opsz` on a face without the axis, 18 resolved runs out of 118 elements, and now
an observer at the wrong scroll offset.

**A separate regression the sweep surfaced.** `verify-phase2`'s "every asset
decoded" went red on `umbwe-1`, `wildbeest-serengeti`, `zanzibar-3` and
`zebra-at-mikumi` — the tail of an alphabetical list, all four intact on disk.
The archive intake added four files to `/foundation`'s gallery, which made the
page taller and pushed the last row past the lazy-loading horizon. The check's
subject is whether every file decodes, not whether it happens to sit above the
fold, so the gate now scrolls the gallery first. 37 of 37.

## 66. Phase 4 intake — decision K cleared, and two "verified" subjects that were not

The user cleared decision K on 2026-08-28: source and licence confirmed for all
five supplied photographs. `scripts/intake-supplied.mjs` is the one-command
intake the Phase 1 contract was written to make possible — every destination
path came straight out of `pending-assets.ts`, so no content edit was needed
beyond deleting that module.

| File | Source | Landed | Bytes | B/px |
|---|---|---|---|---|
| `flamingos-at-lake-natron.jpg` | 2048×1366 png | 2048×1366 | 272 KB | 0.100 |
| `chimpanzee-at-mahale.jpg` | 1600×900 png | **1552×873** | 199 KB | 0.150 |
| `udzungwa.jpg` | 2333×1360 png | 2333×1360 | 545 KB | 0.176 |
| `lake-tanganyika.jpg` | 2048×1502 png | 2048×1502 | 277 KB | 0.092 |
| `katavi.jpg` | 1920×1080 png | 1920×1080 | 305 KB | 0.151 |

All five measured **exactly** what `pending-assets.ts` declared, so those
dimensions were honest. Every one is inside the bytes-per-pixel band the archive
photographs already occupy (0.14–0.25), at JPEG quality 82 with mozjpeg.

### The © crop, stated so it is auditable

`mahale chimpanzee.png` carried a circled-C burned into its top-left corner,
measured at **x 13–23, y 12–22** with faint speckle out to (24, 23). The intake
takes the frame from **(48, 27)**, which clears the mark by about twice its own
size and lands on **1552×873 — exactly 16:9**, so the crop costs geometry rather
than creating an odd aspect. The licence is now established, so this is a
licensing artefact removed from a file Terra may use, not an attribution
stripped from a third party's work. It is recorded in the script, in the
manifest entry and here.

### ⚠ Two of the five declared subjects did not survive being looked at

`pending-assets.ts` states that "every subject below was **opened and verified by
eye**, never inferred from a filename". Opening the converted files found two
that were wrong:

| File | Declared | Actually |
|---|---|---|
| `chimpanzee-at-mahale.jpg` | "A chimpanzee" | **Two** chimpanzees, sitting together |
| `katavi.jpg` | "Zebra and giraffe together on the open floodplain" | **No zebra in the frame.** Two giraffes; the dark shapes between them are their own tails and the low forms behind are rocks |

The katavi error is the more serious of the two: it describes an animal that is
not there, in content a screen-reader user cannot check. It was caught by
zooming the mid-ground rather than by reading the caption — the same method that
caught the hippo filed as Mahale and the satellite composite filed as a
photograph. **Three for three now.** A subject claim written down as verified is
still a claim.

Both alts are corrected in `scripts/intake-supplied.mjs`, which is the writer of
record for these five entries.

### The manifest had a silent clobber waiting

`copy-assets.mjs` regenerated `public-assets.json` wholesale. A second intake
script writing the same file meant whichever ran last would delete the other's
entries — and a manifest five entries short reads exactly like a correct one.
The failure would have surfaced much later as a `verify-phase4` image check with
nothing obviously to do with intake. Both scripts now tag their entries with
`intake: 'archive' | 'supplied'` and merge: each replaces only what it owns.

### `pending-assets.ts` is deleted

Both routes have run, so the module has nothing left to hold. Its six entries
moved into `home.ts`'s `img` map and its two Kilimanjaro frames into
`save-the-mountains.ts`'s own — which **restores the invariant the module existed
to protect from the other side**: every image literal in `home.ts` is once again
a real file under `verify-phase4`'s manifest check, including the four archive
photographs that had been escaping it by sitting in a module the gate does not
scan.

`katavi.jpg` is on disk and in the manifest but is placed in no section. It is
covered by `verify-phase2`, which drives `/foundation`'s gallery from the
manifest rather than from `home.ts`.

## 67. What the page switch actually broke — measured, not predicted

`src/app/page.tsx` now renders `HomepageEditorial` against `home.ts`. Full sweep
immediately after: **19 of 23 gates green**, four red. They split cleanly into
two kinds, and the distinction is the whole point of running the sweep before
touching a single gate.

| Gate | Red | Kind |
|---|---|---|
| `verify-homepage-assets` | 5 of 9 | **Re-pin.** Every failing check asserts "Decision K keeps *X* out of `public/assets`". The decision is cleared; the assertion is now backwards. |
| `verify-phase4` | 6 of 25 | **Re-pin.** Legacy homepage copy, section order and decision-A/F pins, all deliberately superseded — plus one real drift in the image list. |
| `verify-phase5` | 17 of 56 | **Mixed.** Most probes reach for sections that no longer exist. One failure is real: the trimmed itinerary carousel. |
| `verify-contrast` | 17 of 274 runs | **Real defects.** Not one of these is a re-pin. |

### ⚠ The contrast failures are three distinct bugs, and one is visible

**1. `text-slate` is too light for `bg-stone`.** Every 10.67:1 failure is the
same pairing: slate `#242b30` on stone `#dedede`, against a 12.57 primary floor.
Nothing before Phase 4 put type on stone — `ReviewsCarousel` and
`ExperienceGrid` are `bg-paper`, `ItineraryCarousel` is `bg-white` — so the
pairing is new, introduced by the manifesto's alternating bands (odd beats are
stone) and by `DestinationGrid`'s ground. The gate reported these under the
marker `bg-paper` for the manifesto because the marker is the *section's* token
and the failing band is a child, which is worth knowing before chasing the wrong
element.

**2. `DestinationGrid` clips its own heading.** "Northern Tanzania" measured
**1.35:1** — white on near-white. The card is `aspect-[4/5] overflow-hidden`
with its copy in an `absolute inset-x-0 bottom-0` block, so the longest card's
text grows *upward past the top edge* and the `h3` is clipped out of the card
entirely, landing over the page's stone ground where white is invisible. The
screenshot confirms it: card 1 begins at its tagline and has no region name at
all. The 1.35 was not a scrim problem — it was the number a clipped heading
makes.

This is the fixture set's blind spot. `verify-homepage-composition` passed 14 of
14 at 1440px on `/components/homepage`, because the fixture copy is shorter than
the shipping copy.

**3. Scrims that were never measured against this project's own floor.** The
remaining runs — manifesto captions 5.79–8.06, destination card copy 8.86–9.19,
Travel With Purpose's body 8.97 — all sit under `read-over-photo`, whose floor
is nomad's **9.22**.

⚠ **Phase 3b's scrim derivation used `min: 4.5`.** Every manifesto run in
`derive-scrim.mjs` asks for WCAG AA, not for the 9.22 the contrast gate
enforces. The derivation was rigorous and answered the wrong question, and
nothing caught it because `verify-contrast`'s routes are `/`, `/terra-tanganyika/`,
`/faqs/` and `/cultural/` — the manifesto lived at `/components/homepage`, which
that gate has never visited. It became measurable the moment it landed on `/`.

A derivation is only as good as the floor it is given.

## 68. Phase 4's gate ledger — four re-pins, three new subjects, six mutations

23 of 23 green at the end, with 60 more checks than at the start of the phase.

| Gate | Was | Now | What changed |
|---|---|---|---|
| `verify-homepage-assets` | 9 | **17** | Decision K's five "must be absent" checks flipped to "must be present", plus JPEG conversion, the © corner, the manifest merge, and the retirement of `pending-assets.ts` |
| `verify-phase4` | 25 | **28** | Legacy body sections moved to `ARCHIVED_SECTIONS` and asserted absent; the brief's order pinned by copy; the itinerary trim asserted in both directions; the image list rebuilt |
| `verify-phase5` | 56 | **57** | Responsive probe re-pointed from the deleted `#welcome` to `#beyond-the-iconic` and the destination grid; carousel paging measured at 1024 where paging exists; the experience grid asserted *not* to be a carousel |
| `verify-homepage-composition` | 14 | **28** | Drives `/` as well as the staged route |
| `verify-homepage-contract` | 10 | **12** | The five superseded exports are asserted deleted |
| `verify-phase13` | 42 | 42 | The `CtaBand` wash re-pinned 0.80 → 0.87 |
| `verify-contrast` | 239 runs | **274 runs** | The new homepage is longer; all pass |

### The re-pin that is worth copying

`verify-homepage-assets` is the clean case of a gate whose expectation was
inverted by a **decision**, not by a defect. The temptation is to delete the five
failing checks. What happened instead: the same five files stay named, and what
is asserted about each gets *stricter*, because a file that exists can be wrong
in ways a missing file cannot — wrong dimensions, wrong format, wrong corner.

The © crop is the check that earns its place. Pinning `1552×873` alone would
pass equally for a crop taken from the **wrong corner**, so the gate measures the
corner itself: peak luminance over the top-left 32×32 is 214.9 with the glyph and
129.1 without. Both the dimension pin and the corner check fail independently
when the uncropped file is put back.

### Mutations — six, all caught

| # | Mutation | Caught by |
|---|---|---|
| 1 | Manifesto scrim back to 0.64 | `verify-contrast`, 4 runs below floor |
| 2 | Destination card back to the fixed clipping ratio | `verify-contrast`, 1 run at 1.35:1 |
| 3 | Carousel page index back to plain rounding | `verify-phase5`, `aria-current` frozen at dot 0 |
| 4 | A superseded export restored to `home.ts` | `verify-homepage-contract` |
| 5 | An archived section's needle pointed at rendered copy | `verify-phase4`, `ARCHIVED_SECTIONS` |
| 6 | The uncropped Mahale file put back | `verify-homepage-assets`, both the dimension pin and the corner check |

### One thing the gates cannot settle

Meeting the 9.22 `read-over-photo` floor on the destination cards costs an **0.86
wash**, and the four region photographs are now substantially darkened. The floor
is right — that copy is read, not glanced — but the tension is real: the brief
asks for photography as composition, and a card whose paragraph sits on the
photograph will always pay for it in exposure.

The alternative that keeps the photographs bright is structural rather than
tonal: move each card's paragraph **off** the image onto a solid panel beneath
it, leaving only the region name over the picture at display size. That is a
composition change, so it is a decision rather than a fix, and it is recorded in
the plan's Next Step for the user rather than made here.
