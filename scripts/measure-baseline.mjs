#!/usr/bin/env node
/**
 * Phase 0 instrument for the Final Premium Polish plan — the *current-page
 * visual baseline*.
 *
 * This script measures. It asserts nothing and it fails nothing. That is
 * deliberate: the phase gate is "`findings.md` must identify the actual visual
 * weaknesses before CSS/component changes begin", and the failure mode the gate
 * exists to prevent is solving visual problems by guessing at new global values.
 * A pass/fail gate here would have to encode the *target* numbers, which are
 * Phase 1's subject, not Phase 0's.
 *
 * It drives the built export (`out/`) rather than `next dev`, through
 * `lib/server.mjs`, which refuses to serve an export older than `src/`. A
 * baseline of a stale build is worse than no baseline: every later phase would
 * be measured against it.
 *
 * What it records, per width in 390 / 768 / 1440 / 1800:
 *
 *   - a full-page screenshot
 *   - the rendered height of each `data-home-section` moment, in px and in vh
 *   - every heading in each moment: text, tag, font-size, weight, family,
 *     line-height, letter-spacing, rendered line count
 *   - every image: natural and rendered size, its share of its section's width,
 *     and its area against the section's area
 *   - every action, classified by *computed* fill and border rather than by
 *     class name, so a gold-filled button is found however it was authored
 *   - each moment's ground colour, and whether that colour is a neutral grey
 *   - vertical dead space: the gap between a section's box and the union of the
 *     boxes of everything it renders
 *   - image-vs-copy balance: the largest image area in a moment against the
 *     area of that moment's text column
 *   - image reuse between neighbouring moments
 *
 * Usage:  node scripts/measure-baseline.mjs [--out <prefix>]
 *         (run `npm run build` first; `--out` defaults to `baseline`)
 *
 * ⚠ Run it alone. Phase 4 of the rebuild lost 28 minutes to chromium being
 * OOM-killed under WSL2 while another image-decoding process ran beside it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3241;
const OUT_DIR = path.resolve(
  '.planning/2026-08-31-Final-Premium-Polish/assets',
);
const WIDTHS = [390, 768, 1440, 1800];

/**
 * Output prefix, following `measure-composition.mjs`'s `--out` convention.
 *
 * ⚠ Added in Phase 9, and the reason is that re-deriving the baseline in place
 * would have **destroyed the Phase 0 before-state**. Phase 8 recorded
 * `baseline.json` as stale and said "re-derive"; re-deriving over the same
 * filename would have left the plan with an after-state and nothing to compare
 * it against — the one artefact eight phases of work are measured from. The
 * Phase 0 capture keeps `baseline*`; Phase 9's lands beside it under its own
 * prefix, the way the three `composition*` generations already sit together.
 */
const PREFIX = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'baseline';
})();

/**
 * The warm palette from `globals.css`. Grounds are matched against these so the
 * "no unexpected grey background bands" check can say *which* colour appeared
 * rather than only that something did.
 */
const PALETTE = {
  paper: '#fcf6ec',
  stone: '#ebe2d9',
  'stone-dark': '#b1a7a6',
  gold: '#c78c00',
  'gold-hover': '#d9a21a',
  ink: '#161a1d',
  slate: '#242b30',
  brown: '#523a14',
  'brown-deep': '#2b1e0a',
  white: '#ffffff',
};

/**
 * Everything below runs inside the page. It is one function rather than a
 * dozen `evaluate` calls because each round trip re-reads layout, and a
 * measurement spread over a dozen reads can straddle a lazy image finishing —
 * which is how a section's height and its image's height end up describing two
 * different frames.
 */
const PROBE = ({ palette }) => {
  const rgbToHex = (value) => {
    const m = value.match(/-?[\d.]+/g);
    if (!m) return null;
    const [r, g, b, a] = m.map(Number);
    if (a === 0) return 'transparent';
    return (
      '#' +
      [r, g, b]
        .map((n) => Math.round(n).toString(16).padStart(2, '0'))
        .join('')
    );
  };

  /* sRGB -> Lab, only far enough to read a* and b*. A "grey band" is a ground
     with no chroma; the warm tokens all carry a positive b*. Judging greyness
     by hex distance instead would call #ebe2d9 and #e2e2e2 near-neighbours. */
  const chroma = (hex) => {
    if (!hex || hex === 'transparent') return null;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const [R, G, B] = [lin(r), lin(g), lin(b)];
    const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047;
    const Y = 0.2126 * R + 0.7152 * G + 0.0722 * B;
    const Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const [fx, fy, fz] = [f(X), f(Y), f(Z)];
    return {
      L: +(116 * fy - 16).toFixed(1),
      a: +(500 * (fx - fy)).toFixed(2),
      b: +(200 * (fy - fz)).toFixed(2),
    };
  };

  const named = (hex) =>
    Object.entries(palette).find(([, v]) => v === hex)?.[0] ?? null;

  /** The nearest ancestor that actually paints, which is the ground you see. */
  const groundOf = (el) => {
    let node = el;
    while (node && node !== document.documentElement) {
      const bg = rgbToHex(getComputedStyle(node).backgroundColor);
      if (bg && bg !== 'transparent') return bg;
      node = node.parentElement;
    }
    return rgbToHex(getComputedStyle(document.body).backgroundColor);
  };

  const box = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: Math.round(r.x + window.scrollX),
      y: Math.round(r.y + window.scrollY),
      w: Math.round(r.width),
      h: Math.round(r.height),
    };
  };

  const vh = window.innerHeight;
  const round = (n, d = 2) => +n.toFixed(d);

  const sections = [...document.querySelectorAll('[data-home-section]')].map(
    (section) => {
      const name = section.dataset.homeSection;
      const sBox = box(section);
      const ground = groundOf(section);

      const headings = [...section.querySelectorAll('h1,h2,h3,h4')].map((h) => {
        const cs = getComputedStyle(h);
        const hb = box(h);
        const lh = parseFloat(cs.lineHeight);
        return {
          tag: h.tagName.toLowerCase(),
          text: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 90),
          fontPx: round(parseFloat(cs.fontSize), 1),
          weight: cs.fontWeight,
          family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
          lineHeightPx: Number.isFinite(lh) ? round(lh, 1) : cs.lineHeight,
          tracking: cs.letterSpacing,
          transform: cs.textTransform,
          color: rgbToHex(cs.color),
          renderedLines:
            Number.isFinite(lh) && lh > 0 ? Math.round(hb.h / lh) : null,
          w: hb.w,
          h: hb.h,
        };
      });

      /* Eyebrows are not headings in this codebase — they are small uppercase
         paragraphs or spans. Phase 1 has a target for them (11–13px), so they
         have to be found by their rendered shape, not by a tag. */
      const eyebrows = [...section.querySelectorAll('p,span,div')]
        .filter((el) => {
          const cs = getComputedStyle(el);
          const text = el.textContent.replace(/\s+/g, ' ').trim();
          return (
            text.length > 1 &&
            text.length < 60 &&
            el.children.length === 0 &&
            cs.textTransform === 'uppercase' &&
            parseFloat(cs.fontSize) <= 16
          );
        })
        .map((el) => {
          const cs = getComputedStyle(el);
          return {
            text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 50),
            fontPx: round(parseFloat(cs.fontSize), 1),
            tracking: cs.letterSpacing,
            weight: cs.fontWeight,
            color: rgbToHex(cs.color),
          };
        });

      const images = [...section.querySelectorAll('img')].map((img) => {
        const ib = box(img);
        return {
          src: (img.currentSrc || img.src).replace(/^https?:\/\/[^/]+/, ''),
          file: decodeURIComponent(
            (img.currentSrc || img.src).split('?url=')[1]?.split('&')[0] ??
              (img.currentSrc || img.src),
          )
            .split('/')
            .pop(),
          alt: img.alt.slice(0, 70),
          natural: `${img.naturalWidth}x${img.naturalHeight}`,
          rendered: `${ib.w}x${ib.h}`,
          w: ib.w,
          h: ib.h,
          fit: getComputedStyle(img).objectFit,
          position: getComputedStyle(img).objectPosition,
          /* Share of the section's width, which is the number the plan speaks
             in ("55–65% image share", "image approaching the page edge"). */
          widthShare: sBox.w ? round((ib.w / sBox.w) * 100, 1) : null,
          areaShare: sBox.w * sBox.h ? round(((ib.w * ib.h) / (sBox.w * sBox.h)) * 100, 1) : null,
        };
      });

      /* Actions classified by what they render as, not by class name. The plan
         counts *gold-filled* actions across the page, and a count keyed on a
         variant name would miss one authored any other way. */
      const actions = [...section.querySelectorAll('a,button')]
        .filter((el) => el.offsetParent !== null || el.getClientRects().length)
        .map((el) => {
          const cs = getComputedStyle(el);
          const fill = rgbToHex(cs.backgroundColor);
          const borderW = parseFloat(cs.borderTopWidth) || 0;
          const hasArrow = !!el.querySelector('svg');
          let kind = 'link';
          if (fill && fill !== 'transparent') {
            kind = fill === palette.gold || fill === palette['gold-hover'] ? 'gold-filled' : 'filled';
          } else if (borderW > 0) {
            kind = 'outline';
          } else if (hasArrow && cs.textTransform === 'uppercase') {
            kind = 'text-arrow';
          }
          return {
            kind,
            label: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 45),
            fill: fill === 'transparent' ? null : fill,
            fillToken: named(fill),
            border: borderW ? `${cs.borderTopWidth} ${rgbToHex(cs.borderTopColor)}` : null,
            color: rgbToHex(cs.color),
            fontPx: round(parseFloat(cs.fontSize), 1),
            href: el.getAttribute('href'),
          };
        })
        /* Plain in-prose links are noise for a CTA-restraint audit. Keep the
           ones that render as controls, plus anything uppercase (which is how
           every CTA in this system is set). */
        .filter(
          (a) =>
            a.kind !== 'link' ||
            /^[A-Z0-9\s·&→'’-]+$/.test(a.label) === true,
        );

      /* Dead space: the section's own box against the union of the boxes of
         its rendered children. A large figure at the top or bottom is padding
         that the content is not earning. */
      const kids = [...section.querySelectorAll('*')].filter((el) => {
        const t = el.textContent?.trim();
        return (
          (el.tagName === 'IMG' || el.tagName === 'SVG' || (t && el.children.length === 0)) &&
          el.getClientRects().length
        );
      });
      let top = Infinity;
      let bottom = -Infinity;
      for (const k of kids) {
        const b = box(k);
        if (b.h === 0 || b.w === 0) continue;
        top = Math.min(top, b.y);
        bottom = Math.max(bottom, b.y + b.h);
      }
      const padTop = Number.isFinite(top) ? Math.max(0, top - sBox.y) : null;
      const padBottom = Number.isFinite(bottom)
        ? Math.max(0, sBox.y + sBox.h - bottom)
        : null;

      /* Image vs copy: the largest image against the bounding box of the
         section's prose. "Any section whose image appears visually smaller than
         its copy block" is a Phase 0 deliverable. */
      const proseNodes = [...section.querySelectorAll('p,h1,h2,h3,h4,li')].filter(
        (el) => el.textContent.trim() && el.getClientRects().length,
      );
      let copyArea = 0;
      let cTop = Infinity;
      let cBottom = -Infinity;
      let cLeft = Infinity;
      let cRight = -Infinity;
      for (const n of proseNodes) {
        const b = box(n);
        cTop = Math.min(cTop, b.y);
        cBottom = Math.max(cBottom, b.y + b.h);
        cLeft = Math.min(cLeft, b.x);
        cRight = Math.max(cRight, b.x + b.w);
      }
      if (Number.isFinite(cTop)) copyArea = (cRight - cLeft) * (cBottom - cTop);
      const biggestImage = images.reduce(
        (best, i) => (i.w * i.h > (best?.w ?? 0) * (best?.h ?? 0) ? i : best),
        null,
      );

      /* Measured line length of ordinary prose, in characters. The plan asks
         that "ordinary prose should not become unnecessarily wide". */
      const bodyParas = [...section.querySelectorAll('p')]
        .filter((p) => p.textContent.trim().length > 60 && p.getClientRects().length)
        .map((p) => {
          const cs = getComputedStyle(p);
          const b = box(p);
          const fs = parseFloat(cs.fontSize);
          return {
            fontPx: round(fs, 1),
            widthPx: b.w,
            /* ~0.5em average advance for a humanist face; good enough to tell
               60ch from 110ch, which is the distinction that matters. */
            approxCh: Math.round(b.w / (fs * 0.5)),
            text: p.textContent.replace(/\s+/g, ' ').trim().slice(0, 45),
          };
        });

      return {
        name,
        y: sBox.y,
        heightPx: sBox.h,
        heightVh: round(sBox.h / vh),
        ground,
        groundToken: named(ground),
        groundLab: chroma(ground),
        padTop,
        padBottom,
        deadSpacePct: sBox.h ? round((((padTop ?? 0) + (padBottom ?? 0)) / sBox.h) * 100, 1) : null,
        headings,
        eyebrows,
        images,
        actions,
        bodyParas,
        copyArea,
        biggestImageArea: biggestImage ? biggestImage.w * biggestImage.h : 0,
        imageVsCopy:
          biggestImage && copyArea
            ? round((biggestImage.w * biggestImage.h) / copyArea)
            : null,
      };
    },
  );

  return {
    viewport: { w: window.innerWidth, h: vh },
    documentHeight: document.documentElement.scrollHeight,
    horizontalOverflow:
      document.documentElement.scrollWidth > window.innerWidth
        ? document.documentElement.scrollWidth - window.innerWidth
        : 0,
    bodyGround: rgbToHex(getComputedStyle(document.body).backgroundColor),
    sections,
  };
};

/**
 * Waits for the page to stop moving, with **every wait bounded**.
 *
 * The first version of this function hung the run indefinitely, and the cause is
 * worth keeping: it awaited `onload` on every image whose `complete` was false.
 * `next/image` lazy-loads, and an image that the scroll pass moved *past* but
 * that the browser then chose not to fetch — or one below a `loading="lazy"`
 * boundary after the scroll returned to the top — never fires either `onload` or
 * `onerror`. `page.evaluate` has no default timeout, so the whole run parks on a
 * promise that cannot settle, with chromium idle at 0.1% CPU. That is the same
 * shape as the hang `verify-phase5.mjs` warns about, from a different cause.
 *
 * So: `networkidle` is caught rather than awaited bare, the image wait races a
 * deadline, and the font wait resolves to a boolean instead of a `FontFaceSet`
 * (which does not survive serialisation).
 */
async function settle(page) {
  const idle = () =>
    page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});

  /* **Opt every image out of lazy loading before anything else.**
     Scrolling the page was not enough on its own: the first run left 7–8 images
     undecoded at three of the four widths, including ones the scroll pass had
     gone straight past, because `loading="lazy"` lets the browser decline a
     fetch for an element that is no longer near the viewport by the time the
     request would start — and the pass ends back at the top. Every one of those
     files exists in `out/`, so a screenshot missing them is measuring the
     instrument, not the page. Assigning `eager` to an unloaded lazy image starts
     its load immediately, which is a guarantee scrolling does not give. */
  await page.evaluate(() => {
    for (const img of document.images) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
  });

  await idle();

  /* `next/image` also drives `sizes`/`srcset` off layout, so the scroll pass
     still earns its place: it settles which candidate each image resolves to. */
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 200));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 200));
  });

  await idle();

  /* Bounded, and *polled* rather than event-driven: an image whose load began
     before the listener was attached fires nothing, so waiting on `onload`
     alone can outlast an image that is already finished. 30s under WSL2 with
     swiftshader, against ~300KB JPEGs, is slack rather than a real ceiling. */
  const stragglers = await page.evaluate(async () => {
    const done = () => [...document.images].every((i) => i.complete);
    const deadline = Date.now() + 30000;
    while (!done() && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 250));
    }
    return [...document.images]
      .filter((i) => !i.complete || i.naturalWidth === 0)
      .map((i) => (i.currentSrc || i.src).split('/').pop().slice(0, 60));
  });
  if (stragglers.length) {
    console.warn(`    ⚠ ${stragglers.length} image(s) never decoded: ${stragglers.join(', ')}`);
  }

  /* Fonts must be settled before any font-size or line-count is believed.
     `.then(() => true)` because a `FontFaceSet` is not serialisable. */
  await page.evaluate(() => document.fonts.ready.then(() => true));

  return stragglers;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const record = { measuredAt: new Date().toISOString(), widths: {} };

  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const width of WIDTHS) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          deviceScaleFactor: 1,
        });
        const page = await context.newPage();
        page.setDefaultTimeout(30000);
        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        const undecoded = await settle(page);

        const data = await page.evaluate(PROBE, { palette: PALETTE });
        data.undecodedImages = undecoded;
        record.widths[width] = data;

        const shot = path.join(OUT_DIR, `${PREFIX}-${width}.png`);
        await page.screenshot({ path: shot, fullPage: true });
        console.log(
          `${String(width).padStart(4)}px  ${data.sections.length} sections  ` +
            `page ${data.documentHeight}px (${(data.documentHeight / data.viewport.h).toFixed(2)}vh)  ` +
            `overflow ${data.horizontalOverflow}px  → ${path.relative(process.cwd(), shot)}`,
        );
        await context.close();
      }
    } finally {
      await browser.close();
    }
  });

  const json = path.join(OUT_DIR, `${PREFIX}.json`);
  writeFileSync(json, JSON.stringify(record, null, 2));
  console.log(`\nwrote ${path.relative(process.cwd(), json)}`);
}

await main();
