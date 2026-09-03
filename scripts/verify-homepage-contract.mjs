#!/usr/bin/env node
/**
 * Phase 4 content-contract gate — the editorial contract, read off the module
 * rather than off the page.
 *
 * Everything here is a property of `src/content/home.ts` alone, which is what
 * makes it worth having next to the browser gates: it stays true whether or not
 * a component renders correctly, and it fails on a content edit that no visual
 * check would catch — a seventh manifesto line, a script run creeping back onto
 * a section heading, a funding claim appearing in the purpose copy.
 *
 * The header said "independent of the held image files" while decision K kept
 * four photographs out of the build. That is no longer a constraint: both intake
 * routes ran in Phase 4 and every image the contract names is on disk.
 */
import { readFileSync } from 'node:fs';
import { loadContentModule } from './lib/load-content.mjs';

const home = await loadContentModule('home');
const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/**
 * The hero, pinned to the copy that is **approved and shipping**.
 *
 * ## This assertion has now been wrong in both directions, which is the point
 *
 * It first pinned `Terra Tanganyika` / `Beyond Serengeti and Zanzibar`, and
 * decision A of the editorial refinement superseded that with `Tanzania. The
 * Whole Book.` — so the check failed on Phase 3 *succeeding*, and it was
 * rewritten to pin the Whole Book line instead.
 *
 * ⚠ **The hero was then reverted to `Remarkable Safaris`, and this gate did not
 * move with it.** Phase 5 recorded it green at 20 checks; Phase 6 found it at
 * 19, with a build taken *before any Phase 6 edit* already carrying `Remarkable
 * Safaris` in `out/index.html`. Phase 6 left it alone, correctly — it is a copy
 * decision, not a visual-polish one, and Phase 6's whole diff was two components
 * that cannot reach `home.hero`.
 *
 * Phase 7 of the Final Premium Polish plan settles it, and settles it **in the
 * hero's favour**. Its guardrail freezes the current hero as approved — eyebrow,
 * headline, supporting line, photograph, crop and both actions — and says so
 * explicitly: *"If a verification gate still expects `Tanzania. The Whole Book.`,
 * update that gate to the intentional approved hero copy rather than changing
 * the hero implementation."* So the gate moves.
 *
 * ## What is still asserted, and why it is not just a string swap
 *
 * Pinning the shipping string alone would make this check tautological — it
 * would pass whatever the module said on the day it was edited. Three properties
 * survive from the earlier versions, and they are the ones that catch drift:
 *
 *   1. **The eyebrow is unchanged** across all three revisions of this check, so
 *      it is asserted as itself rather than as part of a pair.
 *   2. **`tagline` is gone rather than dormant.** A superseded field left in the
 *      contract is a field the copy can drift back into, which is how the first
 *      version of this check came to be pinning dead copy.
 *   3. **The Whole Book line is absent from the hero**, asserted directly. The
 *      revert is a decision, and a decision that is only recorded as "the string
 *      is currently X" is not recorded at all — this fails if the line comes
 *      back without the guardrail being revisited.
 */
check(
  'hero carries the approved Remarkable Safaris line, with no superseded field',
  home.hero?.eyebrow === 'TERRA TANGANYIKA' &&
    home.hero?.heading?.serif === 'Remarkable Safaris' &&
    home.hero?.subline === 'Beyond Serengeti and Zanzibar.' &&
    home.hero?.tagline === undefined &&
    !/Whole Book/i.test(JSON.stringify(home.hero)),
  `${home.hero?.eyebrow} / ${home.hero?.heading?.serif} / ${home.hero?.subline}` +
    (home.hero?.tagline === undefined ? '' : ` · tagline still present: "${home.hero.tagline}"`),
);

/**
 * The cinematic mode is "one dominant idea", and the two budgets that hold it
 * are countable: one photograph, and no more than two calls to action. The CTA
 * count is also a type rule — `HeroContent.ctas` is a two-tuple — but the type
 * cannot say which variants they are, and "the sole gold primary plus a
 * text-arrow secondary" is the part the palette work depends on.
 */
check(
  'hero is one photograph and exactly two CTAs, gold primary then text-arrow',
  Boolean(home.hero?.image?.src) &&
    Array.isArray(home.hero?.ctas) &&
    home.hero.ctas.length === 2 &&
    home.hero.ctas[0]?.variant === 'primary' &&
    home.hero.ctas[1]?.variant === 'text-arrow',
  `${home.hero?.image?.src ?? 'no image'} · ` +
    (home.hero?.ctas ?? []).map((c) => `${c.label} (${c.variant})`).join(' + '),
);

/**
 * ⚠ **This used to assert `journeys` was `itineraries.slice(0, 3)`.** Phase 6
 * ended that relationship: the extracted six carry no duration, and duration is
 * the metadata the moment has been specified to have since the rhythm table was
 * written. The three now come from `kanuthadventures.com` (decision Y) in the
 * `nomad-tanzania.com` card shape, and `JourneyCard` is a different type from
 * `ItineraryCard` rather than a subset of one.
 *
 * So what is asserted changes with it. The old check pinned *provenance*; these
 * pin the **shape that provenance was serving** — every card states how long it
 * is and where it goes, which is what let the sentence get short enough to sit
 * under a photograph.
 */
check(
  'journeys are three cards, each with a duration and at least one region',
  home.journeys?.cards?.length === 3 &&
    home.journeys.cards.every(
      (card) =>
        /^\d+\s+Days?$/i.test(card.duration ?? '') &&
        Array.isArray(card.regions) &&
        card.regions.length >= 1 &&
        card.image?.src &&
        typeof card.href === 'string' &&
        card.href.startsWith('/') &&
        card.href.endsWith('/'),
    ),
  home.journeys
    ? home.journeys.cards.map((card) => `${card.duration} ${card.regions?.join('/')}`).join(', ')
    : 'missing export',
);
/**
 * **Decision Z, asserted in the content layer as well as the rendered one.**
 *
 * `verify-homepage-journey` fails on a currency symbol in the rendered moment,
 * which catches a price that reaches the page. This catches one that reaches the
 * *content file* — in a title, a body, or a field somebody adds — and it is
 * worth having twice because the two fail at different times: this one fails
 * without a browser, the moment the string is typed.
 */
check(
  'no journey carries a price, in any field',
  !/[$€£]|\bUSD\b|\bprice\b/i.test(JSON.stringify(home.journeys ?? {})),
  JSON.stringify(home.journeys ?? {}).match(/[$€£]|\bUSD\b|\bprice\b/i)?.[0] ?? 'no currency found',
);
check(
  'journeys exposes one text-arrow route to all itineraries',
  /all itineraries/i.test(home.journeys?.cta?.label ?? '') &&
    home.journeys?.cta?.href === '/itineraries/' &&
    home.journeys?.cta?.variant === 'text-arrow',
  JSON.stringify(home.journeys?.cta ?? null),
);

/* `manifesto` left this list in Phase 4: `ManifestoContent` no longer has a
   `heading` at all, so `home.manifesto?.heading?.script` is permanently
   undefined and the entry could only ever pass. A check that cannot fail reads
   as coverage it does not provide. */
const plainHeadings = [
  'beyondTheIconic',
  'destinations',
  'experienceGrid',
  'journeys',
  'reasons',
  'trustedAndRecognised',
  'planJourney',
];
const stillScripted = plainHeadings.filter((name) => home[name]?.heading?.script);
check(
  'Sacramento is removed from routine editorial section headings',
  stillScripted.length === 0,
  stillScripted.join(', ') || 'all plain',
);
check(
  'Travel With Purpose keeps the one editorial script accent',
  home.travelWithPurpose?.heading?.script === 'Preserve the Stories.',
);

/* Phase 4 replaced the six `{place, line, image}` beats with unillustrated
   examples and one photograph for the whole moment. `place` is still asserted
   for every example — it is the field a later gate pairs against a destination
   — but `image` is now a property of the section rather than of a line, so the
   check moved with it. The chapter-language exclusion stays: decision A puts
   CHAPTER 01–04 on the destinations gallery, and the manifesto is not it.

   ⚠ **Six became eight on 2026-09-02** — Kitulo and Pangani, from the client's
   highlights, which decision L had kept off the page for want of photography
   until this moment stopped needing one picture per line. The count stays an
   *exact* assertion rather than a floor: what it is protecting is that a place
   arrives here by an edit somebody argued for, and `>= 6` would let a ninth
   append itself silently. The real ceiling is not this number anyway — it is
   `verify-manifesto-width`, which holds the rendered run to two lines and has
   about six characters of slack left at 1241px. */
check(
  'manifesto has eight named examples, one photograph, and no chapter numbers',
  home.manifesto?.examples?.length === 8 &&
    home.manifesto.examples.every((example) => example.place && example.detail) &&
    Boolean(home.manifesto.image?.src) &&
    !Object.hasOwn(home.manifesto, 'lines') &&
    !/chapter/i.test(JSON.stringify(home.manifesto)),
);
/* ⚠ The largest factual claim on the page. Findings §30 sources it to the World
   Bank surface-area series for Tanzania (`AG.SRF.TOTL.K2` = 947,300 sq. km).
   Pinned here so an edit to the figure fails the contract rather than shipping
   an unsourced number at 44px. The plan's approved fallback if the source ever
   stops supporting it is `A whole country of stories.` */
check(
  'the manifesto statement carries the sourced figure and the approved kicker',
  home.manifesto?.statement === '947,300 km² of stories.' &&
    home.manifesto?.kicker === 'Come for the safari. Stay for everything else.',
  `${home.manifesto?.statement ?? 'missing'} / ${home.manifesto?.kicker ?? 'missing'}`,
);
/* ⚠ **The inverse of what this asserted before Phase 5.** It read "four plain
   regions with no chapter field", which was decision H holding the dropped
   "Whole Book" concept out of the data by refusing it a field to live in.
   Decision A restored the book, so `number` is now required — and the fields
   that went the other way are asserted absent for the same reason the old check
   existed: decision E puts chapter descriptions on the destination pages, and a
   `tagline` or `body` surviving unrendered in the content file is how it comes
   back the next time someone writes a component against the type. */
/* Three since 2026-08-31 — decision V removed the coast, which also settled the
   disagreement `verify-navigation` reports between this file and `site.ts`:
   the menu ships three circuits and never had a coast. */
check(
  'destinations are four numbered chapters with no card copy',
  home.destinations?.chapters?.length === 4 &&
    home.destinations.chapters.every(
      (chapter, index) =>
        chapter.number === String(index + 1).padStart(2, '0') &&
        chapter.name &&
        chapter.image?.src &&
        typeof chapter.href === 'string' &&
        chapter.href.startsWith('/') &&
        chapter.href.endsWith('/') &&
        !Object.hasOwn(chapter, 'tagline') &&
        !Object.hasOwn(chapter, 'body') &&
        !Object.hasOwn(chapter, 'cta'),
    ) &&
    !Object.hasOwn(home.destinations, 'intro'),
  home.destinations?.chapters
    ? home.destinations.chapters.map((c) => `${c.number} ${c.name}`).join(', ')
    : 'missing chapters',
);
/**
 * **Three, not six, and each one places itself.** `location` is required by the
 * type; it is asserted here as well because a required string can be `''` and an
 * experience story with no place is the generic claim decision B exists to stop.
 *
 * `cta` is asserted *absent*. Phase 5 removed `tagline`, `body` and `cta` from
 * `ChapterTile` and this is the same removal for the same reason: three buttons
 * under three photographs is the six-card grid's repetition at half the count.
 */
check(
  'experiences are three placed photographic stories with no per-item CTA',
  home.experienceGrid?.items?.length === 3 &&
    home.experienceGrid.items.every(
      (item) =>
        item.image?.src &&
        typeof item.location === 'string' &&
        item.location.trim().length > 0 &&
        !Object.hasOwn(item, 'cta'),
    ),
  home.experienceGrid?.items
    ? home.experienceGrid.items.map((item) => `${item.location}: ${item.title}`).join(', ')
    : 'missing items',
);
check(
  'the experience sequence exposes one text-arrow route to the full set',
  home.experienceGrid?.cta?.variant === 'text-arrow' &&
    /experiences/i.test(home.experienceGrid?.cta?.label ?? ''),
  JSON.stringify(home.experienceGrid?.cta ?? null),
);
check('Why Terra contains exactly three icon-free reasons', home.reasons?.reasons?.length === 3);

const purposeCopy = home.travelWithPurpose?.body?.join(' ') ?? '';
/**
 * **Decision D-1 inverted this check on 2026-09-03.** It used to require
 * `our ambition` and `a project we support`, and to *forbid* `portion of every`.
 * It now pins the opposite, and the reason is a change of evidence rather than a
 * change of mind.
 *
 * The old rules — R1 "no funding mechanism is claimed", R3 "support, not
 * authorship" — were written when the only source in hand was
 * `Kinapa report-Italian Embassy ITA.pptx`: 54 slides, KINAPA's own deck,
 * addressed to the Italian Embassy, in which Terra appears nowhere. Absence of
 * Terra in someone else's deck is weak evidence about Terra, and hedging was the
 * right response to it. It is not evidence at all once the site owner states the
 * commitment directly, which they did before this plan was written.
 *
 * ⚠ **So do not restore the hedge from the deck.** The deck has not changed and
 * still does not mention Terra; that fact no longer decides this sentence.
 *
 * **R2 is untouched and still enforced**, here and in `measure-purpose.mjs`:
 * nothing may describe KINAPA's conservation practice as Terra's own. D-1
 * settles who funds the project and who owns it, not who does the fieldwork.
 */
check(
  'Travel With Purpose states the booking contribution and the partnership',
  /portion of every booking/i.test(purposeCopy) &&
    /our project/i.test(purposeCopy) &&
    /CAI Bergamo/.test(purposeCopy) &&
    /TANAPA|KINAPA/.test(purposeCopy) &&
    !/what we have done/i.test(purposeCopy),
  purposeCopy || 'no purpose copy',
);
/**
 * **Phase 7's photograph swap, and the CTA that came with it.**
 *
 * `kilimanjaro.jpg` is a summit cone against open sky — a mountain with nobody
 * on it, under a heading about the people around it. `kilimanjaro-ascent.jpg` is
 * trekkers on the saddle, which is the subject the copy names. The file was on
 * disk and pinned in `verify-homepage-assets`' `ARCHIVE` since Phase 4, waiting
 * for this moment.
 *
 * The variant is asserted beside it because the two are one decision: the moment
 * is the page's only dark screen, and gold is one call to action per moment.
 * `text-arrow` inherits `currentColor`, so on this ground it is white — the
 * accent is not reintroduced on the one surface the palette work removed it from.
 */
check(
  'Travel With Purpose is the ascent photograph with a text-arrow action',
  home.travelWithPurpose?.image?.src === '/assets/kilimanjaro-ascent.jpg' &&
    home.travelWithPurpose?.cta?.variant === 'text-arrow',
  `${home.travelWithPurpose?.image?.src ?? 'no image'} · ${
    home.travelWithPurpose?.cta?.variant ?? 'no cta'
  }`,
);
/**
 * The closing sequence adds no photographs, asserted in the content layer.
 *
 * `verify-homepage-journey` counts the rendered ones, which is the check that
 * matters for the page. This one fails without a browser and one step earlier:
 * the field a photograph would have to arrive through is gone from the type, and
 * a re-added `images` array would fail here the moment it is typed rather than
 * when someone renders it.
 */
check(
  'the closing sequence declares no photographs',
  !Object.hasOwn(home.reviews ?? {}, 'images') &&
    !home.planJourney?.image &&
    !Object.hasOwn(home.trustedAndRecognised ?? {}, 'images'),
  [
    Object.hasOwn(home.reviews ?? {}, 'images') ? 'reviews.images' : '',
    home.planJourney?.image ? 'planJourney.image' : '',
  ].filter(Boolean).join(', ') || 'none declared',
);

/**
 * The superseded exports are **deleted**, not left beside their replacements.
 *
 * Phase 1 wrote the editorial contract additively so the old page kept rendering
 * and its gates kept passing while the new sections were built. That was the
 * right way to stage it and the wrong thing to leave behind: two exports for one
 * section is how a page ends up rendering the one nobody meant. The switch was
 * always going to carry the deletion, and this is what proves it happened.
 */
{
  const src = readFileSync('src/content/home.ts', 'utf8');
  const superseded = ['trustStrip', 'welcome', 'experiences', 'signature', 'planCta'];
  const survivors = superseded.filter((name) =>
    new RegExp(`export const ${name}\\b`).test(src),
  );
  check(
    'the five superseded homepage exports are deleted from home.ts',
    survivors.length === 0,
    survivors.join(', ') || 'all replaced',
  );
  check(
    'home.ts no longer imports the retired pending-assets module',
    !/pending-assets['"]/.test(src),
  );
}

/** The newsletter leaves the homepage contract and composition entirely. */
{
  const src = readFileSync('src/components/HomepageEditorial.tsx', 'utf8');
  check(
    'the homepage contract and composition no longer carry a newsletter',
    !/newsletter/i.test(src),
    src.match(/.*newsletter.*/i)?.[0]?.trim() ?? 'removed',
  );
  check(
    'the closing moments render their warm-ground variants',
    /variant="cinematic"/.test(src) &&
      /variant="close"/.test(src),
    ['cinematic', 'close']
      .filter((v) => !new RegExp(`variant="${v}"`).test(src))
      .join(', ') || 'both wired',
  );
}

const failures = results.filter((result) => !result.pass);
console.log(
  `\nHOMEPAGE CONTRACT GATE: ${failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`}`,
);
if (failures.length) process.exitCode = 1;
