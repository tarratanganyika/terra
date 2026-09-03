import manifest from '@/../docs/research/terratanganyikasafaris.com/raw/home/public-assets.json';
import type {
  DestinationsContent,
  EnquiryContent,
  ExperienceGridContent,
  JourneysContent,
  ExperiencesContent,
  FooterContent,
  HeaderContent,
  HeroContent,
  ImageAsset,
  ItinerariesContent,
  ManifestoContent,
  MediaTextContent,
  ReasonsContent,
  SignatureContent,
  Testimonial,
  TrustStripContent,
} from '@/types/content';

/**
 * Fixture content for the `/components` gallery — the Phase 3 gate's
 * "each component verified in isolation".
 *
 * **This is not `src/content/home.ts`.** That file is Phase 4's deliverable and
 * carries the script/serif split decisions, which are content choices nobody has
 * made yet. These fixtures exist to put every component on a page under real
 * strings and real images so the gate measures something.
 *
 * ⚠ **The copy here is not verbatim.** This docstring used to claim it was. Most
 * body strings are shortened *and rewritten* — invented prose of a plausible
 * length, which is why nothing caught it: every Phase 3 check measured contrast,
 * overflow and row counts, and none of those can tell carried copy from written
 * copy. Headings, titles and the reviews block do match the original, typos
 * included.
 *
 * That does not undermine the Phase 3 gate — its subject is component behaviour
 * under realistic strings, and this route is `noindex` scaffolding. But it means
 * **`src/content/home.ts` must be built from `raw/content.json`, never from
 * here.** See findings.md; `verify-phase4.mjs` asserts the homepage against the
 * extraction string by string so the two can never be confused again.
 *
 * Card counts are the original's throughout — the itinerary and signature
 * sections carry all six and all four, because card count is what their layouts
 * are being tested for.
 *
 * `asset()` reads the Phase 2 manifest rather than restating dimensions and alt
 * text. Those were measured from the copied files and the alt text was written
 * from having opened every one; retyping them here would create a second source
 * that silently drifts. `@/../docs` reaches outside `src`, which is why this file
 * lives under a route rather than in `src/content` — the gallery is a fixture, so
 * it may reach for research output. Production content may not.
 */

type ManifestEntry = { src: string; alt: string; width: number; height: number };
const assets = manifest.assets as Record<string, ManifestEntry>;

function asset(key: string): ImageAsset {
  const entry = assets[key];
  if (!entry) throw new Error(`fixtures: no asset "${key}" in public-assets.json`);
  return { src: entry.src, alt: entry.alt, width: entry.width, height: entry.height };
}

export const header: HeaderContent = {
  logo: asset('terra-logo-web.png'),
  homeHref: '/',
  tagline: 'Remarkable Safari Territory',
  contacts: [
    { kind: 'phone', label: '+39 371 176 4350', href: 'tel:+393711764350' },
    { kind: 'email', label: 'info@terratanganyikasafaris.com', href: 'mailto:info@terratanganyikasafaris.com' },
  ],
  nav: [
    { label: 'HOME', href: '/' },
    {
      label: 'ABOUT US',
      href: null,
      children: [
        { label: 'Terra Tanganyika', href: '/terra-tanganyika/' },
        { label: "FAQ's", href: '/faqs/' },
      ],
    },
    { label: 'WILDLIFE', href: '/wildlife/' },
    { label: 'MT-TREKKING', href: '/mt-trekking/' },
    { label: 'ZANZIBAR', href: '/zanzibar/' },
    { label: 'CULTURAL', href: '/cultural/' },
    { label: 'ARTICLES', href: '/articles/' },
    { label: 'GALLERY', href: '/gallery/' },
    { label: 'CONTACTS', href: '/contacts/' },
  ],
  cta: { label: 'Enquire', href: '#', variant: 'primary', opensEnquiry: true },
};

/**
 * Deliberately **not** `home.ts`'s hero copy. A fixture's job here is to be the
 * hard case: the eyebrow is the longest one the original ever carried, so the
 * gallery shows what the block does when the top line runs past the headline's
 * measure. The headline itself is the shipping line, because the whole point of
 * the hero is what 72–86px does to those four words.
 */
export const hero: HeroContent = {
  eyebrow: 'WELCOME TO YOUR SAFARI PARTNER IN AFRICA',
  heading: { serif: 'Tanzania. The Whole Book.' },
  subline: 'Serengeti and Zanzibar are just the beginning.',
  ctas: [
    { label: 'Explore Tanzania', href: '#', variant: 'primary' },
    { label: 'Plan my journey', href: '#', variant: 'text-arrow', opensEnquiry: true },
  ],
  image: asset('katavi.jpg'),
};

/**
 * **Deliberately longer than the shipping copy**, which is this file's job: the
 * staged route is where a section is stress-tested against copy it might one day
 * be handed, and `home.ts` is where the copy that actually ships is measured.
 * `verify-homepage-journey.mjs` applies the word budgets to `/` only for exactly
 * this reason, and applies every structural and geometric check to both.
 *
 * What it stresses here: the examples are set as **one continuous run**, so the
 * longest realistic place names and details are what decide whether that run
 * wraps to three lines instead of two, and whether the `/` separators land badly
 * at a line break. `The Mahale Mountains` and `The Selous / Nyerere` are the two
 * longest region names Terra uses anywhere.
 *
 * ⚠ **Eight since 2026-09-02, and the count has to track the shipping run.**
 * `home.ts` gained Kitulo and Pangani, and a stress fixture one example shorter
 * than the page stresses a shape the page no longer has — the very failure this
 * route exists to catch first. `The Kitulo Plateau` is the longer real form of
 * the name; the Pangani detail is the longest of the eight on purpose.
 */
export const manifesto: ManifestoContent = {
  eyebrow: 'BEYOND SERENGETI AND ZANZIBAR',
  lead: 'Tanzania is beyond.',
  examples: [
    { id: 'kilimanjaro', place: 'Kilimanjaro', detail: 'in snow above the cloud line' },
    { id: 'natron', place: 'Lake Natron', detail: 'pink with nesting flamingos' },
    { id: 'mahale', place: 'The Mahale Mountains', detail: 'chimpanzees at the lake shore' },
    { id: 'ruaha', place: 'Ruaha', detail: 'wild, enormous and almost empty' },
    { id: 'kitulo', place: 'The Kitulo Plateau', detail: 'orchids from December' },
    { id: 'nyerere', place: 'The Selous / Nyerere', detail: 'rivers instead of roads' },
    { id: 'pangani', place: 'Pangani', detail: 'dhows where the river meets the sea' },
    { id: 'mafia', place: 'Mafia', detail: 'the reef the mainland forgot' },
  ],
  statement: '947,300 km² of stories.',
  kicker: 'Come for the safari. Stay for everything else.',
  image: asset('flamingos-at-lake-natron.jpg'),
};

/**
 * The chapter gallery's long-copy fixture.
 *
 * `Northern Tanzania` rather than `The North`: this route exists to hand each
 * section copy longer than it ships with, and the overlay's failure mode is a
 * name that wraps or clips inside the narrowest tile. The shipping names are two
 * short words; these are the longest plausible alternatives, so what wraps here
 * wraps nowhere.
 *
 * `hipo-at-mahale.jpg` stands in for `lake-tanganyika.jpg` on the west tile, as
 * it did under `DestinationGrid`. It is the lightest photograph of the four and
 * therefore the one that sets the scrim — `derive-scrim.mjs` measures it
 * alongside the shipping three for exactly that reason.
 */
export const destinations: DestinationsContent = {
  eyebrow: 'DESTINATIONS',
  heading: { serif: 'Four Tanzanias, and they are not alike' },
  chapters: [
    {
      id: 'north',
      number: '01',
      name: 'Northern Tanzania',
      image: asset('from-serengeti.jpg'),
      href: '#',
    },
    {
      id: 'south',
      number: '02',
      name: 'Southern Tanzania',
      image: asset('zebra-at-mikumi.jpg'),
      href: '#',
    },
    {
      id: 'west',
      number: '03',
      name: 'Western Tanzania',
      image: asset('hipo-at-mahale.jpg'),
      href: '#',
    },
    /* Restored with the shipping chapter under decision X. `Coast and Islands`
       is the longest of the four names and it lands in the *widest* tile of row
       two, which is the easy case — the name that has to survive is
       `Southern Tanzania` in the 4-column tile above it. */
    {
      id: 'coast',
      number: '04',
      name: 'Coast and Islands',
      image: asset('zanzibar-3.jpg'),
      href: '#',
    },
  ],
};

/**
 * The experience sequence's long-copy fixture.
 *
 * Phase 6 narrowed the contract from six carded items to three stories with a
 * `location` and no `cta`, so this is a rewrite rather than a trim. The copy is
 * deliberately at and over the 20-word budget the shipping content sits under:
 * this route exists to catch what wraps and clips, and
 * `verify-homepage-journey` skips the word budgets here for exactly that reason.
 *
 * `Ngorongoro Conservation Area` is the longest plausible location string and it
 * sits in the **third** beat, whose copy column is the widest and whose
 * photograph is the smallest — the narrow case is the first beat's 5 columns.
 */
export const experienceGrid: ExperienceGridContent = {
  eyebrow: 'EXPERIENCES',
  heading: { serif: 'Three that ask rather more of the traveller than the north does' },
  intro:
    'The Serengeti is the easy answer, and it is a good one. These three take longer to reach, cost more in days than in money, and are the reason a great many people come back a second time.',
  items: [
    {
      id: 'mahale',
      location: 'Mahale Mountains',
      title: 'Chimpanzees, on foot, at the shore of Lake Tanganyika',
      body: 'A forested shore reached only by boat, where the trek begins where the beach ends and the afternoon is spent climbing through cane and vine after a habituated group.',
      image: asset('chimpanzee-at-mahale.jpg'),
      href: '#',
    },
    {
      id: 'ruaha',
      location: 'Ruaha',
      title: 'Wild, and almost entirely empty',
      body: 'The largest national park in the country takes a small fraction of the northern circuit’s visitors, and the southern parks permit what the north largely does not: leaving the vehicle.',
      image: asset('lion-at-ruaha.jpg'),
      href: '#',
    },
    {
      id: 'coast',
      location: 'Ngorongoro Conservation Area',
      title: 'The reef the mainland forgot about',
      body: 'Whale sharks from October, a marine park that has been protected since 1995, and none of the crowd that arrives on the ferry to Stone Town every morning.',
      image: asset('mafia-8.jpg'),
      href: '#',
    },
  ],
  cta: { label: 'Discover all experiences', href: '#', variant: 'text-arrow' },
};

export const reasons: ReasonsContent = {
  eyebrow: 'WHY TERRA TANGANYIKA',
  heading: { serif: 'Three reasons, and none of them is the price' },
  reasons: [
    {
      id: 'based-here',
      title: 'We are based here',
      body: 'The people planning the route are the people who drive it.',
    },
    {
      id: 'past-the-circuit',
      title: 'We go past the circuit',
      body: 'The northern parks are the beginning, not the end of the country.',
    },
    {
      id: 'built',
      title: 'Every journey is built',
      body: 'The itinerary starts from where and how you want to travel.',
    },
  ],
};

export const beyondTheIconic: MediaTextContent = {
  eyebrow: 'BEYOND THE ICONIC',
  heading: { serif: 'Two places, and then the rest of it' },
  body: [
    'Most visitors to Tanzania see two places. The Serengeti in the north, Zanzibar on the coast — and both of them earn it.',
    'But they are the beginning of the country, not the whole of it. Beyond the migration routes are quieter landscapes that most itineraries never reach.',
  ],
  image: asset('magazine.jpg'),
  imageSide: 'left',
  /* Same shape as the page, longer copy than the page — the narrow `1fr` column
     beside a 60vw photograph is the measure most at risk of clipping, so the
     fixture keeps both paragraphs where `home.ts` now ships one turn. */
  layout: 'editorial',
  cta: { label: 'Explore Tanzania', href: '#explore-tanzania', variant: 'text-arrow' },
};

/* Longer than the page ships, on purpose, and the margin had to be rebuilt.
   The fixture used to be two paragraphs against `home.ts`'s two short sentences;
   decision D-2 landed the user's full copy, at which point the shipped block was
   the longer of the two and this route stopped testing anything.

   So it is now the shipped copy **plus a third paragraph**. The cinematic screen
   is `min-h-screen` with the copy in normal flow, so a fixture that outgrows the
   viewport must grow the section rather than be clipped — that is the shape this
   route exists to test, and it only tests it while the fixture is the longer of
   the two. Keep the margin if the page copy grows again. */
export const travelWithPurpose: MediaTextContent = {
  eyebrow: 'TRAVEL WITH PURPOSE',
  heading: { serif: 'Save the Mountains.', script: 'Preserve the Stories.', lineBreak: true },
  body: [
    'Kilimanjaro is a water tower under pressure. Its forests feed the rivers, the rivers feed the farms — and its glaciers are retreating.',
    'A portion of every booking supports Save the Mountains and Their Cultural Heritages, our project with CAI Bergamo and TANAPA/KINAPA to protect the watershed, sustain coffee-farming communities, and keep the mountain’s cultures thriving.',
    'The overflow paragraph, and it is only here. It exists so this route renders a block taller than the shipped one at every width, which is the condition under which the section is known to grow instead of clipping its own copy.',
  ],
  image: asset('kilimanjaro-ascent.jpg'),
  cta: { label: 'Discover Save the Mountains', href: '#', variant: 'text-arrow' },
};

export const planJourney: MediaTextContent = {
  heading: { serif: 'Tell us where you want to wake up' },
  body: ['Tell us roughly when, roughly how long and what you would rather not miss.'],
  cta: { label: 'Plan my journey', href: '#', variant: 'primary', opensEnquiry: true },
};

export const trustStrip: TrustStripContent = {
  heading: { serif: 'Working under known regulatories' },
  logos: [asset('logo-tanapa.png'), asset('logo-tato.png'), asset('logo-ttb.png')],
};

export const trustedAndRecognised: TrustStripContent = {
  ...trustStrip,
  heading: { serif: 'Trusted & Recognised' },
};

export const welcome: MediaTextContent = {
  heading: { serif: 'Welcome to', script: 'Terra Tanganyika' },
  body: [
    'At Terra Tanganyika, we specialize in crafting extraordinary and authentic safari adventures across Tanzania. Our team brings together deep local knowledge and a genuine passion for the wild. Every itinerary is shaped around what you want to see, and how you want to travel.',
  ],
  image: asset('magazine.jpg'),
  imageSide: 'left',
  cards: [
    {
      icon: 'check-decagram',
      title: 'Expert Local Guides',
      body: 'Our guides are born and raised in Tanzania and read the bush the way you read a page.',
    },
    {
      icon: 'check-decagram',
      title: 'Tailored Experiences',
      body: 'No two safaris are the same. Every route, camp and drive is built around you.',
    },
    {
      icon: 'check-decagram',
      title: 'Commitment to Conservation',
      body: 'A share of every trip goes back into the parks and the communities around them.',
    },
    /* Verbatim duplicate of the first card — the live site really does render
       "Expert Local Guides" twice, top-left and bottom-right. Decision F. */
    {
      icon: 'check-decagram',
      title: 'Expert Local Guides',
      body: 'Our guides are born and raised in Tanzania and read the bush the way you read a page.',
    },
  ],
};

export const experiences: ExperiencesContent = {
  heading: { serif: 'Exclusive', script: 'Experiences' },
  cards: [
    {
      index: 1,
      title: 'Hot Air Balloon Safari',
      body: 'Lift off before dawn and watch the plains come awake from a thousand feet up.',
    },
    {
      index: 2,
      title: 'Bush Dinners & Sundowners',
      body: 'A table set under the acacias, a fire, and the last of the light over the escarpment.',
    },
    {
      index: 3,
      title: 'Walking Safaris',
      body: 'Leave the vehicle behind and track on foot with an armed ranger and a guide.',
    },
  ],
  cta: { label: 'Customize My Plan', href: '/contacts/', variant: 'primary' },
};

export const itineraries: ItinerariesContent = {
  eyebrow: 'WHAT WE OFFER',
  heading: { serif: 'Our Most selling Safaris', script: 'Itineraries' },
  intro:
    'These safaris itineraries can be tailored to meet your safari budget and desired expectations',
  cards: [
    {
      id: 'great-migration',
      title: 'Great Migration Safari: Serengeti & Mara River Crossings',
      body: 'Follow the herds north through the Serengeti to the crossings on the Mara.',
      image: asset('image-65.jpg'),
      cta: {
        label: 'View Tour',
        href: '/great-migration-safari-serengeti-mara-river-crossings/',
        variant: 'primary',
      },
    },
    {
      id: 'luxury-zanzibar',
      title: 'Luxury Tanzania Safari & Zanzibar Beach Escape',
      body: 'The northern parks at their most comfortable, then the Indian Ocean.',
      image: asset('chair.jpg'),
      cta: {
        label: 'View Tour',
        href: '/luxury-tanzania-safari-zanzibar-beach-escape/',
        variant: 'primary',
      },
    },
    {
      id: 'family-friendly',
      title: 'Family-Friendly Tanzania Safari',
      body: 'Shorter drives, flexible days and camps that welcome younger travellers.',
      image: asset('elephants-at-tarangire.jpg'),
      cta: { label: 'View Tour', href: '/family-friendly-tanzania-safari/', variant: 'primary' },
    },
    {
      id: 'cultural-wildlife',
      title: 'Cultural & Wildlife Safari: Tribes of Tanzania',
      body: 'Time with the Maasai and the Hadzabe alongside the wildlife of the north.',
      image: asset('image-69.jpg'),
      cta: {
        label: 'View Tour',
        href: '/cultural-wildlife-safari-tribes-of-tanzania/',
        variant: 'primary',
      },
    },
    {
      id: 'zanzibar-holiday',
      title: 'Zanzibar Holiday',
      body: 'Stone Town, the spice farms and the long white beaches of the east coast.',
      image: asset('mafia-5.jpg'),
      cta: { label: 'View Tour', href: '/zanzibar-holidays/', variant: 'primary' },
    },
    {
      id: 'marangu-route',
      title: '6 Days Marangu Route',
      body: "Kilimanjaro by its oldest and most established route, in six days.",
      image: asset('umbwe-1.jpg'),
      cta: { label: 'View Tour', href: '/6-days-marangu-route/', variant: 'primary' },
    },
  ],
};

/**
 * The journey gallery's long-copy fixture.
 *
 * Not `itineraries.slice(0, 3)` any more — `JourneyCard` is a different shape,
 * carrying a duration and a region list and no `cta`. Three regions on the
 * middle card is the longest region line the layout has to hold, and
 * `Kilimanjaro by its oldest and most established route` is a title that wraps
 * to three lines in a 30vw column, which is what this route is for.
 */
export const journeys: JourneysContent = {
  eyebrow: 'ITINERARIES',
  heading: { serif: 'Three ways to start, and a great many ways to continue' },
  cards: [
    {
      id: 'great-migration',
      duration: '10 Days',
      regions: ['Serengeti', 'Mara River'],
      title: 'The Great Migration river crossings',
      body: 'Timed to the crossings between June and September rather than to the calendar, and moved with the herds when they are early or late.',
      image: asset('image-65.jpg'),
      href: '#',
    },
    {
      id: 'kilimanjaro-lemosho',
      duration: '9 Days',
      regions: ['Kilimanjaro', 'Lemosho Route', 'Moshi'],
      title: 'Kilimanjaro by its oldest and most established route',
      body: 'The western approach, and the two extra days on it are what get most people to the summit rather than to the last camp below it.',
      image: asset('kilimanjaro-forest.jpg'),
      href: '#',
    },
    {
      id: 'northern-camping',
      duration: '7 Days',
      regions: ['Tarangire', 'Lake Eyasi'],
      title: 'Under canvas',
      body: 'Camped in the northern parks rather than driven out of them each evening, with the Hadzabe at Lake Eyasi on the last morning.',
      image: asset('elephants-at-tarangire.jpg'),
      href: '#',
    },
  ],
  cta: { label: 'All itineraries', href: '#', variant: 'text-arrow' },
};

export const signature: SignatureContent = {
  heading: { serif: 'Our Signature Safari', script: 'Experience' },
  tiles: [
    {
      id: 'northern-circuit',
      title: "Tanzania's Northern Circuit Safari",
      body: 'Tarangire, the Ngorongoro Crater and the Serengeti in one loop.',
      image: asset('girrafe-at-tarangire.jpg'),
    },
    {
      id: 'kilimanjaro-safari',
      title: 'Kilimanjaro Climb & Safari',
      body: 'Summit the roof of Africa, then rest on the plains below it.',
      image: asset('rongai-1.jpg'),
    },
    {
      id: 'zanzibar-combo',
      title: 'Zanzibar Beach & Safari Combo',
      body: 'Game drives in the north and a week on the archipelago after.',
      image: asset('zanzibar-3.jpg'),
    },
    {
      id: 'serengeti-ngorongoro',
      title: 'Serengeti & Ngorongoro Crater Adventure',
      body: 'The two best-known parks in East Africa, done unhurried.',
      image: asset('zebra-at-mikumi.jpg'),
    },
  ],
};

export const planCta: MediaTextContent = {
  heading: { serif: 'Help me plan My next safari', script: 'Adventure!' },
  body: ['Tell us how you like to travel and we will build the route around it.'],
  image: asset('6.jpg'),
  cta: { label: 'Enquire', href: '#', variant: 'primary', opensEnquiry: true },
};

export const enquiry: EnquiryContent = {
  heading: { serif: 'Make your booking today', script: 'with us.' },
  fields: [
    { name: 'name', type: 'text', label: 'Name', placeholder: 'Name', required: true },
    { name: 'email', type: 'email', label: 'Email', placeholder: 'Email', required: true },
    { name: 'message', type: 'textarea', label: 'Message', placeholder: 'Message', required: false },
  ],
  submitLabel: 'Send',
};

export const footer: FooterContent = {
  logo: asset('terra-logo-web.png'),
  homeHref: '/',
  blurb:
    'At Terra Tanganyika, we specialize in crafting extraordinary and authentic safari adventures across Tanzania.',
  contactHeading: 'Get In Touch',
  contacts: [
    { kind: 'address', label: 'Arusha, Tanzania' },
    { kind: 'phone', label: '+39 371 176 4350', href: 'tel:+393711764350' },
    { kind: 'email', label: 'info@terratanganyikasafaris.com', href: 'mailto:info@terratanganyikasafaris.com' },
  ],
  followHeading: 'Follow Our Social Media',
  followBlurb: 'Keep up with where we are and what we are seeing.',
  /* All four are `null` on the live site — they render but link nowhere.
     Decision F. `FooterConnect` renders them as spans rather than dead links. */
  socials: [
    { network: 'facebook', href: null },
    { network: 'youtube', href: null },
    { network: 'instagram', href: null },
    { network: 'tripadvisor', href: null },
  ],
  copyright: 'Copyright © 2024 Terra Tanganyika, All rights reserved.',
};

/**
 * The `PullQuote` specimen — Phase 5, decision D.
 *
 * ⚠ **This is not a review, and it is written so that it cannot be read as
 * one.** Decision AH bars any traveller quotation without an approved source,
 * and input I3 — real quotes, with names, countries and provenance — is
 * outstanding. The section that used to stand at moment 8 was deleted precisely
 * because its placeholder read like a testimonial, so the stand-in here says
 * what it is in its own text, its author and country are labels rather than a
 * person, and `provenance.kind` is `specimen`, which makes `PullQuote` print
 * the note on screen and mark the section in the DOM.
 *
 * It is a fixture in the sense the docstring at the top of this file describes:
 * its job is to be the **hard case**. The quotation is 31 words — the length a
 * real review runs to, not the length that flatters the layout — so the measure,
 * the line count at 390px and `HOMEPAGE_COPY_BUDGET.pullQuote` are all tested
 * against something like what will one day replace it.
 *
 * The apostrophe is deliberate too: it is the character that decides whether
 * the gate's source-reading regex has to accept both quote styles, and a
 * fixture with no apostrophe would have hidden that.
 */
export const pullQuote: Testimonial = {
  id: 'specimen',
  quote:
    "Specimen copy standing in for a traveller's own words. It runs to the length a real review runs to, so the layout is measured against what it will one day carry.",
  author: 'Traveller name',
  country: 'Country',
  provenance: {
    kind: 'specimen',
    note: 'Specimen — not a review. Nothing renders on the homepage until a sourced quotation is approved.',
  },
};
