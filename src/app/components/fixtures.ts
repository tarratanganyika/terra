import manifest from '@/../docs/research/terratanganyikasafaris.com/raw/home/public-assets.json';
import type {
  EnquiryContent,
  ExperiencesContent,
  FooterContent,
  HeaderContent,
  HeroContent,
  ImageAsset,
  ItinerariesContent,
  MediaTextContent,
  NewsletterContent,
  ReviewsContent,
  SignatureContent,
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

export const hero: HeroContent = {
  eyebrow: 'WELCOME TO YOUR SAFARI PARTNER IN AFRICA',
  heading: { serif: 'Terra Tanganyika', script: 'Safaris' },
  tagline: 'Remarkable Safari Territory',
  cta: { label: 'Read more of us', href: '/terra-tanganyika/', variant: 'primary' },
  slides: [
    asset('from-serengeti.jpg'),
    asset('kilimanjaro.jpg'),
    asset('mkomazi-rhino-2.jpg'),
    asset('wildbeest-serengeti.jpg'),
  ],
  timing: { slideDuration: 3500, transitionDuration: 1500, kenBurns: true, loop: true },
};

export const trustStrip: TrustStripContent = {
  heading: { serif: 'Working under known regulatories' },
  logos: [asset('logo-tanapa.png'), asset('logo-tato.png'), asset('logo-ttb.png')],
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

export const reviews: ReviewsContent = {
  /* Both typos are the original's — "WHAT THE SAY ABVOUT US" — and so is the
     unfinished heading. Decision C: carried verbatim, flagged for rewriting. */
  eyebrow: 'WHAT THE SAY ABVOUT US',
  heading: { serif: 'Trip Advisor Reviews here' },
  slides: [
    {
      id: 'benson',
      quote:
        'Turpis id pellentesque ac eleifend penatibus cursus mus class sollicitudin, tincidunt gravida sem himenaeos nisi habitant metus tempor.',
      author: 'Benson',
      role: 'TRAVELER',
    },
  ],
  images: [asset('maasai-2-at-ngorongoro.jpg'), asset('hipo-at-mahale.jpg')],
};

export const newsletter: NewsletterContent = {
  heading: { serif: 'Subscribe to Our Newsletter for the Latest Safaris Updates and Offers' },
  fields: [
    {
      name: 'name',
      /* `type: 'text'` on a field labelled "Enter Your Email Address" is the
         original's defect, carried in the data. Decision F. */
      type: 'text',
      label: 'Enter Your Email Address',
      placeholder: 'Enter Your Email Address',
      required: true,
    },
  ],
  submitLabel: 'Subscribe',
};

export const newsletterImage: ImageAsset = asset('plane.jpg');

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
