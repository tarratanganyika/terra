import type {
  ConvergenceContent,
  ImageAsset,
  ImageBriefContent,
  RiverGeometry,
  SouthAtlasContent,
  SouthChapterContent,
  SouthernPageContent,
} from '@/types/content';

export { header, footer, enquiry } from './site';

/**
 * `/destinations/southern-tanzania/` — the Southern Circuit.
 *
 * ## The route was already spoken for
 *
 * `src/content/site.ts` has linked `SAFARIS → Southern Circuit` at this path
 * since the navigation redesign, and `home.ts` → `destinations` links its
 * `CHAPTER 02 · The South` tile at the same one. Both predate this page. So the
 * slug is inherited rather than chosen, and `scripts/verify-phase9.mjs` had it
 * pinned in `NOT_BUILT_YET` — a list that *fetches* each pinned path and fails
 * when one starts resolving. Building the page lifts the pin in the same commit,
 * which is the direction that gate was written to catch.
 *
 * ## Every fact here has a source, and the sources disagreed
 *
 * `docs/research/southern-circuit/SOURCES.md` traces every claim below to
 * TANAPA, the Tourist Board, or a named conservation body, and — as usefully —
 * records the six claims that were checked and left off. TANAPA's own Ruaha
 * microsite states two different bird counts on one page and puts the park 40 km
 * from Kilimanjaro International Airport, about a thousand kilometres from where
 * it is; so nothing here comes from a park microsite alone where a brochure or a
 * second authority could be reached. `scripts/decode-pdf-text.py` exists because
 * those brochures are the better source and none of them is text-selectable.
 *
 * Three things a reader of this file should know are **deliberately absent**:
 * any visitor-number comparison with the northern circuit (the only Ruaha figure
 * findable is from 2012, and setting it against a 2024 Serengeti number is not a
 * comparison); the Great Ruaha's seasonal loss of flow (documented, serious, and
 * not something to use as atmosphere on a page selling the place); and
 * "10% of the world's lions", which Lion Landscapes' own current page does not
 * say. The first of those also keeps the page honest about the north, which the
 * brief asks for and which the copy below never breaks: the comparison it draws
 * is structural — the north is a plain, the south is a drainage — and not
 * competitive.
 *
 * ## Why the page is organised by a river
 *
 * Because it is one. The Great Ruaha crosses Ruaha National Park and runs east.
 * The Kilombero collects what falls off the Udzungwa escarpment and meets the
 * Luwegu; from that confluence the river is the Rufiji, which the Great Ruaha
 * joins downstream, and which crosses Nyerere to reach the sea opposite Mafia.
 * Three of the four parks are on one drainage. Mikumi is not — its Mkata runs
 * north-east to the Wami — and that exception is the fifth chapter's whole
 * argument rather than a hole in the thesis.
 *
 * This is what turns four park descriptions into one journey, and it is why
 * every chapter carries the name of its water next to the name of its park.
 *
 * ## Why so few photographs
 *
 * Three files in `public/assets/` are genuinely Southern Circuit. `udzungwa.jpg`
 * is outstanding and carries a chapter by itself; `lion-at-ruaha.jpg` and
 * `zebra-at-mikumi.jpg` are portraits and carry details. There is nothing for the
 * Rufiji, nothing with Ruaha's scale in it, and nothing for Iringa.
 *
 * The frame that would fix most of that — `ruaha.png`, baobabs and two lionesses,
 * user-supplied — is **still blocked on provenance** as of 2026-09-03 and stays
 * out under decision K. Substituting northern or generic wildlife is what the
 * brief forbids and what a reader would eventually notice. So the five missing
 * frames are typed as `ImageBriefContent` and *drawn*, each carrying the brief
 * for the photograph that belongs there.
 *
 * That constraint is why the art direction is typographic, and the page is
 * better for it: with one big photograph on the whole page, arriving at
 * Udzungwa's escarpment is the visual event the fourth chapter is supposed to be.
 */

/* -------------------------------------------------------------------------- */
/* Images                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The three real ones. Dimensions measured from the files with
 * `scripts/lib/image-size.mjs`, like every other asset block in `src/content/`.
 *
 * All three are already used once on the homepage. That is fine and is not the
 * reuse findings §37 warns about: that rule is about the same picture appearing
 * twice within a few viewport heights of *itself*, which is a slideshow. A
 * photograph of Ruaha appearing on the homepage and again on the page about
 * Ruaha is the same picture doing the same job in two places.
 */
const img = {
  udzungwa: {
    src: '/assets/udzungwa.jpg',
    alt: 'The forested Udzungwa escarpment rising straight off flat farmland, a waterfall dropping through the trees and cloud caught along the ridge',
    width: 2333,
    height: 1360,
  },
  lionAtRuaha: {
    src: '/assets/lion-at-ruaha.jpg',
    alt: 'A lioness at the edge of shallow water in Ruaha, dry grass and low scrub behind her',
    width: 1524,
    height: 933,
  },
  zebraAtMikumi: {
    src: '/assets/zebra-at-mikumi.jpg',
    alt: 'A zebra standing in tall dry grass on the Mkata floodplain at Mikumi',
    width: 1243,
    height: 822,
  },
} satisfies Record<string, ImageAsset>;

/**
 * The five photographs this page needs and does not have.
 *
 * Written as commissioning briefs rather than left as gaps, for the reason
 * `DeferredSection` exists on the Save the Mountains page: a page that silently
 * drops what it is missing looks finished and is not, and the next person has to
 * rediscover the requirement. `ratio` reserves the space the picture will take,
 * so dropping a real file in later is a content edit and moves no layout.
 *
 * `minWidth` is not decoration. `nyerere.png` was rejected by a previous plan at
 * 678 px wide because a band cannot be filled with a thumbnail, and these floors
 * are what stops that arriving again.
 */
const brief = {
  /* ⚠ This was `hero` for one build, carrying a landscape brief, and it was
     rendering in the travel-modes row under the label ON FOOT — a frame asking
     for "horizon, baobabs, wildlife small in the frame" standing in for
     walking. The hero needs no photograph at all (it is typographic by design),
     so the slot is rewritten for the one place it is actually used. */
  walking: {
    kind: 'brief',
    brief: 'Walkers with a ranger-guide in Ruaha, low sun, tracks in the dust.',
    place: 'Ruaha National Park',
    ratio: 1,
    minWidth: 1600,
  },
  rufiji: {
    kind: 'brief',
    brief:
      'The Rufiji itself: a wide channel with sandbanks, low light, a boat small on the water. Hippo or crocodile welcome but the river is the subject.',
    place: 'Nyerere National Park',
    ratio: 3 / 2,
    minWidth: 2000,
  },
  ruahaScale: {
    kind: 'brief',
    brief:
      'Baobabs on open rocky ground with the hills behind and the valley floor running out — the picture that makes 20,226 km² legible.',
    place: 'Ruaha National Park',
    ratio: 21 / 9,
    minWidth: 2400,
  },
  boat: {
    kind: 'brief',
    brief: 'A small boat low on the Rufiji, seen from water level.',
    place: 'Nyerere National Park',
    ratio: 4 / 5,
    minWidth: 1400,
  },
  iringa: {
    kind: 'brief',
    brief:
      'The Iringa highlands or the sandstone pillars at Isimila. Landscape or documentary detail — no posed portraits, no performed culture.',
    place: 'Iringa Region',
    ratio: 4 / 5,
    minWidth: 1400,
  },
} satisfies Record<string, ImageBriefContent>;

/* -------------------------------------------------------------------------- */
/* The river system                                                           */
/* -------------------------------------------------------------------------- */

/**
 * The page's thesis, as coordinates.
 *
 * `[lon, lat]`, east and north positive, upstream first. Stored unprojected so
 * that the geography can be *checked* — a reader can hold a coordinate against
 * an atlas, and cannot hold an SVG path string against anything. `RiverSystem`
 * projects them at render time.
 *
 * ⚠ **What is claimed.** The named anchors below are published coordinates,
 * listed in `SOURCES.md`: the Kilombero–Luwegu confluence at Shuguli
 * (8.52°S 37.341°E), Stiegler's Gorge (7.79°S 37.85°E), Msembe (7.685°S
 * 34.922°E), and the four park centroids. The vertices between them are a
 * **generalised course** — enough to give each river its real shape and its real
 * position relative to the others, and not a survey trace.
 *
 * The drawing carries no roads, no borders and no basemap. That is how the
 * brief's "do not invent road geometry" is honoured: not by drawing roads
 * carefully, but by drawing none. The two ways into the south are set as type in
 * the atlas, where a distance can carry the source it came from.
 */
const rivers: RiverGeometry[] = [
  {
    id: 'rufiji',
    name: 'Rufiji',
    trunk: true,
    /* Above the straight eastern run, where the trunk has the most clear water
       around it and is heading for the coast. */
    label: { at: 6, anchor: 'middle', dy: -18 },
    /* From the Shuguli confluence, east through Stiegler's Gorge to the delta.
       ~600 km, Tanzania's largest river; it reaches the Indian Ocean opposite
       Mafia Island. */
    points: [
      [37.34, -8.52],
      [37.5, -8.28],
      [37.62, -8.05],
      [37.75, -7.9],
      [37.85, -7.82],
      [38.1, -7.86],
      [38.45, -7.95],
      [38.8, -8.0],
      [39.1, -7.98],
      [39.32, -7.95],
    ],
  },
  {
    id: 'great-ruaha',
    name: 'Great Ruaha',
    /* On the long north-eastward climb out of Usangu, west of Ruaha's own
       marker so the two do not stack. */
    label: { at: 4, anchor: 'end', dx: -8, dy: 14 },
    /* Rises in the Kipengere Range, crosses the Usangu plains and Ruaha National
       Park, then runs east and south-east into the Rufiji. ~475 km. */
    points: [
      [34.1, -9.2],
      [34.2, -8.85],
      [34.32, -8.55],
      [34.55, -8.2],
      [34.75, -7.95],
      [34.92, -7.7],
      [35.15, -7.52],
      [35.5, -7.35],
      [35.98, -7.13],
      [36.35, -7.25],
      [36.7, -7.5],
      [36.98, -7.72],
      [37.3, -7.9],
      [37.62, -8.05],
    ],
  },
  {
    id: 'kilombero',
    name: 'Kilombero',
    /* Below the valley reach, in the empty ground the Udzungwa escarpment
       would occupy on a relief map. */
    label: { at: 3, anchor: 'end', dx: -8, dy: 12 },
    /* North-east up the Kilombero valley below the Udzungwa escarpment, past
       Ifakara, then sharply south-east to meet the Luwegu at Shuguli. */
    points: [
      [35.55, -9.55],
      [35.9, -9.25],
      [36.2, -8.9],
      [36.45, -8.55],
      [36.68, -8.13],
      [36.9, -8.2],
      [37.1, -8.35],
      [37.25, -8.46],
      [37.34, -8.52],
    ],
  },
  {
    id: 'luwegu',
    name: 'Luwegu',
    /* Low and left, which is also what fills the empty southern corner the
       Luwegu's own extent creates. */
    label: { at: 2, anchor: 'end', dx: -8, dy: 10 },
    /* North out of the southern Selous landscape to the same confluence. */
    points: [
      [36.55, -10.3],
      [36.7, -9.95],
      [36.9, -9.6],
      [37.05, -9.2],
      [37.18, -8.85],
      [37.28, -8.65],
      [37.34, -8.52],
    ],
  },
  {
    id: 'coast',
    name: 'Indian Ocean',
    kind: 'coast',
    /* One generalised line, so the Rufiji visibly arrives somewhere. */
    points: [
      [39.1, -6.05],
      [39.2, -6.45],
      [39.28, -6.79],
      [39.45, -7.1],
      [39.5, -7.45],
      [39.38, -7.75],
      [39.32, -7.95],
      [39.45, -8.25],
      [39.52, -8.6],
      [39.5, -8.95],
      [39.6, -9.3],
      [39.65, -9.6],
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Exported one moment at a time, like `home.ts` and `cultural.ts`, rather than
 * as one object. `SouthernPageContent` still types the whole page — it is what
 * documents the render order and what the page file is checked against — but a
 * content module that exports a single tree makes every section import the
 * page.
 */

/* --- Hero ---------------------------------------------------------------
     Typographic, not photographic, and that is forced rather than preferred:
     no photograph we can legally ship carries the scale a hero of this page
     needs. It turns out to be the better composition anyway — a title and a
     button centred over a darkened picture is the exact arrangement the brief
     rules out, and a page whose subject is a river system can open by drawing
     one. The two lines are the whole promise; the standfirst names the cast. */
export const hero: SouthernPageContent['hero'] = {
  eyebrow: 'SOUTHERN TANZANIA',
  heading: { serif: 'The parks get larger. The vehicle becomes optional.' },
  standfirst: 'Four parks, and one river system running through three of them.',
  rivers,
};

/* --- 01 The south begins ------------------------------------------------
   The proposition, then the thesis set apart from it. The north is described
   accurately and warmly and then left alone: "It is a good circuit. It is not
   the only one." carries the entire comparison the page needs to make. */
export const opening: SouthernPageContent['opening'] = {
  eyebrow: '01 — THE SOUTH BEGINS',
  heading: { serif: 'Tanzania’s other half' },
  body: [
    'Most safaris in Tanzania happen in the north, where the famous parks sit within a few hours of one another on well-made roads. It is a good circuit. It is not the only one.',
    'South and west of Dar es Salaam the map opens out. The two largest national parks in the country are here, along with a rainforest holding primates that live nowhere else on earth, and a floodplain you can reach from the city between breakfast and lunch. Getting between them takes flights and half-days of driving.',
  ],
  thesis: 'Almost everything here drains into one river.',
  mechanism:
    'The Great Ruaha crosses Ruaha National Park and runs east. The Kilombero collects what falls off the Udzungwa escarpment and runs south to meet the Luwegu; from that confluence the river is the Rufiji, and the Great Ruaha joins it a little downstream. The Rufiji then crosses Nyerere and reaches the Indian Ocean opposite Mafia Island.',
  kicker: 'Follow the water and you have the route.',
};

export const chapters: SouthChapterContent[] = [
  /* --- 02 Nyerere -------------------------------------------------------
     The river at full size, met first, so that chapter 03 can land the
     connection as a discovery rather than announce it. One story — boat, then
     what the boat passes, then why the dogs matter — not six icon cards. */
  {
    id: 'nyerere',
    park: 'NYERERE NATIONAL PARK',
    river: 'THE RUFIJI',
    heading: { serif: 'Tanzania’s largest park, and its largest river.' },
    body: [
      'Nyerere was gazetted in 2019 out of the northern Selous, and at 30,893 square kilometres nothing else in the country comes close. The Rufiji runs through the middle of it and spreads into a chain of lakes and channels that move with the season. TANAPA calls it one of East Africa’s last great wild river systems.',
      'Which is why the safari here does not have to stay on a road. A boat puts you level with the water — hippo pods, crocodiles hauled out on the sandbanks, elephant coming down in the late afternoon, and a bank that does not run out of birds. More than 440 species have been recorded.',
      'It is also wild dog country. TANAPA rates Nyerere among the best places in Africa to look for them, and the Selous–Nyerere landscape holds one of the largest populations left anywhere — an animal now down to roughly seven per cent of the range it once had.',
    ],
    facts: ['30,893 KM²', 'GAZETTED 2019', '440+ BIRDS', 'BOAT · WALK · DRIVE'],
    media: brief.rufiji,
  },

  /* --- 03 Ruaha ---------------------------------------------------------
     The emotional centre, and the widest, quietest moment on the page. The
     third paragraph is the payoff of the whole spine and is deliberately two
     sentences long: it does not explain itself. */
  {
    id: 'ruaha',
    park: 'RUAHA NATIONAL PARK',
    river: 'THE GREAT RUAHA',
    heading: { serif: 'Two Africas meet in one valley.' },
    body: [
      'Ruaha sits on a convergence zone — TANAPA’s own term. Northern and southern species overlap here, and the park is the southernmost point that lesser kudu and Grant’s gazelle reach.',
      'The scale takes a day or two to register. Twenty thousand square kilometres. Baobabs on the rocky hillsides, Combretum and acacia through the valley, miombo along the escarpment above it, and a floor that climbs from 750 metres at the river to 1,868 at Isunkaviola. In the dry months the animals come to the water because there is nowhere else to go, and the river turns into the front door of the whole park.',
      'That river is the Great Ruaha. It leaves the park heading east, joins the Rufiji, and becomes the water the boat sits on in Nyerere.',
    ],
    facts: ['20,226 KM²', 'SECOND LARGEST IN TANZANIA', '750–1,868 M', 'WALK · DRIVE · NIGHT DRIVE'],
    media: brief.ruahaScale,
    detail: img.lionAtRuaha,
  },

  /* --- 04 Udzungwa ------------------------------------------------------
     The interruption. `udzungwa.jpg` is the page's only full-bleed
     photograph, spent here on purpose: after eleven screens of type, the
     escarpment arriving edge to edge is the visual event this chapter is. */
  {
    id: 'udzungwa',
    park: 'UDZUNGWA MOUNTAINS NATIONAL PARK',
    river: 'THE KILOMBERO, FROM ABOVE',
    heading: { serif: 'Then the plain hits a wall of forest.' },
    body: [
      'The Kilombero valley floor sits a little over two hundred metres above sea level and runs flat to the horizon. The Udzungwas begin at its edge and go straight up — forested to the ridgeline, usually with cloud caught somewhere on the way.',
      'There is no game drive here. You walk. The half-day path to Sanje ends at a waterfall that drops 170 metres in tiers, the highest in Tanzania’s park system, with plunge pools at the bottom.',
      'Eleven primate species live in this forest and two of them live nowhere else. Nobody outside these valleys had recorded the Sanje crested mangabey until 1979; it was not formally described until 1986. Around it, roughly 2,500 plants and 400 birds, two of those endemic as well. TANAPA calls the range a centre of endemism.',
    ],
    facts: [
      '1,990 KM²',
      'GAZETTED 1992',
      'SANJE FALLS — 170 M',
      '11 PRIMATES, 2 ENDEMIC',
      'ON FOOT',
    ],
    media: img.udzungwa,
  },

  /* --- 05 Mikumi -------------------------------------------------------
     The doorway, and the inversion that closes the river idea. Deliberately
     the least room on the page: it is the threshold, not the destination, and
     overselling it against Ruaha would cost the page its credibility. */
  {
    id: 'mikumi',
    park: 'MIKUMI NATIONAL PARK',
    river: 'THE MKATA — WHICH RUNS THE OTHER WAY',
    heading: { serif: 'Where the water still runs the other way.' },
    body: [
      'Mikumi is Tanzania’s fourth-largest park and the easiest to reach from Dar es Salaam — three to five hours on the road, depending on what the traffic does. A surfaced highway runs through it and splits it in two.',
      'Its north-west is the Mkata floodplain: open grass, acacia, baobab and tamarind, with elephant and buffalo working between the river, the hippo pools and Mwanambogo through the dry months. Open country, and unusually easy to watch.',
      'And it is the threshold. The Mkata drains north-east into the Wami and reaches the sea the northern way — everything south of here belongs to the Rufiji. Mikumi shares its southern boundary with the old Selous and the Udzungwas stand off to the west. Half a day from the city, the country has already changed.',
    ],
    facts: ['3,230 KM²', 'ESTABLISHED 1964', '3–5 HRS FROM DAR', '400+ BIRDS'],
    media: img.zebraAtMikumi,
  },
];

/* --- Ruaha's convergence, as a figure -----------------------------------
   Two columns that are deliberately not symmetrical. TANAPA states the range
   limit for the left-hand pair and only co-occurrence for the right; writing
   it as "northern limit / southern limit" would invent the half nobody
   sourced. See `ConvergenceContent`. */
export const convergence: ConvergenceContent = {
  eyebrow: 'WHY RUAHA IS UNUSUAL',
  heading: { serif: 'The southern limit of one Africa.' },
  limitLabel: 'AT THEIR SOUTHERNMOST',
  limit: ['Lesser kudu', 'Grant’s gazelle'],
  alongsideLabel: 'SHARING THE SAME PARK',
  alongside: ['Greater kudu', 'Sable antelope', 'Roan antelope'],
  note:
    'TANAPA describes this combination as a feature found in no other national park in the country.',
};

/* --- The human landscape ------------------------------------------------
   Not a "meet the local people" band, and not illustrated with a posed
   portrait — the frame this section would take is briefed rather than filled,
   which suits it better than a stock photograph would. One observation,
   carried by three sourced facts: the people who named these places are still
   here, and the park is not empty country. */
export const people: SouthernPageContent['people'] = {
  eyebrow: 'THE PEOPLE WHO NAMED IT',
  heading: { serif: 'Ruaha is a Hehe word. It means river.' },
  body: [
    'The Hehe have been in this country a long time. Udzungwa takes its name from the Wadsungwa, one of their sub-groups, who lived on the lower slopes of the mountains long before there was a park on them.',
    'Iringa, the town you pass on the way to Ruaha, was Hehe ground when the Germans arrived. Chief Mkwawa fought them from 1891 to 1898 out of Kalenga, a capital he walled four metres high and five kilometres round. Twenty kilometres away at Isimila, Acheulean hand axes lie in the bed of a lake that dried long before any of that happened.',
    'Some forty thousand people live on the village land beside Ruaha today, most of them keeping livestock. This is not empty country, and it has not been for a very long time.',
  ],
  facts: [
    'IRINGA REGION',
    'KALENGA — MKWAWA’S CAPITAL, 1891–98',
    'ISIMILA — ACHEULEAN HAND AXES',
    '40,000 PEOPLE ON NEIGHBOURING VILLAGE LAND',
  ],
  media: brief.iringa,
};

/* --- Four ways to travel it ---------------------------------------------
   One line and one sourced fact each, at four different sizes. Not four
   rounded cards with icons: the whole argument of this page is that *how* you
   move changes what you see, which four identical boxes would flatten. */
export const ways: SouthernPageContent['ways'] = {
  eyebrow: 'FOUR WAYS TO TRAVEL IT',
  heading: { serif: 'How you move changes what you see.' },
  modes: [
    {
      id: 'boat',
      label: 'BOAT',
      where: 'Nyerere',
      line: 'The river is the road.',
      fact: 'Boat safaris run on the Rufiji and its lakes and channels — hippo, crocodile, and a bank of fish eagles, skimmers, kingfishers and bee-eaters.',
      media: brief.boat,
    },
    {
      id: 'foot',
      label: 'ON FOOT',
      where: 'All four parks',
      line: 'The bush at the scale of a footprint.',
      fact: 'TANAPA runs short and long walking safaris with a ranger-guide in Ruaha, and walking in designated areas of Mikumi. Its own description: tracking animals by their footprints, without the noise of a vehicle.',
      media: brief.walking,
    },
    {
      id: 'drive',
      label: 'DRIVE',
      where: 'Ruaha, Nyerere, Mikumi',
      line: 'Dawn, dusk, and after dark.',
      fact: 'Ruaha runs night drives by arrangement, with a ranger from park headquarters booked in advance.',
      media: img.zebraAtMikumi,
    },
    {
      id: 'climb',
      label: 'CLIMB',
      where: 'Udzungwa',
      line: 'Half a day to a waterfall. Two to a ridge.',
      fact: 'The Sanje path is a half-day walk. Luhomero and Mwanihana are longer, and look out over the farms of the Kilombero valley.',
      media: img.udzungwa,
    },
  ],
};

/* --- Understand the south ----------------------------------------------
   Orientation, and only after desire. The heading is the section's actual
   content: the circuit is not one line, and a page that draws it as one is
   lying about the geography. Every distance below carries a source. */
export const atlas: SouthAtlasContent = {
  eyebrow: 'UNDERSTAND THE SOUTH',
  heading: { serif: 'There is no single route.' },
  intro:
    'The four parks do not sit on one line and are rarely done in one go. Two approaches carry most journeys. They can be combined, or taken separately, or each one taken on its own.',
  rivers,
  /* Only coordinates that are published get a dot. Mang'ula, Jongomero,
     Mtemere, Siwandu and Beho Beho all matter to the routes below and none of
     them has a coordinate we could verify, so they are named in the type and
     left off the drawing rather than placed approximately. */
  places: [
    { id: 'ruaha', label: 'Ruaha NP', at: [35.0, -7.5], kind: 'park', anchor: 'middle', dy: -15 },
    /* Udzungwa labels to the right and Iringa to the left, because at this
       scale they are 143 px apart and both defaulted into the same 130 px of
       type. Neither position is arbitrary once the other one moves. */
    { id: 'udzungwa', label: 'Udzungwa NP', at: [36.683, -7.8], kind: 'park', anchor: 'start', dy: 5 },
    { id: 'mikumi', label: 'Mikumi NP', at: [37.133, -7.2], kind: 'park', anchor: 'start', dy: -8 },
    { id: 'nyerere', label: 'Nyerere NP', at: [37.4, -9.0], kind: 'park', anchor: 'middle', dy: 20 },
    { id: 'dar', label: 'Dar es Salaam', at: [39.208, -6.792], kind: 'town', anchor: 'end', dy: -8 },
    { id: 'morogoro', label: 'Morogoro', at: [37.661, -6.821], kind: 'town', anchor: 'middle', dy: -14 },
    { id: 'iringa', label: 'Iringa', at: [35.699, -7.77], kind: 'town', anchor: 'end', dy: 16 },
    /* ⚠ Msembe is deliberately **not** on the map, though its coordinate is
       published and the airstrip glyph was built for it. It sits inside Ruaha
       National Park, 8 projected units from the park's own centroid, so the two
       labels overlapped and the second dot said nothing the first had not. It is
       named in the air route below, where it is actually useful. The `airstrip`
       kind stays in the type: the next airstrip with a verifiable coordinate
       will not be inside another marker. */
    { id: 'mafia', label: 'Mafia', at: [39.75, -7.85], kind: 'sea', anchor: 'start', dy: 4 },
  ],
  routes: [
    {
      id: 'road',
      label: 'BY ROAD AND RAIL',
      legs: [
        { place: 'Dar es Salaam' },
        { place: 'Mikumi', note: 'three to five hours by road' },
        { place: 'Udzungwa', note: '380 km from Dar; the TAZARA line stops at Mang’ula, near the gate' },
        { place: 'Iringa' },
        { place: 'Ruaha', note: '108 km on from Iringa' },
      ],
    },
    {
      id: 'air',
      label: 'BY AIR',
      legs: [
        { place: 'Dar es Salaam' },
        { place: 'Nyerere', note: 'Mtemere, Siwandu or Beho Beho airstrips' },
        { place: 'Ruaha', note: 'Msembe or Jongomero, flown from Dar es Salaam or Arusha' },
      ],
    },
  ],
  routesNote:
    'Ruaha is 625 km from Dar es Salaam by road and 108 from Iringa. Nyerere can be driven in the dry season, but most journeys fly that leg.',
  seasonsLabel: 'WHEN',
  seasons: [
    {
      park: 'Ruaha',
      detail:
        'One rainy season, late November to May. Coolest in June and July. Rainfall runs from about 500 mm at Msembe to 800 mm on the western plateau.',
    },
    {
      park: 'Udzungwa',
      detail: 'Short rains October to November, heavy rains mid-March to May, dry June to September.',
    },
    {
      park: 'Mikumi',
      detail: 'The June-to-October dry season concentrates the wildlife; the green season brings the birds.',
    },
    {
      park: 'Nyerere',
      detail: 'Dawn and dusk drives for the light and the sightings. Road access is a dry-season proposition.',
    },
  ],
};

/* --- Close --------------------------------------------------------------
   Resolves the story rather than asking for the next adventure: the river
   ends at the sea, and the argument for the south has been time and distance
   the whole way down. The primary CTA is the site's existing verb — the
   header and the homepage's closing band both say PLAN MY JOURNEY, and one
   verb for one action beats a page-specific variant. */
export const close: SouthernPageContent['close'] = {
  heading: { serif: 'The river takes its time getting to the sea.' },
  body:
    'So should you. The distances down here are real, and they are the reason the south is the way it is. Plan for more than one park, fly at least one of the legs, and count the days between the places as part of it rather than as the cost of getting there.',
  ctas: [
    { label: 'PLAN MY JOURNEY', href: '#', variant: 'primary', opensEnquiry: true },
    { label: 'Explore the other regions', href: '/#explore-tanzania', variant: 'text-arrow' },
  ],
};
