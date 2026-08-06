/**
 * Content shapes for the Terra Tanganyika site.
 *
 * Every string, href and alt on a page lives in `src/content/<page>.ts` and
 * reaches a component through these types. No copy lives in a component — that
 * separation is what makes the remaining pages cheap to add.
 *
 * The shapes are modelled on what the extraction actually recorded
 * (`docs/research/terratanganyikasafaris.com/raw/<page>/content.json`), not on a
 * pre-extraction inventory. For the homepage all thirteen containers are typed,
 * including the three the live site has switched off and the enquiry popup, so
 * turning any of them on is a content edit rather than a type change.
 *
 * **Phase B (Phase 7) appended the About page's five new shapes** — `PageBanner`,
 * `VisionMission`, `Statement`, `Team` and the page interface. Nothing in the
 * homepage's section was changed to accommodate them: the About page's Welcome
 * and CTA bands are `MediaTextContent` as-is, and its counters use the
 * `CounterItem` Phase 2 typed and never used.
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
/* § 7 Counters — hidden on the homepage, real on the About page              */
/* -------------------------------------------------------------------------- */

/**
 * Found on the homepage only because the extractor un-hides disabled
 * containers, and declined there by **decision B**: all four were untouched
 * Elementor template defaults ("Amazing Project 135+").
 *
 * The **About page's** four are the same widget type carrying real copy
 * ("2 Years of Experience", "12+ Tour Destinations"), so this type is finally
 * used. Decision B stays correct — it declined that content, not this shape.
 *
 * The live site renders every counter as `0` and animates up from
 * `data-to-value`, so `to` is the only place the real figure exists.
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

/* ========================================================================== */
/* Phase B — the About Us page (`/terra-tanganyika/`)                         */
/* ========================================================================== */

/* -------------------------------------------------------------------------- */
/* § 1 Page banner                                                            */
/* -------------------------------------------------------------------------- */

/**
 * A page title over a full-bleed photograph — the shape every interior page
 * opens with, where the homepage opens with `HeroContent`.
 *
 * No CTA, no eyebrow, no slideshow: the original is one `h1` over one CSS
 * background image, and this is not generalised beyond that (**decision I** —
 * the other 21 pages have not been measured).
 */
export interface PageBannerContent {
  heading: SplitHeading;
  image: ImageAsset;
}

/* -------------------------------------------------------------------------- */
/* § 3 Vision + Mission                                                       */
/* -------------------------------------------------------------------------- */

export interface VisionMissionPanel {
  id: string;
  heading: SplitHeading;
  body: string;
}

/**
 * Two columns of copy over one photograph.
 *
 * ⚠ **`panels` is in visual order, left to right.** The original's parent
 * container carries `--flex-direction:row-reverse`, so its DOM order is
 * Mission, Vision while it *renders* Vision, Mission. Transcribing from the
 * screenshot puts the copy in the wrong column; transcribing from the HTML
 * renders it in the wrong order. Storing visual order and letting the component
 * own the reversal is the only reading that is wrong in neither direction.
 *
 * Exactly two panels: the original's grid is two 50% columns (55% at tablet),
 * and a third would have nowhere to go.
 */
export interface VisionMissionContent {
  panels: [VisionMissionPanel, VisionMissionPanel];
  image: ImageAsset;
}

/* -------------------------------------------------------------------------- */
/* § 4 Statement                                                              */
/* -------------------------------------------------------------------------- */

/**
 * A centred heading and a measure-constrained body on a flat ground. No image,
 * no CTA, no cards — which is what separates it from `MediaTextContent`, whose
 * every field would be absent here.
 */
export interface StatementContent {
  eyebrow?: string;
  heading: SplitHeading;
  body: string[];
}

/* -------------------------------------------------------------------------- */
/* § 7 Team                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * **Decision G: `image` is optional and the About page supplies none.**
 *
 * The live site gives all four members the same photograph, `Hadzabe.jpg` — a
 * close-up of an identifiable Hadzabe man drawing on a stone pipe, captioned as
 * four different named employees. That is not a portrait reused; it is
 * documentary photography of an unrelated person under real staff names, so the
 * cards ship typographic. The field stays on the type because real headshots
 * should be a content edit later rather than a rebuild.
 *
 * `monogram` is **chosen, not extracted** — the only field on this page with no
 * source in `content.json`. It exists because the rule that would derive it
 * (first letter of the name) collides: "Eng. Isam" and "Isam" are two people and
 * both would render "I". Written out per member so the choice is visible in the
 * content layer and assertable by the gate.
 */
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** 1–2 letters for the typographic tile that stands in for a portrait. */
  monogram: string;
  image?: ImageAsset;
}

export interface TeamContent {
  eyebrow: string;
  heading: SplitHeading;
  members: TeamMember[];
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

/**
 * The About page, in live-site render order.
 *
 * `header`, `newsletter`, `footer` and `enquiry` are the same global Elementor
 * templates the homepage renders — the extraction confirms every string matches
 * — so `src/content/about.ts` imports them rather than restating them. They are
 * named here so the page's full shape is readable in one place.
 *
 * Every field is required: unlike the homepage, this page has no containers the
 * editor switched off.
 */
export interface AboutPageContent {
  header: HeaderContent;
  banner: PageBannerContent;
  welcome: MediaTextContent;
  visionMission: VisionMissionContent;
  sustainability: StatementContent;
  planCta: MediaTextContent;
  counters: CounterItem[];
  team: TeamContent;
  newsletter: NewsletterContent;
  footer: FooterContent;
  enquiry: EnquiryContent;
}
