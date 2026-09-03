# Southern Circuit Destination Page — Terra Tanganyika

## Goal

Design and build `/destinations/southern-tanzania/` as an **editorial journey**, not a
destination landing page. A reader who arrives knowing Serengeti should leave thinking
*"I did not know Tanzania could feel like this."*

The parks are chapters. The journey is the product. Research supplies the facts,
photography supplies the evidence, typography supplies the voice, composition supplies
the pace.

**Route is fixed, not chosen:** `src/content/site.ts` and `src/content/home.ts` both already
link to `/destinations/southern-tanzania/`. The page lands there.

## Next Step

Phase 1 — research the Southern Circuit against TANAPA / TTB / UNESCO / conservation
sources and record every fact with its URL in `findings.md`.

## Constraints (from the brief, and non-negotiable)

- **No invented facts.** No park sizes, distances, travel times, wildlife counts, seasons
  or conservation claims without an authoritative source. Sources disagree → take the most
  authoritative/current, or drop the claim.
- **Banned copy register:** hidden gem, bucket-list, breathtaking, unforgettable journey,
  pristine paradise, once-in-a-lifetime, something for everyone, where adventure meets,
  immerse yourself in, untouched beauty, nature's masterpiece, discover the magic,
  experience like never before. Plus: no "Ready for your next adventure?" close.
- **Never diminish the north.** The message is "this is another Tanzania", not "the north
  is crowded and bad."
- **No AI-website design:** no rounded-card grids, glassmorphism, gradient blobs, pills,
  icon grids, bento grids, fake stats/testimonials/awards/badges, no six repetitions of
  image-left/text-right, no identical section spacing throughout, no excessive centring.
- **Photography must be place-accurate.** No Serengeti/Ngorongoro/Mara/Kruger standing in
  for the south. No AI-generated wildlife as filler. Provenance recorded per image
  (repo decision K: nothing enters `public/assets/` with an open licence).
- **The house rules:** copy lives in `src/content/`, never in a component. Use `cn()`.
  Use the existing tokens, `Reveal`, `Button`, `SiteChrome`, `SiteFooter`. Respect
  `prefers-reduced-motion` with the site's keep-the-fade/drop-the-movement split.
  Never leave a non-`none` transform on a settled state.

## Phases

### Phase 0 — Reconnaissance
**Status:** complete
Inspect framework, tokens, components, content architecture, existing imagery, gates.
Findings in `findings.md` §1.

### Phase 1 — Research the Southern Circuit
**Status:** pending
Source-first research on Nyerere, Ruaha, Udzungwa, Mikumi, the Rufiji and Great Ruaha
rivers, the Mkata floodplain, Sanje Falls, wildlife, walking/boat safaris, vegetation,
seasonality, access from Dar es Salaam, Iringa and the human landscape, and how the
south differs experientially from the north. Priority: TANAPA → Tanzania Tourist Board →
UNESCO → recognised conservation orgs → specialist safari press (secondary only).
**Output:** `findings.md` §2 (facts + URLs) and `docs/research/southern-circuit/SOURCES.md`.

### Phase 2 — Narrative and copy
**Status:** pending
Editorial thesis, chapter sequence, and the actual written page. Every headline and body
line drafted against the research and the banned register. Human/cultural moment decided
on evidence, not bolted on.
**Output:** `findings.md` §3 narrative outline; copy drafted into `src/content/southern-tanzania.ts`.

### Phase 3 — Photography audit and image plan
**Status:** pending
Match every planned image slot to a real, place-accurate, licence-clear file. Record what
exists (`lion-at-ruaha.jpg`, `udzungwa.jpg`, `zebra-at-mikumi.jpg`), what is blocked
(`ruaha.png` — licence open), and what is missing (Nyerere/Rufiji, boat safari, Sanje
Falls, baobab scale). Write an explicit image brief for every gap.
**Output:** `findings.md` §4 image ledger; placeholders clearly labelled where needed.

### Phase 4 — Page architecture
**Status:** pending
Component inventory: which shared primitives are reused, which destination-specific
editorial components are new, what each one's composition is at 390 / 768 / 1440 / 1800.
Content types appended to `src/types/content.ts`.
**Output:** `findings.md` §5 architecture.

### Phase 5 — Implement
**Status:** pending
Build the route, the content module, and the new editorial components. Semantic HTML,
alt text, keyboard access, explicit image dimensions, SEO metadata.

### Phase 6 — Responsive recomposition
**Status:** pending
Mobile is recomposed, not stacked. Check 390 / 430 / 768 / 1024 / 1440 / 1800.

### Phase 7 — Motion
**Status:** pending
Chapter transitions and image reveals in the existing vocabulary. Reduced-motion branch
for everything new. No scroll hijacking. Scroll performance held.

### Phase 8 — Verify and polish
**Status:** pending
Contrast audit, `verify-navigation`, `verify-phase9` pin lift, a new
`verify-southern-circuit.mjs`. Screenshot every breakpoint, look for bad wraps, dead
space, repeated compositions, weak hierarchy, CLS. Then the logo-removal test.

## Decisions Made
| # | Decision | Why |
|---|---|---|
| A | Route is `/destinations/southern-tanzania/` | Already linked from the nav (`site.ts`) and the homepage chapter tile (`home.ts`). A new slug would orphan both. |

## Open Items
| # | Item | Blocks |
|---|------|--------|
| I1 | Licence/source for `ruaha.png` (user-supplied 2026-09-01, 1420×947, baobabs + two lionesses) — the single strongest candidate hero frame | Its use anywhere on the page. Repo decision K forbids entry to `public/assets/` with provenance open. Cannot be resolved by research; needs the user. |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
