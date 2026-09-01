/**
 * Manifesto full-width gate — the rendered-layout contract for
 * `docs/superpowers/specs/2026-09-01-manifesto-full-width-design.md`, built to
 * the plan in `docs/superpowers/plans/2026-09-01-manifesto-full-width.md`.
 *
 * With `MANIFESTO_BASE_URL` set, measures an already-running server for the
 * RED/GREEN loop. Without it, serves the fresh static export from `out/`.
 *
 * ## Why this is a rendered gate and not a class-string grep
 *
 * The subject is a *geometry*, and the geometry is produced by the shared frame,
 * the list's measure cap, and its typography. The failure the spec exists to
 * fix — six place
 * names setting on three lines at 1440px — is invisible to every check that
 * reads `ManifestoSection.tsx` as text, because no single class in that file is
 * wrong on its own. Only the composed layout says whether the run fits.
 *
 * ## The line-count measurement
 *
 * Line count comes from the client rects of the list's text nodes: an inline
 * run spanning a line break returns one rect per fragment, so the number of
 * distinct rect tops *is* the number of rendered lines. Counting fragment tops
 * is more direct than inferring the answer from the `<ul>`'s rounded height.
 *
 * Tops are clustered with a 2px tolerance rather than counted with a `Set` of
 * exact values. The six items share one font-size, so their fragments *should*
 * land on identical tops — but subpixel layout moves a rect by a fraction, and
 * an exact set would then report a second line no reader can see. A gate that
 * fails on a rounding artefact gets deleted rather than fixed.
 *
 * ## The widths
 *
 * 390 and 768 hold the preserved narrow-screen composition. **1240 and 1241 are
 * the `--breakpoint-nav` pair — n-1 and n.** The full-measure treatment changes
 * across that edge, and a gate sampling only 1241 cannot tell a correct boundary
 * from a desktop rule that leaked down into tablet. 1440 and 1800 are the two
 * desktop steps the wide-container gate already measures.
 *
 * ⚠ The photograph's narrow-screen treatment changes at `tablet` (769px), not
 * at `nav`. Below 769 it is edge to edge; from 769 to 1240 it sits in the shared
 * 90% frame. Asserting "edge to edge" for the whole sub-1241 band would be wrong
 * for every width in 769–1240, which is exactly the band 1240 samples.
 *
 * Usage: node scripts/verify-manifesto-width.mjs
 */
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3262;

/** Below `nav`: readable measure. At and above it: shared-frame measure. */
const NAV = 1241;

/** Where the photograph joins the shared frame. `--breakpoint-tablet`. */
const TABLET = 769;

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1240, height: 900 },
  { width: 1241, height: 900 },
  { width: 1440, height: 900 },
  { width: 1800, height: 1000 },
];

const results = [];
const check = (ok, label, detail = '') => {
  results.push({ ok: Boolean(ok), label, detail });
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
};
const near = (actual, expected, tolerance = 1.1) =>
  actual != null && Math.abs(actual - expected) <= tolerance;
const aligned = (actual, expected) =>
  Boolean(actual) && near(actual.left, expected.left) && near(actual.right, expected.right);
const span = (frame) => (frame ? `${frame.left}..${frame.right}` : 'missing');

/** The centred shared frame — `HOME_WIDE_CONTAINER` — at a given width. */
const sharedFrame = (width) => {
  const inner = Math.min(width * 0.9, 1440);
  return { left: (width - inner) / 2, right: (width + inner) / 2 };
};

const probe = () => {
  const one = (value) => +value.toFixed(1);
  const box = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { left: one(rect.left), right: one(rect.right), width: one(rect.width) };
  };

  const manifesto = document.querySelector('[data-manifesto]');
  const children = manifesto ? [...manifesto.children] : [];
  const top = children[0] || null;
  const figure = manifesto?.querySelector('figure') || null;
  const bottom = children.at(-1) || null;
  const lists = manifesto ? manifesto.querySelectorAll('ul') : [];
  const list = lists.length === 1 ? lists[0] : null;

  const tops = [];
  if (list) {
    const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width > 0 && rect.height > 0) tops.push(rect.top);
      }
    }
  }
  const lineCount = tops
    .sort((a, b) => a - b)
    .reduce((acc, value) => {
      if (!acc.length || value - acc.at(-1) > 2) acc.push(value);
      return acc;
    }, []).length;

  const neighbor = document.querySelector('[data-home-section="experiences"] section > div');
  const bodyReference = document.querySelector(
    '[data-home-section="beyond-iconic"] .text-body',
  );

  return {
    viewport: window.innerWidth,
    listCount: lists.length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    top: box(top),
    figure: box(figure),
    bottom: box(bottom),
    neighbor: box(neighbor),
    bodyFontSize: bodyReference ? getComputedStyle(bodyReference).fontSize : null,
    list: list
      ? {
          box: box(list),
          clientWidth: list.clientWidth,
          scrollWidth: list.scrollWidth,
          lineCount,
          fontSize: getComputedStyle(list).fontSize,
          maxWidth: getComputedStyle(list).maxWidth,
          whiteSpace: getComputedStyle(list).whiteSpace,
        }
      : null,
  };
};

async function measure(base) {
  const browser = await chromium.launch();
  const measurements = {};
  try {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
      await page.goto(`${base.replace(/\/$/, '')}/`, { waitUntil: 'networkidle' });
      // The run is set in the project webfont. Measuring before it swaps would
      // measure the fallback's metrics, which are not the ones that have to fit.
      await page.evaluate(() => document.fonts.ready.then(() => true));
      measurements[viewport.width] = await page.evaluate(probe);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return measurements;
}

let measurements;
if (process.env.MANIFESTO_BASE_URL) {
  measurements = await measure(process.env.MANIFESTO_BASE_URL);
} else {
  await withServer(PORT, async (base) => {
    measurements = await measure(base);
  });
}

for (const { width } of VIEWPORTS) {
  const measured = measurements[width];

  check(measured.viewport === width, `${width}: measured at the requested viewport`, String(measured.viewport));
  check(measured.listCount === 1, `${width}: the manifesto keeps one semantic list`, `${measured.listCount} ul`);
  check(measured.overflow <= 1, `${width}: page has no horizontal overflow`, `${measured.overflow}px`);

  if (width < NAV) {
    const inset = sharedFrame(width);
    check(aligned(measured.top, inset), `${width}: manifesto heading keeps the existing inset`, span(measured.top));
    check(aligned(measured.bottom, inset), `${width}: closing copy keeps the existing inset`, span(measured.bottom));

    const image = width < TABLET ? { left: 0, right: width } : inset;
    check(
      aligned(measured.figure, image),
      `${width}: photograph keeps its ${width < TABLET ? 'edge-to-edge' : 'shared'} treatment`,
      span(measured.figure),
    );
    check(
      measured.list?.maxWidth !== 'none',
      `${width}: destination list keeps its readable measure`,
      String(measured.list?.maxWidth),
    );
    continue;
  }

  const frame = sharedFrame(width);
  check(aligned(measured.top, frame), `${width}: manifesto heading uses HOME_WIDE_CONTAINER`, span(measured.top));
  check(aligned(measured.list?.box, frame), `${width}: destination list uses HOME_WIDE_CONTAINER`, span(measured.list?.box));
  check(aligned(measured.figure, frame), `${width}: photograph uses HOME_WIDE_CONTAINER`, span(measured.figure));
  check(aligned(measured.bottom, frame), `${width}: closing copy uses HOME_WIDE_CONTAINER`, span(measured.bottom));
  check(
    measured.list?.maxWidth === 'none',
    `${width}: destination list has no max-width`,
    String(measured.list?.maxWidth),
  );
  check(
    measured.list?.whiteSpace === 'normal',
    `${width}: destination list wraps naturally`,
    String(measured.list?.whiteSpace),
  );
  check(
    measured.list && measured.list.lineCount >= 1 && measured.list.lineCount <= 2,
    `${width}: destination list uses at most two lines`,
    `${measured.list?.lineCount} lines`,
  );
  check(
    measured.list?.fontSize === measured.bodyFontSize,
    `${width}: destination list uses the page body font size`,
    `${measured.list?.fontSize} vs ${measured.bodyFontSize}`,
  );
  check(
    measured.list && measured.list.scrollWidth <= measured.list.clientWidth + 1,
    `${width}: destination list fits its frame`,
    `${measured.list?.scrollWidth}px in ${measured.list?.clientWidth}px`,
  );
  check(
    aligned(measured.neighbor, sharedFrame(width)),
    `${width}: neighboring homepage section keeps the shared frame`,
    span(measured.neighbor),
  );
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${failed.length ? 'FAIL' : 'PASS'}: ${results.length - failed.length}/${results.length} checks`);
if (failed.length) process.exit(1);
