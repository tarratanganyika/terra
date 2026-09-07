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

Phase 9 is complete. The published page has passed the seven-width visual audit, the
reduced-motion / no-logo / grayscale / blur tests, the 28-check destination gate, the
site-wide contrast gate and the direct keyboard/drawer audit. Future photography can deepen
the story when provenance is settled, but no asset gap blocks this composition.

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
**Status:** complete
Source-first research on Nyerere, Ruaha, Udzungwa, Mikumi, the Rufiji and Great Ruaha
rivers, the Mkata floodplain, Sanje Falls, wildlife, walking/boat safaris, vegetation,
seasonality, access from Dar es Salaam, Iringa and the human landscape, and how the
south differs experientially from the north. Priority: TANAPA → Tanzania Tourist Board →
UNESCO → recognised conservation orgs → specialist safari press (secondary only).
**Output:** `findings.md` §2 (facts + URLs) and `docs/research/southern-circuit/SOURCES.md`.

### Phase 2 — Narrative and copy
**Status:** complete
Editorial thesis, chapter sequence, and the actual written page. Every headline and body
line drafted against the research and the banned register. Human/cultural moment decided
on evidence, not bolted on.
**Output:** `findings.md` §3 narrative outline; copy drafted into `src/content/southern-tanzania.ts`.

### Phase 3 — Photography audit and image plan
**Status:** complete
Match every planned image slot to a real, place-accurate, licence-clear file. Record what
exists (`lion-at-ruaha.jpg`, `udzungwa.jpg`, `zebra-at-mikumi.jpg`), what is blocked
(`ruaha.png` — licence open), and what is missing (Nyerere/Rufiji, boat safari, Sanje
Falls, baobab scale). Write an explicit image brief for every gap.
**Output:** `findings.md` §4 image ledger. Commissioning needs remain recorded there; the
first-draft public placeholders were removed during Phase 9.

### Phase 4 — Page architecture
**Status:** complete
Component inventory: which shared primitives are reused, which destination-specific
editorial components are new, what each one's composition is at 390 / 768 / 1440 / 1800.
Content types appended to `src/types/content.ts`.
**Output:** `findings.md` §5 architecture.

### Phase 5 — Implement
**Status:** complete
Build the route, the content module, and the new editorial components. Semantic HTML,
alt text, keyboard access, explicit image dimensions, SEO metadata.

### Phase 6 — Responsive recomposition
**Status:** complete
Mobile is recomposed, not stacked. Check 390 / 430 / 768 / 1024 / 1440 / 1800.

### Phase 7 — Motion
**Status:** complete
Chapter transitions and image reveals in the existing vocabulary. Reduced-motion branch
for everything new. No scroll hijacking. Scroll performance held.

### Phase 8 — Verify and polish
**Status:** complete
Contrast audit, `verify-navigation`, `verify-phase9` pin lift, a new
`verify-southern-circuit.mjs`. Screenshot every breakpoint, look for bad wraps, dead
space, repeated compositions, weak hierarchy, CLS. Then the logo-removal test.

### Phase 9 — 100× editorial polish / anti-AI-slop pass
**Status:** complete
1. Capture and inspect the current experience at 1440 / 1280 / 1024 / 768 / 430 / 390 /
   360, including section boundaries and awkward half-states.
2. Write a compact audit covering what works, generic/AI signals, rhythm, type, spacing,
   crops, transitions, repetition and density before production edits.
3. Recompose by subtraction: fewer labels/rules/frames, stronger image proportions,
   chapter-specific tempo, authored wrapping, exact alignment and mobile-specific order.
4. Keep motion only where it prevents a jarring transition or provides input feedback;
   CSS only, existing easing tokens, transform/opacity, reduced-motion counterpart.
5. Verify source claims against `docs/research/southern-circuit/SOURCES.md`; do not add facts.
6. Re-run screenshots and gates; inspect normal, no-animation, grayscale, blur and no-logo
   states; repeat until no obvious visual defect remains.

## Decisions Made
| # | Decision | Why |
|---|---|---|
| A | Route is `/destinations/southern-tanzania/` | Already linked from the nav (`site.ts`) and the homepage chapter tile (`home.ts`). A new slug would orphan both. |
| B | The thesis is **the south is a drainage, not a plain** | Sourced, not a mood: the Great Ruaha and the Kilombero become the Rufiji, which reaches the sea opposite Mafia. It connects the chapters instead of listing them, and it never mentions the north, so the page cannot read as diminishing it. Findings §3. |
| C | Chapter order stays the brief's — Nyerere, Ruaha, Udzungwa, Mikumi | Two warm open chapters, then the green interruption, then the doorway. The river spine works better *with* it: meeting the Rufiji at full size first lets Ruaha land the connection as a discovery rather than an announcement. |
| D | **Gaps stay in the internal commissioning ledger and disappear from the visitor experience. No CC-licensed sourcing, substitutes or AI wildlife.** | The 2026-09-03 decision protected provenance; the 2026-09-04 polish brief superseded the first-draft choice to expose those briefs publicly. Typography now carries the missing-image moments without pretending a photograph exists. |
| E | **`ruaha.png` stays out** — provenance open | User decision, 2026-09-03, upholding decision K. The strongest available frame does not ship. Open item I1 stays open. |
| F | **The hero is typographic, not photographic** — a drawn river system over the warm ground | Forced by D+E and *better* for it. No scale photograph exists, and another darkened-photo-plus-centred-button hero is the exact composition the brief rules out. Drawing the Rufiji basin puts the page's thesis on screen in the first viewport, and a map cannot be mistaken for a template. |
| G | **`udzungwa.jpg` is the page's only full-bleed photograph** | It is the one large, place-perfect frame we own — escarpment, waterfall, cloud, and the Kilombero valley's farms in one image. Spending it as the *sole* big picture is what makes the brief's "deliberate interruption" actually land: after a typographic page, arriving at it is a shock. The constraint produces the effect rather than limiting it. |

## Open Items
| # | Item | Blocks |
|---|------|--------|
| I1 | Licence/source for `ruaha.png` — **confirmed still blocked 2026-09-03**, stays out of the build | Nothing now. Recorded so the frame can be adopted the day provenance is settled. |
| I2 | **Five photographs remain worth commissioning** — the Rufiji, a boat on it, a Ruaha scale frame with baobabs, walkers with a ranger in Ruaha, and an Iringa/Isimila frame | Nothing. These are future editorial opportunities in `findings.md` §4, not public placeholders or incomplete UI. |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
