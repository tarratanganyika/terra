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
 *
 * `text-arrow` is the homepage refinement's secondary action: no pill, no fill,
 * no border — a label and an arrow that inherit `currentColor`. It exists
 * because the plan reserves gold for **one** call to action per moment, and a
 * second pill beside the first reads as a second equal offer however it is
 * coloured. Inheriting the colour is what lets one variant serve both grounds:
 * white where it rides a photograph, ink or slate on the warm ground. Gold is
 * not an option for it in either place — `#c78c00` on paper is 2.59:1 against a
 * 6.89 accent floor (findings §14).
 */
export type ButtonVariant = 'primary' | 'outline-white' | 'outline-dark' | 'text-arrow';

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
 * One photograph, one block of copy, two actions.
 *
 * **What was here before, and why it is gone.** The original is an Elementor
 * background slideshow — four cross-fading images under one fixed block of copy,
 * with timings taken from the container's own `data-settings` and confirmed by a
 * 45-second observation in Phase 1. `HeroSlider` rebuilt it faithfully, added
 * the pause control WCAG 2.2.2 requires of anything that moves for longer than
 * five seconds, and gated the Ken Burns drift on `prefers-reduced-motion`.
 *
 * The homepage editorial refinement removes it. Not as a simplification: the
 * brief's first rule is that every screen carries **one dominant idea**, and
 * four photographs cycling under one headline is four ideas taking turns. Ten of
 * the twelve photographs this pass removes from the homepage come from the hero
 * and the manifesto (findings §16) — "fewer images" is almost entirely a
 * statement about the top of the page.
 *
 * Deleting the motion also settles the accessibility question rather than
 * managing it. There is nothing to pause, nothing to re-target, and nothing for
 * `prefers-reduced-motion` to switch off.
 *
 * `slides` and `timing` are gone rather than left optional. A dormant
 * four-slide path is a slideshow waiting to be re-enabled by a content edit, and
 * the contract is the only place that can make that impossible.
 */
export interface HeroContent {
  /** Eyebrow above the h1. */
  eyebrow: string;
  heading: SplitHeading;
  /** One line under the h1, at body size. Replaces the script-face `tagline`. */
  subline: string;
  /**
   * Exactly two, in render order: the gold `primary`, then the `text-arrow`
   * secondary. A tuple rather than an array — "no more than two CTAs" is a rule
   * the type can hold, so `HOMEPAGE_COPY_BUDGET` does not have to.
   */
  ctas: readonly [CtaLink, CtaLink];
  /** The one photograph. Full-bleed, so it must clear the 1600px floor. */
  image: ImageAsset;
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
   *
   * `editorial` is the homepage refinement's third shape and the only one that
   * leaves the 1280px container: the photograph bleeds to one page edge at
   * **55–65% of the viewport width** and the copy takes the narrow column
   * beside it. That asymmetry is the layout — a `split` at the same widths
   * would centre both halves inside the container and read as a balanced
   * two-up. `imageSide` picks which edge the photograph bleeds to.
   *
   * `cards` are not rendered under `editorial`. The shape exists for a moment
   * whose whole argument is one picture and one short paragraph, and a feature
   * grid in the narrow column would be the card wall the brief is removing.
   */
  layout?: 'split' | 'stacked' | 'editorial';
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
  /** Optional section-level route to the complete itinerary collection. */
  cta?: CtaLink;
}

/* -------------------------------------------------------------------------- */
/* Journeys — the homepage's three, on the Nomad card model                   */
/* -------------------------------------------------------------------------- */

/**
 * A journey card, which is **not** an `ItineraryCard` with fewer fields.
 *
 * `ItineraryCard` is `{ title, body, image, cta }` — a picture, a paragraph and
 * a button, which is the shape the brief objects to and the shape the extracted
 * six arrived in. This one carries the two facts that make a journey card
 * legible without a paragraph, and drops the button:
 *
 * - **`duration`** — `10 Days`. Reversed out over the photograph, where it is
 *   metadata rather than a sentence. Terra's own extracted six carry no duration
 *   at all; these come from `kanuthadventures.com` (decision Y), whose titles
 *   state one.
 * - **`regions`** — `Serengeti · Mara River`. The small-caps line under the
 *   title, and the reason the sentence can be one clause long.
 *
 * **There is no price field, and that is the design.** Decision Z: the reference
 * prints `PRICE FROM $2,690 Pp` on every card, those are another operator's
 * numbers, and a price on Terra's page is a claim about Terra. Nomad — the
 * reference this project has measured itself against since Phase 0 — shows no
 * price anywhere on its itineraries page. A field left optional here would be a
 * field someone fills; `verify-homepage-journey` fails on any currency symbol in
 * the rendered moment, so the absence is enforced rather than merely intended.
 *
 * `cta` is gone for the same reason it left `ExperienceFeature`: the card is the
 * link.
 */
export interface JourneyCard {
  id: string;
  /** `10 Days`. Rendered over the photograph. */
  duration: string;
  /** The places, in order. Rendered as one small-caps line. */
  regions: readonly string[];
  title: string;
  /**
   * One short sentence, measured against `HOMEPAGE_COPY_BUDGET.journeyBody` on
   * the rendered page rather than counted here.
   */
  body: string;
  image: ImageAsset;
  /**
   * ⚠ **Must be a path the live-site extraction or `site.ts` already knows.**
   * `verify-phase5` fails any homepage link that is neither, and the itinerary
   * detail pages do not exist — findings §38 records which three approved paths
   * these three cards land on and why an invented `/itineraries/<slug>/` was
   * declined.
   */
  href: string;
}

export interface JourneysContent {
  eyebrow: string;
  heading: SplitHeading;
  /** Exactly three. `verify-homepage-journey` holds the count. */
  cards: readonly JourneyCard[];
  /** The one route to the full collection, under the gallery. */
  cta: CtaLink;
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
 * ⚠ **Nothing renders this any more.** It survives because `HomePageContent`
 * below archives the pre-redesign page, and that page had a reviews section; the
 * interface is documentation of what was rebuilt before it was redesigned, on
 * the same footing as `ItinerariesContent` and `SignatureContent`.
 *
 * Phase 8 deleted the live section, the `ReviewsCarousel` component and the
 * `reviews` content export. There is no TripAdvisor integration anywhere on the
 * live site — no widget, embed, iframe or API call — the heading was an
 * unfinished note ("Trip Advisor Reviews here") and the only slide was lorem
 * ipsum attributed to "Benson". Decision C carried all three verbatim while the
 * page was a reproduction; 8A's gate is that nothing presented as a traveller
 * quotation may ship without an approved source, an exhaustive search of six
 * approved sources found none, and 8A's omit branch took the section with the
 * quote. Findings §13.1, decision AH.
 *
 * ⚠ **Do not write a new component against this interface.** 8A's structure for
 * a verified review is one pull quote with attribution — "no review carousel
 * unless multiple verified testimonials later justify it" — so `slides: Review[]`
 * is the shape of the thing that was removed, not of the thing that should
 * replace it.
 *
 * `images` was already gone rather than optional, for a reason that still holds:
 * the two decorative photographs that flanked the carousel were the only
 * pictures in the closing sequence, and the approved photograph budget ends at
 * Travel With Purpose.
 */
export interface ReviewsContent {
  eyebrow: string;
  heading: SplitHeading;
  slides: Review[];
}

/* -------------------------------------------------------------------------- */
/* § 9b Social proof — the replacement for § 9                                */
/* -------------------------------------------------------------------------- */

/**
 * Where a quotation came from, and who cleared it for publication.
 *
 * **A union rather than a string, because a string cannot be required in the
 * sense that matters.** `provenance: string` is satisfied by `''`, by `'TODO'`
 * and by `'a guest said this once'`; every one of those type-checks, and
 * decision AH — *nothing presented as a traveller quotation may ship without an
 * approved source* — is a rule about whether the source is real, not about
 * whether a field is populated. Naming the three things a source actually
 * consists of is what makes the absence of one a compile error.
 *
 * The `specimen` arm is not a loophole in that rule; it is the rule's other
 * half. Something has to render on the staged gallery while input I3 is
 * outstanding, and the honest options are a quotation that pretends to be real
 * or one that says what it is. `PullQuote` prints `note` on screen for every
 * specimen, so a stand-in cannot be mistaken for a review by anyone who can see
 * the page — which is the failure mode the deleted lorem-ipsum "Benson" slide
 * actually was.
 *
 * ⚠ A `specimen` must never reach `src/content/home.ts`.
 * `scripts/verify-pullquote.mjs` asserts that the homepage renders no quotation
 * of either kind, by shape rather than by export name.
 */
export type TestimonialProvenance =
  | {
      kind: 'sourced';
      /** Where it was published or collected — a platform, an email, a form. */
      source: string;
      /** ISO-8601 date the quotation was collected. */
      collected: string;
      /** Who cleared it for publication. Decision AH. */
      approvedBy: string;
    }
  | {
      kind: 'specimen';
      /**
       * What this stands in for, and that it is not a review — rendered on
       * screen, not just held in the type.
       */
      note: string;
    };

/**
 * One traveller quotation with its attribution.
 *
 * **Deliberately not `Review`.** That interface is the shape of the thing Phase
 * 8 deleted — `slides: Review[]`, an optional `role`, an optional `avatar`, and
 * no source anywhere on it — and its own docblock says outright not to write a
 * new component against it. 8A's structure for a verified review is one pull
 * quote with attribution, so the singular is the type: no array, no slide index,
 * nothing a carousel could be built from without changing this file first.
 *
 * `country` is required and separate from `author` for the same reason
 * `TeamMember.monogram` is written out rather than derived — a rule that
 * splits `"Anna, Germany"` back apart is a separator dependency the content
 * model does not have, and it fails on the first name containing a comma.
 */
export interface Testimonial {
  id: string;
  /** The traveller's words, verbatim. Not tightened, not re-punctuated. */
  quote: string;
  author: string;
  /** The country the traveller travelled from. */
  country: string;
  provenance: TestimonialProvenance;
}

/* -------------------------------------------------------------------------- */
/* § 13 Enquiry popup                                                         */
/* -------------------------------------------------------------------------- */

export interface FormField {
  name: string;
  type: 'text' | 'email' | 'tel' | 'textarea';
  label: string;
  placeholder: string;
  required: boolean;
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
  /**
   * Secondary links that belong on the site but not in the main menu.
   *
   * Added when the navigation redesign moved `GALLERY` out of the header: six
   * top-level items with longer labels and a `PLAN MY JOURNEY` CTA leave no
   * horizontal budget for a seventh, and a gallery is a browsing destination
   * rather than a planning step — it belongs where people go looking for it.
   * Deleting the item outright would have removed the only route to it.
   *
   * `NavItem[]` rather than a new shape, and optional rather than required: the
   * list is expected to grow (a privacy page, terms) and every existing footer
   * keeps rendering unchanged while it holds one entry. Nested `children` are
   * not rendered here — a footer list has no disclosure.
   */
  links?: NavItem[];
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
  /**
   * A single line under the `h1`. Optional because the About page has none —
   * which is **decision I working, not a reversal of it**: the field was left
   * off in Phase 7 for the page that had been measured, and the FAQs page is
   * the measurement that adds it. About must keep rendering identically, so
   * `PageBanner` treats absence as "no element", not "an empty one".
   */
  subtitle?: string;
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

/* ========================================================================== */
/* Phase C — the FAQs page (`/faqs/`)                                         */
/* ========================================================================== */

/* -------------------------------------------------------------------------- */
/* Rich text — decision K                                                     */
/* -------------------------------------------------------------------------- */

/**
 * **Decision K: answers are a typed block model, not sanitised HTML.**
 *
 * Every content type before this one is `string` or `string[]`, because every
 * string on the first two pages was a leaf. The 16 FAQ answers are not: they
 * are `p` / `ul` / `li` / `strong`, plus one `h4`.
 *
 * The obvious shortcut — store `innerHTML`, render it through
 * `dangerouslySetInnerHTML` — is the wrong one here for a reason specific to
 * how this build is verified. Phases 4, 7 and 9 all pass because every string
 * in the content layer is comparable to the extraction **character for
 * character**. An HTML blob is not comparable that way: a gate can only ask
 * whether it *contains* something, and a substring test cannot see an addition
 * (the `from-serengeti.jpg` alt in Phase 4 gained an invented clause and the
 * `includes` check passed over it). Typed runs keep every string a leaf, so the
 * verbatim net still reaches all of them.
 *
 * It also means no `dangerouslySetInnerHTML` anywhere in the build.
 */
export type Run = string | { bold: string };

/**
 * One block of an answer body. The kinds are the tags the extraction measured
 * on this page and nothing more — `extract-content.mjs` pushes anything else to
 * `unsupported` and exits non-zero rather than widening this union by guesswork.
 *
 * `h4` is `text`, not `runs`: the one that exists is empty, and a heading with
 * inline bold inside it is not something this page has.
 */
export type AnswerBlock =
  | { kind: 'p'; runs: Run[] }
  | { kind: 'ul'; items: Run[][] }
  | { kind: 'h4'; text: string };

/* -------------------------------------------------------------------------- */
/* § 2 The accordion                                                          */
/* -------------------------------------------------------------------------- */

/**
 * One disclosure.
 *
 * **`question` carries no number.** The live site authors the ordinal into the
 * copy — the title string is literally `"1. What is the best time…"` — which
 * hard-codes both the reading order and the two-column split into the content.
 * **Decision L** strips it and lets the component render the index, so the
 * numbering follows the list rather than fighting it. That is a deliberate
 * departure from carry-verbatim, like decision H, and `verify-phase12.mjs`
 * asserts it in both directions: no digits here, digits still in the extraction.
 *
 * `id` is this build's, not the original's. ElementsKit emits
 * `#collapse-<hash>` per card; the ids here are slugs so `aria-controls` reads
 * as something in review.
 */
export interface FaqItem {
  id: string;
  question: string;
  answer: AnswerBlock[];
}

/**
 * The 16 questions as one list.
 *
 * **Decision M** merges the original's two side-by-side widgets (1–8 and 9–16
 * above 767px) into a single centred column at every width, so reading order is
 * 1 → 16 throughout and opening a panel never reflows a neighbour. The content
 * layer therefore holds one array, not two — the split was presentation.
 *
 * **Decision N** is the component's, not this type's: all panels closed on load
 * and any number open at once. Nothing here records an open state, which is the
 * point — the original's pre-expanded item 1 (and item 9, one per widget) was a
 * property of the widget, not of the content.
 */
export interface FaqContent {
  eyebrow?: string;
  heading: SplitHeading;
  items: FaqItem[];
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
 * **The archived WordPress homepage's shape, kept as the record of it.**
 *
 * Sections the live site renders are required. The three it has switched off,
 * plus the popup, are optional — they are extracted and typed, but whether they
 * render was decisions A, B and C.
 *
 * ⚠ This is **not** the shape `app/page.tsx` renders any more. Phase 4 replaced
 * the WordPress order with the brief's editorial sequence, and the live contract
 * is `HomepageEditorialContent` in `src/components/HomepageEditorial.tsx` —
 * manifesto, beyond the iconic, destinations, experiences, journeys, travel with
 * purpose, reasons, reviews, trusted & recognised, plan my journey.
 *
 * Nothing references this interface; it is documentation of what was rebuilt
 * before it was redesigned, which is the thing `verify-phase4`'s
 * `ARCHIVED_SECTIONS` asserts the page no longer shows.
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
 * `header`, `footer` and `enquiry` are the same global Elementor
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
  footer: FooterContent;
  enquiry: EnquiryContent;
}

/**
 * The FAQs page, in live-site render order.
 *
 * Three pieces of chrome are shared across pages, so
 * `src/content/faqs.ts` imports them from `./site` rather than restating them —
 * the direction Phase B's `about.ts` could not take, because chrome still lived
 * in `home.ts` then.
 *
 * `planCta` is the same `CtaBand` the other two pages render, over a different
 * photograph; `MediaTextContent` already carries `image`, so no type or
 * component change was needed for it.
 */
export interface FaqPageContent {
  header: HeaderContent;
  banner: PageBannerContent;
  faqs: FaqContent;
  planCta: MediaTextContent;
  footer: FooterContent;
  enquiry: EnquiryContent;
}

/* ========================================================================== */
/* Phase D — the editorial redesign                                           */
/*                                                                            */
/* Homepage re-composition (§ Manifesto, Destinations, Experiences, Reasons)   */
/* and the `/travel-with-purpose/save-the-mountains` page.                     */
/*                                                                            */
/* Everything here is **additive**. Not one shape above is altered, so the     */
/* fifteen existing `verify-phase*.mjs` gates keep asserting exactly what they */
/* asserted before. `ExperiencesContent` and `SignatureContent` are left       */
/* untouched and their new counterparts sit beside them, because the old       */
/* components still render from them until Phase 4 swaps the page over.        */
/* ========================================================================== */

/* -------------------------------------------------------------------------- */
/* The manifesto — one statement, six examples, one photograph                */
/* -------------------------------------------------------------------------- */

/**
 * One concise example inside the manifesto's list.
 *
 * **This replaces `ManifestoLine`, and the field it does *not* have is the
 * point.** The old shape carried an `image` per line, and that field is what
 * made the manifesto a six-photograph chain 8.06 viewports tall — 44% of the
 * whole page (findings §15). The moment is now one cinematic statement with a
 * single curated photograph, so an example has nowhere to hang a picture and
 * cannot regrow one without a type change that shows up in review.
 *
 * `place` survives from `ManifestoLine` for the same reason it existed there:
 * the place a line names is carried separately from the words around it, so a
 * gate can assert the pairing rather than parse it out of prose.
 */
export interface ManifestoExample {
  id: string;
  /** The place named. */
  place: string;
  /** What is there. Two or three words — the six of these share one line of copy. */
  detail: string;
}

/**
 * The compact manifesto: moment 2, cinematic, ≤1.5vh, one photograph.
 *
 * Replaces the six `{place, line, image}` beats. The fields map one-to-one onto
 * the composition: an `eyebrow`, one `lead` at display size, six `examples` set
 * as a single run, one `statement` at `--text-statement`, one `kicker` under it,
 * and one `image`.
 *
 * **`heading` and `lines` are gone rather than deprecated.** Both had exactly
 * one consumer each (`ManifestoSection`, and the fixture that drives the staged
 * route), so narrowing the type locates every render site at compile time — the
 * same technique decision Q5 used to retire `DestinationCard.body`.
 *
 * Total prose across `lead`, `examples`, `statement` and `kicker` is bounded by
 * `HOMEPAGE_COPY_BUDGET.manifesto`, which `verify-homepage-journey.mjs` measures
 * on the rendered page rather than counting here.
 */
export interface ManifestoContent {
  eyebrow: string;
  /** The dominant idea, set at hero size. One short sentence. */
  lead: string;
  /** Six of them. Rendered as one continuous run, not six blocks. */
  examples: ManifestoExample[];
  /**
   * The closing statement, at `--text-statement`.
   *
   * ⚠ This is the largest factual claim on the page. Findings §30: the figure it
   * carries is sourced to the World Bank surface-area series for Tanzania, and
   * any edit that changes the number has to re-run that check.
   */
  statement: string;
  /** The line under the statement that hands the reader on. */
  kicker: string;
  /**
   * The one photograph. **Not nullable, unlike `ManifestoLine.image`.**
   *
   * That nullability existed so a line naming a place with no photograph could
   * render as nothing rather than borrow one (decision B). With one image for
   * the whole moment there is no line-to-photograph pairing left to protect, and
   * a null here would mean a cinematic section with no picture in it — which is
   * not a degraded state, it is a broken one.
   */
  image: ImageAsset;
}

/* -------------------------------------------------------------------------- */
/* Destinations — four chapters, one asymmetric gallery                       */
/* -------------------------------------------------------------------------- */

/**
 * One tile in the four-chapter gallery.
 *
 * ## This type reverses `DestinationCard`, deliberately and in both directions
 *
 * `DestinationCard` was built with **no field to hold a chapter number**,
 * because decision H had dropped "Tanzania. The Whole Book." and the type was
 * the mechanism that stopped the concept creeping back in as content. Decision A
 * restores the book, so `number` exists now — and the same argument runs the
 * other way for everything it lost.
 *
 * **Gone: `tagline`, `body` and `cta`.** Decision E puts chapter descriptions on
 * the destination pages, and the brief's objection to the outgoing section is
 * that four equal cards each carried a heading, a tagline, a paragraph and a
 * button over a photograph — a card wall wearing photography as decoration. A
 * narrowing rather than a deprecation, so the compiler locates every render site
 * and no copy survives by being merely unrendered. What is left is what a reader
 * meets: a number, a region, a picture and somewhere to go.
 *
 * **`href`, not `cta`.** The whole tile is the link. A `CtaLink` would carry a
 * `label` and a `variant`, and both are answers to a question this shape no
 * longer asks — there is no button on a chapter tile to label or to fill.
 */
export interface ChapterTile {
  id: string;
  /** `01`–`04`, rendered as `CHAPTER 01`. Zero-padded, and a string for it. */
  number: string;
  /** The chapter name — "The North", not "Northern Tanzania". */
  name: string;
  image: ImageAsset;
  /** Where the whole tile links. Internal, trailing slash. */
  href: string;
}

/**
 * The four chapters.
 *
 * **`intro` is gone with the card copy.** It was a 36-word paragraph introducing
 * four cards that each then introduced themselves; with the tiles down to a
 * number and a name the section label carries the idea on its own, and the
 * moment has a 1.2vh budget to keep.
 */
export interface DestinationsContent {
  eyebrow: string;
  heading: SplitHeading;
  chapters: ChapterTile[];
}

/* -------------------------------------------------------------------------- */
/* Experiences — three editorial stories                                      */
/* -------------------------------------------------------------------------- */

/**
 * Replaces the numbered three-card carousel `ExperiencesContent` describes, and
 * then replaces the six-item grid that replaced *that*.
 *
 * The difference that matters is `image`: `ExperienceCard` has none, which is
 * why its section renders as a row of small typographic cards. The brief's
 * whole objection to the current homepage is that photography decorates cards
 * instead of carrying sections, so the shape makes the photograph mandatory
 * rather than optional.
 *
 * **Phase 6 narrows it twice more.**
 *
 * `location` is new and required. It is the line the Nomad reference sets in
 * small caps under the title (`SERENGETI | MAHALE MOUNTAINS`), and it is
 * required rather than optional because an experience story with no place is a
 * generic claim — the failure mode decision B exists to prevent, in the copy
 * layer rather than the photograph layer. Findings §36.
 *
 * **`cta` is gone.** Not deprecated: removed, the same way `ChapterTile` lost
 * its `tagline`, `body` and `cta` in Phase 5. Three stories with three buttons
 * is the repetition the six-card grid was removed for, at half the count. The
 * whole story links, and one text-arrow route to the full set follows the
 * third — that route belongs to the section, so it lives on
 * `ExperienceGridContent` rather than on any one item.
 */
export interface ExperienceFeature {
  id: string;
  /** Where it is. Rendered as the small-caps line under the title. */
  location: string;
  title: string;
  /**
   * One short sentence, measured against `HOMEPAGE_COPY_BUDGET.experienceBody`
   * on the rendered page rather than counted here.
   */
  body: string;
  image: ImageAsset;
  /** The whole story is the link; there is no button inside it. */
  href: string;
}

export interface ExperienceGridContent {
  eyebrow: string;
  heading: SplitHeading;
  intro: string;
  /** Exactly three. `verify-homepage-journey` holds the count. */
  items: ExperienceFeature[];
  /** The one route to the full set, after the third story. */
  cta: CtaLink;
}

/* -------------------------------------------------------------------------- */
/* Why Terra Tanganyika — three reasons                                       */
/* -------------------------------------------------------------------------- */

/**
 * Deliberately **not** `FeatureCard`. `FeatureCard` carries an `icon`, and the
 * brief's objection to the current page is that purpose currently reads as
 * three icon cards. Leaving the icon field off the type is what stops the
 * section drifting back into that shape.
 */
export interface ReasonCard {
  id: string;
  title: string;
  body: string;
}

export interface ReasonsContent {
  eyebrow: string;
  heading: SplitHeading;
  reasons: [ReasonCard, ReasonCard, ReasonCard];
}

/* ========================================================================== */
/* `/travel-with-purpose/save-the-mountains`                                  */
/*                                                                            */
/* Shape follows nomad's *Enhancing Lives* page, which the user named as the   */
/* analogue (findings §43–48). **Decision M: the structure only.** Every nomad */
/* headline is a counted result nomad owns — "222,946 meals provided", "181    */
/* training days", "50 watchtowers built". Terra owns no such number, so the   */
/* headline slots here carry *sourced facts about the mountain* instead, and   */
/* the types are written to make that the path of least resistance.           */
/* ========================================================================== */

/* -------------------------------------------------------------------------- */
/* § 1 Hero                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * `PageBannerContent` with an eyebrow and a CTA. Kept separate rather than
 * widening `PageBannerContent`, because **decision I** froze that shape to the
 * one page it was measured on and three pages now render it unchanged.
 */
export interface InitiativeHeroContent {
  eyebrow: string;
  heading: SplitHeading;
  subtitle: string;
  image: ImageAsset;
  cta: CtaLink;
}

/* -------------------------------------------------------------------------- */
/* § 2 Why the mountain matters                                               */
/* -------------------------------------------------------------------------- */

/**
 * WATER / NATURE / PEOPLE / HERITAGE.
 *
 * **`fact` is a separate required field, and it is the enforcement mechanism
 * for decision M.** nomad's equivalent slot holds an achievement ("222,946
 * meals provided"); this one holds a figure about the mountain that a source
 * already establishes — "5,895 m", "1,712 km²", "179 highland bird species",
 * "UNESCO World Heritage since 1989". Both read as a confident number in the
 * same position on the page. Only one of them is a claim about Terra.
 *
 * `source` records where the figure came from so the Phase 6 gate can check
 * every figure has one. It is not rendered.
 */
export interface MatterPanel {
  id: string;
  /** WATER · NATURE · PEOPLE · HERITAGE */
  label: string;
  /** The figure this panel leads with. A sourced fact, never an outcome Terra claims. */
  fact: string;
  body: string;
  /** Where `fact` comes from. Not rendered — read by the credibility gate. */
  source: string;
  image?: ImageAsset;
}

export interface WhyItMattersContent {
  eyebrow: string;
  heading: SplitHeading;
  intro: string;
  panels: MatterPanel[];
}

/* -------------------------------------------------------------------------- */
/* § 4 The six pillars                                                        */
/* -------------------------------------------------------------------------- */

/**
 * The project's six stated aims, translated from the Italian source. The
 * original carries typos (`sostenibillita'`, `motagna`, `Promovere`, `Offire`,
 * `Promore`, `vitadi`) and is rewritten cleanly rather than rendered literally
 * — findings §20.
 */
export interface Pillar {
  id: string;
  title: string;
  body: string;
}

export interface PillarsContent {
  eyebrow: string;
  heading: SplitHeading;
  intro: string;
  pillars: Pillar[];
}

/* -------------------------------------------------------------------------- */
/* The project stream — nomad's mechanism                                     */
/* -------------------------------------------------------------------------- */

/**
 * How one story sits on the page. The stream rotates through these so no two
 * consecutive cards share a shape — that alternation is the single thing that
 * stops a long scroll reading as a grid, and it is the reason the shape is
 * content rather than a component's internal cycle: the editor choosing the
 * order can see it.
 *
 * - `pair` — a wide photograph beside a narrow one, copy beneath
 * - `side-by-side` — one photograph, copy alongside
 * - `feature` — one full-width photograph, copy beneath
 * - `mosaic` — photographs only, **no copy at all**; a breathing space
 * - `text` — copy only, **no photograph**
 *
 * `text` is not in nomad's vocabulary — every card on its page has a
 * photograph, because nomad has thousands of them. It exists here because Terra
 * has **zero** community and impact photographs (findings §3, §37, §48) while
 * having real things to say about communities, and the alternative to a
 * text-only card is illustrating a Chagga coffee story with a photograph of
 * Maasai at Ngorongoro. That is the substitution decision B forbids, and it is
 * worse than an unillustrated card.
 *
 * So `text` makes the gap **visible in the content layer** rather than hiding it
 * behind a borrowed image. Every `text` card is a standing request for a
 * photograph, and the Phase 6 gate counts them.
 */
export type StoryShape = 'pair' | 'side-by-side' | 'feature' | 'mosaic' | 'text';

/**
 * `images` is a list because the shape decides how many are used: `mosaic`
 * takes four, `pair` two, the others one. A component reading fewer than the
 * shape needs should fail loudly rather than render a gap.
 *
 * `heading` and `body` are **absent** on a `mosaic` — that is what makes it a
 * breathing space rather than a card with its copy missing.
 */
export interface StoryCard {
  id: string;
  shape: StoryShape;
  /** Uppercase strand label above the heading. The finer taxonomy inside a chapter. */
  eyebrow?: string;
  heading?: string;
  body?: string[];
  images: ImageAsset[];
  cta?: CtaLink;
}

/**
 * A chapter of the stream: one large serif label that sticks in the left gutter
 * while its stories scroll past on the right.
 */
export interface StreamChapter {
  id: string;
  label: string;
  stories: StoryCard[];
}

export interface ProjectStreamContent {
  heading: SplitHeading;
  intro: string;
  chapters: StreamChapter[];
}

/* -------------------------------------------------------------------------- */
/* § 5 From Italy to Tanzania — the timeline                                  */
/* -------------------------------------------------------------------------- */

/**
 * **No `name` field, deliberately.** The deck documents eight events naming
 * nine living public figures — two ambassadors, a sitting foreign minister, a
 * mayor (findings §17). Publishing them on a commercial site is a different act
 * from showing them in an embassy report, and consent is unresolved (§19). The
 * type has nowhere to put a person's name, so a step describes the *event* and
 * the *institution*: "Tanzania's Ambassador to Italy", not the ambassador.
 *
 * `image` is optional and every step currently omits it — the deck's expedition
 * photographs top out at 1,194 × 844 and several are ~211 × 515 slivers (§18).
 */
export interface TimelineStep {
  id: string;
  /** "2024", "2025" — or empty while a date is unconfirmed. */
  year: string;
  title: string;
  body: string;
  image?: ImageAsset;
}

export interface TimelineContent {
  eyebrow: string;
  heading: SplitHeading;
  intro: string;
  steps: TimelineStep[];
}

/* -------------------------------------------------------------------------- */
/* Deferred sections                                                          */
/* -------------------------------------------------------------------------- */

/**
 * A section that is specified but cannot ship yet, carried in the content layer
 * so the page's full shape stays readable and the gap is auditable.
 *
 * This exists because the alternative — leaving the section out of the content
 * file and writing the reason in a planning document — puts the gap somewhere
 * the build cannot see. Phase 6's gate reads `blockedBy` and asserts the
 * section renders **nothing**, so a half-built section cannot slip out.
 */
export interface DeferredSection {
  id: string;
  /** What this section will be, for whoever picks it up. */
  title: string;
  /** What is missing. One line, specific. */
  blockedBy: string;
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * `/travel-with-purpose/save-the-mountains`, in render order.
 *
 * Section numbers refer to the nine-section brief. **§3 The challenge** turned
 * out to be sourced after all — slide 34 of the deck confirms and expands the
 * four pressures (findings §16), so it renders as part of `stream` rather than
 * as a deferred slot. **§6 The expeditions** stays deferred on photography.
 */
export interface SaveTheMountainsPageContent {
  header: HeaderContent;
  /** § 1 */
  hero: InitiativeHeroContent;
  /** The mission band — flat, centred, no image. */
  mission: StatementContent;
  /** § 2 */
  whyItMatters: WhyItMattersContent;
  /** § 4 */
  pillars: PillarsContent;
  /** § 3, § 7, § 8 — the stream carries all three as chapters. */
  stream: ProjectStreamContent;
  /** § 5 */
  timeline: TimelineContent;
  /** § 9 */
  planCta: MediaTextContent;
  footer: FooterContent;
  enquiry: EnquiryContent;

  /** § 6 — typed, blocked, renders nothing. */
  deferred: DeferredSection[];
}

/* -------------------------------------------------------------------------- */
/* Copy budgets                                                               */
/* -------------------------------------------------------------------------- */

/**
 * How many words each homepage moment is allowed.
 *
 * The editorial brief's second half — *"use less copy, but make the important
 * words much bigger"* — is only half a design decision until it is a number.
 * Phase 2 sets the type scale that makes words bigger; these are the budgets
 * that keep them few, and they are the half that a component cannot enforce for
 * itself: a section renders whatever `src/content/home.ts` hands it.
 *
 * Written here rather than in the content file because the content file is the
 * thing being measured. `scripts/verify-homepage-journey.mjs` (Phase 8) reads
 * these literals out of this source and counts the rendered copy against them,
 * so a budget raised to fit the copy that overran it fails review as a diff
 * rather than passing silently as a green gate.
 *
 * A "word" is a whitespace-separated run in the rendered text of the moment,
 * excluding button and link labels — those are governed by the one-gold-CTA
 * rule, not by prose length.
 */
export const HOMEPAGE_COPY_BUDGET = {
  /** Eyebrow + headline + subline. CTA labels are excluded. */
  hero: 18,
  /** Lead, the six concise examples, the closing statement and the kicker. */
  manifesto: 65,
  /** Beyond the Iconic and any later editorial introduction. */
  editorialIntro: 45,
  /**
   * Chapter overlays carry `CHAPTER 01`–`CHAPTER 04` and a region name and
   * nothing else, so the budget is the label pair itself. Decision E: chapter
   * descriptions live on the destination pages.
   */
  chapterOverlay: 5,
  /** One short sentence under each experience story. */
  experienceBody: 20,
  /** One short sentence under each journey card, beside its metadata. */
  journeyBody: 20,
  /**
   * Moment 7 entire — eyebrow, headline and the evidence-bounded sentences under
   * it. Counted over the whole moment rather than over a body element, because
   * the cinematic screen has no other furniture to hide copy in.
   *
   * ## 48 → 75, decision D-2, 2026-09-03
   *
   * ⚠ **Read the reason before raising it again.** The old number was 48 and its
   * stated justification was scrim: *"the whole of it sits over one photograph
   * at the 9.22 `read-over-photo` floor: every extra line is another line the
   * scrim has to pay for."* That was true and it is no longer. The copy sits on
   * a **panel** with its own ground, so it pays for that ground once, at one
   * alpha, however many lines sit on it — `measure-purpose` reads p5 10.72 at
   * 390 and 11.41 at 1440 against the same 9.22 floor, at 65 words.
   *
   * So this is not the scrim budget with a bigger number. It is a **different
   * budget**, and the constraint it now encodes is the panel's share of a phone
   * screen: at 65 words the panel is 77.5% of the section at 390, and a moment
   * whose panel swallows the whole phone screen has stopped being a photograph
   * with copy on it. 75 leaves room to edit without reopening that question.
   *
   * **The real gate is `measure-purpose`'s `painted % of section` at 390**, which
   * measures the thing this number only approximates. If the two ever disagree,
   * believe the measurement — this is a word count standing in for a geometry,
   * which is precisely the mistake the 48 turned out to be.
   *
   * The shipped copy is 65 (was 45).
   */
  purpose: 75,
  /**
   * Moments 8 and 9 together — recognition and Plan My Journey, as one number
   * rather than two.
   *
   * One budget because the close's failure mode is cumulative: four short
   * sections each defensible on its own are how the page grew the four-band tail
   * this plan compressed.
   *
   * ⚠ **105 → 45, and the cut is not a tightening.** The old number was set
   * against copy that was deliberately *not* being rewritten: decision C carried
   * the reviews section verbatim and the lorem quote alone was 26 words, so a
   * quarter of the budget was reserved for a placeholder. Phase 8 deleted that
   * section (decision AH), which returns the reserve — and a budget that can no
   * longer be exceeded by any copy the page might plausibly gain is not a budget,
   * it is a comment.
   *
   * 45 is the shipped 33 — "Trusted & Recognised", the CTA heading's 7 and its
   * body's 24 — plus room for one short eyebrow or one more sentence, which is
   * the same headroom `editorialIntro` carries over its own shipped copy.
   *
   * ⚠ A verified traveller quotation arriving later does **not** belong inside
   * this number. 8A's structure is a pull quote with attribution, which is a
   * moment of its own; it should arrive with a budget of its own rather than
   * eating the close's. It now has one — `pullQuote` below.
   */
  close: 45,
  /**
   * The traveller quotation and its attribution, as one moment. Written before
   * the quotation exists, which is the only order that works: input I3 is
   * outstanding, and a budget set after the copy arrives is a description of
   * that copy rather than a constraint on it. This is the number the quotes get
   * measured against when they land.
   *
   * 45 words, the same as `close` — the quotation itself, the traveller's name
   * and their country. A real review runs 30–60 words unedited, so this is a
   * budget that will actually bind, and binding is the point: at the display
   * size a pull quote is set in, a 60-word quotation is fifteen lines on a
   * phone. Trimming a review is a content decision with a source to answer to,
   * so it fails here as a diff rather than passing silently as a green gate.
   *
   * The specimen notice is **excluded** from the count, on the same footing as
   * the link and button labels the counter already strips: it exists only while
   * the quote is a stand-in, and it cannot ship.
   */
  pullQuote: 45,
} as const;

/* ========================================================================== */
/* Southern Circuit — /destinations/southern-tanzania/                        */
/* ========================================================================== */

/**
 * The first destination page, and the first page whose subject is a **journey**
 * rather than a company, a programme or a list of answers.
 *
 * Two things about it shape every type below.
 *
 * **It is organised by a river, not by a park list.** The Great Ruaha crosses
 * Ruaha National Park and flows east into the Rufiji; the Kilombero, which
 * Udzungwa's summits look down on, is the Rufiji's other parent; the Rufiji
 * crosses Nyerere and reaches the sea opposite Mafia. So a chapter carries the
 * name of its water alongside the name of its park, and the geometry of that
 * river system is content — coordinates in `southern-tanzania.ts`, projected at
 * render time — rather than a path string baked into a component where nobody
 * could check it. See `RiverGeometry`.
 *
 * **It is a photographic page with almost no photographs.** Three files in
 * `public/assets/` are genuinely Southern Circuit: `udzungwa.jpg`,
 * `lion-at-ruaha.jpg`, `zebra-at-mikumi.jpg`. There is nothing for the Rufiji,
 * nothing carrying Ruaha's scale, and nothing for Iringa. Decision K forbids
 * anything entering `public/assets/` with its provenance open, which keeps the
 * one frame that would solve it (`ruaha.png`) out of the build, and the brief
 * forbids substituting northern or generic wildlife for the south.
 *
 * So a missing photograph is **typed**, the way `DeferredSection` types a
 * missing section: `ImageBriefContent` carries the commissioning brief and
 * renders as a deliberate ruled panel. A slot is either a real `ImageAsset` or a
 * brief, never an empty box and never a stand-in — which is also why the page's
 * art direction is typographic. `ImageSlot` is the union that makes a component
 * handle both without asking which it got.
 */

/**
 * One river, as the coordinates it actually runs through.
 *
 * `[lon, lat]` in degrees, east and north positive — so Tanzanian latitudes are
 * negative. Stored rather than pre-projected because a reader can check a
 * coordinate against an atlas and cannot check a path string against anything.
 *
 * ⚠ **What is and is not claimed.** The named anchor points are published
 * coordinates (recorded in `docs/research/southern-circuit/SOURCES.md`); the
 * vertices between them are a **generalisation of the course**, enough to give
 * each river its real shape and its real position relative to the others. It is
 * a diagram, not a survey, and it is drawn to read as one — no basemap, no
 * borders, and deliberately **no roads at all**, which is how the brief's "do
 * not invent road geometry" is honoured rather than approximated.
 */
export interface RiverGeometry {
  id: string;
  /** The river's name, as it is labelled on the atlas. */
  name: string;
  /**
   * `coast` is the same shape doing a different job: one generalised line of
   * Tanzanian coastline, so the drawing reads as a place rather than as four
   * lines floating on a ground, and so the Rufiji visibly *arrives* somewhere.
   * It is drawn without a label and never carries the trunk stroke.
   */
  kind?: 'river' | 'coast';
  /** `[lon, lat]` pairs, upstream first. */
  points: [number, number][];
  /**
   * Where to set the river's name on the atlas, as an index into `points`.
   *
   * A map of a river system whose rivers are not named is a pattern. The
   * chapters name them — `THE RUFIJI`, `THE GREAT RUAHA` — and the map has to
   * say the same words or the reader has to hold the connection themselves.
   *
   * An index rather than a coordinate, so the label follows the river if the
   * course is ever refined: it is *this bend*, not a point in space that
   * happens to be near one today. Omit and the river goes unlabelled, which is
   * what the coastline does.
   */
  label?: { at: number; anchor?: 'start' | 'middle' | 'end'; dx?: number; dy?: number };
  /**
   * The trunk carries the label and the heavier stroke; tributaries are drawn
   * lighter. The Rufiji is the trunk — the whole page is about it.
   */
  trunk?: boolean;
}

/** A park, town or airstrip on the atlas. `[lon, lat]`, as `RiverGeometry`. */
export interface MapPlace {
  id: string;
  label: string;
  at: [number, number];
  kind: 'park' | 'town' | 'airstrip' | 'sea';
  /**
   * Which side of its dot the label sits on. A property of the drawing rather
   * than of the place: at this scale Iringa and Ruaha would collide on the
   * default side, and a component cannot infer which one should move.
   */
  anchor?: 'start' | 'middle' | 'end';
  /** Nudge, in projected units, when two labels would still touch. */
  dy?: number;
}

/**
 * A photograph this page needs and does not have.
 *
 * Rendered, not hidden. A page that quietly drops its missing images looks
 * finished and is not, and the next person to open it has to rediscover what
 * was wanted; a page that draws the gap with the brief inside it can be
 * photographed against. `ratio` is what reserves the space, so filling the slot
 * later changes no layout.
 */
export interface ImageBriefContent {
  /** Marks the union. */
  kind: 'brief';
  /** What to photograph. One line, specific enough to hand to a photographer. */
  brief: string;
  /** Where. Named so a frame cannot be filled from the wrong park. */
  place: string;
  /** Aspect ratio as `width / height`, holding the space the photograph will take. */
  ratio: number;
  /** Minimum long edge in pixels, so a thumbnail is not accepted for a band. */
  minWidth: number;
}

/** Either a photograph we have, or the brief for the one we do not. */
export type ImageSlot = (ImageAsset & { kind?: 'image' }) | ImageBriefContent;

/**
 * One park chapter.
 *
 * `river` is the second half of the chapter's furniture and the reason the page
 * reads as one journey: naming the water in every chapter is what turns four
 * park descriptions into one drainage. Mikumi's names the **Mkata**, which runs
 * the other way — the exception that closes the idea.
 *
 * `body` is an array of paragraphs rather than one string. The chapters run to
 * two or three short paragraphs and a component should not be splitting prose
 * on a delimiter to find them.
 */
export interface SouthChapterContent {
  id: string;
  /** `NYERERE NATIONAL PARK` — the label above the heading. */
  park: string;
  /** `THE RUFIJI` — the water, set against the park name across a hairline. */
  river: string;
  heading: SplitHeading;
  body: string[];
  /**
   * The short factual run under the body — species, sizes, activities. Set in
   * label type, not as a paragraph, because it is a list of facts and reads as
   * one. Kept to the sourced claims in `SOURCES.md`.
   */
  facts?: string[];
  media: ImageSlot;
  /** A second, smaller frame where the composition takes one. */
  detail?: ImageSlot;
}

/**
 * Ruaha's convergence, as a figure rather than a sentence.
 *
 * TANAPA's strongest claim about the park is that it "lies on the convergence
 * zone of northern and southern" flora and animals — it is the **southernmost
 * limit** for lesser kudu and for Grant's gazelle, and it holds greater and
 * lesser kudu together with sable and roan in a combination its own material
 * says is "not found in other National Park in the country".
 *
 * ⚠ The two columns are **not** symmetrical claims, and the type keeps them
 * apart on purpose. `limit` is a range statement TANAPA makes explicitly.
 * `alongside` is a co-occurrence statement, which is all TANAPA makes — it does
 * **not** say sable and roan are at their northern limit here, and writing the
 * figure as "northern limit / southern limit" would invent the half that is not
 * sourced. Two differently-named fields are harder to symmetrise by accident
 * than two entries in one array would be.
 */
export interface ConvergenceContent {
  eyebrow: string;
  heading: SplitHeading;
  /** Species TANAPA states reach their southernmost point here. */
  limitLabel: string;
  limit: string[];
  /** Species TANAPA states share the park with them. */
  alongsideLabel: string;
  alongside: string[];
  /** The sourced claim, in one sentence, under the figure. */
  note: string;
}

/** One way of travelling the south. Four of them, and not as four equal cards. */
export interface TravelMode {
  id: string;
  /** `BOAT`, `ON FOOT` — label type. */
  label: string;
  /** Where this mode is the point. */
  where: string;
  /** One line. The idea, not a description. */
  line: string;
  /** One sourced fact. */
  fact: string;
  media: ImageSlot;
}

/** One honest way into the south. Not the only one — that is the section's point. */
export interface AtlasRoute {
  id: string;
  label: string;
  /** Ordered stops, each with the sourced distance or duration that follows it. */
  legs: { place: string; note?: string }[];
}

/** Per-park seasons, from TANAPA only. */
export interface AtlasSeason {
  park: string;
  detail: string;
}

export interface SouthAtlasContent {
  eyebrow: string;
  heading: SplitHeading;
  intro: string;
  rivers: RiverGeometry[];
  places: MapPlace[];
  routes: AtlasRoute[];
  routesNote: string;
  seasonsLabel: string;
  seasons: AtlasSeason[];
}

/** `/destinations/southern-tanzania/`, in render order. */
export interface SouthernPageContent {
  header: HeaderContent;
  hero: {
    eyebrow: string;
    heading: SplitHeading;
    /** One line under the rule. Not a paragraph — the drawing carries the rest. */
    standfirst: string;
    /** The river drawing behind the type. Same geometry the atlas labels. */
    rivers: RiverGeometry[];
  };
  /** Chapter 01 — the proposition, and the river stated plainly. */
  opening: {
    eyebrow: string;
    heading: SplitHeading;
    body: string[];
    /**
     * The spine, in three registers rather than one block.
     *
     * ⚠ It was one `thesis` string set at `--text-statement`, and at 44px the
     * whole argument ran **ten lines** — which stops being a statement and
     * becomes body copy rendered too large, the exact opposite of the brief's
     * "fewer words, much bigger". Splitting it puts each part at the size it
     * actually is: `thesis` is the claim, `mechanism` is the evidence and reads
     * at body size, and `kicker` is the instruction the reader leaves with.
     */
    thesis: string;
    mechanism: string;
    kicker: string;
  };
  chapters: SouthChapterContent[];
  convergence: ConvergenceContent;
  /** Iringa and the Hehe. Typographic — see the note on its component. */
  people: {
    eyebrow: string;
    heading: SplitHeading;
    body: string[];
    facts: string[];
    /**
     * A brief today. The commissioning note rules out the posed portrait that a
     * section like this usually gets, which is why it is written down rather
     * than left to whoever fills the slot.
     */
    media: ImageSlot;
  };
  ways: { eyebrow: string; heading: SplitHeading; modes: TravelMode[] };
  atlas: SouthAtlasContent;
  close: { heading: SplitHeading; body: string; ctas: CtaLink[] };
  footer: FooterContent;
  enquiry: EnquiryContent;
}
