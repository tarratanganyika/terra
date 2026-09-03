#!/usr/bin/env node
/**
 * Phase 4 composition gate. Runs against **both** homepage routes.
 *
 * It was written against `/components/homepage` alone, because that route was
 * the only place the editorial sequence existed: four of its photographs were
 * held out of the build by decision K, so the staged route drove fixtures while
 * `app/page.tsx` still rendered the WordPress order. Decision K is cleared, the
 * switch has landed, and `/` is now the real thing.
 *
 * Both are checked, and the staged one is not retired. It is the component
 * gallery's homepage preview — the place a section can be looked at without the
 * shipping copy — and a preview that has silently diverged from the page is
 * worse than no preview. Running one gate over both is what stops the two from
 * drifting.
 *
 * ⚠ **Fixtures are not evidence about the shipping page.** This gate passed 14
 * of 14 at 1440px on the staged route while `DestinationGrid` was clipping a
 * heading out of existence on `/` — the fixture copy is shorter than the copy
 * `home.ts` ships, so no card overflowed. Structure is what this gate measures;
 * `verify-contrast` and `verify-phase5` measure the rendered result.
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3202;
const BASE = `http://127.0.0.1:${PORT}`;
/** The shipping page first: a failure there is a defect, not scaffolding drift. */
const ROUTES = [
  ['/', 'homepage'],
  ['/components/homepage', 'staged homepage'],
];
/**
 * ⚠ **`reasons` moved above `travel-purpose` in Phase 6.**
 *
 * The approved rhythm makes moment 6 "three journeys + reasons strip" — one
 * moment on one 1.1vh budget — and moment 7 the dark Travel With Purpose band.
 * A strip that supports the journeys cannot do it from the far side of the
 * page's only cinematic interruption, so the order here follows the rhythm table
 * rather than the sequence the editorial homepage first shipped with.
 */
const ORDER = [
  'hero',
  'manifesto',
  'beyond-iconic',
  'destinations',
  'experiences',
  'itineraries',
  'reasons',
  'travel-purpose',
  /* ⚠ `reviews` was here, between `travel-purpose` and `trust`, and Phase 8
     removed it — decision AH. 8A allows a testimonial to ship only against an
     approved source; an exhaustive search of six approved sources found none
     (findings §13.1), so 8A's omit branch took the section along with the lorem
     quote it existed to hold. The absence is asserted positively below rather
     than only by this list getting shorter. */
  'trust',
  'plan',
];

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Phase 10 has one live homepage-body width expression. Pin the source as well
 * as rendered geometry so deprecated names cannot drift into parallel systems. */
{
  const section = readFileSync(new URL('../src/lib/section.ts', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^[ \t]*\/\/.*$/gm, '');
  check(
    'the homepage body exposes one 90vw / 1440px shared frame',
    /export const HOME_WIDE_CONTAINER\s*=\s*'mx-auto w-\[90%\] max-w-\[1440px\]';/.test(
      section,
    ),
    'HOME_WIDE_CONTAINER is the live width rule',
  );
  check(
    'legacy homepage width constants are removed',
    !/\b(?:EDITORIAL_CONTAINER|CLOSE_CONTAINER|EDITORIAL_GUTTER_LEFT|EDITORIAL_GUTTER_RIGHT)\b/.test(
      section,
    ),
    'one named width system remains',
  );
}

const main = async () => {
  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  try {
    for (const [route, label] of ROUTES) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const failed = [];
    page.on('requestfailed', (r) => failed.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    });

    const response = await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    check(`${label} route resolves`, response?.status() === 200, `HTTP ${response?.status() ?? '?'}`);

    const state = await page.evaluate(() => {
      const sections = [...document.querySelectorAll('main > [data-home-section]')];
      const scriptRuns = [...document.querySelectorAll('main *')].filter((el) => {
        const cs = getComputedStyle(el);
        if (!cs.fontFamily.startsWith('displayScript')) return false;
        if (!el.textContent.trim() || el.getClientRects().length === 0) return false;
        return ![...el.children].some((child) =>
          getComputedStyle(child).fontFamily.startsWith('displayScript'),
        );
      });
      const beyond = document.querySelector('[data-home-section="beyond-iconic"]');
      const measures = [...(beyond?.querySelectorAll('p') ?? [])].map((el) => {
        const cs = getComputedStyle(el);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const advance = ctx.measureText('abcdefghijklmnopqrstuvwxyz ').width / 27;
        return Math.round((el.getBoundingClientRect().width / advance) * 10) / 10;
      });
      return {
        order: sections.map((section) => section.getAttribute('data-home-section')),
        h1s: document.querySelectorAll('main h1').length,
        oldExperienceCarousel: Boolean(
          document.querySelector('[data-home-section="experiences"] [aria-roledescription="carousel"]'),
        ),
        /* `[data-journey]`, not `article`. Phase 6 replaced `ItineraryCarousel`
           with `JourneyGallery`, whose card is a list item wrapping one link
           rather than an `article` wrapping a button — the same shape change
           `ChapterMosaic` made in Phase 5, and the same reason the selector
           moves with it rather than being loosened. */
        itineraryCards: document.querySelectorAll('[data-home-section="itineraries"] [data-journey]').length,
        /* The label is `All itineraries` now, and it is a `text-arrow` beside
           the heading rather than a filled pill under the gallery — under it, a
           fourth full-width element read as a fourth card. */
        viewAll: [...document.querySelectorAll('[data-home-section="itineraries"] a, [data-home-section="itineraries"] button')]
          .some((el) => /all itineraries/i.test(el.textContent)),
        scriptRuns: scriptRuns.map((el) => el.textContent.trim().replace(/\s+/g, ' ')),
        beyondMaxMeasure: measures.length ? Math.max(...measures) : null,
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
      };
    });

    check(`${label} section order matches the active plan`, JSON.stringify(state.order) === JSON.stringify(ORDER), state.order.join(' → '));
    check(`${label} keeps exactly one h1`, state.h1s === 1, `${state.h1s}`);
    check(`${label} — three editorial experience stories replace the small-card carousel`, state.oldExperienceCarousel === false);
    check(`${label} — journeys are trimmed to three and expose View all`, state.itineraryCards === 3 && state.viewAll, `${state.itineraryCards} cards, CTA ${state.viewAll}`);
    /* ⚠ **This asserted "Trust & Recognised follows reviews" until Phase 8.**
       Rewritten rather than deleted: the strip's *position* is still the claim
       under test — Phase 4 moved it out from under the hero so it would
       corroborate what a reader has just been shown rather than interrupt the
       photograph — and with the reviews gone what it now has to follow is the
       cinematic Travel With Purpose screen. The second clause is the deletion
       itself, stated as a check so that restoring the section without revisiting
       8A's source gate fails loudly. */
    check(
      `${label} — Trust & Recognised follows Travel With Purpose, and no reviews section stands between them`,
      state.order.indexOf('trust') === state.order.indexOf('travel-purpose') + 1 &&
        !state.order.includes('reviews'),
      state.order.includes('reviews') ? 'a reviews section is present' : 'no reviews section',
    );
    /* The reasons strip is attached *under the journeys* and Travel With Purpose
       follows the pair. "Stays separate" is still asserted — they are two
       `data-home-section`s, not one — but the order they sit in is the rhythm
       table's, which Phase 6 corrected. */
    check(`${label} — the reasons strip is attached under journeys, with Travel With Purpose after the pair`, state.order.indexOf('reasons') === state.order.indexOf('itineraries') + 1 && state.order.indexOf('travel-purpose') === state.order.indexOf('reasons') + 1);
    check(`${label} — Sacramento is rare`, state.scriptRuns.length <= 4, `${state.scriptRuns.length}: ${state.scriptRuns.join(' | ')}`);
    check(`${label} — Beyond the Iconic body measure is at most 85 characters`, state.beyondMaxMeasure !== null && state.beyondMaxMeasure <= 85, `${state.beyondMaxMeasure}`);
    /* The staged route is scaffolding and must stay out of the index; `/` is the
       page and must not carry the same tag. Asserted in both directions from one
       expectation, so a robots meta copied from one to the other fails. */
    check(
      route === '/' ? 'homepage is indexable' : `${label} is noindex scaffolding`,
      route === '/' ? !/noindex/i.test(state.robots) : /noindex/i.test(state.robots),
      state.robots || '(none)',
    );

    /* ## Phase 10 — the shared wide-screen frame

       The frame is fluid at 1440 (90vw = 1296px) and reaches its 1440px cap at
       1800 (80vw). A falling viewport share is therefore intentional; the
       invariant is the exact shared width and symmetric x-position. */
    const wide = {};
    for (const width of [1440, 1800]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 1000 });
      await page.waitForTimeout(200);
      wide[width] = await page.evaluate(() => {
        const vw = window.innerWidth;
        const boxOf = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            left: Math.round(r.left),
            right: Math.round(r.right),
            width: Math.round(r.width),
            sharePct: +((100 * r.width) / vw).toFixed(1),
          };
        };
        /* The width-bearing box, derived rather than selected: walk down from
           the section through single-child wrappers until the box stops being as
           wide as the section. A selector list goes stale silently and reports
           null, which reads as "no constraint" instead of "not found". */
        const containerOf = (name) => {
          const moment = document.querySelector(`[data-home-section="${name}"]`);
          if (!moment) return null;
          const section = moment.querySelector('section') || moment;
          let el = section;
          for (let i = 0; i < 4; i += 1) {
            const kids = [...el.children].filter((k) => getComputedStyle(k).display !== 'none');
            if (kids.length !== 1) break;
            el = kids[0];
          }
          return boxOf(el);
        };

        const grid = Object.fromEntries(
          ['destinations', 'experiences', 'itineraries', 'reasons'].map((n) => [n, containerOf(n)]),
        );

        // 7A — Beyond the Iconic.
        const beyondSection =
          document.querySelector('[data-home-section="beyond-iconic"] section') ||
          document.querySelector('[data-home-section="beyond-iconic"]');
        const figure = beyondSection?.querySelector('figure');
        const copyCol = figure?.parentElement
          ? [...figure.parentElement.children].find((c) => c !== figure)
          : null;
        let copyInkRight = null;
        if (copyCol) {
          const cs = getComputedStyle(copyCol);
          copyInkRight = Math.round(
            copyCol.getBoundingClientRect().right - parseFloat(cs.paddingRight),
          );
        }

        // 7B — the mosaic.
        const gallery = document.querySelector('[data-chapter-gallery]');
        const galleryHeadingBlock = gallery?.parentElement
          ? [...gallery.parentElement.children].find((c) => c !== gallery)
          : null;
        const tiles = gallery ? [...gallery.querySelectorAll('[data-chapter]')] : [];
        const tileRects = tiles.map((t) => t.getBoundingClientRect());

        // 7C — the experiences introduction.
        const expSection =
          document.querySelector('[data-home-section="experiences"] section') ||
          document.querySelector('[data-home-section="experiences"]');
        const list = expSection?.querySelector('[data-experience-sequence]');
        const tail = expSection?.querySelector('[data-experience-tail]');
        const expContainer = list?.parentElement ?? null;
        const intro = expContainer
          ? [...expContainer.children].find((c) => c !== list && c !== tail)
          : null;
        const expHeading = intro?.querySelector('h2');
        const story1 = list?.querySelector('[data-experience]');
        const story1Figure = story1?.querySelector('figure');
        const introLast = intro
          ? [...intro.children].filter((c) => getComputedStyle(c).display !== 'none').pop()
          : null;
        const story2 = list ? [...list.querySelectorAll('[data-experience]')][1] : null;

        return {
          grid,
          beyond: {
            frame: boxOf(figure?.parentElement),
            figure: boxOf(figure),
            copyInkRight,
          },
          mosaic: {
            gallery: boxOf(gallery),
            headingBlock: boxOf(galleryHeadingBlock),
            rows: new Set(tileRects.map((r) => Math.round(r.top))).size,
            tiles: tileRects.length,
            distinctAreas: new Set(tileRects.map((r) => Math.round(r.width * r.height))).size,
          },
          experiences: {
            container: boxOf(expContainer),
            intro: boxOf(intro),
            heading: boxOf(expHeading),
            story1Figure: boxOf(story1Figure),
            gapToStory1:
              introLast && story1
                ? Math.round(
                    story1.getBoundingClientRect().top - introLast.getBoundingClientRect().bottom,
                  )
                : null,
            gapBetweenStories:
              story1 && story2
                ? Math.round(
                    story2.getBoundingClientRect().top - story1.getBoundingClientRect().bottom,
                  )
                : null,
          },
        };
      });
    }

    for (const name of ['destinations', 'experiences', 'itineraries', 'reasons']) {
      const a = wide[1440].grid[name];
      const b = wide[1800].grid[name];
      check(
        `${label} — ${name} follows the shared 90vw / 1440px frame`,
        a &&
          b &&
          a.left === 72 &&
          a.right === 1368 &&
          a.width === 1296 &&
          b.left === 180 &&
          b.right === 1620 &&
          b.width === 1440,
        `${a?.left}..${a?.right} / ${b?.left}..${b?.right}`,
      );
    }
    /* The four share one grid, so they must share one x-origin. A per-section
       cap staggers adjacent moments' left edges — visible at 1800, and what the
       phase gate calls an incoherent x-axis. */
    for (const width of [1440, 1800]) {
      const lefts = new Set(
        ['destinations', 'experiences', 'itineraries', 'reasons'].map(
          (n) => wide[width].grid[n]?.left,
        ),
      );
      check(
        `${label} — the four editorial-grid moments share one left edge at ${width}px`,
        lefts.size === 1 && !lefts.has(undefined),
        [...lefts].join(' / '),
      );
    }

    for (const width of [1440, 1800]) {
      const w = wide[width];
      // 10C — Beyond is the same contained 60/40 split as the shared frame.
      check(
        `${label} — Beyond the Iconic starts on the shared frame at ${width}px`,
        w.beyond.figure !== null &&
          w.beyond.figure.left === w.grid.destinations.left,
        `figure ${w.beyond.figure?.left} vs grid ${w.grid.destinations.left}`,
      );
      check(
        `${label} — Beyond the Iconic keeps a 60/40 split at ${width}px`,
        w.beyond.figure !== null &&
          w.beyond.frame !== null &&
          Math.abs(w.beyond.figure.width / w.beyond.frame.width - 0.6) <= 0.001,
        `${w.beyond.figure?.width}px of ${w.beyond.frame?.width}px`,
      );
      /* The copy column's ink must terminate on the shared right edge. */
      check(
        `${label} — Beyond the Iconic's copy stops on the editorial grid at ${width}px`,
        w.beyond.copyInkRight !== null &&
          Math.abs(w.beyond.copyInkRight - w.grid.destinations.right) <= 1,
        `copy ${w.beyond.copyInkRight} vs grid ${w.grid.destinations.right}`,
      );

      // 7B
      check(
        `${label} — the mosaic heading and gallery share an x-origin at ${width}px`,
        w.mosaic.gallery !== null &&
          w.mosaic.headingBlock !== null &&
          w.mosaic.headingBlock.left === w.mosaic.gallery.left,
        `heading ${w.mosaic.headingBlock?.left} vs gallery ${w.mosaic.gallery?.left}`,
      );
      check(
        `${label} — the mosaic stays two rows of four distinct tiles at ${width}px`,
        w.mosaic.rows === 2 && w.mosaic.tiles === 4 && w.mosaic.distinctAreas === 4,
        `${w.mosaic.rows} rows, ${w.mosaic.tiles} tiles, ${w.mosaic.distinctAreas} distinct areas`,
      );

      // 7C
      check(
        `${label} — the experiences introduction spans its container at ${width}px`,
        w.experiences.intro !== null &&
          w.experiences.container !== null &&
          w.experiences.intro.left === w.experiences.container.left &&
          w.experiences.intro.right === w.experiences.container.right,
        `intro ${w.experiences.intro?.left}..${w.experiences.intro?.right} vs container ${w.experiences.container?.left}..${w.experiences.container?.right}`,
      );
      /* ⚠ A DOM check cannot replace this. The introduction was already a
         sibling of the story list while it was plainly constrained on screen —
         "belongs to story 1" is a statement about boxes, and the heading being
         narrower than story 1's own photograph is what it looks like. */
      check(
        `${label} — the experiences heading is wider than story 1's photograph at ${width}px`,
        w.experiences.heading !== null &&
          w.experiences.story1Figure !== null &&
          w.experiences.heading.width > w.experiences.story1Figure.width,
        `heading ${w.experiences.heading?.width} vs story 1 figure ${w.experiences.story1Figure?.width}`,
      );
      check(
        `${label} — the experiences introduction sits further from story 1 than the stories sit apart at ${width}px`,
        w.experiences.gapToStory1 !== null &&
          w.experiences.gapBetweenStories !== null &&
          w.experiences.gapToStory1 > w.experiences.gapBetweenStories,
        `${w.experiences.gapToStory1}px vs ${w.experiences.gapBetweenStories}px`,
      );
    }

    /* 1800 joins the overflow loop for the reason at the top of this block: a
       bleed change is the one edit that can introduce horizontal overflow with
       no other number moving, and the widths this gate did not check are exactly
       where the composition rules stop agreeing. */
    for (const width of [390, 768, 1440, 1800]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      check(`${label} has no horizontal overflow at ${width}px`, overflow <= 1, `${overflow}px`);
    }

    check(`${label} has no failed or 4xx/5xx requests`, failed.length === 0, failed.slice(0, 8).join(' | '));
    await page.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }

  const failures = results.filter((result) => !result.pass);
  console.log(
    `\nHOMEPAGE COMPOSITION GATE: ${failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`}`,
  );
  if (failures.length) process.exitCode = 1;
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
