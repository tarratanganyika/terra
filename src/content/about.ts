import type {
  CounterItem,
  ImageAsset,
  MediaTextContent,
  PageBannerContent,
  StatementContent,
  TeamContent,
  VisionMissionContent,
} from '@/types/content';

/**
 * Every string, href and image on the Terra Tanganyika **About Us** page
 * (`/terra-tanganyika/` — `/about-us/` is a 404; "About Us" is a nav dropdown
 * parent, so the label and the slug disagree on the live site).
 *
 * Source of truth is
 * `docs/research/terratanganyikasafaris.com/raw/about/content.json` — the
 * Phase 6 extraction. `scripts/verify-phase7.mjs` asserts every string here
 * against that file at run time, so this comment is checked rather than
 * trusted. The literals were **generated** from the extraction rather than
 * retyped: Phase 4 shipped three alt strings transcribed from truncated console
 * output, and the tails were wrong.
 *
 * ## Where this file departs from the extraction, and why
 *
 * **Authored casing, not rendered casing.** `content.json` records `text` from
 * `innerText`, which applies `text-transform` — so "MEET OUR TEAM" is the
 * stylesheet, not the content. Phase 6 taught the extractor to record the
 * authored string as `textSource` whenever the two differ. Every such field is
 * taken from `textSource` here. That is not a decision, it is reading the
 * extraction correctly; the homepage predates the fix and still ships
 * CSS-uppercased eyebrows as content, which is an open item for the user.
 *
 * **Decision H — fix the typo and the casing, carry the years count.** A
 * deliberate departure from Phase A's carry-verbatim rule, so the gate asserts
 * the *fixes*, not the defects:
 *
 *   - "…behind your afari" → "…behind your safari"
 *   - "Reservation manager" → "Reservation Manager"
 *   - "2 Years of Experience" is **carried**. It dates the business and will be
 *     wrong within months, but only the user knows the right number.
 *
 * **Decision G — no team photographs.** All four members share `Hadzabe.jpg` on
 * the live site. See `TeamMember` in `types/content.ts`.
 *
 * ## Chrome is imported, not restated
 *
 * The header, newsletter band, footer and enquiry popup are global Elementor
 * templates; the About extraction's copy for all four matches the homepage's
 * character for character, including the same popup 842. They are re-exported
 * from `./home` so a copy fix cannot land on one page and miss the other.
 *
 * The import direction is admittedly odd — the About page importing "the
 * homepage" — and it is the cheap option, not the right one. The right one is a
 * `site.ts` holding chrome that both pages import, and it was not done here
 * because `verify-phase4.mjs` parses `home.ts` **as text** to compare its image
 * block against the Phase 2 manifest: moving entries out of that file would
 * quietly shrink what a green gate covers. Worth doing when a third page lands,
 * with that gate updated in the same change.
 */

export { enquiry, footer, header, newsletter, newsletterImage } from './home';

/* -------------------------------------------------------------------------- */
/* Images                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Four of the page's six images; the other two are the newsletter band's
 * (`plane.jpg`, exported by `home.ts`) and the logo.
 *
 * Dimensions and alt text are measured from the copies in `public/assets/`,
 * with every file opened before its alt was written — the Phase 2 rule, after
 * three alt strings written from filenames described images that do not exist.
 * `verify-phase7.mjs` re-reads `raw/about/public-assets.json` and asserts these
 * agree, so the restatement cannot drift.
 *
 * `hadzabe.jpg` is in the manifest and in `public/assets/` and is **deliberately
 * absent here** — decision G. The gate asserts that absence, so restoring it
 * cannot happen by accident.
 */
const img = {
  banner: {
    src: '/assets/image-30.jpg',
    alt: 'A breeding herd of elephants, several calves among them, feeding in long grass beneath acacia on the Serengeti',
    width: 1521,
    height: 1011,
  },
  serengeti: {
    src: '/assets/from-serengeti.jpg',
    alt: 'A safari vehicle among a herd of buffalo on the open Serengeti plains, sunlight breaking through cloud',
    width: 1696,
    height: 978,
  },
  openVehicle: {
    src: '/assets/open-vehicle-safari.jpg',
    alt: 'The view forward from an open safari vehicle: a bull elephant standing at the edge of a dirt track, the rest of the herd walking away down it',
    width: 1522,
    height: 976,
  },
  vehicleElephants: {
    src: '/assets/vehicle-with-elephants.jpg',
    alt: 'A safari vehicle on a red-earth track in Tsavo, a long line of dust-reddened elephants crossing the golden grass behind it beneath escarpment hills',
    width: 1806,
    height: 1015,
  },
} satisfies Record<string, ImageAsset>;

/* -------------------------------------------------------------------------- */
/* § 1 Page banner                                                            */
/* -------------------------------------------------------------------------- */

/**
 * The page's `h1`, and the only one — the homepage's `h1` is the hero.
 *
 * No script run. "About Us" is a wayfinding label, and Sacramento on half of a
 * two-word signpost reads as decoration for its own sake. Same call the
 * homepage made for "Working under known regulatories".
 */
export const banner: PageBannerContent = {
  heading: { serif: 'About Us' },
  image: img.banner,
};

/* -------------------------------------------------------------------------- */
/* § 2 Welcome                                                                */
/* -------------------------------------------------------------------------- */

/**
 * The same heading and the same opening paragraph as the homepage's § 3, with a
 * different photograph and no feature cards — the live site reuses the copy
 * across both pages, and both are carried as found.
 *
 * `split`, not the homepage's `stacked`: the original puts the photograph in a
 * left column with the copy beside it. `cards` is simply absent;
 * `MediaTextSection` already guards `cards?.length`, so no component change was
 * needed for the "optional-cards variant" the section map anticipated.
 */
export const welcome: MediaTextContent = {
  heading: { serif: 'Welcome to', script: 'Terra Tanganyika' },
  body: [
    'At Terra Tanganyika, we specialize in crafting extraordinary and authentic safari adventures that immerse you in the heart of Tanzania’s stunning landscapes, rich wildlife, and diverse cultures. Whether you’re seeking the thrill of witnessing the Great Migration, exploring the iconic Serengeti, or discovering hidden gems like the unspoiled beaches of Zanzibar, our tours are designed to offer personalized and unforgettable experiences.',
  ],
  image: img.serengeti,
  imageSide: 'left',
  layout: 'split',
};

/* -------------------------------------------------------------------------- */
/* § 3 Vision + Mission                                                       */
/* -------------------------------------------------------------------------- */

/**
 * ⚠ **Vision first, because that is the order a visitor reads.**
 *
 * The original's container carries `--flex-direction:row-reverse`, so its DOM
 * order is Mission, Vision and its rendered order is Vision, Mission. The
 * screenshot and the HTML disagree, and each one misleads a transcriber in the
 * opposite direction. This array is visual order; `VisionMission` owns the
 * reversal, if it reproduces it at all.
 *
 * Neither panel takes a script run. They are structural labels sitting on
 * photography, where the serif at weight is the legible choice — and Phase 5
 * found the hero's *smallest* text was the contrast failure, so nothing here
 * goes looking for a lighter face.
 */
export const visionMission: VisionMissionContent = {
  panels: [
    {
      id: 'vision',
      heading: { serif: 'Vision' },
      body: 'To be the leading provider of authentic and sustainable safari experiences in Tanzania, connecting travelers with the beauty, wildlife, and cultures of East Africa, while promoting conservation and empowering local communities.',
    },
    {
      id: 'mission',
      heading: { serif: 'Mission' },
      body: 'To deliver unforgettable and personalized safari adventures that showcase Tanzania’s unique natural and cultural heritage. We are committed to responsible tourism that preserves wildlife, supports local communities, and ensures that future generations can enjoy the wonders of Tanzania’s landscapes and wildlife.',
    },
  ],
  image: img.openVehicle,
};

/* -------------------------------------------------------------------------- */
/* § 4 Our Commitment to Sustainability                                       */
/* -------------------------------------------------------------------------- */

export const sustainability: StatementContent = {
  heading: { serif: 'Our Commitment to', script: 'Sustainability' },
  body: [
    'At Terra Tanganyika Safaris, we are deeply committed to responsible tourism. We believe in conserving Tanzania’s natural heritage and supporting local communities. We work closely with conservation organizations, local lodges, and communities to ensure that our tours have a positive impact on both the environment and the people who call these regions home.',
  ],
};

/* -------------------------------------------------------------------------- */
/* § 5 Plan CTA                                                               */
/* -------------------------------------------------------------------------- */

/**
 * The homepage's § 8 again — same heading, same paragraph, same split — with
 * two differences the extraction records and this file keeps:
 *
 *   - the button is "Contact Us", not "Reach to Us";
 *   - the container **has** a background photograph, where the homepage's is
 *     `rgba(0, 0, 0, 0)` with no image. `CtaBand` already renders `image` when
 *     it is present, so this needs no component change.
 *
 * It also renders here, where on the homepage it is one of three containers the
 * editor switched off and only decision A brought back.
 */
export const planCta: MediaTextContent = {
  heading: { serif: 'Help me plan My next safari', script: 'Adventure!' },
  body: [
    'Are you ready to embark on the safari of a lifetime? Contact us today to start planning your perfect Tanzanian adventure. Our team is here to help you craft a unique itinerary that caters to your preferences, ensuring that your experience in Tanzania is truly unforgettable.',
  ],
  image: img.vehicleElephants,
  cta: { label: 'Contact Us', href: '/contacts/', variant: 'primary' },
};

/* -------------------------------------------------------------------------- */
/* § 6 Counters                                                               */
/* -------------------------------------------------------------------------- */

/**
 * The figures exist only as `data-to-value` attributes — the served HTML renders
 * every counter as `0` and animates up on scroll, so reading the page source
 * gives four zeroes.
 *
 * ⚠ **"2 Years of Experience" is carried verbatim and is a standing liability**
 * (decision H). It dates the business, and it is wrong the moment a year turns.
 * Flagged for the user; the fix is one number here.
 */
export const counters: CounterItem[] = [
  { label: 'Years of Experience', to: 2 },
  { label: 'Tour Destinations', to: 12, suffix: '+' },
  { label: 'Happy clients with us', to: 60, suffix: '+' },
  { label: 'Reviews', to: 25, suffix: '+' },
];

/* -------------------------------------------------------------------------- */
/* § 7 Team                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * **Decision H applies twice in this block**, and both edits are asserted as
 * changes by the gate rather than as carried copy:
 *
 *   - the heading reads "…behind your **afari**" on the live site;
 *   - Judith's role is "Reservation **manager**" where the other three are title
 *     case. Invisible on the original because CSS uppercases every role — it
 *     becomes visible the moment a design does not.
 *
 * The script run falls on "safari" — the evocative word, and the same rule the
 * homepage applied ("Welcome to *Terra Tanganyika*", "Exclusive *Experiences*").
 * That it is also the corrected word is a coincidence worth naming, not a reason
 * to move it.
 *
 * No member carries an `image`: decision G.
 */
export const team: TeamContent = {
  /* Authored casing. The live DOM reads "MEET OUR TEAM" because the stylesheet
     uppercases it; `textSource` records what was typed. */
  eyebrow: 'Meet Our Team',
  heading: { serif: 'Meet our expert team behind your', script: 'safari' },
  members: [
    { id: 'eng-isam', name: 'Eng. Isam', role: 'Managing Director', monogram: 'EI' },
    { id: 'ben', name: 'Ben', role: 'Head Guide', monogram: 'B' },
    /* "I", not "EI" — a different person from the first card, which is exactly
       why the monogram is written out rather than derived from the name. */
    { id: 'isam', name: 'Isam', role: 'Accounts Manager', monogram: 'I' },
    /* **Decision H.** The live site reads "Reservation manager". */
    { id: 'judith', name: 'Judith', role: 'Reservation Manager', monogram: 'J' },
  ],
};
