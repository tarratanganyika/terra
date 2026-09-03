#!/usr/bin/env node
/**
 * The **social-proof** gate — decision D, and decision AH underneath it.
 *
 * ## What this gate's subject actually is
 *
 * Every other gate in `scripts/` asserts that something is on a page. Half of
 * this one asserts that something is **not**, and that half is the deliverable.
 *
 * Decision AH (`home.ts:499`, and the deletion note in `HomepageEditorial`)
 * rules that *nothing presented as a traveller quotation may ship without an
 * approved source*. An exhaustive search of six approved sources found exactly
 * one quotation-shaped string on the whole project — the live site's lorem
 * ipsum attributed to "Benson" — so Phase 8 deleted the reviews section, the
 * carousel and the content export together. Decision D then asks for the
 * replacement to be **built and not shipped**: the component, its type, its
 * budget and this gate all land now; the quotation lands when input I3 does.
 *
 * A plan that says "we built it but wired nothing up" is a promise. The checks
 * below are what turns it into a measurement:
 *
 *   1. the component renders at `/components` as **one** quotation with
 *      attribution — a `figure`/`blockquote`/`figcaption` and no carousel
 *      machinery anywhere inside it, which is decision AH's stated structure
 *      ("no review carousel unless multiple verified testimonials later justify
 *      it") expressed as markup rather than as an intention
 *   2. **the homepage carries no quotation at all** — not the component, not a
 *      `blockquote`, and no testimonial-shaped export in `src/content/home.ts`.
 *      The content check is structural rather than by name, so a quote arriving
 *      under some other export name cannot slip past it
 *   3. the staged quote is **labelled a specimen on screen**, legibly, because
 *      a fixture that reads as a real review is the exact thing decision AH
 *      exists to prevent — and a disclaimer nobody can read is not a disclaimer,
 *      so it is measured for contrast and for a non-zero box like any other copy
 *   4. **the type refuses an unsourced quote.** `Testimonial.provenance` is
 *      required, and this gate proves it the only way a required field can be
 *      proven: by compiling a `Testimonial` that omits it and asserting `tsc`
 *      rejects the program. A structural read of the source would only assert
 *      that a `?` is absent from a line; this asserts the compiler's behaviour.
 *      The probe is compiled in a temp directory against its own `tsconfig`, so
 *      no file is ever written inside the repository
 *   5. the moment fits `HOMEPAGE_COPY_BUDGET.pullQuote` — the budget the
 *      `close: 45` docblock explicitly reserved for it ("a verified traveller
 *      quotation … should arrive with a budget of its own rather than eating the
 *      close's"). The specimen notice is excluded from the count for the same
 *      reason link labels are: it is scaffolding, and it does not ship
 *   6. geometry and hygiene — no right-edge overflow at the four plan widths,
 *      zero failed requests, and the quotation rendered in the display voice at
 *      weight 400
 *
 * ## Why the expectations are read, not typed
 *
 * The quotation, the author and the country are pulled out of
 * `src/app/components/fixtures.ts`, and the budget out of
 * `src/types/content.ts`, by narrow regexes over the source — the same device
 * and the same reasoning as `verify-homepage-journey.mjs`'s `readBudget`. A gate
 * that restates the copy it checks is a second copy of the content, and this
 * repo has already been bitten by one: `fixtures.ts` announced itself as
 * verbatim and was silently paraphrased while three gates passed over it. The
 * patterns are deliberately narrow, so moving either literal fails loudly here
 * rather than reading a stale expectation.
 *
 * Usage:  node scripts/verify-pullquote.mjs   (run `npm run build` first)
 * ⚠ Run it alone — the same WSL2/chromium constraint as the other browser gates.
 */
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { CONTRAST_PROBE } from './lib/contrast-probe.mjs';
import { loadContentModule } from './lib/load-content.mjs';
import { withServer } from './lib/server.mjs';

const execFileAsync = promisify(execFile);

const PORT = 3253;

const TYPES_FILE = 'src/types/content.ts';
const FIXTURES_FILE = 'src/app/components/fixtures.ts';

/** The four plan widths, at the heights every instrument in this plan used. */
const VIEWPORTS = [
  { width: 390, height: 844, label: 'phone' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1440, height: 900, label: 'laptop' },
  { width: 1800, height: 1000, label: 'desktop' },
];

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* -------------------------------------------------------------------------- */
/* Expectations, read out of the source they belong to                        */
/* -------------------------------------------------------------------------- */

/** One numeric field out of the `HOMEPAGE_COPY_BUDGET` literal. */
const readBudget = (source, key) => {
  const block = source.match(/export const HOMEPAGE_COPY_BUDGET = \{([\s\S]*?)\n\} as const;/);
  if (!block) throw new Error('HOMEPAGE_COPY_BUDGET not found in src/types/content.ts');
  const hit = block[1].match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*(\\d+)\\s*,`));
  if (!hit) throw new Error(`HOMEPAGE_COPY_BUDGET.${key} not found`);
  return Number(hit[1]);
};

/**
 * One string field out of the `pullQuote` fixture literal.
 *
 * Both quote styles are accepted because the quotation itself contains an
 * apostrophe, which the formatter renders by switching the literal to double
 * quotes rather than by escaping — a single-quote-only pattern would fail on
 * the one field it most needs to read.
 */
const readFixtureField = (source, field) => {
  const block = source.match(/export const pullQuote: Testimonial = \{([\s\S]*?)\n\};/);
  if (!block) throw new Error(`the pullQuote fixture was not found in ${FIXTURES_FILE}`);
  const hit = block[1].match(new RegExp(`(?:^|\\n)\\s*${field}:\\s*(?:'([^']*)'|"([^"]*)")`));
  if (!hit) throw new Error(`pullQuote.${field} not found in ${FIXTURES_FILE}`);
  return hit[1] ?? hit[2];
};

/**
 * Anything shaped like a traveller quotation, anywhere in a content module.
 *
 * By **shape**, not by export name. Decision AH's rule is about what a value is,
 * not what it is called, and a check keyed to the name `testimonial` would pass
 * over `voices`, `praise` or a quote smuggled into an existing section's copy as
 * a new field. Walks the whole export graph and reports the path of anything
 * carrying a quote-and-attribution pair.
 */
const quoteShaped = (value, path = '$', seen = new Set()) => {
  if (value === null || typeof value !== 'object') return [];
  if (seen.has(value)) return [];
  seen.add(value);
  const hits = [];
  if (!Array.isArray(value)) {
    const keys = Object.keys(value);
    const hasQuote = keys.some((k) => /^(quote|testimonial|review)$/i.test(k));
    const hasAttribution = keys.some((k) => /^(author|attribution|reviewer|traveller|traveler)$/i.test(k));
    if (hasQuote && hasAttribution) hits.push(path);
  }
  for (const [key, child] of Object.entries(value)) {
    hits.push(...quoteShaped(child, `${path}.${key}`, seen));
  }
  return hits;
};

/**
 * Right-edge overhang only.
 *
 * Phase 1 corrected this measure once already: a probe that counted
 * off-canvas-*left* elements named the closed nav drawer, which does not grow
 * `scrollWidth`. Overhang past the right edge is the property a reader meets.
 */
const OVERFLOW_PROBE = () => {
  const vw = document.documentElement.clientWidth;
  const offenders = [];
  for (const el of document.querySelectorAll('[data-pull-quote], [data-pull-quote] *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const overhang = Math.round(r.right - vw);
    if (overhang > 1) {
      offenders.push({
        tag: el.tagName.toLowerCase(),
        cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60),
        overhang,
      });
    }
  }
  offenders.sort((a, b) => b.overhang - a.overhang);
  return {
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: vw,
    worst: offenders.slice(0, 3),
  };
};

/**
 * Whitespace-separated runs of the visible prose of the moment, excluding link
 * and button labels **and the specimen notice**.
 *
 * The notice is excluded on the same footing as a link label: it is scaffolding
 * that exists only while the quote is a specimen, and it cannot ship, so
 * charging it to a budget that governs shipped copy would measure the wrong
 * thing in both directions — inflating the count now and deflating it the day a
 * sourced quote replaces the fixture.
 */
const PROSE_WORDS = `(root) => {
  const clone = root.cloneNode(true);
  for (const el of clone.querySelectorAll('a, button, [data-specimen-notice]')) el.remove();
  for (const el of [...clone.querySelectorAll('*')]) el.after(document.createTextNode(' '));
  const text = clone.textContent.replace(/\\s+/g, ' ').trim();
  return text ? text.split(' ').length : 0;
}`;

/* -------------------------------------------------------------------------- */
/* 4. The type refuses an unsourced quote                                     */
/* -------------------------------------------------------------------------- */

/**
 * Compile a `Testimonial` with no `provenance` and assert the compiler rejects
 * it, then compile the same literal **with** provenance and assert it is
 * accepted.
 *
 * The second half is not ceremony. A negative type test passes for free if the
 * import path is wrong, the alias does not resolve or the file fails to parse —
 * every one of those produces "tsc errored", which is what the check is looking
 * for. The positive control is what distinguishes "the field is required" from
 * "nothing compiled at all", and it is the same class of hole as a contrast
 * probe reporting zero failures because its selector matched nothing.
 *
 * `src/types/content.ts` imports nothing, so both probes compile in a temp
 * directory with a tsconfig of their own. Nothing is ever written inside the
 * repository, which means a crashed run cannot leave a file behind that breaks
 * the next `npm run build`.
 */
const SOURCED = `{ kind: 'sourced', source: 'x', collected: '2026-01-01', approvedBy: 'y' }`;
const probeTypes = async () => {
  const dir = await mkdtemp(join(tmpdir(), 'terra-provenance-'));
  try {
    await writeFile(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          noEmit: true,
          target: 'ES2017',
          module: 'esnext',
          moduleResolution: 'bundler',
          skipLibCheck: true,
          paths: { '@/*': [`${resolve('src')}/*`] },
        },
        include: ['probe.ts'],
      }),
    );

    const compile = async (body) => {
      await writeFile(join(dir, 'probe.ts'), body);
      try {
        await execFileAsync('npx', ['tsc', '--project', dir], { cwd: process.cwd() });
        return { ok: true, output: '' };
      } catch (err) {
        return { ok: false, output: `${err.stdout ?? ''}${err.stderr ?? ''}`.trim() };
      }
    };

    const literal = (extra) =>
      `import type { Testimonial } from '@/types/content';\n` +
      `export const t: Testimonial = { id: 'p', quote: 'q', author: 'a', country: 'c'${extra} };\n`;

    const withoutProvenance = await compile(literal(''));
    const withProvenance = await compile(literal(`, provenance: ${SOURCED}`));
    return { withoutProvenance, withProvenance };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

/* -------------------------------------------------------------------------- */

async function main() {
  const typesSource = await readFile(TYPES_FILE, 'utf8');
  const fixturesSource = await readFile(FIXTURES_FILE, 'utf8');

  /* -- 4. the type, before anything is launched. ------------------------- */
  let budget = null;
  try {
    budget = readBudget(typesSource, 'pullQuote');
    check('HOMEPAGE_COPY_BUDGET.pullQuote exists', true, `${budget} words`);
  } catch (err) {
    check('HOMEPAGE_COPY_BUDGET.pullQuote exists', false, err.message);
  }

  let expected = null;
  try {
    expected = {
      quote: readFixtureField(fixturesSource, 'quote'),
      author: readFixtureField(fixturesSource, 'author'),
      country: readFixtureField(fixturesSource, 'country'),
    };
    check(
      'the pullQuote fixture is readable from source',
      true,
      `"${expected.quote.slice(0, 40)}…" — ${expected.author}, ${expected.country}`,
    );
  } catch (err) {
    check('the pullQuote fixture is readable from source', false, err.message);
  }

  try {
    const { withoutProvenance, withProvenance } = await probeTypes();
    check(
      'a Testimonial without provenance does not type-check',
      !withoutProvenance.ok && /provenance/.test(withoutProvenance.output),
      withoutProvenance.ok
        ? 'tsc accepted an unsourced quotation — decision AH is unenforced'
        : withoutProvenance.output.split('\n')[0],
    );
    check(
      'the same literal with provenance does type-check — the positive control',
      withProvenance.ok,
      withProvenance.ok ? 'so the negative above is the field, not a broken probe' : withProvenance.output.split('\n')[0],
    );
  } catch (err) {
    check('a Testimonial without provenance does not type-check', false, err.message);
    check('the same literal with provenance does type-check — the positive control', false, err.message);
  }

  /* -- 2b. nothing testimonial-shaped in the homepage content. ----------- */
  try {
    const home = await loadContentModule('home');
    const hits = quoteShaped({ ...home });
    check(
      'src/content/home.ts exports nothing shaped like a traveller quotation',
      hits.length === 0,
      hits.length ? hits.join(' · ') : 'decision AH holds at the content layer',
    );
  } catch (err) {
    check('src/content/home.ts exports nothing shaped like a traveller quotation', false, err.message);
  }

  await withServer(PORT, async (BASE) => {
    const browser = await chromium.launch();
    try {
      const failed = [];
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      page.on('requestfailed', (r) => failed.push(r.url()));
      page.on('response', (r) => {
        if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
      });
      await page.goto(`${BASE}/components`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      /* -- 1. one quotation with attribution, and no carousel. ------------ */
      const shape = await page.evaluate(() => {
        const root = document.querySelector('[data-component="PullQuote"]');
        if (!root) return null;
        const quote = root.querySelector('[data-pull-quote]');
        return {
          height: Math.round(root.getBoundingClientRect().height),
          roots: root.querySelectorAll('[data-pull-quote]').length,
          figures: root.querySelectorAll('figure').length,
          blockquotes: root.querySelectorAll('blockquote').length,
          figcaptions: root.querySelectorAll('figcaption').length,
          carousel: [
            ...root.querySelectorAll(
              'button, [data-carousel], [data-slide], [role="tablist"], [aria-roledescription="carousel"]',
            ),
          ].map((el) => el.tagName.toLowerCase() + (el.dataset.carousel !== undefined ? '[data-carousel]' : '')),
          quoteText: root.querySelector('blockquote')?.textContent.replace(/\s+/g, ' ').trim() ?? '',
          captionText: root.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ').trim() ?? '',
          provenance: quote?.getAttribute('data-provenance') ?? null,
        };
      });

      check('PullQuote renders at /components', !!shape && shape.height > 0, shape ? `${shape.height}px` : 'absent');

      if (shape) {
        check(
          'exactly one quotation — decision AH: a pull quote, not a carousel',
          shape.roots === 1 && shape.figures === 1 && shape.blockquotes === 1 && shape.figcaptions === 1,
          `${shape.roots} roots · ${shape.figures} figure · ${shape.blockquotes} blockquote · ${shape.figcaptions} figcaption`,
        );
        check(
          'no carousel machinery inside it',
          shape.carousel.length === 0,
          shape.carousel.length ? shape.carousel.join(' · ') : 'no control, no slide, no tablist',
        );
        if (expected) {
          check(
            'the blockquote carries the fixture quotation verbatim',
            shape.quoteText.includes(expected.quote),
            shape.quoteText.slice(0, 64) || 'empty',
          );
          check(
            'the figcaption carries the attribution and the country',
            shape.captionText.includes(expected.author) && shape.captionText.includes(expected.country),
            shape.captionText || 'empty',
          );
        }
      }

      /* -- 3. the specimen is labelled, legibly. -------------------------- */
      const specimen = await page.evaluate(() => {
        const quote = document.querySelector('[data-component="PullQuote"] [data-pull-quote]');
        const notice = document.querySelector('[data-component="PullQuote"] [data-specimen-notice]');
        if (!notice) return { provenance: quote?.getAttribute('data-provenance') ?? null, notice: null };
        const rect = notice.getBoundingClientRect();
        const cs = getComputedStyle(notice);
        return {
          provenance: quote?.getAttribute('data-provenance') ?? null,
          notice: {
            text: notice.textContent.replace(/\s+/g, ' ').trim(),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            visible: cs.visibility !== 'hidden' && cs.opacity !== '0' && cs.display !== 'none',
          },
        };
      });
      check(
        'the staged quotation declares itself a specimen',
        specimen.provenance === 'specimen',
        `data-provenance=${specimen.provenance ?? 'absent'}`,
      );
      check(
        'and says so on screen, in a box a reader can see',
        !!specimen.notice && specimen.notice.visible && specimen.notice.height > 0 && specimen.notice.text.length > 0,
        specimen.notice ? `${specimen.notice.width}x${specimen.notice.height} — "${specimen.notice.text}"` : 'no notice',
      );

      /* -- 6a. the display voice. ----------------------------------------- */
      const voice = await page.evaluate(() => {
        const el = document.querySelector('[data-component="PullQuote"] blockquote');
        if (!el) return null;
        const cs = getComputedStyle(el);
        return { family: cs.fontFamily, weight: cs.fontWeight, size: Math.round(parseFloat(cs.fontSize)) };
      });
      check(
        'the quotation is set in the display voice at weight 400',
        !!voice && voice.family.startsWith('displaySerif') && voice.weight === '400',
        voice ? `${voice.family.split(',')[0]} ${voice.weight} ${voice.size}px` : 'no blockquote',
      );

      /* -- 5. the budget. -------------------------------------------------- */
      if (budget !== null) {
        const words = await page.evaluate(
          ({ selector, prose }) => {
            const root = document.querySelector(selector);
            if (!root) return -1;
            return new Function(`return ${prose}`)()(root);
          },
          { selector: '[data-component="PullQuote"] [data-pull-quote]', prose: PROSE_WORDS },
        );
        check(
          `the moment fits HOMEPAGE_COPY_BUDGET.pullQuote — ${words} of ${budget} words`,
          words > 0 && words <= budget,
          words < 0 ? 'no pull quote to count' : 'quotation and attribution, notice excluded',
        );
      }

      /* -- 6b. contrast of the quotation and its attribution. -------------- */
      const runs = (await page.evaluate(CONTRAST_PROBE)).filter((r) => r.component === 'PullQuote');
      const below = runs.filter((r) => r.ratio < r.min);
      check(
        `every PullQuote run clears its contrast floor — ${runs.length} runs`,
        runs.length > 0 && below.length === 0,
        below.length
          ? below.map((r) => `"${r.text}" ${r.ratio}:1 < ${r.min}`).join(' | ')
          : runs.length === 0
            ? 'nothing was measured — the probe resolved no run in this component'
            : `worst ${Math.min(...runs.map((r) => r.ratio))}:1`,
      );

      /* -- 6c. geometry at the four plan widths. ---------------------------
         **Skipped, not passed, when there is no pull quote.** A viewport with
         nothing in it to overhang reports a clean measurement of nothing, and
         this plan already ruled on that class once: the map's per-width checks
         are nested under "the region map renders" for the same reason. The cost
         is a variable total — 13 checks before the component exists, 17 after —
         which is recorded rather than hidden. */
      if (!shape) {
        console.log(
          `  ..    ${VIEWPORTS.length} geometry checks skipped — no pull quote to measure`,
        );
      }
      for (const { width, height, label } of shape ? VIEWPORTS : []) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        const overflow = await page.evaluate(OVERFLOW_PROBE);
        /* Scoped to the component's own boxes, not to the document. The gallery
           stacks two dozen sections and a right-edge overhang anywhere in it
           would otherwise be reported here as this component's — which is how a
           gate ends up failing for another component's defect. The page's
           `scrollWidth` is carried in the detail so a regression elsewhere is
           still visible in the output. */
        check(
          `${label} ${width}: the pull quote stays inside the viewport`,
          overflow.worst.length === 0,
          overflow.worst.length
            ? overflow.worst.map((o) => `${o.tag}.${o.cls} +${o.overhang}`).join(' · ')
            : `page scrollWidth ${overflow.scrollWidth}px`,
        );
      }
      check('zero failed or 4xx/5xx requests on /components', failed.length === 0, failed.join(' · '));
      await page.close();

      /* -- 2. and nothing of it ships. ------------------------------------ */
      for (const [route, name] of [
        ['/', 'the homepage'],
        ['/components/homepage', 'the staged homepage'],
      ]) {
        const shipPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await shipPage.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
        const present = await shipPage.evaluate(() => ({
          pullQuotes: document.querySelectorAll('[data-pull-quote]').length,
          blockquotes: document.querySelectorAll('blockquote').length,
          specimens: document.querySelectorAll('[data-specimen-notice]').length,
        }));
        check(
          `${name} renders no quotation — decision AH until I3 lands`,
          present.pullQuotes === 0 && present.blockquotes === 0 && present.specimens === 0,
          `${present.pullQuotes} pull quotes · ${present.blockquotes} blockquotes · ${present.specimens} specimen notices`,
        );
        await shipPage.close();
      }
    } finally {
      await browser.close();
    }
  });

  const failures = results.filter((r) => !r.pass);
  console.log(
    `\nPULL QUOTE GATE: ${
      failures.length
        ? `FAIL — ${failures.length} of ${results.length}`
        : `PASS — ${results.length} checks`
    }`,
  );
  if (failures.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
