#!/usr/bin/env node
/**
 * Phase 1 instrument for the **homepage credibility fixes** plan.
 *
 * ## Why another instrument
 *
 * The 2026-09-01 brief makes seven claims about the homepage. Six of them were
 * settled against source in planning (findings §1–§6): the itinerary
 * contradiction is in `home.ts` in plain sight, the WhatsApp entry is absent
 * from both contact lists, no map component exists, Lake Tanganyika is named
 * three times and explained none. Reading the file answers those.
 *
 * The seventh cannot be answered that way. The brief reports the chapter
 * numbering looking wrong, and `destinations.chapters` is in strict `01→04`
 * order (findings §7), so either the brief is mistaken or the *render* puts a
 * number somewhere its reading order does not expect. `ChapterMosaic` maps
 * content into `SLOTS` **by index** across a 12-column, 2-row grid at `nav` and
 * a 2-column stack below it, and grid auto-placement — not source order — is
 * what the eye actually reads. This repo has shipped exactly this class of
 * defect before: the mosaic heading disagreed with the tile count and "no gate
 * pairs the heading to the count… it was caught in a screenshot"
 * (`home.ts:745`). So the number is measured on screen, not inferred from the
 * array.
 *
 * ## What it records
 *
 *   - **Chapter reading order.** Every `li[data-chapter]`'s rect, its printed
 *     `CHAPTER nn`, its name, and its DOM index. Reading order is then derived
 *     the way a reader derives it — group into rows by vertical overlap, sort
 *     rows top-down and tiles left-to-right within a row — and compared against
 *     the printed numbers. A mismatch names the tile.
 *   - **The three journey cards as rendered**, beside the `beyondTheIconic`
 *     prose they contradict. Phase 3 replaces one of these cards; this is the
 *     before-state that makes the swap auditable rather than asserted.
 *   - **Full-page screenshots** at the four plan widths, plus element shots of
 *     the two moments this plan touches, so Phase 9 has something to diff.
 *   - **Horizontal overflow and failed requests**, because Phase 2's gate will
 *     assert both and a baseline that already violates them would send that
 *     gate hunting for a defect this plan did not introduce.
 *
 * Read-only: it starts a server over `out/`, measures, and writes JSON and PNGs
 * into the plan directory. It touches nothing under `src/`.
 *
 * ⚠ Run it alone — the same WSL2/chromium constraint as the other instruments.
 *
 *   node scripts/measure-credibility-baseline.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3251;
const PLAN_DIR = '.planning/2026-09-01-homepage-credibility-fixes';
const OUT_DIR = path.resolve(PLAN_DIR, 'assets');

/** `--out <name>` writes `<name>.json`, so Phase 9 can take an after-shot. */
const OUT_NAME = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'baseline';
})();

/** The four plan widths, at the heights every instrument here has used. */
const VIEWPORTS = [
  { width: 390, height: 844, label: 'phone' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1440, height: 900, label: 'laptop' },
  { width: 1800, height: 1000, label: 'desktop' },
];

/* -------------------------------------------------------------------------- */
/* Probes — these run inside the page.                                        */
/* -------------------------------------------------------------------------- */

/**
 * The mosaic, tile by tile.
 *
 * `CHAPTER nn` is read from the literal text run, not from the content array:
 * the whole point is to catch a case where the array and the screen disagree.
 */
const MOSAIC_PROBE = () => {
  const gallery = document.querySelector('[data-chapter-gallery]');
  if (!gallery) return null;
  const gr = gallery.getBoundingClientRect();
  const tiles = [...gallery.querySelectorAll('li[data-chapter]')].map((li, domIndex) => {
    const r = li.getBoundingClientRect();
    const label = li.querySelector('[data-over-media="chapter"] p');
    const name = li.querySelector('[data-over-media="chapter"] h3');
    const printed = (label?.textContent ?? '').trim();
    const m = printed.match(/CHAPTER\s+(\d+)/i);
    return {
      domIndex,
      id: li.getAttribute('data-chapter'),
      printedLabel: printed,
      printedNumber: m ? m[1] : null,
      name: (name?.textContent ?? '').trim(),
      href: li.querySelector('a')?.getAttribute('href') ?? null,
      rect: {
        x: Math.round(r.x),
        y: Math.round(r.y + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      },
    };
  });
  return {
    gallery: {
      x: Math.round(gr.x),
      y: Math.round(gr.y + window.scrollY),
      w: Math.round(gr.width),
      h: Math.round(gr.height),
      columns: getComputedStyle(gallery).gridTemplateColumns,
      rows: getComputedStyle(gallery).gridTemplateRows,
    },
    tiles,
  };
};

/** The journey cards, verbatim, plus the photograph each one is sold on. */
const JOURNEYS_PROBE = () => {
  const gallery = document.querySelector('[data-journey-gallery]');
  if (!gallery) return null;
  const cards = [...gallery.querySelectorAll('li[data-journey]')].map((li, domIndex) => {
    const r = li.getBoundingClientRect();
    const text = (sel) => (li.querySelector(sel)?.textContent ?? '').trim();
    const img = li.querySelector('img');
    return {
      domIndex,
      id: li.getAttribute('data-journey'),
      duration: text('[data-journey-duration]'),
      regions: text('[data-journey-regions]'),
      body: text('[data-journey-body]'),
      href: li.querySelector('a')?.getAttribute('href') ?? null,
      image: img
        ? { file: (img.currentSrc || img.src).split('/').pop(), alt: img.getAttribute('alt') }
        : null,
      rect: {
        x: Math.round(r.x),
        y: Math.round(r.y + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      },
    };
  });
  return { cards };
};

/** The prose the cards sit under — the other half of the contradiction. */
const BEYOND_PROBE = () => {
  const el = document.querySelector('#beyond-the-iconic');
  if (!el) return null;
  return {
    heading: (el.querySelector('h2')?.textContent ?? '').trim(),
    paragraphs: [...el.querySelectorAll('p')].map((p) => p.textContent.trim()).filter(Boolean),
  };
};

/** Every homepage moment's vertical extent, so the shots can be clipped. */
const MOMENTS_PROBE = () =>
  [...document.querySelectorAll('[data-home-section]')].map((el) => {
    const r = el.getBoundingClientRect();
    return {
      name: el.getAttribute('data-home-section'),
      y: Math.round(r.y + window.scrollY),
      h: Math.round(r.height),
    };
  });

/**
 * Horizontal overflow, reported as the widest offender rather than a boolean —
 * Phase 2 asserts none, and "something overflows" is not a diagnosis.
 */
const OVERFLOW_PROBE = () => {
  const vw = document.documentElement.clientWidth;
  const offenders = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const overhang = Math.round(Math.max(r.right - vw, -r.left));
    if (overhang > 1) {
      offenders.push({
        tag: el.tagName.toLowerCase(),
        cls: (typeof el.className === 'string' ? el.className : '').slice(0, 80),
        overhang,
      });
    }
  }
  offenders.sort((a, b) => b.overhang - a.overhang);
  return {
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: vw,
    overflows: document.documentElement.scrollWidth > vw + 1,
    worst: offenders.slice(0, 5),
  };
};

/* -------------------------------------------------------------------------- */
/* Reading order — derived here, not in the page.                             */
/* -------------------------------------------------------------------------- */

/**
 * Group tiles into visual rows, then order left-to-right within each row.
 *
 * Rows are found by **vertical overlap**, not by equal `y`: the two tall tiles
 * on the mosaic's first row have different heights at `nav`, and a tolerance on
 * `y` alone would either split a row or merge two, depending on the number
 * chosen. Overlap is the property a reader actually uses.
 */
function readingOrder(tiles) {
  const rows = [];
  for (const t of [...tiles].sort((a, b) => a.rect.y - b.rect.y)) {
    const row = rows.find((r) =>
      r.some((o) => {
        const top = Math.max(o.rect.y, t.rect.y);
        const bottom = Math.min(o.rect.y + o.rect.h, t.rect.y + t.rect.h);
        return bottom - top > Math.min(o.rect.h, t.rect.h) * 0.5;
      }),
    );
    if (row) row.push(t);
    else rows.push([t]);
  }
  return rows.flatMap((row) => [...row].sort((a, b) => a.rect.x - b.rect.x));
}

/* -------------------------------------------------------------------------- */

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const record = { measuredAt: new Date().toISOString(), widths: {} };
  let anyMismatch = false;

  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const vp of VIEWPORTS) {
        const page = await browser.newPage({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });

        /* Phase 2's gate asserts zero failed requests. Recording them here
           establishes whether the baseline already violates that, so the gate
           is not sent hunting for a defect this plan did not introduce. */
        const failed = [];
        page.on('requestfailed', (r) =>
          failed.push({ url: r.url(), error: r.failure()?.errorText ?? null }),
        );
        page.on('response', (r) => {
          if (r.status() >= 400) failed.push({ url: r.url(), status: r.status() });
        });

        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});

        /* The warm-up the other instruments use: scroll for the
           IntersectionObserver work, then force `eager` — which is what
           actually decodes the lazy photographs a scroll-and-poll never got. */
        await page.evaluate(async () => {
          const step = window.innerHeight * 0.8;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          window.scrollTo(0, 0);
        });
        const stalled = await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll('img')];
          for (const img of imgs) img.loading = 'eager';
          const deadline = Date.now() + 30_000;
          while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 100));
          }
          return imgs
            .filter((i) => !i.complete || !i.naturalWidth)
            .map((i) => (i.currentSrc || i.src).split('/').pop());
        });
        if (stalled.length) {
          console.warn(`  ⚠ ${vp.width}px: ${stalled.length} image(s) never decoded: ${stalled.join(', ')}`);
        }
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        const mosaic = await page.evaluate(MOSAIC_PROBE);
        const journeys = await page.evaluate(JOURNEYS_PROBE);
        const beyond = await page.evaluate(BEYOND_PROBE);
        const moments = await page.evaluate(MOMENTS_PROBE);
        const overflow = await page.evaluate(OVERFLOW_PROBE);

        /* The verdict, per width. `expected` is the printed number sequence a
           reader meets walking the tiles in visual order. */
        let chapters = null;
        if (mosaic) {
          const ordered = readingOrder(mosaic.tiles);
          const printed = ordered.map((t) => t.printedNumber);
          const ascending = printed.every(
            (n, i) => i === 0 || Number(n) > Number(printed[i - 1]),
          );
          const domOrder = mosaic.tiles.map((t) => t.printedNumber);
          chapters = {
            readingOrder: ordered.map((t) => ({
              id: t.id,
              number: t.printedNumber,
              name: t.name,
              x: t.rect.x,
              y: t.rect.y,
              w: t.rect.w,
              h: t.rect.h,
            })),
            printedInReadingOrder: printed,
            printedInDomOrder: domOrder,
            ascendingInReadingOrder: ascending,
            readingOrderMatchesDom: printed.join() === domOrder.join(),
          };
          if (!ascending) anyMismatch = true;
        }

        record.widths[vp.width] = {
          label: vp.label,
          documentHeight: await page.evaluate(() => document.body.scrollHeight),
          chapters,
          mosaic,
          journeys,
          beyondTheIconic: beyond,
          moments,
          overflow,
          failedRequests: failed,
        };

        /* Full page, then the two moments this plan edits. */
        const shot = (name) => path.join(OUT_DIR, `${OUT_NAME}-${vp.width}-${name}.png`);
        await page.screenshot({ path: shot('full'), fullPage: true });
        for (const name of ['destinations', 'itineraries', 'beyond-iconic']) {
          const el = page.locator(`[data-home-section="${name}"]`).first();
          if (await el.count()) {
            await el.screenshot({ path: shot(name) }).catch(() => {});
          }
        }

        console.log(
          `  ${vp.width}px  chapters ${chapters?.printedInReadingOrder.join('→') ?? 'n/a'}` +
            `  ${chapters?.ascendingInReadingOrder ? 'ascending ✓' : 'OUT OF ORDER ✗'}` +
            `  journeys ${journeys?.cards.length ?? 0}` +
            `  overflow ${overflow.overflows ? `✗ ${overflow.scrollWidth}>${overflow.clientWidth}` : '✓'}` +
            `  failed ${failed.length}`,
        );

        await page.close();
      }
    } finally {
      await browser.close();
    }
  });

  const file = path.join(OUT_DIR, `${OUT_NAME}.json`);
  writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`\nwrote ${path.relative(process.cwd(), file)}`);
  console.log(
    anyMismatch
      ? '\nVERDICT: chapter numbers do NOT ascend in reading order at one or more widths.'
      : '\nVERDICT: chapter numbers ascend in reading order at every measured width.',
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
