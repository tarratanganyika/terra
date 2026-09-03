#!/usr/bin/env node
/**
 * Phase 3b / 4 gate — the editorial homepage components.
 *
 * The shipping homepage cannot switch to the new content contract while four
 * photographs remain held by Decision K. This gate therefore drives the
 * noindex component gallery with on-disk fixtures and proves the reusable UI
 * before the asset-dependent page switch:
 *
 *   1. all four typed components render their complete fixture contracts
 *   2. the manifesto renders one statement, six inline examples and exactly one
 *      photograph, reserves its dimensions and adds no motion
 *   3. the four chapters are one asymmetric gallery that carries chapter
 *      numbering — the reverse of what this gate asserted before decision A
 *   4. experiences use two feature-width beats plus four large half-width
 *      stories — never a carousel or a repeated three-small-card row
 *   5. reasons are a ruled editorial list with no images or icon SVGs
 *   6. all solid-ground and over-photography text clears rendered contrast
 *   7. no image fails and no representative viewport overflows
 *   8. the manifesto is motionless whether or not reduced motion is requested
 *   9. the staged homepage's cumulative layout shift stays inside the Core Web
 *      Vitals "good" bound, measured across a full scroll so every lazy image
 *      is actually fetched — an unmeasured CLS was Phase 3b's last gate item
 *      with no number behind it
 *
 * Usage: node scripts/verify-homepage-components.mjs (run `npm run build` first)
 */
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3201;
const BASE = `http://127.0.0.1:${PORT}`;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

const COMPONENTS = [
  ['ManifestoSection', 'Tanzania is beyond.'],
  ['ChapterMosaic', 'Northern Tanzania'],
  ['FeaturedExperiences', 'Mahale Mountains'],
  ['JourneyGallery', 'The Great Migration'],
  ['ReasonsSection', 'We are based here'],
];

const main = async () => {
  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const failed = [];
    page.on('requestfailed', (r) => failed.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(`${BASE}/components`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    for (const [name, needle] of COMPONENTS) {
      const state = await page.evaluate(
        ([component, text]) => {
          const root = document.querySelector(`[data-component="${component}"]`);
          return root
            ? {
                present: true,
                height: Math.round(root.getBoundingClientRect().height),
                copy: root.textContent.includes(text),
              }
            : { present: false, height: 0, copy: false };
        },
        [name, needle],
      );
      check(
        `${name} renders`,
        state.present && state.height > 80 && state.copy,
        state.present ? `${state.height}px, copy ${state.copy ? 'present' : 'MISSING'}` : 'absent',
      );
    }

    /**
     * ⚠ **Rewritten by the editorial refinement's Phase 4.** These four checks
     * used to assert the six `line → photograph` beats, the skipped null image,
     * and the contained-vs-full-bleed split across sub-1600px sources. That
     * composition is gone: it measured 8.06 viewport heights and carried six of
     * the page's twenty-six photographs, and the moment is now one statement,
     * six inline examples and one picture.
     *
     * They are replaced rather than deleted, because two of the properties they
     * were really protecting still matter and have no other gate — that the
     * images reserve their dimensions (this suite's CLS number depends on it)
     * and that nothing in the section moves. `nullLineAbsent` has no successor
     * on purpose: `ManifestoContent.image` is no longer nullable, so a null
     * photograph is now a compile error rather than a render to check for.
     */
    const manifesto = await page.evaluate(() => {
      const root = document.querySelector('[data-component="ManifestoSection"]');
      if (!root) return null;
      const images = [...root.querySelectorAll('img')];
      const items = [...root.querySelectorAll('li')];
      const statement = root.querySelector('figure ~ div p');
      return {
        beats: root.querySelectorAll('[data-manifesto-beat]').length,
        images: images.length,
        examples: items.length,
        /* One continuous run, not six blocks — the whole reason the section is
           1.1vh instead of 8.1. A `display: block` here would be the card-wall
           shape growing back inside a passing height budget. */
        inlineRun: items.length > 0 && items.every((li) => getComputedStyle(li).display === 'inline'),
        /* The statement sits after the photograph and carries the sourced
           figure — findings §30. */
        statementAfterImage: Boolean(statement && /947,300/.test(statement.textContent)),
        dimensioned: images.every((img) => Number(img.getAttribute('width')) > 0 && Number(img.getAttribute('height')) > 0),
        lazy: images.every((img) => img.loading === 'lazy'),
        motionless: images.every((img) => {
          const cs = getComputedStyle(img);
          return cs.animationName === 'none' && cs.transitionDuration === '0s';
        }),
      };
    });
    check('manifesto is one compact statement, not a chain of photographed beats', manifesto?.beats === 0 && manifesto.images === 1, JSON.stringify(manifesto));
    /* Eight since 2026-09-02 (Kitulo, Pangani). The count is incidental here —
       `inlineRun` is the check: one continuous run, not a row of blocks. What
       the number adds is that the count cannot drift without somebody deciding
       it, which matters more now the run is two lines with ~6 characters spare
       at 1241px. See the manifesto docblock in `src/content/home.ts`. */
    check('manifesto sets its eight examples as one inline run', manifesto?.examples === 8 && manifesto.inlineRun === true, JSON.stringify(manifesto));
    check('manifesto images reserve dimensions and lazy-load below the hero', manifesto?.dimensioned === true && manifesto.lazy === true);
    check('the sourced closing statement follows the photograph', manifesto?.statementAfterImage === true && manifesto.motionless === true, JSON.stringify(manifesto));

    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      const geometry = await page.evaluate(() => {
        const leftEdges = (selector) =>
          new Set(
            [...document.querySelectorAll(selector)].map((el) =>
              Math.round(el.getBoundingClientRect().left),
            ),
          ).size;
        const experienceItems = [
          ...document.querySelectorAll('[data-component="FeaturedExperiences"] [data-experience]'),
        ];
        /* Which half of its own row each photograph sits in — the alternation
           that makes the sequence a sequence rather than a mirrored card grid. */
        const experienceSides = experienceItems.map((el) => {
          const box = el.getBoundingClientRect();
          const img = el.querySelector('img')?.getBoundingClientRect();
          if (!img) return null;
          return img.left + img.width / 2 < box.left + box.width / 2 ? 'left' : 'right';
        });
        const journeyCards = [
          ...document.querySelectorAll('[data-component="JourneyGallery"] [data-journey]'),
        ];
        return {
          chapterLeftEdges: leftEdges('[data-component="ChapterMosaic"] [data-chapter]'),
          chapterWidths: [
            ...new Set(
              [...document.querySelectorAll('[data-component="ChapterMosaic"] [data-chapter]')].map(
                (el) => Math.round(el.getBoundingClientRect().width),
              ),
            ),
          ].length,
          chapterRows: new Set(
            [...document.querySelectorAll('[data-component="ChapterMosaic"] [data-chapter]')].map(
              (el) => Math.round(el.getBoundingClientRect().top),
            ),
          ).size,
          chapterAreas: new Set(
            [...document.querySelectorAll('[data-component="ChapterMosaic"] [data-chapter]')].map(
              (el) => {
                const box = el.getBoundingClientRect();
                return Math.round(box.width) * Math.round(box.height);
              },
            ),
          ).size,
          chapterCount: document.querySelectorAll('[data-component="ChapterMosaic"] [data-chapter]').length,
          experienceCount: experienceItems.length,
          experienceSides,
          /* Distinct rendered image widths. One value is three stories at one
             ratio; the sequence is specified to step 7/6/5 of twelve columns. */
          experienceRatios: new Set(
            experienceItems.map((el) =>
              Math.round(el.querySelector('img')?.getBoundingClientRect().width ?? 0),
            ),
          ).size,
          experienceCarousel: Boolean(
            document.querySelector('[data-component="FeaturedExperiences"] [aria-roledescription="carousel"]'),
          ),
          /* Buttons, not links: the story *is* a link. A `button` inside one is
             the outline pill the six-card grid put under every item. */
          experienceButtons: document.querySelectorAll(
            '[data-component="FeaturedExperiences"] [data-experience] button',
          ).length,
          journeyCount: journeyCards.length,
          journeyColumns: leftEdges('[data-component="JourneyGallery"] [data-journey]'),
          journeyCarousel: Boolean(
            document.querySelector('[data-component="JourneyGallery"] [aria-roledescription="carousel"]'),
          ),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      /* One column below `nav`, where the grid collapses to a single stack, and
         three at 1440. `phone:grid-cols-2` puts the middle regime at two. */
      const expectedJourneyColumns = width === 390 ? 1 : width === 768 ? 2 : 3;
      /* Below `nav` every story is one full-width column, so the photograph
         cannot be on a side and the ratios cannot differ — the alternation is a
         desktop property and asserting it at 390 would assert a layout that does
         not exist. */
      const desktop = width >= 1241;
      /* **This replaces a `1 / 2 / 4-up` assertion, and the shape of the check
         changes with it.** "N-up" is the property of an equal-card grid; a
         mosaic has no single column count to state, because the tiles that share
         a row do not share a size. So each regime is described by what it
         actually is:

           below `nav`  The North across both columns, then The South and The
                        West side by side — 2 rows, 2 widths, 2 areas
           at `nav`     The North across both rows of an 8-column block, with the
                        other two stacked in the remaining 4 — 2 rows and 2
                        widths again, but **3 areas**, because the stacked pair
                        rides rows of different heights

         `areas` is the one that matters, and it is why this check is not just a
         column count. Equal cards report 1 area at every width; that is the
         composition decision I removed. It is also the only field that separates
         the two regimes, which is the honest description — the mosaic keeps two
         rows and two widths on both sides of the breakpoint and re-proportions
         them. */
      /* Four tiles again under decision X, and the two layouts differ in every
         column of this table:

         - **Phone/tablet** stacks full / half+half / full. Two left edges (0 and
           the half column), two widths, **three** rows, and three areas — the
           stacked pair shares a width *and* an aspect ratio, so it shares an
           area by construction. Distinct areas cannot be 4 here and asserting it
           would be asserting a layout that does not exist below `nav`.
         - **Desktop** is 8/4 over 5/7: three left edges (0, the 8-column seam,
           the 5-column seam), four widths, two rows, four areas.

         The three-tile version read `{2,2,2,2}` and `{2,2,2,3}`. Re-pinned here
         rather than loosened to `>=`, which is the Phase 4 lesson: a comparison
         that cannot fail on a stale count is not a check. */
      const mosaic =
        width < 1241
          ? { edges: 2, widths: 2, rows: 3, areas: 3 }
          : { edges: 3, widths: 4, rows: 2, areas: 4 };
      check(
        `chapter mosaic is asymmetric at ${width}px`,
        geometry.chapterCount === 4 &&
          geometry.chapterLeftEdges === mosaic.edges &&
          geometry.chapterWidths === mosaic.widths &&
          geometry.chapterRows === mosaic.rows &&
          geometry.chapterAreas === mosaic.areas,
        `${JSON.stringify({
          count: geometry.chapterCount,
          edges: geometry.chapterLeftEdges,
          widths: geometry.chapterWidths,
          rows: geometry.chapterRows,
          areas: geometry.chapterAreas,
        })} want ${JSON.stringify(mosaic)}`,
      );
      /* **This replaces a six-item / two-featured / N-up assertion.** Phase 6
         removed the grid: `data-featured` does not exist any more, because
         promoting two of six to full width was how that component created
         emphasis and this one creates it with the ratio ladder instead. */
      check(
        `the experience sequence is three alternating stories, not a grid, at ${width}px`,
        geometry.experienceCount === 3 &&
          geometry.experienceButtons === 0 &&
          !geometry.experienceCarousel &&
          (!desktop ||
            (geometry.experienceRatios === 3 &&
              geometry.experienceSides.every(
                (side, i) => i === 0 || (side !== null && side !== geometry.experienceSides[i - 1]),
              ))),
        JSON.stringify({
          count: geometry.experienceCount,
          sides: geometry.experienceSides,
          ratios: geometry.experienceRatios,
          buttons: geometry.experienceButtons,
        }),
      );
      check(
        `the journeys are three cards in a plain row, not a carousel, at ${width}px`,
        geometry.journeyCount === 3 &&
          geometry.journeyColumns === expectedJourneyColumns &&
          !geometry.journeyCarousel,
        JSON.stringify({
          count: geometry.journeyCount,
          columns: geometry.journeyColumns,
          want: expectedJourneyColumns,
          carousel: geometry.journeyCarousel,
        }),
      );
      check(`no horizontal overflow at ${width}px`, geometry.overflow <= 1, `${geometry.overflow}px`);
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    const semantics = await page.evaluate(() => {
      const chapters = document.querySelector('[data-component="ChapterMosaic"]');
      const reasons = document.querySelector('[data-component="ReasonsSection"]');
      return {
        /* ⚠ **Inverted, deliberately.** This asserted `false` under decision H,
           which had dropped "Tanzania. The Whole Book." and wanted the numbering
           kept out of the cards by force. Decision A reversed that, so the same
           property is now a requirement rather than a prohibition — and it is
           kept as a check rather than deleted because a gallery that silently
           lost its numbering would otherwise look identical to one that never
           had it. */
        /* ⚠ Read off a **boundary-aware** clone, not `textContent`. The label and
           the chapter name are adjacent elements, and `textContent` runs them
           together as `CHAPTER 01Northern Tanzania` — where `\b` after `01`
           cannot match, because `1` and `N` are both word characters. The first
           version of this check reported `0 of 4` over a gallery that was
           rendering all four. Same trap as `PROSE_WORDS` in the journey gate. */
        chapterNumbers: (() => {
          if (!chapters) return 0;
          const clone = chapters.cloneNode(true);
          for (const el of [...clone.querySelectorAll('*')])
            el.after(document.createTextNode(' '));
          const text = clone.textContent.replace(/\s+/g, ' ');
          return ['01', '02', '03', '04'].filter((n) =>
            new RegExp(`CHAPTER\\s+${n}\\b`).test(text),
          ).length;
        })(),
        /* No tagline, no paragraph, no button: the tile is a number, a name and
           a photograph. `a` counts the tile links themselves, which is why the
           floor is on `button` and on prose elements instead. */
        chapterProse: chapters?.querySelectorAll('[data-chapter] p').length ?? 0,
        chapterButtons: chapters?.querySelectorAll('[data-chapter] button').length ?? 0,
        reasonCount: reasons?.querySelectorAll('[data-reason]').length ?? 0,
        reasonImages: reasons?.querySelectorAll('img').length ?? 0,
        reasonIcons: reasons?.querySelectorAll('svg').length ?? 0,
      };
    });
    check(
      'the gallery carries CHAPTER 01–04',
      semantics.chapterNumbers === 4,
      `${semantics.chapterNumbers} of 4 numbers found`,
    );
    check(
      'chapter tiles carry no description copy and no buttons',
      semantics.chapterProse === 4 && semantics.chapterButtons === 0,
      `${semantics.chapterProse} paragraphs (want 4, the chapter labels), ${semantics.chapterButtons} buttons`,
    );
    check('three reasons form a text-only list with no image or icon cards', semantics.reasonCount === 3 && semantics.reasonImages === 0 && semantics.reasonIcons === 0, JSON.stringify(semantics));

    const pairings = await page.evaluate(CONTRAST_PROBE);
    const componentNames = new Set(COMPONENTS.map(([name]) => name));
    const editorialPairings = pairings.filter((pairing) => componentNames.has(pairing.component));
    const solidFailures = editorialPairings.filter((pairing) => pairing.ratio < pairing.min);
    check(
      'solid-ground editorial text clears rendered contrast',
      editorialPairings.length >= 25 && solidFailures.length === 0,
      `${editorialPairings.length} runs, ${solidFailures.length} below threshold`,
    );

    /* Measured at two widths, not one, because a bottom-weighted gradient is a
       different problem at each: the overlay's line box sits a few percent up a
       tall band at 1440px and two or three times further up a short one at
       390px. Same photograph, same gradient, twice as far into the ramp — so
       1440 alone would measure the easy end of the property the scrim
       derivations were done for.

       ⚠ **Ten photographs became four in Phase 4, and that is a removal rather
       than a regression.** Six of the ten were the manifesto's beat captions:
       one place name over each photograph, each needing its own derived scrim,
       which findings §21 recorded as costing the brief more than it could pay.
       The compact manifesto sets nothing over its picture at all, so it has no
       `data-over-media` subtree, no scrim, and nothing here to measure.

       ⚠ **And 16 runs became 6 in Phase 5, then 8 under decision X.** The
       overlays are `DestinationGrid`'s no longer; each one used to carry an
       `h3`, a tagline, a paragraph and a button — four runs a tile, over four
       tiles — and now carries `CHAPTER 0N` and a chapter name, two runs a tile.
       Over the restored four tiles that is 8.

       The exact counts move with the content rather than being loosened to
       `>= 1`, and the round trip is the evidence that this is worth doing: when
       the coast came back, **this check failed while reporting `0 failures`** —
       4 photographs and 8 runs against a pinned 3 and 6. A floor of `>= 1` would
       have gone green over a gallery it was no longer measuring, which is
       exactly how a selector matching nothing gets reported as a passing scrim
       (findings §32).

       The selector keeps naming `ManifestoSection`. If an overlay is ever put
       back on that photograph it is measured the day it lands, and the section
       count below fails until this comment is revisited, which is the intent. */
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(150);
      const media = await measureOverMedia(
        page,
        '[data-component="ManifestoSection"] [data-over-media], [data-component="ChapterMosaic"] [data-over-media]',
      );
      check(
        `chapter overlays clear contrast over every photograph at ${width}px`,
        media.sections === 4 && media.measured >= 8 && media.failures.length === 0,
        `${media.sections} photographs, ${media.measured} text runs, ${media.failures.length} failures` +
          (media.failures.length
            ? ` — worst ${media.failures
                .slice()
                .sort((a, b) => a.ratio - b.ratio)
                .slice(0, 3)
                .map((f) => `"${f.text}" ${f.ratio} < ${f.min}`)
                .join(', ')}`
            : ''),
      );
    }
    await page.setViewportSize({ width: 1440, height: 1000 });

    /* Reduced motion, both ways round. The page above runs under `reduce`, and
       a component that animates only when motion is allowed would pass there
       and ship the animation to everyone who never asked for less of it. The
       manifesto's claim is stronger than a reduced-motion path — it says the
       photographs are composition rather than reveal effects — so the check is
       that neither setting produces motion. */
    for (const motion of ['reduce', 'no-preference']) {
      await page.emulateMedia({ reducedMotion: motion });
      await page.reload({ waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const still = await page.evaluate(() => {
        const root = document.querySelector('[data-component="ManifestoSection"]');
        const nodes = root ? [...root.querySelectorAll('*')] : [];
        const animated = nodes
          .filter((el) => {
            const cs = getComputedStyle(el);
            return cs.animationName !== 'none' || cs.transitionDuration !== '0s';
          })
          .map((el) => el.tagName);
        return { nodes: nodes.length, images: root ? root.querySelectorAll('img').length : 0, animated };
      });
      check(
        `manifesto adds no motion under prefers-reduced-motion: ${motion}`,
        still.images === 1 && still.nodes > 0 && still.animated.length === 0,
        `${still.nodes} nodes, ${still.images} image, ${still.animated.length} animated ${still.animated.slice(0, 4).join(',')}`,
      );
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });

    /* Cumulative layout shift, on the staged homepage rather than the gallery:
       the gallery stacks components with headings between them, and the thing
       worth measuring is the photographs in the sequence they actually ship in.
       The observer is installed with `addInitScript` so it is running before the
       document's first paint — registered after load it would report a clean
       zero for shifts that had already happened. */
    const clsPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    clsPage.on('requestfailed', (r) => failed.push(r.url()));
    clsPage.on('response', (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    });
    await clsPage.addInitScript(() => {
      window.__shifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          // `hadRecentInput` excludes shifts a user's own click or keypress
          // caused. Programmatic scrolling does not set it, which is what makes
          // a scripted scroll a legitimate way to trigger the lazy images.
          if (!entry.hadRecentInput) {
            window.__shifts.push({
              value: entry.value,
              sources: (entry.sources ?? []).map((source) => source.node?.nodeName ?? '?'),
            });
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await clsPage.goto(`${BASE}/components/homepage`, { waitUntil: 'networkidle' });
    await clsPage.evaluate(() => document.fonts.ready);

    /* `behavior: 'instant'`, not the default. `globals.css` sets
       `scroll-behavior: smooth` on the root, so a plain `scrollTo` *animates* —
       the viewport chases a target it has not reached while the next step is
       already being set, and eleven thousand pixels of homepage go past under a
       moving window. The liveness check below is what caught it: it injected a
       displacement while the page was still 11,691px from where the script
       believed it was. */
    const pageHeight = await clsPage.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < pageHeight; y += 700) {
      await clsPage.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);
      await clsPage.waitForTimeout(120);
    }
    await clsPage.waitForTimeout(500);

    const shift = await clsPage.evaluate(() => ({
      cls: window.__shifts.reduce((total, entry) => total + entry.value, 0),
      count: window.__shifts.length,
      worst: window.__shifts.slice().sort((a, b) => b.value - a.value)[0] ?? null,
      /* `[data-manifesto]`, the section's own marker — **not**
         `[data-component="ManifestoSection"]`, which the component gallery adds
         and this page does not have. The old `[data-manifesto-beat]` selector
         happened to work on both routes, so swapping it for a gallery-only
         attribute silently measured zero images here and reported `0 of 0`. */
      images: document.querySelectorAll('[data-manifesto] img').length,
      loaded: [...document.querySelectorAll('[data-manifesto] img')].filter((img) => img.complete && img.naturalWidth > 0).length,
    }));
    /* The point of this check is that the CLS number below was measured against
       images that actually arrived — a lazy photograph that never loads shifts
       nothing and reports a perfect score. One image now instead of six, so the
       floor moves with the composition; `>= 1` rather than `=== 1` because a
       later phase adding a photograph here should not have to edit this line to
       keep the guarantee. */
    check(
      'every manifesto photograph actually loaded during the scroll',
      shift.images >= 1 && shift.loaded === shift.images,
      `${shift.loaded} of ${shift.images}`,
    );
    check(
      'staged homepage holds cumulative layout shift inside the 0.1 CWV bound',
      shift.cls <= 0.1,
      `CLS ${shift.cls.toFixed(4)} over ${shift.count} shifts, worst ${shift.worst ? `${shift.worst.value.toFixed(4)} ${shift.worst.sources.join(',')}` : 'none'}`,
    );

    /* **The zero above has to be earned.** A clean CLS and an observer that
       never attached print the same number, and the second one cannot fail —
       which is the shape of every silent hole this suite has found so far (the
       nav measured by neither contrast probe, the `opsz` assertion over a face
       with no such axis, 18 resolved runs where 118 elements held text).
       Removing the manifesto's reserved aspect box does *not* separate them:
       `next/image` writes `width` and `height` attributes, the browser derives
       the ratio from those, and the space stays reserved anyway. So the probe
       is asked to see a shift that is manufactured on purpose, after the real
       measurement is banked. */
    const live = await clsPage.evaluate(async () => {
      // Back to the top first, and *verified* there: a layout shift is only
      // reported for content inside the viewport, so injecting one 11,000px
      // above the visible window measures nothing and reads as a clean page.
      window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 200));
      const scrollY = window.scrollY;
      const before = window.__shifts.length;
      const shim = document.createElement('div');
      shim.style.height = '400px';
      document.body.prepend(shim);
      await new Promise((resolve) => setTimeout(resolve, 400));
      return { before, after: window.__shifts.length, scrollY };
    });
    check(
      'the layout-shift observer is attached and can see a shift',
      live.after > live.before && live.scrollY === 0,
      `${live.before} shifts before an injected 400px displacement, ${live.after} after, at scrollY ${live.scrollY}`,
    );
    await clsPage.close();

    check('no failed or 4xx/5xx asset requests', failed.length === 0, failed.slice(0, 6).join(' | '));
  } finally {
    await browser.close();
    await server.close();
  }

  const failures = results.filter((result) => !result.pass);
  console.log(
    `\nHOMEPAGE COMPONENT GATE: ${failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`}`,
  );
  if (failures.length) process.exitCode = 1;
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
