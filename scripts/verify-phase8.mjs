#!/usr/bin/env node
/**
 * Phase 8 gate. Drives the built `/components` gallery and checks that the five
 * new About-page components do what Phase 8 claims.
 *
 * The subject is **the components**, not the page — Phase 9 assembles the route
 * and Phase 10 measures it as a document. What is in scope here is everything
 * that is a property of a component in isolation:
 *
 *   1. all five render, with copy derived from the extraction at run time
 *   2. Vision before Mission in the DOM, while the extraction is still
 *      Mission-first — the `row-reverse` trap, asserted in both directions
 *   3. the counter strip **overlaps the band above it** (-4em, -1em at mobile).
 *      Built as a band that merely sits below the CTA, the design is gone
 *   4. the inverted first cell, and which numerals may be gold
 *   5. the count-up: the server renders the real figures, the client animates
 *      them, and `prefers-reduced-motion` stops it outright
 *   6. contrast on the **rendered DOM**, plus a pixel probe for every copy block
 *      sitting on photography — banner, vision, mission and the About CTA band,
 *      whose background photograph the homepage's band does not have
 *   7. no gold text on a light ground, named explicitly because three Phase 3
 *      components broke that rule while a palette audit passed
 *
 * ## Why the expected strings come from the extraction and not from the module
 *
 * `src/content/about.ts` is what the gallery renders, so comparing the page
 * against it would only prove React works. `raw/about/content.json` is the
 * independent source, read here at run time, so this gate cannot drift from the
 * extraction even if the content module does. Phase 7 asserts the module against
 * the same file; this asserts the pixels against it.
 *
 * Usage: node scripts/verify-phase8.mjs   (run `npm run build` first)
 */
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { rawDir } from './lib/paths.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3118;
const BASE = `http://127.0.0.1:${PORT}`;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* Tokens as the browser computes them, so a palette edit shows up here rather
   than silently passing. */
const GOLD = 'rgb(199, 140, 0)';
const GOLD_HOVER = 'rgb(217, 162, 26)';
/* `BROWN` and `SLATE` used to live here. The contrast uplift moved the counter
   strip off both — brown at 9.42:1 on paper and slate at 4.91:1 under gold both
   sat below nomad's floors — and an unreferenced colour constant in a gate is
   the same hazard as an unreferenced token in a stylesheet: it reads as a rule
   that is being enforced. */
const INK = 'rgb(22, 26, 29)';
const BROWN_DEEP = 'rgb(43, 30, 10)';
const WHITE = 'rgb(255, 255, 255)';

/**
 * One element's text, read with `textContent` rather than `innerText`.
 *
 * The distinction is load-bearing for the casing checks below and cost Phase 4
 * four false failures: `innerText` applies `text-transform`, and this design
 * uppercases every eyebrow in CSS. Read that way, the correctly-cased
 * "Meet Our Team" comes back as "MEET OUR TEAM" and the check that exists to
 * prove the casing was fixed reports that it was not.
 */
const TEXT_OF = (selector) => {
  const el = document.querySelector(selector);
  return el ? el.textContent.trim() : null;
};

const main = async () => {
  /* The extraction, read at run time — see the note at the top. */
  const raw = JSON.parse(await readFile(`${rawDir('about')}/content.json`, 'utf8'));
  const sections = raw.sections;
  const widgets = (i) => sections[i].widgets;
  const banner = widgets(1)[0];
  const vm = widgets(3);
  const statement = widgets(4);
  const counters = widgets(6).filter((w) => w.type.startsWith('counter'));
  const teamWidgets = widgets(7);
  const teamEyebrow = teamWidgets[0];
  const teamHeading = teamWidgets[1];
  const teamMembers = teamWidgets.filter((w) => w.type.startsWith('icon-box'));

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const failedRequests = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(`${BASE}/components`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /* ------------------------------------------- 1. all five render, with copy */
    const NEEDLES = [
      ['PageBanner', banner.text],
      ['VisionMission', vm.find((w) => w.text === 'Vision').text],
      ['StatementSection', statement[0].text],
      ['CounterStrip', counters[0].title],
      ['TeamGrid', teamMembers[0].title],
    ];
    for (const [name, needle] of NEEDLES) {
      const found = await page.evaluate(
        ([n, text]) => {
          const el = document.querySelector(`[data-component="${n}"]`);
          if (!el) return { present: false };
          return {
            present: true,
            height: Math.round(el.getBoundingClientRect().height),
            hasText: el.textContent.includes(text),
          };
        },
        [name, needle],
      );
      check(
        `${name} renders`,
        found.present && found.height > 40 && found.hasText,
        found.present
          ? `${found.height}px, "${needle.slice(0, 32)}" ${found.hasText ? 'present' : 'MISSING'}`
          : 'absent',
      );
    }

    /* --------------------------- 2. the banner is the page title, in an `h1` */
    const bannerHeading = await page.evaluate(() => {
      const el = document.querySelector('[data-component="PageBanner"] h1');
      return el ? { tag: el.tagName, text: el.textContent.trim() } : null;
    });
    check(
      'PageBanner renders the title as an h1, verbatim',
      bannerHeading?.tag === 'H1' && bannerHeading.text === banner.text,
      `<${bannerHeading?.tag?.toLowerCase()}> "${bannerHeading?.text}" vs extraction "${banner.text}"`,
    );

    /* ------------------------------------ 3. the row-reverse trap, both ways */
    // The extraction must still be Mission-first. If the live site is ever
    // re-authored the trap has to re-announce itself rather than quietly
    // inverting our page — the same both-directions rule decision H gets.
    const extractionOrder = vm.filter((w) => w.type.startsWith('heading')).map((w) => w.text);
    check(
      'the extraction is still Mission-first (the original is row-reverse)',
      extractionOrder[0] === 'Mission' && extractionOrder[1] === 'Vision',
      extractionOrder.join(' then '),
    );

    const renderedOrder = await page.evaluate(() =>
      [...document.querySelectorAll('[data-component="VisionMission"] h2')].map((h) =>
        h.textContent.trim(),
      ),
    );
    check(
      'VisionMission renders Vision first — reading order matches visual order',
      renderedOrder[0] === 'Vision' && renderedOrder[1] === 'Mission',
      `${renderedOrder.join(' then ')} — the original reads its panels in the opposite order to the one it shows`,
    );

    // ...and the DOM order is also the left-to-right order, which is the whole
    // point of not reproducing the reversal.
    const panelGeometry = await page.evaluate(() =>
      [...document.querySelectorAll('[data-component="VisionMission"] [data-over-media]')].map(
        (el) => ({ id: el.dataset.overMedia, x: Math.round(el.getBoundingClientRect().left) }),
      ),
    );
    check(
      'Vision is the left column at 1440px',
      panelGeometry.length === 2 &&
        panelGeometry[0].id === 'vision' &&
        panelGeometry[0].x < panelGeometry[1].x,
      panelGeometry.map((p) => `${p.id}@${p.x}px`).join(' '),
    );

    /* ---------------------------------------------------- 4. the counter strip */
    const counterCells = await page.evaluate(() =>
      [...document.querySelectorAll('[data-component="CounterStrip"] li')].map((li) => {
        const [figure, label] = li.querySelectorAll('p');
        return {
          bg: getComputedStyle(li).backgroundColor,
          figureColour: getComputedStyle(figure).color,
          figure: figure.querySelector('[aria-hidden]')?.textContent ?? '',
          truth: figure.querySelector('.sr-only')?.textContent ?? '',
          label: label.textContent.trim(),
          labelColour: getComputedStyle(label).color,
        };
      }),
    );

    check(
      'four counters, labelled and valued exactly as the extraction records',
      counterCells.length === counters.length &&
        counters.every(
          (c, i) =>
            counterCells[i].label === c.title &&
            counterCells[i].truth === `${c.prefix}${c.to}${c.suffix}`,
        ),
      counterCells.map((c) => `${c.truth} ${c.label}`).join(' · '),
    );

    check(
      'the first cell is inverted and the other three are not',
      counterCells[0]?.bg === INK && counterCells.slice(1).every((c) => c.bg === WHITE),
      counterCells.map((c) => c.bg).join(' | '),
    );

    /* The original sets all four numerals gold. Gold on white is 2.93:1, under
       even the 3:1 large-text floor, so gold survives only on the dark cell.
       The contrast uplift then moved both halves, because nomad's accent floor
       is 6.89:1 rather than AA's 4.5: gold on slate is 4.91:1 and gold-hover on
       slate only 6.24:1, so the inverted cell's ground is now ink, where
       gold-hover reaches 7.61:1. On the light cells brown was 9.42:1 against a
       12.57:1 primary floor; brown-deep is 14.38:1. */
    check(
      'gold-hover numeral on the inverted ink cell, brown-deep on the light ones',
      counterCells[0]?.figureColour === GOLD_HOVER &&
        counterCells.slice(1).every((c) => c.figureColour === BROWN_DEEP),
      counterCells.map((c) => c.figureColour).join(' | '),
    );

    /* ------------------------------------------ 5. the overlap, at two widths */
    // -4em from the tablet breakpoint, -1em below it. Measured as the gap
    // between the CTA band's bottom edge and the strip's top edge, because that
    // is the thing the design is; the margin value itself is an implementation
    // detail that a different technique could reach another way.
    const overlapAt = async (width, expected) => {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const geo = await page.evaluate(() => {
        const band = document.querySelector('[data-component="CtaBand-about"]');
        const strip = document.querySelector('[data-component="CounterStrip"] ul');
        const b = band.getBoundingClientRect();
        const s = strip.getBoundingClientRect();
        return { overlap: Math.round(b.bottom - s.top) };
      });
      check(
        `the counter strip overlaps the CTA band by ${expected}px at ${width}px`,
        Math.abs(geo.overlap - expected) <= 2,
        `${geo.overlap}px — the overlap is the section's whole visual signature`,
      );
    };
    await overlapAt(1440, 64); // -4em
    await overlapAt(390, 16); // -1em

    // The strip has to paint *above* the band, not merely sit over its box.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(250);
    const paintsAbove = await page.evaluate(() => {
      const strip = document.querySelector('[data-component="CounterStrip"] ul');
      const r = strip.getBoundingClientRect();
      strip.scrollIntoView({ block: 'center', behavior: 'instant' });
      const r2 = strip.getBoundingClientRect();
      const hit = document.elementFromPoint(r2.left + 20, r2.top + 4);
      return { inside: Boolean(hit && strip.contains(hit)), width: Math.round(r.width) };
    });
    check(
      'the strip paints above the CTA band rather than behind it',
      paintsAbove.inside,
      paintsAbove.inside ? 'hit test lands inside the strip' : 'the band is on top',
    );

    /* ------------------------------------------------------- 6. the team grid */
    const teamCards = await page.evaluate(() =>
      [...document.querySelectorAll('[data-component="TeamGrid"] li')].map((li) => {
        const monogram = li.querySelector('span[aria-hidden]');
        const [name, role] = li.querySelectorAll('div > p');
        return {
          monogram: monogram?.textContent.trim() ?? null,
          name: name?.textContent.trim() ?? '',
          role: role?.textContent.trim() ?? '',
          roleColour: role ? getComputedStyle(role).color : null,
          hasImage: Boolean(li.querySelector('img')),
        };
      }),
    );

    check(
      'four team cards, named as the extraction records',
      teamCards.length === teamMembers.length &&
        teamMembers.every((m, i) => teamCards[i].name === m.title),
      teamCards.map((c) => c.name).join(', '),
    );

    // Decision G. `hadzabe.jpg` is in the manifest and in public/assets/ — the
    // absence has to be asserted or it comes back by accident.
    check(
      'no team card carries a photograph (decision G)',
      teamCards.every((c) => !c.hasImage),
      `${teamCards.filter((c) => c.hasImage).length} with an <img>`,
    );
    const anyHadzabe = await page.evaluate(() =>
      [...document.querySelectorAll('img')].some((i) => i.src.toLowerCase().includes('hadzabe')),
    );
    check('hadzabe.jpg is not referenced anywhere on the page', !anyHadzabe);

    check(
      'the four monograms are distinct',
      new Set(teamCards.map((c) => c.monogram)).size === teamCards.length,
      teamCards.map((c) => c.monogram).join(' '),
    );

    // Authored casing, not the stylesheet's. Phase 6's `…Source` fields are what
    // make this checkable; the homepage still ships its eyebrows in capitals.
    const renderedEyebrow = await page.evaluate(
      TEXT_OF,
      '[data-component="TeamGrid"] .label-ui',
    );
    check(
      'the team eyebrow ships in authored casing, not the stylesheet\'s',
      renderedEyebrow === teamEyebrow.textSource,
      `"${renderedEyebrow}" — the live DOM reads "${teamEyebrow.text}"`,
    );

    // Decision H, both directions: the fix applied here, the defect still in the
    // extraction. Checking only the fix passes if someone "corrects" the source.
    const renderedTeamHeading = await page.evaluate(
      TEXT_OF,
      '[data-component="TeamGrid"] h2',
    );
    check(
      'decision H — "your safari", where the live site reads "your afari"',
      renderedTeamHeading?.includes('behind your safari') &&
        teamHeading.text.includes('behind your afari'),
      `"${renderedTeamHeading}"`,
    );

    const judith = teamMembers.find((m) => m.title === 'Judith');
    const judithCard = teamCards.find((c) => c.name === 'Judith');
    check(
      'decision H — "Reservation Manager", where the live site reads "Reservation manager"',
      judithCard?.role === 'Reservation Manager' &&
        judith.descriptionSource === 'Reservation manager',
      `"${judithCard?.role}"`,
    );

    /* 12px on brown needs 4.5:1 for AA, and gold-hover's 4.63:1 cleared it.
       nomad's floor is not AA: it has no accent tier at label size at all —
       every eyebrow, location line and role on its page is painted the primary
       colour, and its accent is reserved for link text. White on brown is
       10.64:1 and clears the 9.22:1 reversed floor. */
    check(
      'team roles are white on brown — nomad paints eyebrows primary, not accent',
      teamCards.every((c) => c.roleColour === WHITE),
      teamCards.map((c) => c.roleColour).join(' | '),
    );

    /* ------------------------------------------------ 7. the count-up animates */
    // Fresh page: the strip is far below the fold, so after hydration the client
    // has reset it to zero and is waiting for the observer.
    const anim = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await anim.goto(`${BASE}/components`, { waitUntil: 'networkidle' });
    await anim.waitForTimeout(600);

    const beforeScroll = await anim.evaluate(() =>
      [...document.querySelectorAll('[data-component="CounterStrip"] li p:first-child')].map(
        (p) => ({
          shown: p.querySelector('[aria-hidden]').textContent,
          truth: p.querySelector('.sr-only').textContent,
        }),
      ),
    );
    check(
      'the counters sit at zero until they are scrolled to',
      beforeScroll.every((c) => /^0/.test(c.shown)),
      beforeScroll.map((c) => c.shown).join(' '),
    );
    // ...and the real figure is in the accessibility tree the whole time, so a
    // reader landing mid-count is never read a number that is simply false.
    check(
      'the true figure is exposed to assistive tech while the numeral is still 0',
      counters.every((c, i) => beforeScroll[i].truth === `${c.prefix}${c.to}${c.suffix}`),
      beforeScroll.map((c) => c.truth).join(' '),
    );

    await anim.evaluate(() =>
      document
        .querySelector('[data-component="CounterStrip"]')
        .scrollIntoView({ block: 'center', behavior: 'instant' }),
    );
    await anim.waitForTimeout(1800);
    const afterScroll = await anim.evaluate(() =>
      [...document.querySelectorAll('[data-component="CounterStrip"] li p:first-child')].map((p) =>
        p.querySelector('[aria-hidden]').textContent,
      ),
    );
    check(
      'the counters reach their real figures once in view',
      counters.every((c, i) => afterScroll[i] === `${c.prefix}${c.to}${c.suffix}`),
      afterScroll.join(' '),
    );
    await anim.close();

    /* Reduced motion: not slower — off. Phase 5 defect #5's lesson, applied to
       the one thing on this page that moves. The figures must be correct
       *immediately*, including before any scrolling. */
    const reducedCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const reduced = await reducedCtx.newPage();
    await reduced.goto(`${BASE}/components`, { waitUntil: 'networkidle' });
    await reduced.waitForTimeout(600);
    const reducedValues = await reduced.evaluate(() =>
      [...document.querySelectorAll('[data-component="CounterStrip"] li p:first-child')].map((p) =>
        p.querySelector('[aria-hidden]').textContent,
      ),
    );
    check(
      'prefers-reduced-motion: the figures are final immediately, never animated',
      counters.every((c, i) => reducedValues[i] === `${c.prefix}${c.to}${c.suffix}`),
      reducedValues.join(' '),
    );
    await reducedCtx.close();

    /* ----------------------------------------------- 8. responsive behaviour */
    const columnsOf = (component) =>
      page.evaluate((c) => {
        const grid = document.querySelector(`[data-component="${c}"] ul`);
        return getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      }, component);

    for (const [width, counterCols, teamCols] of [
      [390, 2, 1],
      [768, 2, 2],
      [1440, 4, 4],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const [cc, tc] = [await columnsOf('CounterStrip'), await columnsOf('TeamGrid')];
      check(
        `grids reflow at ${width}px — counters ${counterCols}-up, team ${teamCols}-up`,
        cc === counterCols && tc === teamCols,
        `counters ${cc}-up, team ${tc}-up`,
      );

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      check(`no horizontal overflow at ${width}px`, overflow <= 1, `${overflow}px past the viewport`);
    }

    /* --------------------------------- 8b. the display face outside headings */
    /* This checked `font-variation-settings: "opsz" 11` until Phase 3 replaced
       Bodoni Moda with Petrona, **which has no `opsz` axis**. The old assertion
       would not have gone red — `getComputedStyle` returns the declared string,
       not a resolved axis — so it would have kept passing about a property that
       no longer exists. The axis-existence invariant moved to
       `scripts/verify-typography.mjs`, generalised to any declared axis against
       the face's real `fvar`. Findings §56.

       What stays here is the *subject* the check was written for: display type
       set in a `<p>` or a `<span>` does not get the `h1..h4, blockquote` rule,
       and both new components got that wrong first time. With Petrona the
       property that rule uniquely supplies is `font-weight: 400` — the display
       voice — and nothing in the build, the lint or the contrast probes can see
       a face rendering at the wrong weight. 136 runs across 7 tag types. */
    const displayWeight = await page.evaluate(() => {
      const wrong = [];
      let checked = 0;
      for (const el of document.querySelectorAll('[data-component] *')) {
        const cs = getComputedStyle(el);
        // `displaySerif` is the family name `next/font` generates from the
        // `variable` in fonts.ts, not the CSS custom-property name.
        if (!cs.fontFamily.startsWith('displaySerif')) continue;
        if (!el.textContent.trim()) continue;
        if (el.getClientRects().length === 0) continue;
        checked += 1;
        if (cs.fontWeight !== '400') {
          wrong.push(
            `${el.closest('[data-component]').dataset.component} <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 20)}" → ${cs.fontWeight}`,
          );
        }
      }
      return { checked, wrong };
    });
    check(
      `every display-serif run renders at weight 400 — ${displayWeight.checked} runs`,
      displayWeight.checked > 0 && displayWeight.wrong.length === 0,
      displayWeight.wrong.length
        ? displayWeight.wrong.slice(0, 6).join(' | ')
        : 'the display voice throughout, headings and non-headings alike',
    );

    /* ------------------------------------------------ 9. contrast, two probes */
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);

    const pairings = await page.evaluate(CONTRAST_PROBE);
    const failures = pairings.filter((p) => p.ratio < p.min);
    check(
      `rendered text contrast — ${pairings.length} pairings measured off the DOM`,
      failures.length === 0,
      `${failures.length} below threshold`,
    );
    for (const f of failures) {
      console.log(
        `         ${f.component} · "${f.text}" · ${f.colour} at ${f.size}px · ` +
          `${f.ratio}:1 needs ${f.min}${f.large ? ' (large)' : ''}`,
      );
    }

    /* The named check the plan asks for. Filtered out of the probe's own output
       rather than re-walked: two implementations of "which ground is behind
       this text" is two chances to be wrong, and Phase 5 already paid for one
       of them. Gold is legal on a dark ground and nowhere else — the palette
       audit records the rule and three Phase 3 components broke it anyway. */
    /* The gold *family*: the uplift moved both deliberate uses from `gold` to
       `gold-hover` (7.61:1 on ink against nomad's 6.89 accent floor, where plain
       gold is 5.98:1). Filtering on `gold` alone would have found nothing and
       reported it as "no gold on a light ground" — the exact shape of failure
       the `reached` guard below exists to catch. */
    const goldRuns = pairings.filter((p) => p.colour === GOLD || p.colour === GOLD_HOVER);
    const goldOnLight = goldRuns.filter((p) => p.ratio < p.min);
    // The floor matters as much as the failure count: "0 gold runs failed" is
    // also what a page with no gold on it reports, and the inverted counter cell
    // is the one place on this page where gold text is deliberate. Without this
    // the check would go on passing if the accent were dropped entirely.
    // Both places gold is deliberate: the inverted counter cell and the team
    // monogram. Naming them is also what proves the monogram is *reachable* by a
    // probe at all — under the gradient it started as it was measured by
    // neither, which is how nine nav labels went unchecked in Phase 5.
    const goldIn = (component) => goldRuns.some((p) => p.component === component);
    const reached = ['CounterStrip', 'TeamGrid'].filter((c) => !goldIn(c));
    check(
      `no gold text on a light ground — ${goldRuns.length} gold runs resolved`,
      goldOnLight.length === 0 && reached.length === 0,
      goldOnLight.length
        ? goldOnLight.map((f) => `${f.component} "${f.text}" ${f.ratio}:1`).join(' | ')
        : reached.length
          ? `NO gold run resolved inside ${reached.join(' or ')} — unmeasured, not passing`
          : 'all clear; both deliberate uses of gold were resolved and both are on dark',
    );

    const declared = await page.evaluate(() =>
      [...document.querySelectorAll('[data-over-media]')].map((el) => el.dataset.overMedia),
    );
    check(
      'the new sections over photography are declared for the pixel probe',
      ['banner', 'vision', 'mission'].every((d) => declared.includes(d)),
      declared.filter(Boolean).join(', '),
    );

    const overMedia = await measureOverMedia(page);
    check(
      `contrast over photography — ${overMedia.measured} runs sampled pixel-by-pixel, 5th percentile`,
      overMedia.failures.length === 0,
      `${overMedia.failures.length} below threshold across ${overMedia.sections} subtrees`,
    );

    /* "0 below threshold" is equally true of a scrim that works and of a probe
       that sampled nothing — the Phase 7 hole exactly, where a walker returned
       23 of 26 strings and every check passed. Both scrims on this page were
       *derived* (`scripts/derive-scrim.mjs`), and a derivation is an argument;
       this is the observation. So the three new subtrees have to prove they
       were actually measured, by name and with the ratio they got. */
    const REQUIRED_RUNS = [
      ['PageBanner', banner.text],
      ['VisionMission', 'Vision'],
      ['VisionMission', vm.find((w) => w.text === 'Mission').text],
      // The About CTA band is the homepage's component over a photograph the
      // homepage's band does not have. Phase 7 flagged "the prop exists" as not
      // being "the section looks right"; this measures it.
      ['CtaBand-about', 'Are you ready to embark'],
    ];
    const missing = REQUIRED_RUNS.filter(
      ([component, needle]) =>
        !overMedia.runs.some((r) => r.component === component && r.text.startsWith(needle)),
    );
    check(
      'every copy block on photography was actually sampled, not merely declared',
      missing.length === 0,
      missing.length
        ? `NOT MEASURED: ${missing.map(([c, t]) => `${c} "${t}"`).join(' | ')}`
        : REQUIRED_RUNS.map(([c, t]) => {
            const r = overMedia.runs.find(
              (run) => run.component === c && run.text.startsWith(t),
            );
            return `${c} p5 ${r.ratio}:1`;
          }).join(' · '),
    );
    for (const f of overMedia.failures) {
      console.log(
        `         ${f.component} · "${f.text}" · rgba(${f.rgba.join(',')}) at ${f.size}px · ` +
          `p5 ${f.ratio}:1 needs ${f.min} (single worst pixel ${f.worst}:1)`,
      );
    }

    /* ------------------------------------------------------- 10. the network */
    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    await page.setViewportSize({ width: 1440, height: 1200 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({
      path: 'docs/design-references/terratanganyikasafaris.com/phase8-components.png',
      fullPage: true,
    });
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 8 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    process.exit(1);
  }
  console.log(`PHASE 8 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
