#!/usr/bin/env node
/**
 * The type scale, measured on the real pages.
 *
 * `scripts/measure-typefaces.mjs` measured the four faces **in isolation** — one
 * specimen string, one size, no layout. That is the right way to derive a
 * `size-adjust`, and it is not enough to accept one: a display face can match
 * the outgoing face's x-height to a decimal and still turn a two-line heading
 * into three, because line breaking happens against a *container*, not against a
 * specimen.
 *
 * This measures the thing that actually breaks. For every heading and every
 * paragraph of real copy, at every breakpoint the design steps at, it records:
 *
 *   - the computed size and line-height (the ladder `verify-phase2` pins)
 *   - **how many lines the text occupies**, counted from the rendered line
 *     boxes rather than divided out of a height
 *   - the characters per line, which is where Montserrat's +11% width lands
 *   - whether anything overflows its container
 *   - the x-height and cap-height of the faces **as they render on the page**,
 *     which is the only place a `size-adjust` is real
 *
 * It is a measurement, not a gate: it prints numbers and exits 0. The point is
 * to run it **before** the font swap and again after, and to diff the two.
 *
 * Usage:
 *   node scripts/measure-type-scale.mjs --out <file.json> [--label <name>]
 *   node scripts/measure-type-scale.mjs --compare <before.json> <after.json>
 */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3198;

/** Every route the export produces that carries real copy. */
const ROUTES = ['/', '/terra-tanganyika/', '/cultural/', '/faqs/', '/foundation/'];

/**
 * The widths the design steps at, plus one between them.
 *   541 → h1 36 → 40 · 769 → h1 40 → 56 and h2 32 → 48 · 1800 → root ×1.2
 * 390 and 1440 are the two the screenshots are taken at.
 */
const WIDTHS = [390, 768, 1440, 1800];

/**
 * Measured in-page. See `lineCount` below for why lines are counted the hard
 * way — the obvious two ways are both wrong on this build's markup.
 */
const PROBE = () => {
  const px = (v) => Math.round(parseFloat(v) * 100) / 100;

  /**
   * How many lines the text occupies.
   *
   * **Text nodes only, clustered by vertical centre.** A first version ranged
   * over the whole element and counted distinct rect tops, which reported every
   * FAQ heading gaining a line under the new face. It had not: those headings
   * are a flex button holding a number span, a text span and an SVG chevron —
   * three boxes at three different tops, on one line. Counting boxes is not
   * counting lines, and the artefact was uniform enough across 16 headings to
   * read exactly like a real regression.
   *
   * Clustering by centre rather than by top also survives the `<em>` device: a
   * script run inside an h1 is 1.4em with its own line-height, so its box top
   * sits well above the serif's on the very same line.
   */
  const lineCount = (el) => {
    const rects = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width > 0 && r.height > 0) rects.push(r.top + r.height / 2);
      }
    }
    if (!rects.length) return 1;
    const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize);
    const gap = Math.max(lh * 0.5, 4);
    rects.sort((a, b) => a - b);
    let lines = 1;
    for (let i = 1; i < rects.length; i += 1) if (rects[i] - rects[i - 1] > gap) lines += 1;
    return lines;
  };

  /**
   * x-height and cap-height of a face as it renders here, via canvas
   * `TextMetrics`. The family string is taken from a live element rather than
   * written down, so this measures whatever actually resolved — including a
   * fallback, which is the failure mode worth catching.
   */
  const faceMetrics = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
    const x = ctx.measureText('x');
    const H = ctx.measureText('H');
    return {
      family: cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, ''),
      xHeight: px(x.actualBoundingBoxAscent),
      capHeight: px(H.actualBoundingBoxAscent),
      // The specimen the isolation script used, so the two are comparable.
      specimen: px(ctx.measureText('Beyond Serengeti and Zanzibar').width),
    };
  };

  const scope = document.querySelector('main') ?? document.body;

  const headings = [...scope.querySelectorAll('h1, h2, h3')]
    .filter((el) => el.textContent.trim() && el.getBoundingClientRect().width > 0)
    .map((el) => {
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const parent = el.parentElement.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 48),
        size: px(cs.fontSize),
        lineHeight: cs.lineHeight === 'normal' ? 'normal' : px(cs.lineHeight),
        width: Math.round(rect.width),
        lines: lineCount(el),
        container: Math.round(parent.width),
        // A heading wider than the box it sits in is the failure that a
        // green build hides and a screenshot at one width can miss.
        overflow: rect.width - parent.width > 1,
      };
    });

  const paragraphs = [...scope.querySelectorAll('p')]
    .filter((el) => {
      const t = el.textContent.trim();
      // Long enough to wrap at every width measured, so "chars per line" means
      // something. A one-line label divided by one line is not a measure.
      return t.length >= 120 && el.getBoundingClientRect().width > 0;
    })
    .map((el) => {
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const chars = el.textContent.trim().replace(/\s+/g, ' ').length;
      const lines = lineCount(el);
      /**
       * The measure, two ways.
       *
       * `charsPerLine` is total characters over line count, and it is
       * **quantized**: a paragraph that gains a line because three words spilled
       * reports a 25% drop, because the new line is nearly empty. A first pass
       * read −25% off exactly that and it is not what the reader sees.
       *
       * `measure` divides the container by the face's own average advance, taken
       * from the alphabet in this element's computed font. It is continuous, it
       * is what "characters per line" means in typography, and across a face
       * swap it isolates the width change from the line-break luck.
       */
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const advance = ctx.measureText('abcdefghijklmnopqrstuvwxyz ').width / 27;
      return {
        text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
        size: px(cs.fontSize),
        lineHeight: px(cs.lineHeight),
        width: Math.round(rect.width),
        chars,
        lines,
        charsPerLine: Math.round((chars / lines) * 10) / 10,
        advance: Math.round(advance * 100) / 100,
        measure: Math.round((rect.width / advance) * 10) / 10,
      };
    });

  return {
    root: px(getComputedStyle(document.documentElement).fontSize),
    ladder: {
      h1: headings.find((h) => h.tag === 'h1')?.size ?? null,
      h2: headings.find((h) => h.tag === 'h2')?.size ?? null,
      h3: headings.find((h) => h.tag === 'h3')?.size ?? null,
      body: px(getComputedStyle(document.body).fontSize),
    },
    faces: {
      display: faceMetrics(scope.querySelector('h1, h2, h3')),
      body: faceMetrics(scope.querySelector('p')),
      script: faceMetrics(
        scope.querySelector('h1 em, h2 em, h3 em, .font-script, [class*="font-script"]'),
      ),
    },
    headings,
    paragraphs,
    pageOverflow:
      document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
};

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? null : process.argv[i + 1];
};

/**
 * The diff. Only three things matter across a face swap and all three are
 * counts, not opinions: did a heading gain or lose a line, did a paragraph's
 * measure move, did anything start overflowing.
 */
const compare = async (beforePath, afterPath) => {
  const before = JSON.parse(await readFile(beforePath, 'utf8'));
  const after = JSON.parse(await readFile(afterPath, 'utf8'));
  console.log(`\n${before.label} → ${after.label}\n`);

  let reflows = 0;
  let newOverflows = 0;

  for (const route of ROUTES) {
    for (const width of WIDTHS) {
      const key = `${route} @${width}`;
      const b = before.snapshots[key];
      const a = after.snapshots[key];
      if (!b || !a) continue;

      const notes = [];
      if (b.ladder.h1 !== a.ladder.h1) notes.push(`h1 ${b.ladder.h1}→${a.ladder.h1}`);
      if (b.ladder.h2 !== a.ladder.h2) notes.push(`h2 ${b.ladder.h2}→${a.ladder.h2}`);
      if (b.ladder.body !== a.ladder.body) notes.push(`body ${b.ladder.body}→${a.ladder.body}`);

      // Headings are matched by text, not by index: a face swap must not be
      // able to hide a reflow behind a re-ordering.
      const byText = new Map(b.headings.map((h) => [h.text, h]));
      const moved = a.headings.filter((h) => byText.has(h.text) && byText.get(h.text).lines !== h.lines);
      const over = a.headings.filter((h) => h.overflow && !byText.get(h.text)?.overflow);
      reflows += moved.length;
      newOverflows += over.length;

      const pByText = new Map(b.paragraphs.map((p) => [p.text, p]));
      const paired = a.paragraphs.filter((p) => pByText.has(p.text));
      // Percentage, off the continuous measure — see `measure` in the probe for
      // why the chars-over-lines figure is not the one to average.
      const measures = paired.map(
        (p) => ((p.measure - pByText.get(p.text).measure) / pByText.get(p.text).measure) * 100,
      );
      const avg = measures.length
        ? Math.round((measures.reduce((s, d) => s + d, 0) / measures.length) * 10) / 10
        : 0;
      const relines = paired.filter((p) => p.lines !== pByText.get(p.text).lines).length;

      const face = a.faces.display;
      const bFace = b.faces.display;
      console.log(
        `${key.padEnd(28)} ${bFace?.family ?? '?'} → ${face?.family ?? '?'}  ` +
          `x ${bFace?.xHeight ?? '?'}→${face?.xHeight ?? '?'}  ` +
          `cap ${bFace?.capHeight ?? '?'}→${face?.capHeight ?? '?'}`,
      );
      if (notes.length) console.log(`  ladder: ${notes.join(', ')}`);
      if (avg)
        console.log(
          `  measure: ${avg > 0 ? '+' : ''}${avg}% over ${measures.length} paragraphs` +
            `${relines ? `, ${relines} changed line count` : ''}`,
        );
      for (const h of moved) {
        console.log(`  reflow: <${h.tag}> "${h.text}" ${byText.get(h.text).lines} → ${h.lines} lines`);
      }
      for (const h of over) console.log(`  ⚠ OVERFLOW: <${h.tag}> "${h.text}"`);
    }
  }

  console.log(
    `\n${reflows} heading reflow(s), ${newOverflows} new overflow(s) across ` +
      `${ROUTES.length} routes × ${WIDTHS.length} widths.`,
  );
};

const main = async () => {
  if (process.argv.includes('--compare')) {
    const i = process.argv.indexOf('--compare');
    return compare(process.argv[i + 1], process.argv[i + 2]);
  }

  const out = arg('--out');
  const label = arg('--label') ?? 'unlabelled';
  if (!out) {
    console.error('usage: measure-type-scale.mjs --out <file.json> [--label <name>]');
    process.exit(2);
  }

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  const snapshots = {};
  try {
    const page = await browser.newPage();
    // A face that never loaded measures as Georgia and reports a clean number.
    // Nothing here is measured until the request log says the woff2 arrived.
    const fontRequests = new Set();
    page.on('response', (r) => {
      if (/\.woff2?(\?|$)/.test(r.url())) fontRequests.add(`${r.status()} ${new URL(r.url()).pathname}`);
    });

    for (const route of ROUTES) {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(`${server.base}${route}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        /* `document.fonts.ready` resolves before a swapped face has repainted.
           measure-nav-fit.mjs paid for this lesson with a 662 vs 743px reading
           of the same six labels. */
        await page.waitForTimeout(300);
        snapshots[`${route} @${width}`] = await page.evaluate(PROBE);
      }
    }

    const record = {
      label,
      measuredAt: new Date().toISOString(),
      fontRequests: [...fontRequests].sort(),
      snapshots,
    };
    await writeFile(out, `${JSON.stringify(record, null, 2)}\n`);

    console.log(`\n${label} — ${ROUTES.length} routes × ${WIDTHS.length} widths\n`);
    console.log('fonts served:');
    for (const f of record.fontRequests) console.log(`  ${f}`);

    for (const width of WIDTHS) {
      const s = snapshots[`/ @${width}`];
      console.log(
        `\n${String(width).padStart(4)}px  root ${s.root}  h1 ${s.ladder.h1}  h2 ${s.ladder.h2}  ` +
          `h3 ${s.ladder.h3}  body ${s.ladder.body}`,
      );
      console.log(
        `        display ${s.faces.display?.family} x${s.faces.display?.xHeight} ` +
          `cap${s.faces.display?.capHeight} · body ${s.faces.body?.family} ` +
          `x${s.faces.body?.xHeight} cap${s.faces.body?.capHeight}`,
      );
      const multi = s.headings.filter((h) => h.lines > 1).length;
      const over = s.headings.filter((h) => h.overflow);
      const cpl = s.paragraphs.length
        ? Math.round(
            (s.paragraphs.reduce((t, p) => t + p.measure, 0) / s.paragraphs.length) * 10,
          ) / 10
        : 0;
      console.log(
        `        ${s.headings.length} headings (${multi} wrap), ` +
          `${s.paragraphs.length} paragraphs at ${cpl} chars/line avg` +
          `${over.length ? `  ⚠ ${over.length} OVERFLOW` : ''}` +
          `${s.pageOverflow ? '  ⚠ PAGE SCROLLS SIDEWAYS' : ''}`,
      );
    }
    console.log(`\nwritten to ${out}`);
  } finally {
    await browser.close();
    await server.close();
  }
};

await main();
