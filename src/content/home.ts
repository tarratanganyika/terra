import type {
  DestinationsContent,
  ExperienceGridContent,
  HeroContent,
  ImageAsset,
  ItinerariesContent,
  JourneysContent,
  ManifestoContent,
  MediaTextContent,
  ReasonsContent,
  TrustStripContent,
} from '@/types/content';

/**
 * The header, footer and enquiry popup are **not** here: they
 * are global Elementor templates shared by every page, and Phase 12 moved them
 * to `./site` when the third page landed. Re-exported so
 * `import * as content from '@/content/home'` still sees the whole page.
 */
export { enquiry, footer, header } from './site';

/**
 * Every string, href and image on the Terra Tanganyika homepage **that the page
 * does not share with the rest of the site** — chrome lives in `./site`.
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
 * One heading takes no script run at all: "Working under known regulatories" is
 * utility copy, and a script accent on it reads as decoration for its own sake.
 * ⚠ There were two. The other was "Trip Advisor Reviews here", left plain
 * because dressing half an unfinished placeholder in a display script would have
 * been decoration standing in for a rewrite — and in Phase 8 the rewrite came
 * out as a deletion. See the note where `reviews` used to be.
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
  /* ⚠ Unreferenced since Phase 3, along with `wildebeest` below. Both were hero
     slides; both are under the 1600px full-bleed floor, so neither could be the
     one photograph that replaced the four. They stay declared because the later
     moments are not built yet and a tile is not a full-bleed band — findings §27
     records why they lost the hero, not why they should leave the project. */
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
  /**
   * The Lemosho card's photograph, and the last of the four archive-route files
   * to be placed. 1600x900, pinned in `verify-homepage-assets`' `ARCHIVE` since
   * Phase 4 and unreferenced until Phase 6.
   *
   * Chosen over `rongai` (960px) and over `kilimanjaro`, which Travel With
   * Purpose holds until Phase 7 moves that moment to `kilimanjaro-ascent.jpg`.
   *
   * ⚠ **Its provenance is `2024/09/machame-1.jpg`, and the card says Lemosho.**
   * Recorded rather than hidden. Every Kilimanjaro trekking frame in Terra's
   * archive is filed under a route — Machame, Rongai, Umbwe — and none is
   * Lemosho, so the choice is between a route mismatch and no photograph of
   * anyone actually climbing.
   *
   * It ships, on the reading that decision B is about the photograph's
   * **subject** rather than a sub-location inside a correct one: the frame is
   * Kilimanjaro, the card's place is Kilimanjaro, and the route is a property of
   * the itinerary rather than of the picture. The alt below — the manifest's,
   * verbatim, which `verify-phase4` requires — names no route at all, so nothing
   * the page asserts is untrue. This is the Kitulo/whale-shark treatment from
   * Q2: use what is rights-cleared and available, and document the swap.
   *
   * **The swap:** a Lemosho frame, at which point this entry's `src` changes and
   * nothing else does.
   *
   * A second, smaller caveat for the same swap: the manifest alt says "montane
   * rainforest belt" and the frame is the heath and moorland *above* it. Fixing
   * that means fixing the research artefact, which is not this phase's file.
   */
  kilimanjaroForest: {
    src: '/assets/kilimanjaro-forest.jpg',
    alt: 'The montane rainforest belt on the lower slopes of Kilimanjaro',
    width: 1600,
    height: 900,
  },
  /**
   * **Travel With Purpose's photograph from Phase 7 on**, and the swap the plan
   * has been holding this file for since Phase 4.
   *
   * 1920×1280, pinned in `verify-homepage-assets`' `ARCHIVE` and unreferenced
   * until now. It replaces `kilimanjaro.jpg`, which is a summit cone against
   * open sky — a mountain with nobody on it, under a heading about the people
   * who live around it and the travellers who climb it. This frame is trekkers
   * on the saddle with the summit ridge behind them, which is the same subject
   * the copy names.
   *
   * It is also the harder photograph to scrim, and knowingly so: every human
   * figure in it sits between 51% and 96% of the frame height, which is why the
   * moment's overlay is a bottom band derived twice rather than a flat wash.
   * Findings §41.
   */
  kilimanjaroAscent: {
    src: '/assets/kilimanjaro-ascent.jpg',
    alt: 'Porters and trekkers strung out along a path across the high moorland of Kilimanjaro, the Kibo cone ahead under cloud',
    width: 1920,
    height: 1280,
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
  /* ⚠ **Unreferenced since Phase 7**, along with `hippo` below and
     `kilimanjaro` above: the reviews carousel's two decorative photographs went
     with the pull-quote rewrite, and Travel With Purpose moved to
     `kilimanjaroAscent`.

     They stay declared rather than being deleted. This registry's job is to say
     what is on disk and available — the state `katavi.jpg` sat in for two phases
     before the hero placed it — and `verify-phase4` reads its declarations to
     cross-check the Phase 2 manifest, so deleting an entry deletes a pin. All
     three are used by other pages or are candidates for the swaps this plan has
     documented. */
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

  /* ---------------------------------------------------------------------- */
  /* Phase 4 intake. Everything below landed for this redesign.              */
  /*                                                                        */
  /* These six sat in `./pending-assets` for as long as they were not on     */
  /* disk — a module that existed so `home.ts` could keep its one invariant  */
  /* ("everything declared here is a real file") while the contract still    */
  /* named the photograph each section was written for. Two arrived by       */
  /* different routes: `lion-at-ruaha` and `mafia-8` out of Terra's own      */
  /* WordPress export, the rest supplied by hand and held by decision K      */
  /* until the user confirmed source and licence on 2026-08-28. Both routes  */
  /* have now run, so the module has nothing left to hold and is deleted;    */
  /* these are ordinary entries under the gate again.                        */
  /* ---------------------------------------------------------------------- */

  /** Below the 1600px full-bleed floor at 1440px — the manifesto contains it. */
  lionAtRuaha: {
    src: '/assets/lion-at-ruaha.jpg',
    alt: 'A lioness crouched at the edge of a waterhole in Ruaha, wet grass and open water behind her',
    width: 1524,
    height: 933,
  },
  /* Not `mafia`, which is `mafia-5.jpg`, an aerial. This is the dusk shore,
     and it is the one manifesto photograph the scrim derivation found needs no
     scrim at all — 6.33:1 unscrimmed. */
  mafiaDusk: {
    src: '/assets/mafia-8.jpg',
    alt: 'A canopied daybed and chairs on a Mafia beach at dusk, hurricane lanterns lit, the Indian Ocean pale blue beyond',
    width: 2133,
    height: 1423,
  },
  natron: {
    src: '/assets/flamingos-at-lake-natron.jpg',
    alt: 'A dense flock of flamingos on the shallows of Lake Natron, grey juveniles among the adults and one bird in flight',
    width: 2048,
    height: 1366,
  },
  /**
   * The chimpanzee frame, and the file that replaces `hippo` in every
   * chimpanzee context — `hipo-at-mahale.jpg` is filed under Mahale and shows a
   * hippo, and the live site using it for chimpanzee trekking is the original
   * instance of the mistake this plan keeps guarding against.
   *
   * **1552×873, not the 1600×900 the source measured.** It arrived with a © glyph
   * burned into the top-left corner; `scripts/intake-supplied.mjs` crops from
   * (48, 27) to remove it, which lands on exactly 16:9. Smallest of the intake
   * and the only one with no retina headroom — contained treatments only.
   */
  chimpanzee: {
    src: '/assets/chimpanzee-at-mahale.jpg',
    alt: 'Two chimpanzees sitting together in green undergrowth in the forest at Mahale Mountains National Park',
    width: 1552,
    height: 873,
  },
  /** The largest photograph in the project, and the only true full-bleed statement. */
  udzungwa: {
    src: '/assets/udzungwa.jpg',
    alt: 'The forested escarpment of the Udzungwa Mountains falling away into cloud, a waterfall breaking through the canopy',
    width: 2333,
    height: 1360,
  },
  /** Squarest of the intake at 1.364 — a tall band, not a cinematic strip. */
  /**
   * The hero. Arrived with the decision-K intake at exact 16:9 needing no crop,
   * and was the one supplied file no section had placed — `verify-phase4` pinned
   * it in the manifest and recorded it as available rather than orphaned.
   */
  katavi: {
    src: '/assets/katavi.jpg',
    alt: 'Two giraffes standing tail to tail in long grass at Katavi, doum palms and green woodland behind them',
    width: 1920,
    height: 1080,
  },
  lakeTanganyika: {
    src: '/assets/lake-tanganyika.jpg',
    alt: 'Forested escarpment falling to a sand shoreline on Lake Tanganyika, deep blue water and cloud over the ridge',
    width: 2048,
    height: 1502,
  },
} satisfies Record<string, ImageAsset>;

/* -------------------------------------------------------------------------- */
/* § 1 Hero                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * **Decision A restores "Tanzania. The Whole Book."** The predecessor's decision
 * H dropped the concept outright — no book metaphor, no chapter numbering — and
 * this reverses it at the user's request. The line is the page's thesis and the
 * four-chapter gallery is its table of contents.
 *
 * The heading is serif throughout, with no script run. Every other `SplitHeading`
 * on the site gives one word to Sacramento, and this one does not: the brief asks
 * for the important words set very much bigger, and at 72–86px a script face
 * whose strokes are one hairline wide is the opposite of bigger. `SplitHeading`
 * still carries it, because the shape of every heading in the content layer is
 * the same shape.
 *
 * Copy budget: `HOMEPAGE_COPY_BUDGET.hero` is 18 words excluding CTA labels.
 * This is 13 — 2 eyebrow, 4 headline, 7 subline.
 *
 * **The photograph is `katavi.jpg`.** None of the four slides it replaces could
 * be the one: `from-serengeti.jpg` is Chapter 01 and `kilimanjaro.jpg` is Travel
 * With Purpose, both spent elsewhere on a 14-photograph page, and
 * `mkomazi-rhino-2.jpg` and `wildbeest-serengeti.jpg` are both under the 1600px
 * full-bleed floor. Katavi arrived with the decision-K intake at exact 16:9,
 * recorded there as "available, not orphaned", and it is also the argument the
 * subline makes: the least-visited large park in the country, which is neither
 * Serengeti nor Zanzibar. Findings §27.
 *
 * Neither CTA is a dead link. `EXPLORE TANZANIA` is an in-page anchor to the
 * chapter gallery — the thing it names is on this page — and `PLAN MY JOURNEY`
 * opens the same enquiry modal as the header CTA, which is decision "one verb
 * for one action" holding rather than a second wording of it.
 */
export const hero: HeroContent = {
  eyebrow: 'TERRA TANGANYIKA',
  heading: { serif: 'Remarkable Safaris' },
  subline: 'Beyond Serengeti and Zanzibar.',
  ctas: [
    { label: 'Explore Tanzania', href: '#explore-tanzania', variant: 'primary' },
    { label: 'Plan my journey', href: '#', variant: 'text-arrow', opensEnquiry: true },
  ],
  image: img.katavi,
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

/**
 * Moment 6: three journeys, on the Nomad card model.
 *
 * **Not `itineraries.slice(0, 3)` any more.** That subset was three of Terra's
 * own extracted six, and the reason it could not survive Phase 6 is that none of
 * them carries a duration — "Family-Friendly Tanzania Safari" says nothing about
 * how long it takes, and duration is the metadata this moment has been specified
 * to have since the rhythm table was written.
 *
 * The three below come from `kanuthadventures.com` (decision Y), whose six
 * products each state a duration in the title, set in the shape
 * `nomad-tanzania.com/safaris/itineraries` uses: the duration reversed out over
 * the photograph, the regions in small caps under the title, one sentence, and
 * **no price**. Decision Z and findings §36.
 *
 * ### Why these three of the six
 *
 * Photography decides it. Every card's picture has to be the place the card
 * names — decision B — and be unused elsewhere on a page with a 14-photograph
 * ceiling:
 *
 * - **Migration** → `image-65.jpg`, a river crossing. Exact.
 * - **Lemosho** → `kilimanjaro-forest.jpg`, a trekking group on the mountain's
 *   forested western approach, which is the Lemosho side. From Terra's own
 *   WordPress export and pinned in `verify-homepage-assets`' archive route; it
 *   has been on disk unreferenced since Phase 4.
 * - **Northern camping** → `elephants-at-tarangire.jpg`, and the itinerary opens
 *   in Tarangire.
 *
 * The southern one — `5 Day Classic Mikumi & Nyerere`, and the best spread of the
 * six — is **blocked on photography, not on merit**: `zebra-at-mikumi.jpg` is
 * Chapter 02's tile, and there is no second Mikumi frame. Recorded as the swap
 * to make when one exists rather than shipped over a photograph of somewhere
 * else.
 *
 * ### The hrefs are approved paths, not invented ones
 *
 * Findings §38. `/mt-trekking/` rather than `/6-days-marangu-route/` for the
 * Lemosho card, because Marangu is a *different route* and pointing one at the
 * other is decision B's mistake in link form.
 */
export const journeys: JourneysContent = {
  eyebrow: 'ITINERARIES',
  heading: { serif: 'Three ways to start' },
  cards: [
    {
      id: 'great-migration',
      duration: '10 Days',
      regions: ['Serengeti', 'Mara River'],
      title: 'The Great Migration',
      /* The one sourced season window on the reference page — its card reads
         `(Jun-Sep 2026)`. It ships inside the sentence, where the source
         supports it, rather than as a metadata line the other two cannot fill. */
      body: 'Timed to the river crossings between June and September, not to the calendar.',
      image: img.migration,
      href: '/great-migration-safari-serengeti-mara-river-crossings/',
    },
    {
      id: 'kilimanjaro-lemosho',
      duration: '9 Days',
      regions: ['Kilimanjaro', 'Lemosho Route'],
      title: 'The long way up',
      body: 'The western approach, and the extra days on it are what get most people to the summit.',
      image: img.kilimanjaroForest,
      href: '/mt-trekking/',
    },
    {
      id: 'northern-camping',
      duration: '7 Days',
      regions: ['Tarangire', 'Serengeti', 'Lake Eyasi'],
      title: 'Under canvas',
      body: 'Camped in the northern parks rather than driven out of them each evening.',
      image: img.elephants,
      href: '/wildlife/',
    },
  ],
  cta: { label: 'All itineraries', href: '/itineraries/', variant: 'text-arrow' },
};

/* -------------------------------------------------------------------------- */
/* § 7 Reviews                                                                */
/* -------------------------------------------------------------------------- */

/**
 * ⚠ **The traveller-proof section is gone, and this is where it was.**
 *
 * Decision C carried the live site's review area verbatim through seven phases:
 * no TripAdvisor integration anywhere on the page, a heading that is a note to
 * self ("Trip Advisor Reviews here"), an eyebrow with two typos ("WHAT THE SAY
 * ABVOUT US"), and one slide of lorem ipsum attributed to "Benson". Decision F
 * draws its line at wording and every defect there was wording, so all three
 * shipped as found while the section was a reproduction of what it replaces.
 *
 * Phase 8 is the pass where the page stops reproducing and starts shipping, and
 * 8A's gate is absolute: *nothing presented as a traveller quotation may ship
 * without an approved source.* The search ran across six approved sources — the
 * three page extractions, the six content modules and the research markdown —
 * and the lorem slide is the only quotation-shaped string on the project. The
 * about page's `25+ Reviews` counter is the nearest genuine artefact, and it is
 * a claim that reviews exist rather than a review. Findings §13.1.
 *
 * So 8A's second branch applies — omit the quote, and do not keep empty
 * scaffolding to preserve the section — and the export went with the component.
 * `ReviewsContent` and `Review` survive in `src/types/content.ts` because
 * `HomePageContent` archives the pre-redesign page and that page had reviews;
 * they are documentation there, not a live contract.
 *
 * ⚠ **Restoring this is not a one-array edit any more, and should not be.** 8A's
 * preferred structure is *one* pull quote with attribution, not a carousel —
 * "no review carousel unless multiple verified testimonials later justify it" —
 * so a verified review arriving tomorrow wants a new component written to that
 * shape, not this one resurrected. Decision AH.
 */


/* ========================================================================== */
/* Phase D — the editorial redesign                                           */
/*                                                                            */
/* This contract originally landed additively. Phase 4 then swapped           */
/* `src/app/page.tsx` over to the new exports and removed superseded ones.     */
/*                                                                            */
/* Three sections are therefore deliberately duplicated rather than edited:   */
/* `trustedAndRecognised` (was `trustStrip`), `experienceGrid` (was           */
/* `experiences`) and `planJourney` (was `planCta`).                          */
/* ========================================================================== */

/*
 * Every photograph this redesign is written against is now on disk and declared
 * in the `img` map above, under the same gate as everything else.
 *
 * For most of Phases 1–3b they were not: six sat in `./pending-assets`, a module
 * that existed only so `verify-phase4.mjs` — which textually scans *this* file
 * and asserts every image literal matches a real file in the Phase 2 manifest —
 * could keep working while the contract still named the photograph each section
 * was written for. Both intake routes ran in Phase 4 and the module is deleted.
 */

/* -------------------------------------------------------------------------- */
/* § 2 The manifesto                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Moment 2. One claim, **eight** examples, one number, one hand-off — against
 * `HOMEPAGE_COPY_BUDGET.manifesto`'s 65, which has never been the constraint
 * here. See "the run is measured in line boxes" below: the budget that decides
 * this moment is pixels.
 *
 * **This replaces six `{place, line, image}` beats that measured 8.06 viewport
 * heights** — 44% of the whole homepage, and six of its twenty-six photographs
 * (findings §15, §16). The six places survive; what went is the idea that each
 * one needed its own screen and its own picture to make its point. Read as a
 * single run they make the argument faster than they made it separately.
 *
 * **Decision L is retired, not merely cheaper.** It removed Kitulo from the
 * homepage entirely because Kitulo has no photograph anywhere in the repo, and
 * the six beats this moment replaced needed one picture each. With a single
 * image for the whole moment there is no line-to-photograph pairing left to get
 * wrong, so naming a place here costs no photography — which is what let Kitulo
 * come back on 2026-09-02, alongside Pangani, from the client's own highlights.
 * Decision B still holds and still has nothing to constrain here: no example
 * claims to be what the photograph shows, and the photograph's own subject
 * (Lake Natron) is named in the run.
 *
 * ## ⚠ The run is measured in line boxes, not in words
 *
 * `verify-manifesto-width` holds this list to **at most two lines at 1241,
 * 1440 and 1800**, and 1241 binds: it is the narrowest viewport that drops the
 * `max-w-[68ch]` measure for the full shared frame, so it renders desktop's
 * treatment in the smallest box that treatment ever gets.
 *
 * Six examples left **437px free on line two at 1241**. Two more written at the
 * register of the other six — `Kitulo a plateau in flower`, `Pangani dhows at
 * the river mouth` — cost about 590px, and set the run on **three lines from
 * 1241 to roughly 1390**: a band that contains 1280 and 1366, two of the most
 * common laptop widths there are. That is not a gate technicality, and it is
 * invisible above about 1400px, which is where it would have been signed off.
 *
 * Three things were priced against that (measured, `price-eight.mjs` in the plan
 * directory, which rewrites this `<ul>` in the rendered page so every candidate
 * meets the real font, frame and wrap rules):
 *
 * - short details alone — `in flower`, `at the river mouth` — clears every width
 *   **except 1241 itself**, by 29px at 1280;
 * - tightening the separator from 12px to 8px a side clears 1241 by 26px and
 *   edits no copy, but thins the rhythm across all seven gaps;
 * - short details **plus Mafia's line** clears 1241 by 56px and 1280 by 91px.
 *
 * The third shipped. `reef the mainland forgot` became `the forgotten reef`
 * because Mafia is **last**: shortening the final example takes length directly
 * off line two, where shortening a middle one only moves the wrap points —
 * measured, tightening `Mahale` instead bought nothing at 1241 and still spent a
 * phrase.
 *
 * **The run is now full.** 56px at 1241 is about six characters. The next
 * example added here is a rewrite of this list, not an append, and the gate will
 * say so.
 *
 * The photograph is `img.natron`, and it is the one place the section makes a
 * visual claim. It shows Lake Natron, its alt text says so, and Lake Natron is
 * one of the eight examples — so the picture illustrates the list rather than
 * standing in for a place it is not. Chosen over `img.kilimanjaro` because a
 * mountain in a 21:9 crop is mostly sky, and over `img.udzungwa` because Beyond
 * the Iconic uses that file forty pixels further down the page.
 */
export const manifesto: ManifestoContent = {
  eyebrow: 'SERENGETI AND ZANZIBAR ARE JUST THE BEGINNING',
  lead: 'Tanzania is beyond.',
  examples: [
    { id: 'kilimanjaro', place: 'Kilimanjaro', detail: 'in snow' },
    { id: 'natron', place: 'Lake Natron', detail: 'pink with flamingos' },
    { id: 'mahale', place: 'Mahale', detail: 'chimpanzees at the shore' },
    { id: 'ruaha', place: 'Ruaha', detail: 'wild and almost empty' },
    { id: 'kitulo', place: 'Kitulo', detail: 'in flower' },
    { id: 'udzungwa', place: 'Udzungwa', detail: 'rainforest into cloud' },
    { id: 'pangani', place: 'Pangani', detail: 'at the river mouth' },
    { id: 'mafia', place: 'Mafia', detail: 'the forgotten reef' },
  ],
  /**
   * ⚠ **Sourced. Do not edit the figure without re-running the check.**
   *
   * `947,300` is Tanzania's **surface area** — land plus inland water — from the
   * World Bank Open Data series `AG.SRF.TOTL.K2`, country `TZA`, which reports
   * exactly 947,300 sq. km for 2020–2023 (`lastupdated` 2026-07-13):
   *
   *     curl -s "https://api.worldbank.org/v2/country/TZA/indicator/AG.SRF.TOTL.K2?format=json"
   *
   * Re-run that and you get the string below, unrounded. Findings §30 records
   * why surface area rather than the 885,800 land-only figure is the right
   * measure for this particular sentence: three of the eight examples above —
   * Natron, Mahale on Lake Tanganyika, and Mafia's reef — are water, and the
   * smaller number would exclude half the evidence the statement closes over.
   *
   * The plan's conditional fallback, `A whole country of stories.`, is therefore
   * **not** used. It stays recorded here as the copy to ship if a future source
   * check ever fails.
   */
  statement: '947,300 km² of stories.',
  kicker: 'Come for the safari. Stay for everything else.',
  image: img.natron,
};

/* -------------------------------------------------------------------------- */
/* § 3 Beyond the Iconic                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Moment 3: the quiet editorial beat after the manifesto — one photograph at
 * 55–65% of the desktop width, a narrow copy column, and one text-arrow action.
 *
 * **Cut from 119 words to 40**, against `HOMEPAGE_COPY_BUDGET.editorialIntro`'s
 * 45. The three-paragraph version said the same thing three times: that most
 * visitors see two places, that those two places are not the country, and that
 * Terra goes past them. The brief's instruction is to use less copy and make the
 * important words bigger, and the paragraph that survived is the one carrying
 * the turn.
 *
 * The old body also enumerated the flamingos, the escarpment and the chimpanzees
 * — which the manifesto now lists directly, one section above. Repeating them
 * here was the redundancy the compression found rather than a casualty of it.
 *
 * **The `no book metaphor` constraint is retired, not violated.** It existed
 * because decision H had dropped "Tanzania. The Whole Book." and an "opening
 * pages" line here would have quietly reinstated it. Decision A restored the
 * concept and the hero now carries it outright, so the constraint has nothing
 * left to protect. The copy still does not reach for the metaphor: the hero says
 * it once, at 72px, and saying it twice on one page would make it a motif rather
 * than a title.
 *
 * `img.udzungwa` stays — 2333×1360, the widest file in the intake, which is what
 * lets it hold 60vw at 1440px and still have retina headroom.
 */
export const beyondTheIconic: MediaTextContent = {
  eyebrow: 'BEYOND THE ICONIC',
  heading: { serif: 'Two places, and then the rest of it' },
  body: [
    'Most visitors see the Serengeti and Zanzibar. Both earn it. Neither is the whole country.',
    'What lies further, quieter and harder to reach is what we were built for.',
  ],
  image: img.udzungwa,
  imageSide: 'left',
  layout: 'editorial',
  /* Resolves to the `destinations` moment's wrapper id in `HomepageEditorial`,
     which is the same anchor the hero's primary CTA uses. Both hand the reader
     to the four chapters; this one is the quiet version of that offer, which is
     why it is `text-arrow` and not a second gold pill. Phase 5 replaces the
     component under the anchor without the anchor moving. */
  cta: { label: 'Explore Tanzania', href: '#explore-tanzania', variant: 'text-arrow' },
};

/* -------------------------------------------------------------------------- */
/* § 4 Destinations — four regions                                            */
/* -------------------------------------------------------------------------- */

/**
 * **The taxonomy question, settled.**
 *
 * The nav plan that shipped in Phase 5 of
 * `.planning/2026-08-27-global-navigation-redesign/` used *circuits*
 * (`/southern-circuit/`, `/western-circuit/`, `/northern-circuit/`) — three of
 * them, and no coast. The brief asked for four *regions* including the coast, so
 * for one pass this file carried a fourth chapter the navigation did not have.
 *
 * **The user removed the coast on 2026-08-31 and asked for it back the same
 * day** — decision V, then decision X. Four chapters: north, south, west and
 * coast.
 *
 * The disagreement decision V closed is therefore open again, and it is closed
 * from the other side instead: `src/content/site.ts` gains the fourth `SAFARIS`
 * child, so the homepage and the menu name the same four places and
 * `/destinations/coast-and-islands/` is a shared-nav path again rather than an
 * unapproved one. That file's own docblock has said "these four hrefs are the
 * ones `home.ts` → `destinations` already links to" over a list of three since
 * the removal; this makes the comment true.
 *
 * Resolved as **regions under a `/destinations/` parent**, which is what the
 * brief's navigation implies and what lets a region page later hold more than a
 * safari circuit does. Routes are declared here and **the pages are deferred** —
 * decision C. Every href below resolves to a known-deferred route, not a 404 the
 * build pretends about.
 *
 * **Chapter numbering is back** (decision A, reversing decision H), and the
 * `name` is now the chapter rather than the region: `The North`, not `Northern
 * Tanzania`. The route keeps the regional slug because that is what the
 * navigation and the deferred pages are keyed on — the tile is a chapter, the
 * page behind it is a region, and `verify-navigation` pins the two together.
 *
 * **`tagline`, `body` and `cta` are gone from every item.** Decision E: chapter
 * descriptions live on the destination pages. What was four paragraphs and four
 * buttons over four photographs is now `CHAPTER 01` / `The North`.
 */
export const destinations: DestinationsContent = {
  eyebrow: 'DESTINATIONS',
  /* ⚠ The number word and the item count are one fact typed twice. The heading
     read `Four Tanzanias` over three tiles for a whole phase after decision V,
     and no gate pairs them — it was caught in a screenshot. Decision X moves it
     back; the pairing is still only enforced by reading. */
  heading: { serif: 'Four Tanzanias, and they are not alike' },
  chapters: [
    {
      id: 'north',
      number: '01',
      name: 'The North',
      image: img.serengeti,
      href: '/destinations/northern-tanzania/',
    },
    {
      id: 'south',
      number: '02',
      name: 'The South',
      image: img.zebra,
      href: '/destinations/southern-tanzania/',
    },
    {
      id: 'west',
      number: '03',
      name: 'The West',
      image: img.lakeTanganyika,
      href: '/destinations/western-tanzania/',
    },
    /* Restored by decision X. `zanzibar-3.jpg` is the file it left on, and
       findings §33 already solved its scrim at 0.85 against the shipped 0.86 —
       the tile comes back needing no re-derivation. */
    {
      id: 'coast',
      number: '04',
      name: 'The Coast',
      image: img.zanzibar,
      href: '/destinations/coast-and-islands/',
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 5 Experiences — six large                                                */
/* -------------------------------------------------------------------------- */

/**
 * Moment 5: three experience stories, replacing the six-item grid that replaced
 * the three numbered cards.
 *
 * `ExperienceGridContent` requires an image per item, which is the type doing
 * the arguing: the brief's objection to the current page is that photography
 * decorates cards instead of carrying sections. Phase 6 keeps that and adds
 * `location`, so a story cannot be a generic claim either.
 *
 * ### ⚠ These are not the three the plan named, and the reason is photographic
 *
 * The plan said Mahale, **Lake Natron** and **Udzungwa**. Both of the last two
 * were spoken for by the time this phase opened:
 * `flamingos-at-lake-natron.jpg` is the manifesto's one photograph and
 * `udzungwa.jpg` is Beyond the Iconic's — one and two moments above this one.
 * Re-using either puts the same picture on screen twice inside about three
 * viewport heights, which is the slideshow reading the whole plan exists to
 * prevent, and spends one of fourteen budget slots twice. Findings §37.
 *
 * The three that ship are **three of the manifesto's own examples**, which
 * turns out to be the better structure rather than a consolation: the manifesto
 * names six places in one inline run, and this moment opens three of them. Each
 * sits on a file that is unused, over 1500px on the long edge, and
 * place-accurate by filename *and* alt text — Mahale from the decision-K intake,
 * Ruaha and Mafia from Terra's own WordPress export.
 *
 * ### ⚠ Mahale's body carries the lake, and the wording is not free
 *
 * The page named Lake Tanganyika three times and never said what it is, and
 * never connected it to the company that is named after it. Both facts land in
 * this one body because this is the only moment that stands on the lake — the
 * gate requires the descriptor in the *same* `[data-home-section]` as the name,
 * so a sentence about depth two moments away would not close it.
 *
 * **"second-deepest on earth", never "deepest".** Baikal is 1,642 m against
 * Tanganyika's ~1,470 m, so the superlative the brief asked for is false.
 * `verify-homepage-credibility` accepts *second-deepest* or *deepest in Africa*
 * and fails the page on the false form, from a pattern carrying a
 * `(?<!second[-\s])` lookbehind precisely so the approved phrasing clears it.
 *
 * **`reached by boat` is what paid for it.** The budget is 20 words and the
 * sentence was 17; namesake plus the depth claim costs five, so four had to go
 * and that clause was the one whose work the rest of the sentence already does —
 * a forested shore whose beach the trek starts from is not somewhere you drove.
 * At 19 words this body has one word of headroom left, so the next edit here is
 * a rewrite rather than an addition.
 *
 * ### No CTA on any story
 *
 * The whole story is the link and `DISCOVER ALL EXPERIENCES` follows the third.
 * Three "Read more" buttons under three photographs is the six-card grid's
 * repetition at half the count, which is not the same thing as removing it.
 */
export const experienceGrid: ExperienceGridContent = {
  eyebrow: 'EXPERIENCES',
  heading: { serif: 'Three that ask more of you' },
  intro:
    'The Serengeti is the easy answer. These take longer to reach and are the reason people come back.',
  items: [
    {
      id: 'mahale',
      location: 'Mahale Mountains',
      title: 'Chimpanzees, on foot',
      body: 'A forested shore on Lake Tanganyika, our namesake and second-deepest on earth; the trek starts where the beach ends.',
      image: img.chimpanzee,
      href: '/experiences/chimpanzee-trekking/',
    },
    {
      id: 'ruaha',
      location: 'Ruaha',
      title: 'Wild, and almost empty',
      body: 'Tanzania\u2019s largest park takes a fraction of the north\u2019s visitors, and the southern parks let you walk.',
      image: img.lionAtRuaha,
      href: '/experiences/walking-safaris/',
    },
    {
      id: 'mafia',
      location: 'Mafia Island',
      title: 'The reef the mainland forgot',
      body: 'Whale sharks from October, a marine park all year, and none of Zanzibar\u2019s crowd.',
      image: img.mafiaDusk,
      href: '/experiences/reef-and-coast/',
    },
  ],
  cta: { label: 'Discover all experiences', href: '/experiences/', variant: 'text-arrow' },
};

/* -------------------------------------------------------------------------- */
/* § 7 Why Terra Tanganyika                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Three reasons, and **no icons** — `ReasonCard` has no icon field on purpose.
 *
 * This section exists so that § 8 does not have to do two jobs. The brief's
 * complaint about the current page is that "why us" and "what we stand for" are
 * fused into one band of icon cards, which makes the responsibility material
 * read as a third sales point. Split, each says one thing.
 */
export const reasons: ReasonsContent = {
  eyebrow: 'WHY TERRA TANGANYIKA',
  heading: { serif: 'Three reasons, and none of them is the price' },
  reasons: [
    {
      id: 'based-here',
      title: 'We are based here',
      body: 'Arusha, not a European sales office. The people who plan the route drive it.',
    },
    {
      id: 'beyond-the-circuit',
      title: 'We go past the circuit',
      body: 'The northern parks are where we start. Half of what we plan is south and west.',
    },
    {
      id: 'built-not-booked',
      title: 'Every journey is built, not booked',
      body: 'No catalogue to pick from. The itinerary starts from where you want to be.',
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 8 Travel With Purpose                                                    */
/* -------------------------------------------------------------------------- */

/**
 * The homepage gateway into Save the Mountains. Renders through `CtaBand`.
 *
 * ## The credibility rules, after decision D-1 (2026-09-03)
 *
 * This band used to carry three of them. **Two were retired and one stands.**
 *
 * - **R1 — retired.** It forbade any funding mechanism: no "portion of every
 *   booking", no percentage, no per-traveller figure, because none had been
 *   established. The band now opens its second paragraph with exactly that
 *   claim. What changed is the evidence, not the standard — R1 was inferred
 *   from Terra's absence in `Kinapa report-Italian Embassy ITA.pptx`, and an
 *   argument from silence in a third party's deck is superseded the moment the
 *   site owner states the commitment directly, which they did.
 * - **R3 — retired.** It required "a project we support" over any claim of
 *   authorship (decision G), on the same evidence and for the same reason. The
 *   copy now says "our project". The partners are still named *before* Terra's
 *   own role, because that register was never only a hedge — it is how the
 *   user's own nomad reference reads throughout, and it is worth keeping on its
 *   own merits.
 * - **R2 — stands, and matters more than it did.** Nothing here describes
 *   KINAPA's conservation practice as Terra's. Claiming to fund and co-own the
 *   project is not licence to claim its fieldwork: the watershed protection and
 *   the community work are what the project does, not what Terra does. Note the
 *   verbs in the second paragraph are the *project's* — `protect`, `sustain`,
 *   `keep` — governed by "supports", not by "we".
 *
 * ⚠ **Do not restore R1 or R3 by re-reading the deck.** The deck has not
 * changed and still does not mention Terra. That fact no longer decides these
 * sentences. `verify-homepage-contract.mjs` pins the current wording and carries
 * the same warning.
 *
 * ⚠ **Photograph.** The brief asks for "one large full-width Kilimanjaro or
 * community photograph — explicitly not three icon cards". Community and impact
 * photography commissioned *for this project* is still **zero** (findings §3,
 * §37, §48).
 *
 * Phase 7 moves this from `img.kilimanjaro` to `img.kilimanjaroAscent`, and the
 * swap answers half of that. `kilimanjaro.jpg` is a summit cone against open
 * sky: the mountain with nobody on it, under a heading about the people who live
 * around it. The ascent frame is porters and trekkers on the high moorland with
 * the Kibo cone ahead — still Terra's archive rather than commissioned community
 * photography, but it is at least a photograph of people on the mountain the
 * copy is about.
 *
 * The swap should still be revisited the moment community and impact photography
 * exists. What it removes is the weaker version of the problem, not the problem.
 */
export const travelWithPurpose: MediaTextContent = {
  eyebrow: 'TRAVEL WITH PURPOSE',
  heading: { serif: 'Save the Mountains.', script: 'Preserve the Stories.', lineBreak: true },
  /**
   * ## Superseded by decision D-2 (2026-09-03) — kept because it is the argument
   *
   * Everything below prices this copy in **scrim**: how much of the photograph
   * the overlay has to darken in order to carry it. Under that treatment the
   * block went 103 words → 46 → 25, and the last compression was forced by a
   * measurement nobody could argue with — see the 390px paragraph.
   *
   * D-2 changes the *treatment* instead of the copy. The block now sits in a
   * contained panel over the photograph rather than under a gradient anchored to
   * itself, so **contrast stops depending on how much frame the copy crosses**
   * and length stops being a scrim budget. The user's full copy ships verbatim
   * at 56 words — 2.24× what the gradient could carry, and 8 rendered body
   * lines at every desktop width against the 2–3 the old budget asked for.
   *
   * The history stays because it is the reason D-2 is right rather than a relic.
   * The conclusion the 390px measurement reached, in as many words, was *"the
   * copy was the constraint, not the gradient"*, and D-2 is what removes the
   * constraint. Anyone tempted to put the gradient back should first read what
   * it cost.
   *
   * ---- the compression argument this replaced ----
   *
   * **Three paragraphs became two sentences**, and the cut is a contrast
   * decision as much as an editorial one.
   *
   * The moment is now a full-viewport photograph and every word of it sits over
   * that photograph at `verify-contrast`'s 9.22 `read-over-photo` floor. Copy
   * over a picture is paid for in scrim: each extra line is another band of the
   * frame the overlay has to darken, and the frame's subject — the trekkers — is
   * in the half the copy sits over. 103 words down to 46 is what makes a 38%
   * band possible instead of a flat wash. Findings §41.
   *
   * **R1, R2 and R3 all survive the compression, and they are what shaped it.**
   * `our ambition` is R1's wording — the alternative to a funding claim nothing
   * evidences. `a project we support`, `with CAI Bergamo and TANAPA/KINAPA` is
   * R3: the deck is KINAPA's, addressed to the Italian Embassy, and Terra
   * appears nowhere in its 54 slides. `verify-homepage-contract` holds all
   * three, including the absence of "what we have done".
   *
   * What went: the 1,100–1,700m coffee-and-banana belt, the UNESCO wording, and
   * "We are not its authors. We are the reason a traveller hears about it." The
   * first two are detail the deep page carries; the third is the honest version
   * of R3 and it is now carried by the framing rather than said out loud, which
   * is the same sentence a reader takes from "a project we support".
   *
   * ## 46 words became 25 — decision D-9, and it is a contrast decision twice
   *
   * The earlier cut priced copy in **lines the scrim has to pay for**, and Phase
   * 6 measured what it had actually bought. Two paragraphs render **five lines at
   * every desktop width and seven at 390**, against 6B's *"approximately 2–3
   * short lines"*, and the item cannot be met by widening the measure:
   * `max-w-[46ch]` already resolves to 552px inside a 593px column, so three
   * lines at 1440 needs roughly 24 words and not a wider box.
   *
   * ⚠ **It was also the cap on the phone photograph.** At 390 the block is
   * **509px of ink in an 844px frame** — 60% of the screen — so the scrim
   * serving it removed 70% of the frame's light and left 3 of 24 bands untouched,
   * against 0% darkening in the top third at both desktop widths. Re-anchoring
   * the gradient to the block (findings §11.6) fixed 768, 1440 and 1800 and could
   * not fix 390, because no gradient carries that much ink at 0.83 and leaves the
   * mountain alone. **The copy was the constraint, not the gradient.**
   *
   * **All three credibility rules survive the second compression too, and they
   * shaped it again.** `Our ambition` is R1; `a project we support` and
   * `with CAI Bergamo and TANAPA/KINAPA` are R3, partners still named before
   * Terra's own role. `verify-homepage-contract` pins both substrings.
   *
   * What went this time: `for the region`, `World Heritage site`, and the
   * possessive in `the mountain's future`. The first two are the deep page's to
   * carry — the same argument that moved the altitude belt — and the third is a
   * pronoun standing where a noun was. What did **not** go is the evidence
   * sentence itself: `a water tower under pressure` is the bound that makes the
   * ambition after it a response to something, and 6B asks for
   * *"short evidence-bounded copy"* rather than for short copy.
   *
   * ⚠ The wording of R1's sentence is no longer verbatim what was specified.
   * That was priced as part of D-9 and accepted; the register and both gate
   * substrings are unchanged.
   *
   * ---- end of the superseded argument ----
   *
   * ⚠ That last line is history and is now false twice over: D-1 retired R1 and
   * R3, and D-2 retired the word budget. The gate substrings changed with it —
   * `verify-homepage-contract.mjs` pins `portion of every booking` and
   * `our project` where it used to forbid the first and require the second.
   */
  body: [
    'Kilimanjaro is a water tower under pressure. Its forests feed the rivers, the rivers feed the farms — and its glaciers are retreating.',
    'A portion of every booking supports Save the Mountains and Their Cultural Heritages, our project with CAI Bergamo and TANAPA/KINAPA to protect the watershed, sustain coffee-farming communities, and keep the mountain’s cultures thriving.',
  ],
  image: img.kilimanjaroAscent,
  /* `imageSide` and `layout` left with the split band. `CtaBand` has never read
     either — it paints the photograph *behind* the copy — and the shape this
     moment renders as is now a variant the composition root passes, beside
     `focalY`, for the reason `SectionGround` is a prop: which treatment a moment
     takes is a property of its place in the sequence, not of its copy. */
  /* `text-arrow`, not the gold pill it was. Gold is one call to action per
     moment and this moment's is a route to a page most of a reader's session
     will not need — decision O's argument for the close, one moment earlier. A
     filled pill would also put the accent back on the one ground the palette
     work took it off. */
  cta: {
    label: 'Discover Save the Mountains',
    href: '/travel-with-purpose/save-the-mountains/',
    variant: 'text-arrow',
  },
};

/* -------------------------------------------------------------------------- */
/* § 10 Trusted & Recognised                                                  */
/* -------------------------------------------------------------------------- */

/**
 * The same three logos as `trustStrip`, under a heading that fits where they
 * now sit.
 *
 * **This section moving is the single highest-value, lowest-cost change in the
 * brief.** The strip used to sit directly under the hero, so the first thing the
 * page did after its photograph was show three accreditation marks. Moved down
 * it does the job it is actually for: corroborating what a traveller has just
 * read. The logos and their alt text are unchanged — only the heading and the
 * position moved.
 *
 * ⚠ **What it corroborates changed in Phase 8.** It was written to stand under
 * the reviews; the reviews are gone (decision AH) and it now follows the
 * cinematic Travel With Purpose screen directly. The heading still fits, because
 * "Trusted & Recognised" was never a claim *about the reviews* — it is a claim
 * about Terra, and the page above it is now the whole of what it answers to.
 */
export const trustedAndRecognised: TrustStripContent = {
  heading: { serif: 'Trusted & Recognised' },
  logos: [img.tanapa, img.tato, img.ttb],
};

/* -------------------------------------------------------------------------- */
/* § 11 Plan My Journey                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The closing band. Replaces `planCta`, whose CTA reads "Plan Your Safari" and
 * whose label the brief renames to match the header's new gold CTA — one verb
 * for one action, in both places on the page.
 *
 * ## Phase 8 took the plan's approved supporting copy, and it is shorter
 *
 * The shipped line was *"No catalogue, no packages, no fixed departures. Tell us
 * roughly when, roughly how long, and what you would rather not miss — we will
 * come back with a route."* — 29 words, and it is the one thing in the close
 * that 8C's gate rules out. That gate is *"it must not feel like another
 * advertisement"*, and three negations about how the company is not like other
 * companies is a **positioning claim**: true, well put, and pointed at a
 * competitor rather than at the reader. The approved copy is an invitation
 * instead, and 24 words rather than 29.
 *
 * ⚠ **It opens on the Serengeti, which the page has spent two moments setting
 * aside**, and that is deliberate rather than an oversight. The hero says
 * "Beyond Serengeti and Zanzibar" and the manifesto's eyebrow says "Serengeti
 * and Zanzibar are just the beginning" — *the beginning*, not the wrong answer.
 * A close that offered every place except the famous one would be arguing with
 * the reader at the moment it asks them to write in; naming the Serengeti first
 * and then two places the manifesto actually made its case with — Kilimanjaro is
 * its first example, and Mahale sits on Lake Tanganyika — reopens what the page
 * set aside and hands the choice back. That is what "tell us where you want to
 * wake up" is asking.
 *
 * The three questions are also the page's only second-person plural of place,
 * which is why they are questions and not a list.
 */
export const planJourney: MediaTextContent = {
  heading: { serif: 'Tell us where you want to wake up' },
  body: [
    'On the Serengeti plains? Beneath Kilimanjaro? Beside Lake Tanganyika? Tell us what draws you to Tanzania and we will shape the journey around it.',
  ],
  cta: { label: 'PLAN MY JOURNEY', href: '#', variant: 'primary', opensEnquiry: true },
};
