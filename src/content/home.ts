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
 * Every string, href and image on the Terra Tanganyika homepage.
 *
 * Source of truth is
 * `docs/research/terratanganyikasafaris.com/raw/content.json` — the Phase 1
 * extraction of the live site. Copy here is **byte-for-byte** what that file
 * holds, including its curly apostrophes, its casing and its two typos.
 * `scripts/verify-phase4.mjs` asserts that against the rendered DOM rather than
 * trusting this comment.
 *
 * ⚠ Do **not** copy from `src/app/components/fixtures.ts`. It presents itself as
 * verbatim and is not — it abridges *and* rewrites, well enough that the Phase 3
 * gate passed over the invented prose. See findings.md.
 *
 * Three kinds of edit are applied on top of the extraction, all of them user
 * decisions recorded in `task_plan.md`, all of them marked inline:
 *
 *   - **Decision A** — the plan CTA renders; "Your Trust, Our Commitment…" does
 *     not (lorem ipsum). Neither is deleted from the type.
 *   - **Decision B** — the counters do not render. Not represented here at all.
 *   - **Decision F** — four mechanical defects fixed, wording untouched. Each
 *     fix carries a `Decision F` comment naming what the live site does.
 *
 * The script/serif split per heading is the one thing here with no source. asilia
 * wraps one run of each heading in `<em>`, so its splits were extracted; Terra
 * writes plain headings, so which run takes Sacramento is **chosen**. The rule
 * applied throughout: the script face falls on the *evocative* run and the serif
 * carries the literal one — "Welcome to *Terra Tanganyika*", "Exclusive
 * *Experiences*", "Our Signature Safari *Experience*".
 *
 * Two headings take no script run at all. "Working under known regulatories" and
 * the newsletter's line are utility copy, and a script accent on either reads as
 * decoration for its own sake. "Trip Advisor Reviews here" is left plain for a
 * different reason: it is an unfinished placeholder, and setting half of it in a
 * display script would dress up a heading that needs rewriting.
 */

/* -------------------------------------------------------------------------- */
/* Images                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Dimensions and alt text are Phase 2's, measured from the copied files with
 * every image opened. They are restated here rather than imported from
 * `raw/home/public-assets.json` because production content may not reach outside
 * `src` into the research tree — `fixtures.ts` may, and says so, but it is a
 * scaffold under a `noindex` route.
 *
 * `verify-phase4.mjs` re-reads the manifest and asserts these agree, so the
 * duplication cannot drift silently.
 */
const img = {
  logo: {
    src: '/assets/terra-logo-web.png',
    alt: 'Terra Tanganyika Safaris',
    width: 629,
    height: 170,
  },
  serengeti: {
    src: '/assets/from-serengeti.jpg',
    alt: 'A safari vehicle among a herd of buffalo on the open Serengeti plains, sunlight breaking through cloud',
    width: 1696,
    height: 978,
  },
  kilimanjaro: {
    src: '/assets/kilimanjaro.jpg',
    alt: 'The snow-capped peak of Kilimanjaro rising above forested slopes',
    width: 3424,
    height: 2280,
  },
  rhino: {
    src: '/assets/mkomazi-rhino-2.jpg',
    alt: 'A rhino grazing in long grass beneath an acacia in Mkomazi National Park',
    width: 1280,
    height: 853,
  },
  wildebeest: {
    src: '/assets/wildbeest-serengeti.jpg',
    alt: 'A column of wildebeest raising dust as it descends a dry riverbank during the migration',
    width: 1280,
    height: 647,
  },
  tanapa: {
    src: '/assets/logo-tanapa.png',
    alt: 'Tanzania National Parks (TANAPA)',
    width: 769,
    height: 859,
  },
  tato: {
    src: '/assets/logo-tato.png',
    alt: 'Tanzania Association of Tour Operators (TATO)',
    width: 330,
    height: 330,
  },
  ttb: {
    src: '/assets/logo-ttb.png',
    alt: 'Tanzania Tourist Board',
    width: 600,
    height: 431,
  },
  magazine: {
    src: '/assets/magazine.jpg',
    alt: "A newspaper spread from L'Eco di Bergamo reporting a study partnership between the Orobie Alps and Kilimanjaro",
    width: 1600,
    height: 1131,
  },
  migration: {
    src: '/assets/image-65.jpg',
    alt: 'Wildebeest plunging into the river during a Great Migration crossing, the herd massed on the far bank',
    width: 1521,
    height: 1012,
  },
  chair: {
    src: '/assets/chair.jpg',
    alt: 'A canvas safari chair set out on a grassy floodplain, with visitors and palms beside the water beyond',
    width: 3424,
    height: 2280,
  },
  elephants: {
    src: '/assets/elephants-at-tarangire.jpg',
    alt: 'A family of elephants crossing the shallows in Tarangire National Park',
    width: 1571,
    height: 933,
  },
  maasaiDance: {
    src: '/assets/image-69.jpg',
    alt: 'Maasai men in traditional shukas performing the adumu jumping dance at a village',
    width: 1521,
    height: 1013,
  },
  mafia: {
    src: '/assets/mafia-5.jpg',
    alt: 'Aerial view of a small forested island ringed by white sand and turquoise reef, with a long jetty and moored boats',
    width: 900,
    height: 505,
  },
  umbwe: {
    src: '/assets/umbwe-1.jpg',
    alt: 'Trekkers on a moorland path with the snow-capped Kibo massif of Kilimanjaro ahead',
    width: 704,
    height: 421,
  },
  giraffes: {
    src: '/assets/girrafe-at-tarangire.jpg',
    alt: 'A group of giraffes standing in dry grass among acacia in Tarangire National Park',
    width: 1222,
    height: 932,
  },
  rongai: {
    src: '/assets/rongai-1.jpg',
    alt: 'Porters and trekkers crossing the rocky alpine desert of Kilimanjaro with the summit ahead',
    width: 960,
    height: 642,
  },
  zanzibar: {
    src: '/assets/zanzibar-3.jpg',
    alt: 'Aerial view of a Zanzibar beach: thatched parasols and palms above white sand, turquoise surf breaking along the shore',
    width: 1443,
    height: 960,
  },
  zebra: {
    src: '/assets/zebra-at-mikumi.jpg',
    alt: 'A zebra standing in golden grass in Mikumi National Park',
    width: 1243,
    height: 822,
  },
  maasaiViewpoint: {
    src: '/assets/maasai-2-at-ngorongoro.jpg',
    alt: 'A Maasai guide and two visitors looking out over the Ngorongoro highlands from a grassy ridge',
    width: 1191,
    height: 784,
  },
  hippo: {
    src: '/assets/hipo-at-mahale.jpg',
    alt: 'A hippo surfacing in the shallows at Mahale Mountains National Park',
    width: 1194,
    height: 810,
  },
  plane: {
    src: '/assets/plane.jpg',
    alt: 'A light safari aircraft parked on a red-earth bush airstrip at sunset',
    width: 3424,
    height: 2280,
  },
} satisfies Record<string, ImageAsset>;

/* -------------------------------------------------------------------------- */
/* § 0 Header                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * The live nav widget emits **22** items: the 11-entry desktop menu in caps,
 * then the same 11 again in title case for the mobile dropdown. One menu, two
 * renderings — so only the first set is carried, and `NavDrawer` reuses it.
 *
 * "ABOUT US" has `href: null` on the original: a parent that only opens its
 * submenu. That is the type's `string | null`, not a defect.
 */
export const header: HeaderContent = {
  logo: img.logo,
  homeHref: '/',
  tagline: 'Remarkable Safari Territory',
  contacts: [
    /* `tel:+39%20371%20176%204350` on the original — the encoded spaces are
       harmless but pointless; the digits are what dials. */
    { kind: 'phone', label: '+39 371 176 4350', href: 'tel:+393711764350' },
    {
      kind: 'email',
      label: 'info@terratanganyikasafaris.com',
      href: 'mailto:info@terratanganyikasafaris.com',
    },
  ],
  nav: [
    { label: 'HOME', href: '/' },
    {
      label: 'ABOUT US',
      href: null,
      children: [
        { label: 'Terra Tanganyika', href: '/terra-tanganyika/' },
        { label: 'FAQ’s', href: '/faqs/' },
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
  /* The original's href is a base64 Elementor popup action
     (`#elementor-action:action=popup:open&settings=eyJpZCI6Ijg0MiJ9`). Here the
     modal is React state, so the href is inert and `opensEnquiry` carries the
     intent. */
  cta: { label: 'Enquire', href: '#', variant: 'primary', opensEnquiry: true },
};

/* -------------------------------------------------------------------------- */
/* § 1 Hero                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Timings are the container's own `data-settings`, confirmed against a 45s
 * observation in Phase 1 — not chosen here.
 */
export const hero: HeroContent = {
  eyebrow: 'WELCOME TO YOUR SAFARI PARTNER IN AFRICA',
  heading: { serif: 'Terra Tanganyika', script: 'Safaris' },
  tagline: 'Remarkable Safari Territory',
  cta: { label: 'Read more of us', href: '/terra-tanganyika/', variant: 'primary' },
  slides: [img.serengeti, img.kilimanjaro, img.rhino, img.wildebeest],
  timing: { slideDuration: 3500, transitionDuration: 1500, kenBurns: true, loop: true },
};

/* -------------------------------------------------------------------------- */
/* § 2 Trust strip                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Three logos. The live DOM shows nine `.swiper-slide` nodes because six are
 * loop clones; counting them would triple the strip.
 *
 * The original's alt text is the raw upload filename
 * ("kisspng-serengeti-national-park-…"). Phase 2 identified each body by opening
 * the file, and those names are used instead — an accessible name is a
 * behaviour, not copy, so decision F's carry-verbatim rule does not reach it.
 */
export const trustStrip: TrustStripContent = {
  heading: { serif: 'Working under known regulatories' },
  logos: [img.tanapa, img.tato, img.ttb],
};

/* -------------------------------------------------------------------------- */
/* § 3 Welcome                                                                */
/* -------------------------------------------------------------------------- */

export const welcome: MediaTextContent = {
  heading: { serif: 'Welcome to', script: 'Terra Tanganyika' },
  body: [
    'At Terra Tanganyika, we specialize in crafting extraordinary and authentic safari adventures that immerse you in the heart of Tanzania’s stunning landscapes, rich wildlife, and diverse cultures. Whether you’re seeking the thrill of witnessing the Great Migration, exploring the iconic Serengeti, or discovering hidden gems like the unspoiled beaches of Zanzibar, our tours are designed to offer personalized and unforgettable experiences.',
  ],
  image: img.magazine,
  /* Stacked, not split: heading and body first, the magazine spread below it,
     the three cards under that. `imageSide` does not apply. */
  layout: 'stacked',
  /* **Decision F.** The live site renders four icon-boxes, of which the fourth
     (`6b3bafcb`) repeats the first (`5aa11bb0`) word for word — same title, same
     description. Three unique cards ship. The duplicate is an editing slip, not
     a wording choice, and it is the reason `MediaTextSection` keys its list by
     `index-title` rather than title. */
  cards: [
    {
      icon: 'check-decagram',
      title: 'Expert Local Guides',
      body: 'Our guides are not just knowledgeable about wildlife but are passionate about sharing Tanzania’s natural wonders with you.',
    },
    {
      icon: 'check-decagram',
      title: 'Tailored Experiences',
      body: "We offer customized safaris that cater to your preferences, whether it's a luxury honeymoon, a family vacation, or an adventurous solo trip.",
    },
    {
      icon: 'check-decagram',
      title: 'Commitment to Conservation',
      body: 'We prioritize sustainable tourism that benefits both wildlife and local communities.',
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 4 Exclusive Experiences                                                  */
/* -------------------------------------------------------------------------- */

/**
 * The original interleaves its widgets — icon-box 1, icon-box 2, **button**,
 * icon-box 3 — because the Elementor column order is not the reading order. The
 * numbering comes from the icons (`mdi-numeric-1..3`), so the cards are ordered
 * by that and the CTA follows all three.
 */
export const experiences: ExperiencesContent = {
  heading: { serif: 'Exclusive', script: 'Experiences' },
  cards: [
    {
      index: 1,
      title: 'Hot Air Balloon Safari',
      body: 'Experience the Serengeti from a bird’s-eye view with an exhilarating hot air balloon ride at sunrise. Drift silently above the plains, witnessing herds of wildebeest, zebra, and other animals, followed by a champagne breakfast upon landing.',
    },
    {
      index: 2,
      title: 'Bush Dinners & Sundowners',
      body: "End your safari days in style with a bush dinner under the African night sky, surrounded by lanterns and serenaded by the sounds of the wild. Enjoy sundowners with breathtaking views of the savannah, a perfect moment to reflect on the day's adventures.",
    },
    {
      index: 3,
      title: 'Walking Safaris',
      body: 'For a more immersive experience, join one of our guided walking safaris. These excursions allow you to get closer to nature and learn about the smaller details of the ecosystem, from animal tracks to medicinal plants, with our expert guides.',
    },
  ],
  cta: { label: 'Customize My Plan', href: '/contacts/', variant: 'primary' },
};

/* -------------------------------------------------------------------------- */
/* § 5 Itineraries                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Six cards. Each is an `image-box` widget followed by a separate `button`
 * widget on the original; they are one card here, so the button cannot drift
 * away from the tour it belongs to.
 *
 * "Our Most selling Safaris Itineraries" keeps its casing — decision F rules
 * that wording, including awkward wording, is the user's.
 */
export const itineraries: ItinerariesContent = {
  eyebrow: 'WHAT WE OFFER',
  heading: { serif: 'Our Most selling Safaris', script: 'Itineraries' },
  intro:
    'These safaris itineraries can be tailored to meet your safari budget and desired expectations',
  cards: [
    {
      id: 'great-migration',
      title: 'Great Migration Safari: Serengeti & Mara River Crossings',
      body: 'Wildlife enthusiasts and photographers seeking to witness one of nature’s most spectacular events, the Great Migration.',
      image: img.migration,
      cta: {
        label: 'View Tour',
        href: '/great-migration-safari-serengeti-mara-river-crossings/',
        variant: 'primary',
      },
    },
    {
      id: 'luxury-zanzibar',
      title: 'Luxury Tanzania Safari & Zanzibar Beach Escape',
      body: 'Couples, honeymooners, or travelers looking for a mix of luxury, adventure, and relaxation.',
      image: img.chair,
      cta: {
        label: 'View Tour',
        href: '/luxury-tanzania-safari-zanzibar-beach-escape/',
        variant: 'primary',
      },
    },
    {
      id: 'family-friendly',
      title: 'Family-Friendly Tanzania Safari',
      body: 'Families with children or multi-generational groups seeking an engaging, fun, and educational safari experience.',
      image: img.elephants,
      cta: { label: 'View Tour', href: '/family-friendly-tanzania-safari/', variant: 'primary' },
    },
    {
      id: 'cultural-wildlife',
      title: 'Cultural & Wildlife Safari: Tribes of Tanzania',
      body: 'Travelers seeking a deeper connection with Tanzania’s people and culture, along with classic wildlife experiences.',
      image: img.maasaiDance,
      cta: {
        label: 'View Tour',
        href: '/cultural-wildlife-safari-tribes-of-tanzania/',
        variant: 'primary',
      },
    },
    {
      id: 'zanzibar-holiday',
      title: 'Zanzibar Holiday',
      body: 'Probably just about any couple’s dream honeymoon destination and what every family needs for a dose of Vitamin Sea',
      image: img.mafia,
      cta: { label: 'View Tour', href: '/zanzibar-holidays/', variant: 'primary' },
    },
    {
      id: 'marangu-route',
      title: '6 Days Marangu Route',
      body: 'Marangu route Climbing Kilimanjaro Program;You will be picked up from airport and transferred to The arranged Hotel in Moshi followed by briefing from your mountain guide.',
      image: img.umbwe,
      cta: { label: 'View Tour', href: '/6-days-marangu-route/', variant: 'primary' },
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 6 Signature experience                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Four `call-to-action` widgets, each a title and blurb over a background image,
 * and each with `buttons: []` on the original — so no tile carries a CTA and
 * `SignatureTile.cta` stays undefined throughout. The tiles are not links on the
 * live site either.
 */
export const signature: SignatureContent = {
  heading: { serif: 'Our Signature Safari', script: 'Experience' },
  tiles: [
    {
      id: 'northern-circuit',
      title: 'Tanzania’s Northern Circuit Safari',
      body: 'Explore the highlights of Northern Tanzania, including Tarangire National Park, Lake Manyara, Serengeti, and Ngorongoro. Perfect for travelers looking to experience Tanzania’s most renowned wildlife sanctuaries.',
      image: img.giraffes,
    },
    {
      id: 'kilimanjaro-safari',
      title: 'Kilimanjaro Climb & Safari',
      body: 'For the adventurous traveler, this package includes a thrilling trek to the summit of Mount Kilimanjaro, Africa’s highest peak, followed by a wildlife safari in the Serengeti and Ngorongoro Crater.',
      image: img.rongai,
    },
    {
      id: 'zanzibar-combo',
      title: 'Zanzibar Beach & Safari Combo',
      body: 'Combine the best of safari adventure with a relaxing beach holiday. Start with exhilarating game drives in the Serengeti and finish on the pristine white sands of Zanzibar, where you can unwind, snorkel, and explore the spice islands.',
      image: img.zanzibar,
    },
    {
      id: 'serengeti-ngorongoro',
      title: 'Serengeti & Ngorongoro Crater Adventure',
      body: 'This classic safari takes you through Tanzania’s most famous wildlife destinations, where you’ll witness the Big Five and other iconic animals. Begin in the vast Serengeti Plains, renowned for the annual Great Migration, and end in the UNESCO World Heritage-listed Ngorongoro Crater, a true geological marvel.',
      image: img.zebra,
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 7 Reviews                                                                */
/* -------------------------------------------------------------------------- */

/**
 * **Decision C: carried verbatim, and it is unfinished.** There is no TripAdvisor
 * integration anywhere on the live page — no widget, embed, iframe or API call.
 * The heading is a note to self, the eyebrow has two typos ("WHAT THE SAY
 * ABVOUT US"), and the single slide is lorem ipsum attributed to "Benson".
 *
 * All three ship as found. Decision F draws its line at wording, and every
 * defect here is wording. `ReviewsCarousel` takes real reviews the moment they
 * exist — this is a one-array edit.
 */
export const reviews: ReviewsContent = {
  eyebrow: 'WHAT THE SAY ABVOUT US',
  heading: { serif: 'Trip Advisor Reviews here' },
  slides: [
    /* The extraction stores this wrapped in straight `"` marks, because the
       original's are typed into the copy. `ReviewsCarousel` draws its own curly
       marks with `before:content-['“'] after:content-['”']`, so carrying them
       here would render `“"Turpis …"”`. Punctuation that the design supplies is
       not copy — the quote is stored bare. */
    {
      id: 'benson',
      quote:
        'Turpis id pellentesque ac eleifend penatibus cursus mus class sollicitudin sociosqu pretium aliquet ut vulputate non bibendum tempor ornare himenaeos luctus facilisis volutpat quam',
      author: 'Benson',
      role: 'TRAVELER',
    },
  ],
  images: [img.maasaiViewpoint, img.hippo],
};

/* -------------------------------------------------------------------------- */
/* § 8 Plan CTA — hidden on the live site, switched on by decision A           */
/* -------------------------------------------------------------------------- */

/**
 * **Decision A.** Container `a535eb8` carries `elementor-hidden-desktop`,
 * `-tablet` and `-mobile` at once — the editor's way of switching a section off.
 * Unlike the other two hidden containers this one holds finished copy and a real
 * CTA, so it renders.
 *
 * No `image`: the container's background is `rgba(0, 0, 0, 0)` with
 * `background.image: null`, and the only unused photograph in the manifest is
 * `6.jpg`, a placeholder. `CtaBand` renders the band on flat slate rather than
 * inventing art direction for a slot the original left empty.
 *
 * The button is "Reach to Us" → `/contacts/`. It does **not** open the enquiry
 * modal — that is the header's CTA, a different widget.
 */
export const planCta: MediaTextContent = {
  heading: { serif: 'Help me plan My next safari', script: 'Adventure!' },
  body: [
    'Are you ready to embark on the safari of a lifetime? Contact us today to start planning your perfect Tanzanian adventure. Our team is here to help you craft a unique itinerary that caters to your preferences, ensuring that your experience in Tanzania is truly unforgettable.',
  ],
  cta: { label: 'Reach to Us', href: '/contacts/', variant: 'primary' },
};

/* -------------------------------------------------------------------------- */
/* § 9 Newsletter                                                             */
/* -------------------------------------------------------------------------- */

export const newsletter: NewsletterContent = {
  heading: {
    serif: 'Subscribe to Our Newsletter for the Latest Safaris Updates and Offers',
  },
  fields: [
    {
      /* **Decision F.** The original is `name="form_fields[name]"` with
         `type="text"`, labelled "Enter Your Email Address" — a name field
         collecting email addresses, with no validation. The name and the type
         are fixed; the label and placeholder are untouched, because those are
         wording. The form still does not post: no backend is in scope. */
      name: 'email',
      type: 'email',
      label: 'Enter Your Email Address',
      placeholder: 'Enter Your Email Address',
      required: true,
    },
  ],
  submitLabel: 'Subscribe',
};

/** The band's background photograph. Not part of `NewsletterContent`. */
export const newsletterImage: ImageAsset = img.plane;

/* -------------------------------------------------------------------------- */
/* Enquiry modal — Elementor popup 842                                        */
/* -------------------------------------------------------------------------- */

/** Opened by the header CTA and by the drawer's. Inert, like every form here. */
export const enquiry: EnquiryContent = {
  heading: { serif: 'Make your booking today', script: 'with us.' },
  fields: [
    { name: 'name', type: 'text', label: 'Name', placeholder: 'Name', required: true },
    { name: 'email', type: 'email', label: 'Email', placeholder: 'Email', required: true },
    {
      name: 'message',
      type: 'textarea',
      label: 'Message',
      placeholder: 'Message',
      required: false,
    },
  ],
  submitLabel: 'Send',
};

/* -------------------------------------------------------------------------- */
/* § 10 Footer                                                                */
/* -------------------------------------------------------------------------- */

export const footer: FooterContent = {
  logo: img.logo,
  /* The live footer logo links to `/home/`, a duplicate of `/`. The header's
     links to `/`. One of the two is a stale editor choice; both reach the
     homepage, and this build has one. */
  homeHref: '/',
  /* ⚠ Straight apostrophe in "Tanzania's", where § 3 has a curly one — the live
     site types the same sentence in two widgets and punctuates it two ways. Both
     are carried as found. Not a typo to fix here; if it is unified, unify it in
     the copy. */
  blurb:
    "At Terra Tanganyika, we specialize in crafting extraordinary and authentic safari adventures that immerse you in the heart of Tanzania's stunning landscapes, rich wildlife, and diverse cultures.",
  contactHeading: 'Get In Touch',
  contacts: [
    { kind: 'address', label: 'Arusha, Tanzania' },
    { kind: 'phone', label: '+39 371 176 4350', href: 'tel:+393711764350' },
    {
      kind: 'email',
      label: 'info@terratanganyikasafaris.com',
      href: 'mailto:info@terratanganyikasafaris.com',
    },
  ],
  followHeading: 'Follow Our Social Media',
  followBlurb: 'Reach to us through social media and have a look of our safaris experience.',
  /* **Decision F.** The live site renders four social icons — Facebook, YouTube,
     Instagram, TripAdvisor — and all four have `href: null`. They link nowhere.
     An icon that does nothing is a dead affordance, so none ships.

     `SocialLink.href` stays `string | null` and `FooterConnect` still renders a
     null href as a non-interactive span, so restoring any one of these is a line
     with a real URL in it:

       { network: 'facebook',    href: 'https://…' },
       { network: 'youtube',     href: 'https://…' },
       { network: 'instagram',   href: 'https://…' },
       { network: 'tripadvisor', href: 'https://…' },
  */
  socials: [],
  /* **Decision F.** The live site reads "Copyright © 2024". */
  copyright: 'Copyright © 2026 Terra Tanganyika, All rights reserved.',
};
