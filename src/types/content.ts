/**
 * Content shapes for the Terra Tanganyika homepage.
 *
 * Every string, href and alt on the page lives in `src/content/home.ts` and
 * reaches a component through these types. No copy lives in a component — that
 * separation is what makes the remaining 22 pages cheap to add later.
 *
 * The shapes are modelled on what Phase 1 actually extracted
 * (`docs/research/terratanganyikasafaris.com/raw/content.json`), not on the
 * pre-extraction section inventory. All thirteen containers are typed, including
 * the three the live site has switched off and the enquiry popup, so turning any
 * of them on in Phase 4 is a content edit rather than a type change.
 *
 * See `docs/research/terratanganyikasafaris.com/PAGE_TOPOLOGY.md`.
 */

/* -------------------------------------------------------------------------- */
/* Primitives                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * A heading split into its script accent and its display-serif remainder.
 *
 * The design's core typographic device: an `<em>` inside a heading switches to
 * the script face (see the `:is(h1,h2,h3,h4) em` rule in globals.css).
 *
 * Terra's own headings are plain strings — the live site has no `<em>` in any of
 * them — so *which* run takes the script face is a choice made per heading and
 * recorded here as data. A component cannot infer it, and the order of the two
 * runs varies, so `scriptFirst` is data too.
 */
export interface SplitHeading {
  /** Rendered inside `<em>` → script face. Omit for a serif-only heading. */
  script?: string;
  /** Rendered as plain heading text → display serif. */
  serif?: string;
  /** True when the `<em>` run comes first. Defaults to false (serif first). */
  scriptFirst?: boolean;
  /** True when a `<br>` sits between the two runs. */
  lineBreak?: boolean;
  /** What sits between the runs when there is no `lineBreak`. Defaults to `'space'`. */
  separator?: 'space' | 'none';
}

/**
 * Buttons differentiate by fill and weight, not by hue — Terra has one accent
 * where asilia had two (locked decision #5). `primary` is gold-filled with an
 * ink label; white-on-gold measures 2.92:1 and is never used.
 */
export type ButtonVariant = 'primary' | 'outline-white' | 'outline-dark';

export interface CtaLink {
  label: string;
  href: string;
  variant: ButtonVariant;
  /** Set when the link opens the enquiry modal rather than navigating. */
  opensEnquiry?: boolean;
}

export interface ImageAsset {
  /** Path under `/assets/`, always a local copy — nothing hotlinks the old host. */
  src: string;
  alt: string;
  /** Intrinsic dimensions of the file on disk, so every image reserves layout space. */
  width: number;
  height: number;
}

/* -------------------------------------------------------------------------- */
/* § 0 Header                                                                 */
/* -------------------------------------------------------------------------- */

export interface NavItem {
  label: string;
  /** `null` on the original for parent items that only open a submenu. */
  href: string | null;
  children?: NavItem[];
}

/** A phone number or email address in the header's contact strip. */
export interface ContactItem {
  kind: 'phone' | 'email' | 'address';
  label: string;
  href?: string;
}

export interface HeaderContent {
  logo: ImageAsset;
  homeHref: string;
  /** "Remarkable Safari Territory" — the tagline beside the mark. */
  tagline: string;
  contacts: ContactItem[];
  nav: NavItem[];
  cta: CtaLink;
}

/* -------------------------------------------------------------------------- */
/* § 1 Hero                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * The original is an Elementor background slideshow, not a content carousel:
 * one fixed block of copy over four cross-fading images. Timings are declared in
 * the container's `data-settings` and confirmed by a 45s observation.
 */
export interface HeroContent {
  /** Eyebrow above the h1. */
  eyebrow: string;
  heading: SplitHeading;
  /** "Remarkable Safari Territory" — set in the script face on the original. */
  tagline: string;
  cta: CtaLink;
  slides: ImageAsset[];
  timing: {
    /** ms each slide holds. */
    slideDuration: number;
    /** ms of cross-fade. */
    transitionDuration: number;
    kenBurns: boolean;
    loop: boolean;
  };
}

/* -------------------------------------------------------------------------- */
/* § 2 Trust strip                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Three accreditation logos. The live DOM shows nine `.swiper-slide` nodes, but
 * six are loop clones — counting them would triple the strip.
 */
export interface TrustStripContent {
  heading: SplitHeading;
  logos: ImageAsset[];
}

/* -------------------------------------------------------------------------- */
/* § 3 Welcome, § 6 Protection, § 10 Plan CTA — media + text                  */
/* -------------------------------------------------------------------------- */

/** An icon-box: a titled paragraph with a glyph. */
export interface FeatureCard {
  /** Icon key resolved against `icons.tsx`; `null` where the original had none. */
  icon: IconKey | null;
  title: string;
  body: string;
}

export interface MediaTextContent {
  heading: SplitHeading;
  /** Small uppercase label above the heading, where the original has one. */
  eyebrow?: string;
  body: string[];
  image?: ImageAsset;
  /** Which side the image sits on at >=769px. Alternates between sections. */
  imageSide?: 'left' | 'right';
  /**
   * `split` (default) is the two-column shape: image one side, everything else
   * the other. `stacked` runs the blocks down the page instead — copy, then
   * image, then cards full-width — which is what § 3 asks for. `imageSide` has
   * no meaning under `stacked`.
   */
  layout?: 'split' | 'stacked';
  cards?: FeatureCard[];
  cta?: CtaLink;
}

/* -------------------------------------------------------------------------- */
/* § 4 Exclusive Experiences                                                  */
/* -------------------------------------------------------------------------- */

/** Numbered rather than iconed on the original (`mdi-numeric-1..3`). */
export interface ExperienceCard {
  index: number;
  title: string;
  body: string;
}

export interface ExperiencesContent {
  heading: SplitHeading;
  cards: ExperienceCard[];
  cta: CtaLink;
}

/* -------------------------------------------------------------------------- */
/* § 5 Itineraries                                                            */
/* -------------------------------------------------------------------------- */

/**
 * On the original each card is an `image-box` widget immediately followed by a
 * separate `button` widget; they are one card here.
 */
export interface ItineraryCard {
  id: string;
  title: string;
  body: string;
  image: ImageAsset;
  cta: CtaLink;
}

export interface ItinerariesContent {
  eyebrow: string;
  heading: SplitHeading;
  intro: string;
  cards: ItineraryCard[];
}

/* -------------------------------------------------------------------------- */
/* § 7 Counters — hidden on the live site                                     */
/* -------------------------------------------------------------------------- */

/**
 * Found only because the extractor un-hides disabled containers. Untouched
 * Elementor template defaults ("Amazing Project 135+"), which is why it is
 * typed but gated behind decision B.
 */
export interface CounterItem {
  label: string;
  to: number;
  prefix?: string;
  suffix?: string;
}

/* -------------------------------------------------------------------------- */
/* § 8 Signature experience                                                   */
/* -------------------------------------------------------------------------- */

/** A full-bleed mosaic tile: title and blurb over a background image. */
export interface SignatureTile {
  id: string;
  title: string;
  body: string;
  image: ImageAsset;
  cta?: CtaLink;
}

export interface SignatureContent {
  heading: SplitHeading;
  tiles: SignatureTile[];
}

/* -------------------------------------------------------------------------- */
/* § 9 Reviews                                                                */
/* -------------------------------------------------------------------------- */

export interface Review {
  id: string;
  quote: string;
  author: string;
  /** "TRAVELER" on the original. */
  role?: string;
  avatar?: ImageAsset;
}

/**
 * There is **no TripAdvisor integration on the page** — no widget, embed, iframe
 * or API call. The heading is an unfinished note ("Trip Advisor Reviews here")
 * and the only slide is lorem ipsum. Pending decision C.
 */
export interface ReviewsContent {
  eyebrow: string;
  heading: SplitHeading;
  slides: Review[];
  /** Two decorative photographs flanking the carousel. */
  images: ImageAsset[];
}

/* -------------------------------------------------------------------------- */
/* § 11 Newsletter, and the § 13 enquiry popup                                */
/* -------------------------------------------------------------------------- */

export interface FormField {
  name: string;
  /**
   * The original types its newsletter field `text` while labelling it
   * "Enter Your Email Address". Pending decision F; the type is honest either
   * way because the field's real type is data.
   */
  type: 'text' | 'email' | 'tel' | 'textarea';
  label: string;
  placeholder: string;
  required: boolean;
}

export interface NewsletterContent {
  heading: SplitHeading;
  fields: FormField[];
  submitLabel: string;
}

/** Elementor popup 842, opened by the header's "Enquire" button. */
export interface EnquiryContent {
  heading: SplitHeading;
  fields: FormField[];
  submitLabel: string;
}

/* -------------------------------------------------------------------------- */
/* § 12 Footer                                                                */
/* -------------------------------------------------------------------------- */

export type SocialNetwork = 'facebook' | 'instagram' | 'youtube' | 'tripadvisor';

export interface SocialLink {
  network: SocialNetwork;
  /** `null` on the live site — all four icons render but link nowhere. Decision F. */
  href: string | null;
}

export interface FooterContent {
  logo: ImageAsset;
  homeHref: string;
  blurb: string;
  contactHeading: string;
  contacts: ContactItem[];
  followHeading: string;
  followBlurb: string;
  socials: SocialLink[];
  copyright: string;
}

/* -------------------------------------------------------------------------- */
/* Icons                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Keys for the glyphs in `src/components/icons.tsx`. The original draws these
 * from three different icon fonts (Material Design Icons, Ionicons, Font
 * Awesome); they are redrawn as paths so no icon font ships.
 */
export type IconKey =
  | 'check-decagram'
  | 'phone'
  | 'mail'
  | 'map-pin'
  | 'menu'
  | 'close'
  | 'chevron'
  | 'arrow-right';

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Sections the live site renders are required. The three it has switched off,
 * plus the popup, are optional — they are extracted and typed, but whether they
 * render is decisions A, B and C, which are still with the user.
 */
export interface HomePageContent {
  header: HeaderContent;
  hero: HeroContent;
  trustStrip: TrustStripContent;
  welcome: MediaTextContent;
  experiences: ExperiencesContent;
  itineraries: ItinerariesContent;
  signature: SignatureContent;
  reviews: ReviewsContent;
  newsletter: NewsletterContent;
  footer: FooterContent;

  /** Hidden on the live site — `elementor-hidden-desktop/tablet/mobile`. */
  protection?: MediaTextContent;
  /** Hidden on the live site. */
  counters?: CounterItem[];
  /** Hidden on the live site. */
  planCta?: MediaTextContent;
  /** Rendered on trigger, not in the page flow. */
  enquiry?: EnquiryContent;
}
