import type {
  EnquiryContent,
  FooterContent,
  HeaderContent,
  ImageAsset,
} from '@/types/content';

/**
 * The chrome every page shares: header, footer, and the enquiry popup.
 *
 * All three are global Elementor templates on the live site, and the homepage,
 * About and FAQs extractions record identical copy for every one of them —
 * including the same popup id, 842. One module, so a copy fix cannot land on
 * one page and miss the other two.
 *
 * ## Why this file exists now and not in Phase 7
 *
 * Phase B's `about.ts` re-exported chrome from `./home`, which had the About
 * page importing "the homepage" to get a footer. That was the cheap option and
 * said so. The right one was blocked on `verify-phase4.mjs`, which parses
 * `home.ts` **as text** to compare its image block against the Phase 2
 * manifest, guarded only by `declared.size > 0` — so moving entries out would
 * have left that gate green while shrinking what it covered. A gate that keeps
 * passing over less is worse than one that fails.
 *
 * Phase 12 does the move and re-points that gate in the same change: it now
 * reads **both** modules and pins the union against an explicit list of 22
 * sources, so a future move changes the list rather than the coverage. Proved
 * by mutation, not by a green re-run.
 *
 * ## Source of truth
 *
 * `docs/research/terratanganyikasafaris.com/raw/{home,about,faqs}/content.json`.
 * Copy is byte-for-byte what those files hold, including the curly apostrophes
 * and the two straight ones. Decision F's four mechanical fixes are marked
 * inline where they apply.
 */

/* -------------------------------------------------------------------------- */
/* Images                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The image chrome owns. Dimensions and alt text are measured from the
 * copies in `public/assets/`; `verify-phase4.mjs` re-reads the manifest and
 * asserts they agree, so the restatement cannot drift.
 */
const img = {
  logo: {
    src: '/assets/terra-logo-web.png',
    alt: 'Terra Tanganyika Safaris',
    width: 629,
    height: 170,
  },
} satisfies Record<string, ImageAsset>;

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * One shared menu drives the inline desktop header and the mobile drawer.
 *
 * ## The taxonomy, and why it was written twice in one pass
 *
 * The in-flight navigation redesign shipped a seven-item menu built on safari
 * *circuits* (`SAFARIS` → Southern / Western / Northern Circuit) and reached
 * implementation-complete before the homepage brief arrived. The brief replaces
 * four of those seven items and swaps circuits for **regions**, so that plan was
 * marked superseded at Phase 5 and this file was written **once**, here, rather
 * than shipped and rewritten — decision A. All of its *behaviour* survives: the
 * state-driven disclosure, `aria-expanded`/`aria-controls`, Escape restoring
 * focus, and the drawer's second-level panels are untouched. Only labels,
 * children and routes moved.
 *
 * ## Six top-level items, not seven
 *
 * `HOME` is gone: the logo is the home link in both surfaces and always was, so
 * the item was a second affordance for the same destination — and the six that
 * remain carry longer labels (`TRAVEL WITH PURPOSE` is the longest this header
 * has ever held) against a horizontal budget `verify-phase3` and
 * `verify-navigation` both measure at 1241 / 1440 / 1800px. `GALLERY` leaves the
 * main nav for the footer, where `footer.links` now carries it.
 *
 * ## Four disclosure parents
 *
 * `DESTINATIONS`, `EXPERIENCES`, `TRAVEL WITH PURPOSE` and `ABOUT US` are
 * non-navigating: `href: null`, children rendered by the same generic
 * `NavItem.children` path in both surfaces. Two of them are new and one is a
 * rename, but no component learned a new shape to accommodate them.
 *
 * **`TRAVEL WITH PURPOSE` has exactly one child, and that is deliberate.** The
 * user's framing separates the philosophy (Travel With Purpose) from the
 * programme that expresses it (Save the Mountains), and more programmes are
 * expected. A leaf now would mean a second nav rewrite the day the second
 * programme lands; a parent with one child costs nothing and absorbs it.
 *
 * ## Routes that do not exist yet
 *
 * Ten of the sixteen leaves are declared before their pages are built —
 * decision C defers the `/destinations/` and `/experiences/` trees, `/gallery/`
 * and `/contacts/`, and Phase 5 builds
 * `/travel-with-purpose/save-the-mountains/`. Declaring them here is what makes
 * those pages a route addition rather than another content rewrite. Every one is
 * pinned in `verify-phase9`'s `NOT_BUILT_YET`, which **fetches** each pinned
 * destination and fails if one starts resolving — so a page landing without its
 * pin being lifted is caught, in the direction that actually goes wrong.
 *
 * Leaf hrefs match `src/content/home.ts` exactly: the four `destinations` cards,
 * the six `experienceGrid` items and `travelWithPurpose` all link to the same
 * URLs this menu does. `verify-navigation` compares the two sets rather than
 * trusting that they were typed alike.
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
    {
      label: 'SAFARIS',
      href: null,
      /* Regions, not circuits. The circuit taxonomy the superseded plan shipped
         has three members and no coast, so it cannot be relabelled into the
         four the brief asks for — Zanzibar, Pemba and Mafia belong to none of
         them. Phase 1 settled this; these four hrefs are the ones
         `home.ts` → `destinations` already links to. */
      children: [
        { label: 'Northern Circuit', href: '/destinations/northern-tanzania/' },
        { label: 'Southern Circuit', href: '/destinations/southern-tanzania/' },
        { label: 'Western Circuit', href: '/destinations/western-tanzania/' },
        /* The fourth, restored with the chapter it mirrors (decision X in
           `.planning/2026-08-30-homepage-editorial-refinement`). The comment
           above has said "these four hrefs" since the redesign; for one pass it
           sat over three, because the coast was removed from `home.ts` and
           removed here to match. Both moved back together. */
        { label: 'Coast & Islands', href: '/destinations/coast-and-islands/' },
      ],
    },
    { label: 'ITINERARIES', href: '/itineraries/' },
    {
      label: 'TRAVEL WITH PURPOSE',
      href: null,
      /* One child today, by design — see the parent/leaf note above. Phase 5
         builds this page; until then it is pinned in `verify-phase9`. */
      children: [
        {
          label: 'Save the Mountains',
          href: '/travel-with-purpose/save-the-mountains/',
        },
      ],
    },
    {
      label: 'ABOUT US',
      href: null,
      children: [
        { label: 'Terra Tanganyika', href: '/terra-tanganyika/' },
        { label: 'FAQs', href: '/faqs/' },
      ],
    },
    { label: 'CONTACT', href: '/contacts/' },
  ],
  /* The original's href is a base64 Elementor popup action
     (`#elementor-action:action=popup:open&settings=eyJpZCI6Ijg0MiJ9`). Here the
     modal is React state, so the href is inert and `opensEnquiry` carries the
     intent.

     **The label is `PLAN MY JOURNEY`, and this field is where it goes.** The
     brief asks for a gold CTA in the header, and a CTA is not a nav item: put
     in `nav[]` it would inherit the plain-label treatment and the centre-out
     underline, and both surfaces would render it as a seventh menu entry. This
     field already renders as a gold `primary` button in the header and at the
     foot of the drawer, which is exactly the ask, so the change is a **relabel
     of the existing CTA rather than a second one**. Two gold buttons in one
     header would compete for the same click.

     It is a relabel and not an addition for a second reason: `home.ts` →
     `planJourney` renames the closing band's CTA to these same three words, so
     the page now has one verb for one action in both places. The destination is
     unchanged — both open enquiry popup 842.

     Costs a re-pin in four gates that reached for the button by its old name
     (`verify-phase3`, `verify-phase5`, `verify-phase10`) or asserted the old
     taxonomy (`verify-phase7`). Recorded rather than worked around. */
  cta: { label: 'PLAN MY JOURNEY', href: '#', variant: 'primary', opensEnquiry: true },
};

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
/* Footer                                                                     */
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
  /* `GALLERY`'s new home. It was a top-level menu item until the navigation
     redesign; the six items that replaced the seven are longer, and a gallery is
     somewhere people go looking rather than a step in planning a trip. The route
     is still deferred (decision C) and still pinned in `verify-phase9`'s
     `NOT_BUILT_YET`, so this link 404s today exactly as the menu item did — the
     move is about where it lives, not about when it is built. */
  links: [{ label: 'Gallery', href: '/gallery/' }],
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
