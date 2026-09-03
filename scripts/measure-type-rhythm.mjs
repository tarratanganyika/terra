#!/usr/bin/env node
/**
 * Phase 1 instrument for the Final Premium Polish plan — the *type ladder and
 * spacing rhythm*.
 *
 * ## Why this exists rather than a re-read of `baseline.json`
 *
 * `measure-baseline.mjs` is a whole-page instrument and its paragraph collector
 * filters on `textContent.trim().length > 60` (line 302). That filter is right
 * for its own question — it is looking for *prose measure*, and a 20-character
 * line has no measure worth reporting — but it silently drops every short
 * editorial line on the page. `947,300 km² of stories.` is 23 characters, so the
 * one line Phase 1's "editorial statements: 40–56px" target is actually about
 * was never measured. `findings.md` W9 asserted 36px for it. The token says
 * 44px. Neither number came from the page, which is exactly the failure the
 * Phase 0 gate ("do not solve visual problems by guessing at new global values")
 * exists to prevent — so Phase 1 measures before it edits.
 *
 * ## What it records, per width
 *
 * Every element that carries type, classified into the five tiers Phase 1 names,
 * with **no length filter**:
 *
 *   - tier, resolved from the computed font-size against the plan's bands
 *   - font-size, line-height, weight, family, transform
 *   - rendered line count, and whether the text overflows its container
 *   - measure in approximate characters
 *
 * Plus the two spacing questions Phase 1 asks and Phase 0 could not answer:
 *
 *   - **intra-moment rhythm**: the vertical gap eyebrow → heading → body inside
 *     each moment, measured between painted boxes rather than read off the
 *     declared padding, because line-height leading sits inside the box and a
 *     declared `pt-8` is not the gap you see.
 *   - **inter-moment rhythm**: the gap between the last painted box of one
 *     moment and the first painted box of the next, which is the number
 *     "keep more generous gaps between major homepage moments" is about.
 *
 * It asserts nothing. Phase 1's gate is a judgement made against these numbers,
 * not a threshold this script can encode.
 *
 * Usage:  node scripts/measure-type-rhythm.mjs   (run `npm run build` first)
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as `measure-baseline.mjs`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3242;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');
const WIDTHS = [390, 768, 1440, 1800];

/**
 * The plan's five tiers, as bands, desktop. `min`/`max` are the plan's own
 * numbers; nothing here invents a target. `null` means the tier has no declared
 * band and is reported for context only.
 */
const BANDS = {
  hero: [72, 96],
  heading: [48, 64],
  statement: [40, 56],
  body: [17, 19],
  eyebrow: [11, 13],
};

const PROBE = ({ bands }) => {
  const round = (n, d = 1) => +n.toFixed(d);

  const box = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: Math.round(r.x + window.scrollX),
      y: Math.round(r.y + window.scrollY),
      w: Math.round(r.width),
      h: Math.round(r.height),
      bottom: Math.round(r.bottom + window.scrollY),
    };
  };

  /**
   * The **ink box**: the union of the text's own line rects, not the element's
   * border box.
   *
   * Every gap in this page is authored as padding on one of the two elements it
   * separates (`pb-4` under an eyebrow, `pt-8` over a list), so the padding sits
   * *inside* the preceding border box and a box-to-box measurement reports 0px
   * between every pair on the page — which is what the first run of this script
   * did. The optical gap is between the last line of one block and the first
   * line of the next, and leading is part of it: a 12px eyebrow on `line-height:
   * 2` carries 6px of half-leading below its glyphs that reads as space.
   */
  const ink = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.height > 1);
    if (!rects.length) return null;
    return {
      top: Math.round(Math.min(...rects.map((r) => r.top)) + window.scrollY),
      bottom: Math.round(Math.max(...rects.map((r) => r.bottom)) + window.scrollY),
      left: Math.round(Math.min(...rects.map((r) => r.left)) + window.scrollX),
      right: Math.round(Math.max(...rects.map((r) => r.right)) + window.scrollX),
    };
  };

  const familyOf = (cs) => {
    const f = cs.fontFamily.toLowerCase();
    if (f.includes('script') || f.includes('petit') || f.includes('grand'))
      return 'script';
    if (f.includes('petrona') || f.includes('serif')) return 'displaySerif';
    return 'sans';
  };

  /* Rendered line count from client rects rather than height/line-height: a
     heading whose <em> switches to a 1.4em script face has two line-heights in
     one block, so the division is wrong exactly where it matters most. */
  const linesOf = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.height > 1);
    if (!rects.length) return 0;
    const tops = new Set(rects.map((r) => Math.round(r.top)));
    return tops.size;
  };

  /** Does the text paint outside the box that is supposed to hold it? */
  const clipping = (el) => {
    const b = el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.height > 1);
    if (!rects.length) return 0;
    const widest = Math.max(...rects.map((r) => r.right));
    return Math.max(0, Math.round(widest - b.right));
  };

  /** Which of the plan's bands does this size sit in, if any? */
  const tierOf = (px, tag, isEyebrow) => {
    if (isEyebrow) return 'eyebrow';
    if (tag === 'H1') return 'hero';
    const within = ([lo, hi]) => px >= lo && px <= hi;
    if (within(bands.hero)) return 'hero';
    if (within(bands.heading)) return 'heading';
    if (within(bands.statement)) return 'statement';
    if (within(bands.body)) return 'body';
    if (within(bands.eyebrow)) return 'eyebrow';
    return 'unbanded';
  };

  const verdict = (tier, px) => {
    const band = bands[tier];
    if (!band) return 'no band';
    if (px < band[0]) return `below ${band[0]}`;
    if (px > band[1]) return `above ${band[1]}`;
    return 'in band';
  };

  const TEXT = 'h1,h2,h3,h4,p,blockquote,li,figcaption,span[data-eyebrow]';

  const sections = [...document.querySelectorAll('[data-home-section]')].map(
    (section) => {
      const name = section.dataset.homeSection;
      const sBox = box(section);

      const els = [...section.querySelectorAll(TEXT)].filter((el) => {
        if (!el.getClientRects().length) return false;
        if (!el.textContent.trim()) return false;
        /* Keep only the leaf that actually sets the type. The check has to be
           `querySelector`, not a scan of `children`: the mosaic and the
           experience stories wrap their eyebrow and heading in an <a> or a
           <div> inside the <li>, so a direct-child test reports the <li> as a
           leaf and double-counts every line inside it. */
        return !el.querySelector(TEXT);
      });

      const type = els.map((el) => {
        const cs = getComputedStyle(el);
        const b = box(el);
        const px = parseFloat(cs.fontSize);
        const isEyebrow =
          cs.textTransform === 'uppercase' && px <= 16 && el.tagName === 'P';
        const tier = tierOf(px, el.tagName, isEyebrow);
        const text = el.textContent.replace(/\s+/g, ' ').trim();
        const i = ink(el) ?? { top: b.y, bottom: b.bottom, left: b.x, right: b.x + b.w };
        return {
          inkTop: i.top,
          inkBottom: i.bottom,
          inkLeft: i.left,
          inkRight: i.right,
          tag: el.tagName.toLowerCase(),
          tier,
          fontPx: round(px),
          verdict: verdict(tier, px),
          lineHeightPx: round(parseFloat(cs.lineHeight)),
          weight: cs.fontWeight,
          family: familyOf(cs),
          transform: cs.textTransform,
          lines: linesOf(el),
          overflowPx: clipping(el),
          widthPx: b.w,
          approxCh: Math.round(b.w / (px * 0.5)),
          chars: text.length,
          y: b.y,
          bottom: b.bottom,
          text: text.slice(0, 52),
        };
      });

      /* Intra-moment rhythm, ink to ink, and only between blocks that actually
         sit in the same column: two boxes whose horizontal ranges do not
         overlap are side by side, and the vertical distance between them is not
         a rhythm gap at all. */
      const ordered = [...type].sort((a, b) => a.inkTop - b.inkTop);
      const gaps = [];
      for (let i = 1; i < ordered.length; i++) {
        const prev = ordered[i - 1];
        const cur = ordered[i];
        const sameColumn =
          Math.min(prev.inkRight, cur.inkRight) -
            Math.max(prev.inkLeft, cur.inkLeft) >
          0;
        if (!sameColumn) continue;
        gaps.push({
          from: `${prev.tier} ${prev.fontPx}px`,
          fromText: prev.text.slice(0, 26),
          to: `${cur.tier} ${cur.fontPx}px`,
          toText: cur.text.slice(0, 26),
          gapPx: Math.round(cur.inkTop - prev.inkBottom),
        });
      }

      const painted = type.length
        ? {
            firstInk: Math.min(...type.map((t) => t.inkTop)),
            lastInk: Math.max(...type.map((t) => t.inkBottom)),
          }
        : null;

      return {
        name,
        y: sBox.y,
        heightPx: sBox.h,
        painted,
        type,
        gaps,
      };
    },
  );

  /* Inter-moment rhythm: the last *visible* edge of one moment to the first of
     the next.
     "Visible" cannot mean "has a background", and it cannot mean "has a
     background different from its parent's" either — that was the second wrong
     answer and it cost a run. `data-home-section` is on an outer wrapper whose
     own background is transparent, and the real `<section class="bg-paper">` is
     its child, so "differs from the parent" admits a box that spans the entire
     moment and every gap reports 0px.

     Every one of the eleven moments grounds on the same warm paper (findings
     §4), so a paper-coloured box has no edge you can see anywhere on this page.
     A visible edge is ink, a photograph, or a ground that differs **from the
     page ground** — the mosaic scrims and the one dark cinematic band. */
  const pageGround = getComputedStyle(document.body).backgroundColor;

  const edges = [...document.querySelectorAll('[data-home-section]')]
    .map((section) => {
      const extents = [];

      for (const el of section.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (r.height < 2 || r.width < 2) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.opacity === '0') continue;

        if (/^(IMG|VIDEO|SVG|CANVAS)$/i.test(el.tagName)) {
          extents.push({
            top: Math.round(r.top + window.scrollY),
            bottom: Math.round(r.bottom + window.scrollY),
          });
          continue;
        }

        const ownBg = cs.backgroundColor;
        const opaque = !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(ownBg);
        if (opaque && ownBg !== pageGround) {
          extents.push({
            top: Math.round(r.top + window.scrollY),
            bottom: Math.round(r.bottom + window.scrollY),
          });
          continue;
        }

        const hasOwnText = [...el.childNodes].some(
          (n) => n.nodeType === 3 && n.textContent.trim(),
        );
        if (hasOwnText) {
          const i = ink(el);
          if (i) extents.push(i);
        }
      }

      if (!extents.length) return null;
      return {
        name: section.dataset.homeSection,
        top: Math.min(...extents.map((e) => e.top)),
        bottom: Math.max(...extents.map((e) => e.bottom)),
      };
    })
    .filter(Boolean);

  const between = [];
  for (let i = 1; i < edges.length; i++) {
    between.push({
      from: edges[i - 1].name,
      to: edges[i].name,
      gapPx: Math.round(edges[i].top - edges[i - 1].bottom),
    });
  }

  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    rootFontPx: parseFloat(getComputedStyle(document.documentElement).fontSize),
    documentHeight: Math.round(document.documentElement.scrollHeight),
    horizontalOverflow: Math.max(
      0,
      Math.round(document.documentElement.scrollWidth - window.innerWidth),
    ),
    sections,
    between,
  };
};

async function settle(page) {
  const idle = () =>
    page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});

  await page.evaluate(() => {
    for (const img of document.images) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
  });
  await idle();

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

  const stragglers = await page.evaluate(async () => {
    const done = () => [...document.images].every((i) => i.complete);
    const deadline = Date.now() + 30000;
    while (!done() && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 150));
    }
    return [...document.images].filter((i) => !i.complete).map((i) => i.src);
  });

  await page
    .evaluate(() => document.fonts.ready.then(() => true))
    .catch(() => false);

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

        const data = await page.evaluate(PROBE, { bands: BANDS });
        data.undecodedImages = undecoded;
        record.widths[width] = data;

        /* `phase1-`, not `baseline-`: the Phase 0 screenshots are the record
           this phase is measured against and must not be overwritten by it. */
        await page.screenshot({
          path: path.join(OUT_DIR, `phase1-${width}.png`),
          fullPage: true,
        });

        const offBand = data.sections
          .flatMap((s) => s.type)
          .filter((t) => t.verdict !== 'in band' && t.tier !== 'unbanded');
        const overflow = data.sections
          .flatMap((s) => s.type)
          .filter((t) => t.overflowPx > 0);
        console.log(
          `${String(width).padStart(4)}px  root ${data.rootFontPx}px  ` +
            `${data.sections.length} moments  ` +
            `${offBand.length} off-band  ${overflow.length} clipping  ` +
            `overflow ${data.horizontalOverflow}px`,
        );
        await context.close();
      }
    } finally {
      await browser.close();
    }
  });

  const json = path.join(OUT_DIR, 'type-rhythm.json');
  writeFileSync(json, JSON.stringify(record, null, 2));
  console.log(`\nwrote ${path.relative(process.cwd(), json)}`);
}

await main();
