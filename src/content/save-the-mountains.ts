import type {
  ImageAsset,
  InitiativeHeroContent,
  MediaTextContent,
  PillarsContent,
  ProjectStreamContent,
  StatementContent,
  TimelineContent,
  DeferredSection,
  WhyItMattersContent,
} from '@/types/content';


export { enquiry, footer, header } from './site';

/**
 * `/travel-with-purpose/save-the-mountains` — the Save the Mountains initiative.
 *
 * ## Where the facts come from
 *
 * `Kinapa report-Italian Embassy ITA.pptx`, 54 slides, Italian — KINAPA's own
 * presentation to CAI Corsico-Milano and the Italian Embassy. Every figure below
 * carries the slide it came from in a `source` field or a comment, and every one
 * was read from the deck's XML during Phase 1 rather than recalled. The deck is
 * Italian and the site is English, so all of it is translated; the seven project
 * aims are **rewritten** rather than rendered literally, because the original
 * carries typos in six of its seven lines (`sostenibillita'`, `motagna`,
 * `Promovere`, `Offire`, `Promore`, `vitadi`).
 *
 * ## The three credibility rules, and how this file holds them
 *
 * **R1 — no funding mechanism.** Nothing here says a portion of any booking goes
 * anywhere, because nothing establishes that it does. Where the page needs to
 * state intent it uses the ambition wording the user specified, verbatim, in
 * `stream.chapters[1]`.
 *
 * **R2 — KINAPA's practice is not Terra's.** The forest restoration, the
 * invasive-species removal and Trash In Trash Out are the park's, from slide 52
 * (*"Buone pratiche"*). They appear under **"Conservation We Support"** and the
 * copy says whose they are in the first clause. The achievement-framed heading
 * R2 forbids does not appear in this file and must never be added to it — see
 * the R2 row of the credibility table in `task_plan.md` for the exact string.
 *
 * **R3 — Terra did not author this.** *"A project we support"* (**decision G**).
 * Terra Tanganyika appears nowhere in the deck's 54 slides and the named 2025
 * expedition team is entirely CAI Bergamo's. Partners are named before Terra's
 * role throughout.
 *
 * ## Shape
 *
 * **Decision M.** The page follows the structure of nomad's *Enhancing Lives*
 * page, which the user named as the analogue — hero, flat mission band, then a
 * stream of stories grouped under sticky chapter labels (findings §43–48).
 *
 * It deliberately does **not** follow nomad's engine. Every nomad headline is a
 * counted result nomad owns — "222,946 meals provided", "181 training days",
 * "50 watchtowers built". Terra owns no such number, and a page built to demand
 * one would invent it. Terra's equivalent slots carry **sourced facts about the
 * mountain** instead: 5,895 m, 1,712 km², 2,500+ plant species, UNESCO 1989.
 * Both read as a confident figure in the same position. Only one of them is a
 * claim about Terra.
 *
 * ## What is missing, and named as missing
 *
 * **Community and impact photography is zero** and has been since findings §3.
 * nomad's page carries 25+ documentary photographs of people; this one carries
 * landscapes, because that is what exists. Four stories are therefore typed
 * `shape: 'text'` — written, unillustrated, and visible as such. They are not
 * placeholders to be filled with a borrowed image.
 */

/* -------------------------------------------------------------------------- */
/* Images                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Every photograph on this page is Kilimanjaro, and every one is **Terra's own**
 * — from `public/assets/` or from the `old/` WordPress export, the same
 * provenance as the 25 photographs already shipped. None of the five files held
 * by decision K appears here, and **nothing from the deck appears here at all**:
 * its 33 expedition images top out at 1,194 × 844 with several ~211 × 515
 * slivers (findings §18), and it grants Terra no publishing rights in any case
 * (§19).
 */
const img = {
  /** Shipped. The largest photograph in the project. */
  summit: {
    src: '/assets/kilimanjaro.jpg',
    alt: 'The snow-capped peak of Kilimanjaro rising above forested slopes',
    width: 3424,
    height: 2280,
  },
  /**
   * Shipped. A newspaper spread on a study partnership between the Orobie Alps
   * and Kilimanjaro — the Italy-to-Tanzania link, in a contemporary document
   * rather than a claim.
   */
  press: {
    src: '/assets/magazine.jpg',
    alt: "A newspaper spread from L'Eco di Bergamo reporting a study partnership between the Orobie Alps and Kilimanjaro",
    width: 1600,
    height: 1131,
  },
  /**
   * The two Kilimanjaro frames the archive route landed in Phase 4. They sat in
   * `./pending-assets` while they were still in `old/`; that module is gone now
   * that both intake routes have run, so they are declared here like everything
   * else this page uses.
   */
  ascent: {
    src: '/assets/kilimanjaro-ascent.jpg',
    alt: 'Porters and trekkers strung out along a path across the high moorland of Kilimanjaro, the Kibo cone ahead under cloud',
    width: 1920,
    height: 1280,
  },
  forest: {
    src: '/assets/kilimanjaro-forest.jpg',
    alt: 'The montane rainforest belt on the lower slopes of Kilimanjaro',
    width: 1600,
    height: 900,
  },
} satisfies Record<string, ImageAsset>;

/* -------------------------------------------------------------------------- */
/* § 1 Hero                                                                   */
/* -------------------------------------------------------------------------- */

export const hero: InitiativeHeroContent = {
  eyebrow: 'TRAVEL WITH PURPOSE',
  heading: { serif: 'Save the Mountains.', script: 'Protect Their Cultural Heritage.', lineBreak: true },
  subtitle:
    'A project we support, in partnership with CAI Bergamo and TANAPA/KINAPA.',
  image: img.summit,
  cta: { label: 'EXPLORE THE INITIATIVE', href: '#why-it-matters', variant: 'primary' },
};

/* -------------------------------------------------------------------------- */
/* The mission band — flat, centred, no image                                 */
/* -------------------------------------------------------------------------- */

/**
 * nomad's second band is a flat grey field with a sans heading and three short
 * paragraphs and **no photograph at all** — the one place on its page where the
 * argument is made in words. This is the equivalent.
 *
 * The third paragraph is the R3 sentence, stated plainly and early rather than
 * buried in a footer. A reader who reads nothing else should still leave knowing
 * whose project this is.
 */
export const mission: StatementContent = {
  eyebrow: 'THE IDEA',
  heading: { serif: 'A mountain is not only a summit' },
  body: [
    'Kilimanjaro is a water tower, a farm belt, an employer and a UNESCO World Heritage site. It is also under measurable pressure — from a warming climate, from invasive species, from fire, and from the demands of the land around it.',
    'Save the Mountain and Their Cultural Heritage is a project that connects Italian mountain culture with Tanzanian mountain communities, through Club Alpino Italiano and Tanzania’s park authorities.',
    'Terra Tanganyika did not start it and does not run it. We support it, and we are often the reason a traveller hears about it at all.',
  ],
};

/* -------------------------------------------------------------------------- */
/* § 2 Why the mountain matters                                               */
/* -------------------------------------------------------------------------- */

/**
 * WATER / NATURE / PEOPLE / HERITAGE.
 *
 * **This is decision M at its most literal.** Each panel leads with a figure in
 * the position nomad gives to a counted achievement — and every figure here is
 * about the mountain, sourced to a slide, and true whether or not Terra ever
 * existed. `source` is not rendered; it is there so the Phase 6 gate can assert
 * no panel leads with an unsourced number.
 */
export const whyItMatters: WhyItMattersContent = {
  eyebrow: 'WHY THE MOUNTAIN MATTERS',
  heading: { serif: 'Four reasons it is worth', script: 'protecting' },
  intro:
    'Kilimanjaro is the most photographed thing in Tanzania and the least understood. These are the four things the mountain does for the country beneath it.',
  panels: [
    {
      id: 'water',
      label: 'WATER',
      fact: '1,700–3,200 m',
      body: 'The montane rainforest belt is the mountain’s catchment. What falls on it supplies households, hydroelectric power and irrigation across the region — the reason Kilimanjaro is described as a water tower rather than a landmark.',
      source: 'Deck slides 10 and 20 — altitudinal zonation; “Fonti d’acqua (domestica, HEP, irrigazione)”.',
      image: img.forest,
    },
    {
      id: 'nature',
      label: 'NATURE',
      fact: '2,500+ plant species',
      body: 'Alongside 179 highland bird species and roughly 140 mammal species, across habitats that change completely every few hundred metres of altitude.',
      source: 'Deck slide 5 — “179 specie di uccelli dell’altopiano; circa 140 specie di mammiferi; più di 2500 specie vegetali”.',
    },
    {
      id: 'people',
      label: 'PEOPLE',
      fact: '1,100–1,700 m',
      body: 'The submontane coffee-and-banana agroforestry belt, farmed under shade on the mountain’s southern slopes. The park’s own material describes coffee as a real economic opportunity for the young people and women of Kilimanjaro.',
      source: 'Deck slides 10 and 20 — “submontane coffee-banana agroforestry”; “caffè come valida opportunità economica per i giovani e le donne del Kilimangiaro”.',
    },
    {
      id: 'heritage',
      label: 'HERITAGE',
      fact: 'UNESCO, since 1989',
      body: 'Kilimanjaro National Park is one of the 21 parks in the Tanzania National Parks network, and has held World Heritage status for more than thirty years.',
      source: 'Deck slide 3 — “TANAPA si estende a 21 parchi”; “patrimonio mondiale dell’UNESCO dal 1989”.',
      image: img.summit,
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 4 What Save the Mountains stands for                                     */
/* -------------------------------------------------------------------------- */

/**
 * ⚠ **The brief says six pillars. The source deck has seven.**
 *
 * Slides 36–37 (*"From Italy to the World / We share objectives"*) list seven
 * aims, extracted from the deck's XML during Phase 1 and reproduced in full
 * below. The brief supplied six. Rather than silently drop one — and rather than
 * guess which of the user's six merged two of these — all seven ship, and the
 * discrepancy is flagged for the user in `progress.md`. The two most likely to
 * have been merged are `mountaineering` and `wellbeing`.
 *
 * Translated, not transliterated. The Italian original carries a typo in six of
 * the seven lines.
 */
export const pillars: PillarsContent = {
  eyebrow: 'WHAT IT STANDS FOR',
  heading: { serif: 'From Italy to Tanzania, seven shared', script: 'objectives' },
  intro:
    'These are the project’s own stated aims, translated from its founding presentation. They are the ambitions of the initiative — not a list of things already achieved.',
  pillars: [
    {
      id: 'zero-footprint',
      title: 'Education toward a zero footprint',
      body: 'Run a mountain education and sustainability programme that encourages zero-footprint behaviour from everyone who goes up.',
    },
    {
      id: 'circular-economy',
      title: 'A circular economy that regenerates itself',
      body: 'Promote a culture of sustainability and of a circular economy — one that, in the project’s own phrase, regenerates itself.',
    },
    {
      id: 'young-people',
      title: 'Formative experience for young people',
      body: 'Offer young people educational and life-shaping experience on the mountain itself, not in a classroom about it.',
    },
    {
      id: 'responsibility',
      title: 'Responsibility toward future generations',
      body: 'Raise the sense of responsibility owed to future generations, the love of the environment, and the pursuit of health in ordinary daily life.',
    },
    {
      id: 'volunteers',
      title: 'Recognition for mountain volunteers',
      body: 'Recognise the fundamental role and the commitment of the volunteer organisations that work for the mountains.',
    },
    {
      id: 'mountaineering',
      title: 'Mountaineering as a discipline',
      body: 'Promote mountaineering — the skills, the ethic and the culture that surround it.',
    },
    {
      id: 'wellbeing',
      title: 'Physical activity and wellbeing for all',
      body: 'Encourage physical activity, healthy lifestyles and wellbeing, for everyone rather than for athletes.',
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* The project stream — § 3, § 7, § 8                                         */
/* -------------------------------------------------------------------------- */

/**
 * Three chapters, each with a sticky label, in the shape of nomad's project
 * stream. Story shapes rotate so no two consecutive cards match.
 *
 * **§ 3 turned out to be sourced after all.** The plan listed "the challenge" as
 * a typed-but-empty slot blocked on the presentation; the presentation arrived,
 * and slide 34 (*"Le sfide del parco"*) confirms and expands every pressure the
 * brief named. It ships as a full chapter, not a slot.
 *
 * ⚠ Four cards are `shape: 'text'` — written, and unillustrated because the
 * photograph they need does not exist. Three of the four are in the communities
 * chapter, which is precisely the material nomad illustrates most heavily.
 */
export const stream: ProjectStreamContent = {
  heading: { serif: 'The initiative, in', script: 'three parts' },
  intro: 'What the mountain is up against, who lives with it, and what is already being done.',
  chapters: [
    /* ---------------------------------------------------------------- § 3 */
    {
      id: 'pressure',
      label: 'A Mountain Under Pressure',
      stories: [
        {
          id: 'vanishing-icecap',
          shape: 'feature',
          eyebrow: 'CLIMATE',
          heading: 'The icecap is going',
          body: [
            'The park’s own presentation gives an entire slide the title “Climatic changes: vanishing icecap”. Kilimanjaro’s glaciers are vulnerable to reduction from global warming, and the summit ice that makes the mountain recognisable from a hundred kilometres away is the part most exposed.',
          ],
          images: [img.summit],
        },
        {
          id: 'four-pressures',
          shape: 'side-by-side',
          eyebrow: 'THE CHALLENGE',
          heading: 'Pressure from four directions at once',
          body: [
            'The park records itself as under stress from the use of land adjacent to the reserve, from invasive species, from fire, and from climate change. None of these is dramatic on its own. Together, and continuously, they are what erosion looks like.',
          ],
          images: [img.forest],
        },
        {
          id: 'human-pressure',
          shape: 'text',
          eyebrow: 'THE CHALLENGE',
          heading: 'And pressure that is simply human',
          body: [
            'Illegal harvesting of the park’s resources. Encroachment on its boundaries. Migration routes and dispersal areas blocked by what has been built across them. Conflict between people and wildlife where the two now meet.',
            'The park also carries the high cost of building and maintaining infrastructure at altitude — a constraint that shapes what it can afford to do about any of the rest.',
          ],
          images: [],
        },
      ],
    },

    /* ---------------------------------------------------------------- § 7 */
    {
      id: 'communities',
      label: 'Communities & Cultural Heritage',
      stories: [
        {
          id: 'coffee-banana-belt',
          shape: 'text',
          eyebrow: 'THE MOUNTAIN’S FARM BELT',
          heading: 'Everything between 1,100 and 1,700 metres',
          body: [
            'The southern slopes carry a submontane agroforestry belt where coffee grows in the shade of banana — a system worked for generations, and the reason the mountain’s lower slopes are among the most densely settled land in Tanzania.',
            'The park’s material names coffee specifically as an economic opportunity for the young people and women of Kilimanjaro. That is the livelihood the initiative is concerned with.',
          ],
          images: [],
        },
        {
          id: 'ambition',
          shape: 'text',
          eyebrow: 'OUR AMBITION',
          heading: 'What we are trying to connect',
          body: [
            'Our ambition is to connect responsible tourism with the preservation of the mountain environment, traditional knowledge and the livelihoods of communities surrounding Tanzania’s mountains.',
            'We state that as an ambition because that is what it currently is. No portion of any booking is committed to this project, and we would rather say so than imply otherwise.',
          ],
          images: [],
        },
        {
          id: 'knowledge',
          shape: 'text',
          eyebrow: 'CULTURAL HERITAGE',
          heading: 'Knowledge is part of the environment',
          body: [
            'The initiative treats traditional knowledge as something to be preserved alongside the forest and the water — how the belt is farmed, how the mountain is read, what the seasons are understood to mean.',
            'That is also the part hardest to photograph and easiest to romanticise, which is why this page does not attempt either.',
          ],
          images: [],
        },
      ],
    },

    /* ---------------------------------------------------------------- § 8 */
    {
      id: 'conservation',
      label: 'Conservation We Support',
      stories: [
        {
          id: 'conservation-preamble',
          shape: 'side-by-side',
          eyebrow: 'WHOSE WORK THIS IS',
          heading: 'The park’s good practice, not ours',
          body: [
            'What follows is Kilimanjaro National Park’s own record of good practice, from its presentation to the Italian Embassy. We did not do any of it. It is here because it is the conservation context the initiative operates inside, and because a traveller deciding where to spend a week deserves to know it exists.',
          ],
          images: [img.ascent],
        },
        {
          id: 'reserve-to-park',
          shape: 'text',
          eyebrow: 'CONSERVATION WE SUPPORT',
          heading: 'Promoting the montane forest to national-park status',
          body: [
            'The park has worked to raise the montane forest from forest-reserve status to national-park status, in order to improve its integrity — a change in legal protection rather than in signage.',
          ],
          images: [],
        },
        {
          id: 'forest-restoration',
          shape: 'pair',
          eyebrow: 'CONSERVATION WE SUPPORT',
          heading: 'Restoring the lower montane forest',
          body: [
            'The park has undertaken restoration of the lower montane forest, removing introduced invasive species and replacing them with indigenous trees.',
          ],
          images: [img.forest, img.summit],
        },
        {
          id: 'tito',
          shape: 'side-by-side',
          eyebrow: 'CONSERVATION WE SUPPORT',
          heading: 'Trash In, Trash Out',
          body: [
            'The park operates a waste strategy known as Trash In Trash Out — what goes up the mountain comes back down it — alongside specific disposal of plastic bags and water bottles inside the park.',
            'This is the practice a climbing operator is most directly able to uphold, which is the part of it we are answerable for.',
          ],
          images: [img.ascent],
        },
      ],
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 5 From Italy to Tanzania                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Eight events, from deck slides 38–51.
 *
 * ⚠ **Every name has been removed, deliberately.** The deck names nine living
 * public figures — two ambassadors, a serving foreign minister, a mayor and the
 * expedition team. Showing them in an embassy report and publishing them on a
 * commercial safari site are different acts, and consent for the second is
 * unresolved (findings §19). `TimelineStep` has no field for a person's name, so
 * each step describes the event and the institution: "Tanzania's Ambassador to
 * Italy", never the ambassador.
 *
 * ⚠ **No step carries an image.** The deck's expedition photographs top out at
 * 1,194 × 844, with several ~211 × 515 slivers (§18), and Terra has no rights to
 * them regardless. Originals are still outstanding.
 */
export const timeline: TimelineContent = {
  eyebrow: 'FROM ITALY TO TANZANIA',
  heading: { serif: 'How the project actually', script: 'travelled' },
  intro:
    'Two years of meetings, two expeditions and one durable idea, between a mountaineering club in Lombardy and a national park in Tanzania.',
  steps: [
    {
      id: 'ponte-san-pietro',
      year: '2024',
      title: 'A meeting at Ponte San Pietro',
      body: 'CAI Bergamo hosts Tanzania’s then Ambassador to Italy and the town’s mayor. The project is put on the table for the first time.',
    },
    {
      id: 'first-expedition',
      year: '2024',
      title: 'The first Kilimanjaro expedition',
      body: 'Up the Umbwe route — the steepest and least travelled of the six, and the one the project has used since.',
    },
    {
      id: 'tanapa',
      year: '2024',
      title: 'Meetings with TANAPA',
      body: 'The project is presented to Tanzania National Parks, the authority that would have to carry any part of it that touched the mountain.',
    },
    {
      id: 'moshi',
      year: '2024',
      title: 'Moshi Cooperative University',
      body: 'A meeting with the university at the foot of the mountain — the institution closest to the coffee cooperatives the project’s livelihood aims concern.',
    },
    {
      id: 'dar-es-salaam',
      year: '2024',
      title: 'An evening in Dar es Salaam',
      body: 'Hosted by the Italian Ambassador to Tanzania, on the International Day of Italian Sport.',
    },
    {
      id: 'bergamo',
      year: '2025',
      title: 'Back to Bergamo',
      body: 'Tanzania’s new Ambassador to Italy visits the University of Bergamo and CAI Bergamo, continuing the link the first meeting opened.',
    },
    {
      id: 'second-expedition',
      year: '2025',
      title: 'The official Kilimanjaro expedition',
      body: 'A full CAI Bergamo team on the Umbwe route again, this time as the project’s official ascent.',
    },
    {
      id: 'official-meetings',
      year: '2025',
      title: 'Arrival, and the official meetings',
      body: 'Materuni Falls and Tarangire, then an official meeting with TANAPA and KINAPA together, and a closing meeting with the Italian Ambassador.',
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 9 Travel Differently                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The closing band. The CTA is deliberately **not** a donation button — nomad
 * has one because nomad runs the projects the money would reach. Terra does not,
 * so the only honest ask is the one Terra can actually fulfil: plan a journey.
 */
export const planCta: MediaTextContent = {
  eyebrow: 'TRAVEL DIFFERENTLY',
  heading: { serif: 'Go up the mountain with someone who', script: 'knows what it costs' },
  body: [
    'We cannot promise that your booking funds a forest. We can tell you exactly whose project this is, what it is trying to do, and how a week on Kilimanjaro either helps or doesn’t.',
    'If that is the kind of trip you want, it is the kind we plan.',
  ],
  image: img.ascent,
  imageSide: 'left',
  layout: 'split',
  cta: { label: 'PLAN A JOURNEY WITH PURPOSE', href: '#', variant: 'primary', opensEnquiry: true },
};

/* -------------------------------------------------------------------------- */
/* § 6 — deferred                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Typed, blocked, renders nothing. Carried in the content layer rather than in a
 * planning document so the gap is where the build can see it — the Phase 6 gate
 * reads `blockedBy` and asserts the section produces no DOM.
 */
export const deferred: DeferredSection[] = [
  {
    id: 'expeditions',
    title: '§ 6 The expeditions — 2024 and 2025, each with a “View Story” page',
    blockedBy:
      'Original expedition photography. The deck’s 33 expedition images top out at 1,194 × 844 with several ~211 × 515 slivers, and Terra holds no rights to them (findings §18, §19). Needs originals from whoever shot them.',
  },
];
