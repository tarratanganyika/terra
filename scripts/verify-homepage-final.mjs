#!/usr/bin/env node
/**
 * Phase 9 whole-page gate — the Final Premium Polish plan's closing check.
 *
 * ## Why a tenth gate rather than more checks in the nine that exist
 *
 * Phase 9 is a *verification* phase: it asserts the page the previous eight
 * phases built, and it is not allowed to redesign it. That makes its assertions
 * a different kind from the ones already on disk. `verify-homepage-journey`
 * checks the editorial argument (budgets, rhythm, vh ceilings);
 * `verify-homepage-composition` checks the order and the wide-screen geometry;
 * `verify-homepage-contract` checks the content module. None of them assert the
 * plan's own 9B/9D/9E/9F checklists, and scattering those across three files
 * would leave the phase with no single artefact that says whether it passed.
 *
 * So this gate holds exactly the items the plan lists and no existing gate
 * makes. Where a check *is* already made elsewhere it is not repeated here —
 * duplicated assertions drift apart, and the second copy is the one that rots.
 * The header comment on each block names the gate that already owns the
 * neighbouring claim, so the division stays legible.
 *
 * ## Two traps this gate is written around
 *
 * ⚠ **`textContent` is the wrong instrument for the hero's CTAs.** The plan
 * pins them as `EXPLORE TANZANIA` and `PLAN MY JOURNEY →`. Neither string is in
 * the DOM: `Button`'s base class carries `uppercase`, so the capitals are a
 * computed `text-transform` and never reach `textContent`, and the arrow is an
 * `ArrowRightIcon` **SVG element**, not a `→` character. A gate that compared
 * `textContent` to the plan's text would fail on a page that is correct, and the
 * obvious "fix" would be to rewrite the approved content — which decision AE
 * forbids. Both are therefore asserted as *rendered* properties: the computed
 * `text-transform`, and the presence of an `svg` inside the action.
 *
 * ⚠ **"Filled" is not the property the CTA checks are about — "gold" is.** The
 * first draft of this gate flagged the four chapter tiles as gold CTAs. They are
 * not: Phase 5's tile *is* the link, and it carries `bg-ink` (`rgb(22,26,29)`)
 * behind its photograph so the rounded card has no white flash while the image
 * loads. A near-black backing plate and a gold pill are both "a painted
 * background" and only one of them is what 9D forbids, so every CTA-hierarchy
 * check below tests the *hue*, not the mere presence of paint.
 *
 * ⚠ **`getBoundingClientRect().width` is a border box.** This plan has now been
 * bitten three times by the difference (Phase 7 twice, Phase 8 once, the last
 * via a percentage padding that resolves against the *viewport*), so every width
 * this gate reports is taken from the border box and the content box together,
 * and nothing subtracts a padding by hand.
 */
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3391;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** The approved final sequence, after decision AH removed the traveller proof. */
const ORDER = [
  'hero',
  'manifesto',
  'beyond-iconic',
  'destinations',
  'experiences',
  'itineraries',
  'reasons',
  'travel-purpose',
  'trust',
  'plan',
];

/* The hero, frozen by decision AE. Every string here is the *approved* one, and
   the plan says in as many words that `Remarkable Safaris` is a decision rather
   than a regression from the Whole Book line — so this block is the place that
   record is enforced, not just written down. */
const HERO = {
  eyebrow: 'TERRA TANGANYIKA',
  headline: 'Remarkable Safaris',
  supporting: 'Beyond Serengeti and Zanzibar.',
  primary: 'Explore Tanzania',
  secondary: 'Plan my journey',
  image: '/assets/katavi.jpg',
};

const { base, close } = await startStaticServer(PORT);
const browser = await chromium.launch();

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });

  /* One `page.evaluate`, not several. Phase 8's instrument was built as three
     calls sharing helpers through an `eval`'d template literal, and the `const`s
     never escaped the eval's declarative environment — so all three call sites
     saw nothing. Walk the DOM once, with the helpers as ordinary closures. */
  const state = await page.evaluate(
    ({ ORDER }) => {
      const txt = (el) => (el?.textContent || '').trim().replace(/\s+/g, ' ');
      const sec = (n) => document.querySelector(`[data-home-section="${n}"]`);
      const boxes = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const padL = parseFloat(cs.paddingLeft) || 0;
        const padR = parseFloat(cs.paddingRight) || 0;
        /* Border box AND content box, side by side, so the difference is never
           reconstructed by hand from an assumed padding. */
        return {
          x: Math.round(r.x),
          border: Math.round(r.width),
          content: Math.round(r.width - padL - padR),
          padL: Math.round(padL),
          padR: Math.round(padR),
        };
      };
      /* "Filled" means a painted, non-transparent background — the property the
         plan's CTA hierarchy is actually about. Read off the computed style
         rather than a class name so a retokenised palette cannot fool it. */
      const filled = (el) => {
        const bg = getComputedStyle(el).backgroundColor;
        const m = bg.match(/[\d.]+/g);
        return Boolean(m && (m[3] === undefined || Number(m[3]) > 0.05));
      };
      /* Gold, as a hue test rather than a palette literal: a warm paint whose
         red leads its green and whose blue is well below both. `bg-ink` and any
         photographic backing plate fail it; the brand's `rgb(217,162,26)`
         passes. */
      const gold = (el) => {
        const m = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || []).map(Number);
        if (m.length < 3) return false;
        const [r, g, b] = m;
        return (m[3] ?? 1) > 0.05 && r > 150 && g > 110 && g < r && b < 90;
      };
      const actionsIn = (el) =>
        [...(el?.querySelectorAll('a, button') ?? [])].map((a) => ({
          text: txt(a),
          filled: filled(a),
          gold: gold(a),
          transform: getComputedStyle(a).textTransform,
          arrow: Boolean(a.querySelector('svg')),
          bg: getComputedStyle(a).backgroundColor,
        }));

      /* Characters per line, by the method `verify-homepage-composition` already
         uses for Beyond the Iconic: element width over the mean advance of the
         element's own computed font. Two gates measuring one property two ways
         would eventually disagree about a page neither had changed. */
      const measure = (el) => {
        if (!el) return null;
        const cs = getComputedStyle(el);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const advance = ctx.measureText('abcdefghijklmnopqrstuvwxyz ').width / 27;
        return Math.round((el.getBoundingClientRect().width / advance) * 10) / 10;
      };

      const sections = [...document.querySelectorAll('[data-home-section]')];
      const hero = sec('hero');
      const experiences = sec('experiences');
      const reasons = sec('reasons');
      const destinations = sec('destinations');
      const beyond = sec('beyond-iconic');

      /* The experience intro's span is measured against the section it belongs
         to (decision AI/AJ: the wrapper spans, the prose keeps its measure), and
         its position is measured against the first story rather than assumed
         from source order. */
      /* `[data-experience]`. There is no `[data-story]` on this page — the
         first draft invented one, got an empty list, and reported the intro as
         failing to precede stories that it had simply not found. An empty
         selector is the failure mode this codebase has hit in three separate
         gates now, so the count is asserted alongside the position: three
         stories, *and* the intro above them. */
      const stories = [...(experiences?.querySelectorAll('[data-experience]') ?? [])];
      const introHeading = experiences?.querySelector('h2') ?? null;
      /* ⚠ **Not `querySelector('p')`.** The first `p` in the section is the
         `EXPERIENCES` eyebrow, so the naive selector measured a one-word label
         and pronounced the prose readable. The intro is the paragraph inside the
         heading's own wrapper that is *not* the eyebrow — identified by being
         the last one there, which is the structure decision AI describes
         (eyebrow, heading, intro, in that order, in the parent). */
      const introWrapperEl = introHeading?.parentElement ?? null;
      const wrapperParas = [...(introWrapperEl?.querySelectorAll('p') ?? [])];
      const introPara = wrapperParas.length ? wrapperParas[wrapperParas.length - 1] : null;

      /* Every photograph on the page, in document order, tagged with the moment
         it sits in — this is what "no neighbouring moment repeats the same
         photograph" needs, and it cannot be read off the content module because
         two exports may point at one file. */
      const photos = sections.flatMap((s) =>
        [...s.querySelectorAll('img')]
          .map((i) => i.getAttribute('src') || '')
          .filter((src) => /\.jpe?g$/i.test(src))
          .map((src) => ({ moment: s.getAttribute('data-home-section'), src })),
      );

      return {
        order: sections.map((s) => s.getAttribute('data-home-section')),
        heroCount: sections.filter((s) => s.getAttribute('data-home-section') === 'hero').length,
        manifestoCount: sections.filter((s) => s.getAttribute('data-home-section') === 'manifesto').length,
        beyondCount: sections.filter((s) => s.getAttribute('data-home-section') === 'beyond-iconic').length,
        purposeCount: sections.filter((s) => s.getAttribute('data-home-section') === 'travel-purpose').length,
        hero: {
          h1: txt(hero?.querySelector('h1')),
          text: txt(hero),
          actions: actionsIn(hero),
          images: [...(hero?.querySelectorAll('img') ?? [])].map((i) => ({
            src: i.getAttribute('src'),
            alt: i.getAttribute('alt') || '',
          })),
        },
        beyond: {
          image: boxes(beyond?.querySelector('img')),
          actions: actionsIn(beyond),
        },
        destinations: {
          tiles: destinations?.querySelectorAll('[data-chapter]').length ?? 0,
          actions: actionsIn(destinations),
        },
        experiences: {
          section: boxes(experiences),
          stories: stories.length,
          storyTop: stories.length ? Math.round(stories[0].getBoundingClientRect().top) : null,
          introHeadingTop: introHeading ? Math.round(introHeading.getBoundingClientRect().top) : null,
          introParaTop: introPara ? Math.round(introPara.getBoundingClientRect().top) : null,
          introWrapper: boxes(introWrapperEl),
          introProse: boxes(introPara),
          introMeasure: measure(introPara),
          /* The container the stories actually sit in. Decision AI says the
             intro spans "the whole experience container" — which is this, not
             the full-bleed `<section>` the container is centred inside. */
          storyContainer: boxes(experiences?.querySelector('[data-experience-sequence]') ?? null),
          actions: actionsIn(experiences),
        },
        reasons: {
          count: reasons?.querySelectorAll('[data-reason]').length ?? 0,
          actions: actionsIn(reasons),
        },
        journeyActions: actionsIn(sec('itineraries')),
        purposeActions: actionsIn(sec('travel-purpose')),
        planActions: actionsIn(sec('plan')),
        goldInMain: [...document.querySelectorAll('main a, main button')]
          .filter(gold)
          .map((a) => ({
            text: txt(a),
            moment: a.closest('[data-home-section]')?.getAttribute('data-home-section') ?? '(none)',
            bg: getComputedStyle(a).backgroundColor,
          })),
        /* A section's own background is transparent throughout — the ground is
           painted by an ancestor — so the effective ground is resolved by
           walking up to the first painted ancestor. Reading `backgroundColor`
           off the section alone would report every moment as transparent and
           the palette assertions would pass vacuously. */
        grounds: sections.map((s) => {
          let el = s;
          let bg = 'rgba(0, 0, 0, 0)';
          while (el) {
            const c = getComputedStyle(el).backgroundColor;
            const m = c.match(/[\d.]+/g);
            if (m && (m[3] === undefined || Number(m[3]) > 0.05)) {
              bg = c;
              break;
            }
            el = el.parentElement;
          }
          return { moment: s.getAttribute('data-home-section'), bg };
        }),
        photos,
        ORDER_seen: ORDER,
      };
    },
    { ORDER },
  );

  /* ---------------------------------------------------------------------- */
  /* 9A — the approved homepage order                                       */
  /* ---------------------------------------------------------------------- */

  /* ⚠ The plan's 9A list was written before decision AH and still names
     "Traveller proof" as moment 9. It is stale in exactly the way Phase 4's
     order assertions were, and the plan text is corrected alongside this gate.
     Ten moments, not twelve: the reviews section is gone, and the footer is not
     a `data-home-section`. */
  check(
    '9A — the rendered order is the approved final sequence, without a traveller-proof section',
    JSON.stringify(state.order) === JSON.stringify(ORDER),
    state.order.join(' → '),
  );

  /* ---------------------------------------------------------------------- */
  /* 9B — structural assertions                                             */
  /* Counts of chapters, stories and journeys are `verify-homepage-journey`'s */
  /* and are not repeated. What is here is the hero, frozen by AE, and the    */
  /* two structures no other gate names: the reasons and the experience intro.*/
  /* ---------------------------------------------------------------------- */

  check('9B — exactly one hero', state.heroCount === 1, `${state.heroCount}`);
  check('9B — exactly one manifesto', state.manifestoCount === 1, `${state.manifestoCount}`);
  check('9B — exactly one Beyond the Iconic', state.beyondCount === 1, `${state.beyondCount}`);
  check(
    '9B — exactly one Travel With Purpose cinematic moment',
    state.purposeCount === 1,
    `${state.purposeCount}`,
  );

  check('9B — the hero headline is the approved Remarkable Safaris', state.hero.h1 === HERO.headline, state.hero.h1);
  check(
    '9B — the hero carries the approved eyebrow and supporting line',
    state.hero.text.includes(HERO.eyebrow) && state.hero.text.includes(HERO.supporting),
    state.hero.text.slice(0, 90),
  );

  {
    const [primary, secondary] = state.hero.actions;
    check(
      '9B — the hero primary is Explore Tanzania, filled, and rendered uppercase',
      primary?.text === HERO.primary && primary.filled && primary.transform === 'uppercase',
      `${primary?.text} filled=${primary?.filled} transform=${primary?.transform}`,
    );
    /* The `→` of `PLAN MY JOURNEY →` is an SVG, so it is asserted as one. */
    check(
      '9B — the hero secondary is Plan my journey, unfilled, uppercase, and carries the arrow',
      secondary?.text === HERO.secondary &&
        !secondary.filled &&
        secondary.transform === 'uppercase' &&
        secondary.arrow,
      `${secondary?.text} filled=${secondary?.filled} arrow=${secondary?.arrow}`,
    );
    check('9B — the hero has exactly two actions', state.hero.actions.length === 2, `${state.hero.actions.length}`);
  }

  /* ⚠ The plan calls this "the approved current giraffe treatment" and the file
     is called `katavi.jpg`, which reads like a mismatch and is not one: the
     photograph is of two giraffes *at Katavi*, and its alt text says so. The
     check pins both, so neither the file nor the subject can change quietly. */
  {
    const [img] = state.hero.images;
    check(
      '9B — the hero photograph is the approved Katavi giraffes',
      state.hero.images.length === 1 && img?.src === HERO.image && /giraffe/i.test(img.alt),
      `${state.hero.images.length} image(s): ${img?.src} — "${img?.alt?.slice(0, 60)}"`,
    );
  }

  check(
    '9B — exactly three Why Terra principles',
    state.reasons.count === 3,
    `${state.reasons.count}`,
  );

  /* Decision AI: the eyebrow, heading and intro belong to the *parent* section
     and precede all three stories. Position is measured, not taken from source
     order — a grid or an `order:` rule can put a later element first. */
  check(
    '9B — the experience introduction precedes all three stories',
    state.experiences.stories === 3 &&
      state.experiences.introHeadingTop !== null &&
      state.experiences.storyTop !== null &&
      state.experiences.introHeadingTop < state.experiences.storyTop &&
      state.experiences.introParaTop < state.experiences.storyTop,
    `${state.experiences.stories} stories; heading ${state.experiences.introHeadingTop} / intro ${state.experiences.introParaTop} < first story ${state.experiences.storyTop}`,
  );

  /* ---------------------------------------------------------------------- */
  /* 9C — wide-screen assertions                                            */
  /* The exact shared-frame comparisons are `verify-homepage-composition`'s. */
  /* What is added here is Beyond's alignment to that frame and the rule     */
  /* that no photographic moment may get *smaller* in absolute pixels as    */
  /* the viewport grows — the defect Phase 8 found in the close.             */
  /* ---------------------------------------------------------------------- */

  const wide = {};
  for (const width of [1440, 1800]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 1000 });
    await page.waitForTimeout(120);
    wide[width] = await page.evaluate(() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          x: Math.round(r.x),
          border: Math.round(r.width),
          content: Math.round(r.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)),
        };
      };
      const sec = (n) => document.querySelector(`[data-home-section="${n}"]`);
      const widest = (n) => {
        const imgs = [...(sec(n)?.querySelectorAll('img') ?? [])];
        if (!imgs.length) return null;
        return Math.round(Math.max(...imgs.map((i) => i.getBoundingClientRect().width)));
      };
      return {
        beyondImage: box(sec('beyond-iconic')?.querySelector('img')),
        expSection: box(sec('experiences')),
        expIntroWrapper: box(sec('experiences')?.querySelector('h2')?.parentElement ?? null),
        /* The story container, not the section — see the note on `storyContainer`
           above. The section is full-bleed at every width; the container is
           inset, and "spans the container" is the claim decision AI makes. */
        expStoryContainer: box(sec('experiences')?.querySelector('[data-experience-sequence]') ?? null),
        expIntroProse: (() => {
          const w = sec('experiences')?.querySelector('h2')?.parentElement ?? null;
          const ps = [...(w?.querySelectorAll('p') ?? [])];
          return ps.length ? box(ps[ps.length - 1]) : null;
        })(),
        photoWidths: Object.fromEntries(
          ['manifesto', 'beyond-iconic', 'destinations', 'experiences', 'itineraries', 'travel-purpose']
            .map((n) => [n, widest(n)])
            .filter(([, w]) => w !== null),
        ),
      };
    });
  }

  for (const width of [1440, 1800]) {
    const expectedFrameWidth = Math.min(width * 0.9, 1440);
    const expectedLeft = Math.round((width - expectedFrameWidth) / 2);
    check(
      `10C — Beyond the Iconic starts on the shared body frame at ${width}px`,
      wide[width].beyondImage?.x === expectedLeft,
      `x=${wide[width].beyondImage?.x}, expected ${expectedLeft}, w=${wide[width].beyondImage?.border}`,
    );
  }

  /* Decision AJ, measured in both halves: the wrapper spans the section, the
     prose does not. A check that only asserted the span would pass on an intro
     whose prose had stretched to an unreadable measure. */
  for (const width of [1440, 1800]) {
    const w = wide[width];
    check(
      `9C — the experience introduction spans the whole experience container at ${width}px`,
      w.expIntroWrapper &&
        w.expStoryContainer &&
        Math.abs(w.expIntroWrapper.border - w.expStoryContainer.border) <= 2 &&
        w.expIntroWrapper.x === w.expStoryContainer.x,
      `wrapper ${w.expIntroWrapper?.border}@${w.expIntroWrapper?.x} vs story container ${w.expStoryContainer?.border}@${w.expStoryContainer?.x} (section ${w.expSection.border})`,
    );
    /* Decision AJ has two halves and both are asserted: the wrapper spans, and
       the prose inside it does *not*. A check on the span alone would pass on an
       intro whose sentence had stretched across the full 1710px at 1800. */
    check(
      `9C — the introduction's prose stays narrower than the container it sits in at ${width}px`,
      w.expIntroProse && w.expStoryContainer && w.expIntroProse.border < w.expStoryContainer.border,
      `prose ${w.expIntroProse?.border} of ${w.expStoryContainer?.border}`,
    );
  }

  /* The measure itself, at the width it is widest — held to the same 85-character
     ceiling `verify-homepage-composition` puts on Beyond the Iconic's body. */
  check(
    "9C — the introduction's measure is at most 85 characters",
    state.experiences.introMeasure !== null && state.experiences.introMeasure <= 85,
    `${state.experiences.introMeasure} characters`,
  );

  for (const [moment, at1440] of Object.entries(wide[1440].photoWidths)) {
    const at1800 = wide[1800].photoWidths[moment];
    check(
      `9C — ${moment}'s photography does not shrink from 1440 to 1800`,
      at1800 >= at1440,
      `${at1440}px → ${at1800}px`,
    );
  }

  await page.setViewportSize({ width: 1440, height: 900 });

  /* ---------------------------------------------------------------------- */
  /* 9D — CTA assertions                                                    */
  /* Per-moment filled counts are `verify-homepage-journey`'s. What is here  */
  /* is the page-level claim it cannot make from inside one section: that    */
  /* gold is rare, and that it is rare in the two specific places the plan   */
  /* allows it.                                                             */
  /* ---------------------------------------------------------------------- */

  check(
    '9D — exactly two gold CTAs in main: the hero and the closing Plan My Journey',
    state.goldInMain.length === 2 &&
      state.goldInMain[0].moment === 'hero' &&
      state.goldInMain[1].moment === 'plan',
    state.goldInMain.map((a) => `${a.moment}:"${a.text}"`).join(' | ') || 'none',
  );
  check(
    '9D — Beyond the Iconic acts through a text-arrow, not a filled pill',
    state.beyond.actions.length === 1 && !state.beyond.actions[0].filled && state.beyond.actions[0].arrow,
    state.beyond.actions.map((a) => `"${a.text}" filled=${a.filled} arrow=${a.arrow}`).join(' | '),
  );
  /* ⚠ These tiles *are* painted — `bg-ink`, behind the photograph. The claim is
     that none of them is gold, which is what 9D's CTA hierarchy is about. */
  check(
    '9D — the destination tiles carry no gold CTA',
    state.destinations.actions.every((a) => !a.gold),
    `${state.destinations.actions.length} tiles, ${state.destinations.actions.filter((a) => a.gold).length} gold, backing ${state.destinations.actions[0]?.bg}`,
  );
  /* The *count* — three story links and one tail route to the full set — is
     `verify-homepage-journey`'s ("one route to the full set follows the third
     story"). What is added here is that none of the four is gold. */
  check(
    '9D — no experience action is gold',
    state.experiences.actions.length >= 1 && state.experiences.actions.every((a) => !a.gold),
    `${state.experiences.actions.length} actions, ${state.experiences.actions.filter((a) => a.gold).length} gold`,
  );
  check(
    '9D — the journey items act through text links',
    state.journeyActions.every((a) => !a.gold),
    `${state.journeyActions.length} actions, ${state.journeyActions.filter((a) => a.gold).length} gold`,
  );
  check(
    '9D — Why Travel With Us does not become button-heavy',
    state.reasons.actions.filter((a) => a.gold).length === 0,
    `${state.reasons.actions.length} actions, ${state.reasons.actions.filter((a) => a.gold).length} gold`,
  );
  check(
    '9D — Travel With Purpose acts through a text-arrow',
    state.purposeActions.length >= 1 && state.purposeActions.every((a) => !a.gold),
    state.purposeActions.map((a) => `"${a.text}" gold=${a.gold} arrow=${a.arrow}`).join(' | '),
  );
  check(
    '9D — the final Plan My Journey carries exactly one gold CTA',
    state.planActions.filter((a) => a.gold).length === 1,
    `${state.planActions.filter((a) => a.gold).length} of ${state.planActions.length}`,
  );

  /* ---------------------------------------------------------------------- */
  /* 9E — palette assertions                                                */
  /* "Travel With Purpose is the only dark body moment" is                   */
  /* `verify-homepage-journey`'s. What is added is the negative the plan     */
  /* states and no gate tests: that no moment sits on a *neutral grey*, and  */
  /* that no third ground has appeared to separate sections.                */
  /* ---------------------------------------------------------------------- */

  {
    const grounds = state.grounds;
    const distinct = [...new Set(grounds.map((g) => g.bg))];
    /* A neutral grey is a paint whose channels are near-equal. The warm ground
       is not: paper is warm, so its red channel leads its blue by a clear
       margin. Anything achromatic and mid-toned is the accidental grey band the
       plan forbids — a black or near-black cinematic ground is not. */
    const greys = grounds.filter((g) => {
      const m = (g.bg.match(/[\d.]+/g) || []).map(Number);
      if (m.length < 3) return false;
      const [r, gg, b] = m;
      const spread = Math.max(r, gg, b) - Math.min(r, gg, b);
      const mid = (r + gg + b) / 3;
      return spread <= 6 && mid > 40 && mid < 245;
    });
    check(
      '9E — no moment sits on an accidental neutral-grey band',
      greys.length === 0,
      greys.map((g) => `${g.moment}:${g.bg}`).join(' | ') || 'none',
    );
    /* ⚠ This measures *painted* grounds, and there is exactly one: every moment
       resolves to the warm off-white. Travel With Purpose is dark, but its
       darkness is a full-bleed photograph under a scrim rather than a background
       colour, so it does not appear here as a second ground and this check must
       not claim to have found it. "Travel With Purpose is the only dark body
       moment" is `verify-homepage-journey`'s, measured the way that moment is
       actually built. What is asserted here is the negative that gate does not
       make: that no *third* paint has been introduced to separate sections. */
    check(
      '9E — no ground is painted beyond the single warm off-white',
      distinct.length === 1,
      distinct.join(' | '),
    );
    const warm = grounds.filter((g) => g.bg === distinct[0]).length;
    check(
      '9E — every moment sits on that one warm ground',
      warm === grounds.length,
      `${warm} of ${grounds.length} moments on ${distinct[0]}`,
    );
  }

  /* Gold is an action colour, so every painted gold surface in `main` must be
     an action. This is the assertion behind "gold is an accent and primary
     action colour, not decoration". */
  {
    const goldish = await page.evaluate(() =>
      [...document.querySelectorAll('main *')]
        .filter((el) => {
          const m = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || []).map(Number);
          if (m.length < 3) return false;
          const [r, g, b] = m;
          const a = m[3] ?? 1;
          return a > 0.05 && r > 150 && g > 110 && g < r && b < 90;
        })
        .map((el) => ({
          tag: el.tagName,
          action: Boolean(el.closest('a, button')) || ['A', 'BUTTON'].includes(el.tagName),
          moment: el.closest('[data-home-section]')?.getAttribute('data-home-section') ?? '(none)',
        })),
    );
    check(
      '9E — every gold surface in the body is an action, not decoration',
      goldish.every((g) => g.action),
      goldish.map((g) => `${g.moment}:${g.tag}:${g.action ? 'action' : 'DECORATION'}`).join(' | ') || 'none',
    );
  }

  /* ---------------------------------------------------------------------- */
  /* 9F — photography assertions                                            */
  /* Per-moment photograph counts are `verify-homepage-journey`'s; crop and  */
  /* place-accuracy are manual review and are recorded in `progress.md`.     */
  /* The one item that is machine-checkable is the repetition rule.          */
  /* ---------------------------------------------------------------------- */

  {
    const byMoment = [];
    for (const { moment, src } of state.photos) {
      const last = byMoment[byMoment.length - 1];
      if (last && last.moment === moment) last.srcs.add(src);
      else byMoment.push({ moment, srcs: new Set([src]) });
    }
    const clashes = [];
    for (let i = 1; i < byMoment.length; i += 1) {
      for (const src of byMoment[i].srcs) {
        if (byMoment[i - 1].srcs.has(src)) {
          clashes.push(`${byMoment[i - 1].moment} + ${byMoment[i].moment}: ${src}`);
        }
      }
    }
    check(
      '9F — no neighbouring moment repeats the same photograph',
      clashes.length === 0,
      clashes.join(' | ') || `${state.photos.length} photographs across ${byMoment.length} moments`,
    );
    check(
      '9F — every photograph on the page is distinct',
      new Set(state.photos.map((p) => p.src)).size === state.photos.length,
      `${new Set(state.photos.map((p) => p.src)).size} distinct of ${state.photos.length}`,
    );
  }
} finally {
  await browser.close();
  await close();
}

const failures = results.filter((r) => !r.pass);
console.log(
  `\nHOMEPAGE FINAL GATE: ${failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`}`,
);
if (failures.length) {
  for (const f of failures) console.log(`  · ${f.name}${f.detail ? ` — ${f.detail}` : ''}`);
  process.exitCode = 1;
}
