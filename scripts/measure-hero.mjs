#!/usr/bin/env node
/**
 * Phase 2 instrument for the Final Premium Polish plan — the *hero*.
 *
 * ## Why a third instrument
 *
 * Phase 2's checklist is photographic, not typographic, and neither existing
 * instrument can answer a photographic question:
 *
 *   - `measure-baseline.mjs` records an image's *rendered* box. For an
 *     `object-cover` background that box is the container, which is the one
 *     number that says nothing about the crop. It cannot tell you that a phone
 *     shows 26% of the frame.
 *   - Both existing instruments capture `fullPage`. Playwright scrolls to
 *     stitch a full-page shot, so `SiteHeader`'s `sticky` state latches on and
 *     the fixed bar is composited at its scroll offset with its opaque slate
 *     fill. Phase 1 recorded exactly that as "a heavy opaque bar at the foot of
 *     the hero" — and Phase 2's last checklist item is *"header must visually
 *     disappear into the hero rather than form a heavy bar"*. Deciding that
 *     from a `fullPage` screenshot would be deciding it from an artefact of the
 *     capture. This script shoots the **viewport at scroll 0**, which is the
 *     only state in which the question is meaningful, and then shoots the
 *     scrolled state separately so both are on the record.
 *
 * ## What it records, per width
 *
 * 1. **The crop.** `object-fit: cover` maps a source rect onto the container.
 *    This resolves that map from the computed `object-fit` / `object-position`
 *    and the image's natural size, and reports the **visible source rect in
 *    source pixels** — the answer to "re-check focal-point crop at all four
 *    breakpoints". It also writes that rect out of the source file as a real
 *    crop (`assets/hero-crop-<w>.jpg`) so the answer can be looked at, not just
 *    read.
 * 2. **Subject occlusion.** Given a subject rect in source coordinates (the two
 *    giraffes, `SUBJECT` below), it reports how much of the subject survives
 *    the crop, and how much of *that* is behind the copy block or under the
 *    header — the two things "ensure giraffes are not obscured by navigation or
 *    text" names.
 * 3. **The copy block.** Its ink extents against the section, and the top of
 *    its highest glyph row as a fraction of section height, which is the
 *    invariant `Hero.tsx` says the two-band gradient depends on ("must stay
 *    below 44%" — a claim that has never held at any width and is re-measured
 *    here rather than repeated).
 * 4. **The header at rest.** Computed background colour and alpha at scroll 0
 *    and at scroll 200, plus the sampled pixel row under the bar, so "heavy
 *    bar" is a number.
 * 5. **The actions.** Every hero action, classified by *computed fill* the way
 *    `measure-baseline.mjs` does it, so "exactly one gold-filled hero action"
 *    is measured rather than read off a `variant` string.
 *
 * It asserts nothing. Phase 2's gate is a judgement made against these numbers.
 *
 * Usage:  node scripts/measure-hero.mjs   (run `npm run build` first)
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as the other two instruments.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { withServer } from './lib/server.mjs';

const PORT = 3243;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');
const SOURCE = path.resolve('public/assets/katavi.jpg');

/**
 * The four plan widths, each paired with a **realistic** viewport height rather
 * than the flat 900 the earlier instruments use.
 *
 * For a type measurement the height is irrelevant and 900 everywhere is the
 * right simplification. For a crop it is the whole question: `object-cover`
 * crops on the difference between the container's aspect and the source's, and
 * the hero container is `h-screen`. A 390x900 viewport (aspect 0.43) does not
 * exist on any phone; a 390x844 one is an iPhone 13/14/15. Measuring the phone
 * crop at 900 would overstate it by a fifth.
 *
 * `alt` is a second height at the same width, recorded so the finding is not
 * hostage to one guessed device: it shows how fast the crop moves with height.
 */
const VIEWPORTS = [
  { width: 390, height: 844, alt: 932, label: 'phone' },
  { width: 768, height: 1024, alt: 900, label: 'tablet' },
  { width: 1440, height: 900, alt: 800, label: 'laptop' },
  { width: 1800, height: 1000, alt: 900, label: 'desktop' },
];

/**
 * The two giraffes in **source pixel coordinates** of `katavi.jpg` (1920x1080),
 * read off the frame at 1100px and scaled by 1920/1100.
 *
 * `pair` is the union — the composition the photograph is actually of, tail to
 * tail. `left` and `right` are the individuals, because at phone width the
 * visible window is narrower than the pair and the honest question becomes
 * *which one*, not *whether both*. `heads` are the two head-and-horns boxes:
 * a giraffe cropped below the head is not a giraffe in the frame, so these are
 * reported separately from the bodies.
 */
const SUBJECT = {
  pair: { x: 576, y: 262, w: 1134, h: 770 },
  left: { x: 576, y: 262, w: 576, h: 770 },
  right: { x: 1187, y: 288, w: 523, h: 744 },
  heads: [
    { name: 'left head', x: 576, y: 262, w: 122, h: 105 },
    { name: 'right head', x: 1571, y: 288, w: 139, h: 122 },
  ],
};

const rect = (x, y, w, h) => ({ x, y, w, h });
const intersect = (a, b) => {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const r = Math.min(a.x + a.w, b.x + b.w);
  const bt = Math.min(a.y + a.h, b.y + b.h);
  return r <= x || bt <= y ? null : rect(x, y, r - x, bt - y);
};
const area = (r) => (r ? r.w * r.h : 0);
const pct = (n, d) => (d ? +((100 * n) / d).toFixed(1) : 0);

/**
 * Resolve `object-fit: cover` to the source rect the container actually shows.
 *
 * The cover scale is `max(cw/nw, ch/nh)`; the overflow on each axis is then
 * distributed by `object-position`, which CSS defines as a *percentage of the
 * overflow*, not of the image. Inverting through the scale gives the window in
 * source pixels.
 */
function coverWindow({ nw, nh, cw, ch, px, py }) {
  const scale = Math.max(cw / nw, ch / nh);
  const sw = nw * scale;
  const sh = nh * scale;
  const overflowX = sw - cw;
  const overflowY = sh - ch;
  const offX = overflowX * px;
  const offY = overflowY * py;
  return {
    scale: +scale.toFixed(4),
    scaled: { w: Math.round(sw), h: Math.round(sh) },
    window: rect(
      Math.round(offX / scale),
      Math.round(offY / scale),
      Math.round(cw / scale),
      Math.round(ch / scale),
    ),
  };
}

const PROBE = () => {
  const round = (n, d = 1) => +n.toFixed(d);

  const ink = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.height > 1);
    if (!rects.length) return null;
    return {
      top: Math.round(Math.min(...rects.map((r) => r.top))),
      bottom: Math.round(Math.max(...rects.map((r) => r.bottom))),
      left: Math.round(Math.min(...rects.map((r) => r.left))),
      right: Math.round(Math.max(...rects.map((r) => r.right))),
    };
  };

  const rgba = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((v) => parseFloat(v));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };

  /* Same classifier as measure-baseline: an action is "filled" when its own
     computed background has alpha, regardless of what its class list says. */
  const actionOf = (el) => {
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    const r = el.getBoundingClientRect();
    return {
      text: el.textContent.trim(),
      tag: el.tagName.toLowerCase(),
      background: cs.backgroundColor,
      filled: Boolean(bg && bg.a > 0.05),
      border: cs.borderTopWidth === '0px' ? null : `${cs.borderTopWidth} ${cs.borderTopColor}`,
      color: cs.color,
      fontSize: round(parseFloat(cs.fontSize)),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
    };
  };

  const section = document.querySelector('section.h-screen') ?? document.querySelector('header + main section, main > section');
  const img = section?.querySelector('img');
  const copy = document.querySelector('[data-over-media="hero"]');
  const header = document.querySelector('header');

  const sr = section.getBoundingClientRect();
  const ir = img.getBoundingClientRect();
  const ics = getComputedStyle(img);
  const hr = header.getBoundingClientRect();
  const hcs = getComputedStyle(header);

  /* The gradient element: the only absolutely-positioned aria-hidden child of
     the section. Reported so the scrim on the record is the one that shipped,
     not the one the docblock describes. */
  const scrim = [...section.children].find(
    (el) => el.getAttribute('aria-hidden') !== null && getComputedStyle(el).backgroundImage !== 'none',
  );

  const copyInk = copy ? ink(copy) : null;
  const actions = copy ? [...copy.querySelectorAll('a, button')].map(actionOf) : [];

  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    section: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) },
    image: {
      natural: { w: img.naturalWidth, h: img.naturalHeight },
      rendered: { w: Math.round(ir.width), h: Math.round(ir.height) },
      objectFit: ics.objectFit,
      objectPosition: ics.objectPosition,
      currentSrc: img.currentSrc.replace(location.origin, ''),
      complete: img.complete,
    },
    scrim: scrim ? getComputedStyle(scrim).backgroundImage : null,
    copy: copyInk
      ? {
          ink: copyInk,
          topPctOfSection: round((100 * (copyInk.top - sr.top)) / sr.height),
          heightPctOfSection: round((100 * (copyInk.bottom - copyInk.top)) / sr.height),
        }
      : null,
    heading: (() => {
      const h = copy?.querySelector('h1');
      if (!h) return null;
      const cs = getComputedStyle(h);
      const i = ink(h);
      const range = document.createRange();
      range.selectNodeContents(h);
      const lines = [...range.getClientRects()].filter((r) => r.height > 1);
      /* Line count from client rects: merge rects that share a baseline band. */
      const tops = [...new Set(lines.map((r) => Math.round(r.top)))].sort((a, b) => a - b);
      const merged = tops.filter((t, n) => n === 0 || t - tops[n - 1] > 4);
      return {
        text: h.textContent.trim(),
        fontSize: round(parseFloat(cs.fontSize)),
        lineHeight: cs.lineHeight,
        lines: merged.length,
        ink: i,
        widthPctOfViewport: round((100 * (i.right - i.left)) / window.innerWidth),
      };
    })(),
    eyebrow: (() => {
      const p = copy?.querySelector('p');
      if (!p) return null;
      const cs = getComputedStyle(p);
      return { text: p.textContent.trim(), fontSize: round(parseFloat(cs.fontSize)) };
    })(),
    header: {
      box: { x: Math.round(hr.x), y: Math.round(hr.y), w: Math.round(hr.width), h: Math.round(hr.height) },
      background: hcs.backgroundColor,
      alpha: rgba(hcs.backgroundColor)?.a ?? null,
      boxShadow: hcs.boxShadow,
      position: hcs.position,
    },
    actions,
  };
};

/**
 * Sample the composited pixel column down the hero, from the PNG the browser
 * just produced. This is what makes "the header disappears into the hero" a
 * measurement: the header's own background may be `transparent`, but the scrim
 * band underneath it is what the eye reads as a bar, and only the composited
 * frame carries both.
 */
async function sampleColumn(pngPath, { width, height }) {
  const img = sharp(pngPath);
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const x = Math.round(width / 2);
  const rows = [];
  for (let pctY = 0; pctY <= 100; pctY += 2) {
    const y = Math.min(height - 1, Math.round((pctY / 100) * height));
    const i = (y * info.width + x) * info.channels;
    rows.push({ pct: pctY, y, rgb: [data[i], data[i + 1], data[i + 2]] });
  }
  return rows;
}

/** Relative luminance, sRGB. */
const lum = ([r, g, b]) => {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const results = [];

  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const vp of VIEWPORTS) {
        const page = await browser.newPage({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });
        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});

        /* The hero image is `preload`ed, so it is not subject to the lazy-load
           race the other two instruments had to poll around — but poll anyway,
           to the same 30s deadline, because a decode that has not finished
           renders a blank box and the pixel sampling below would measure it. */
        await page.evaluate(async () => {
          const img = document.querySelector('section img');
          const deadline = Date.now() + 30_000;
          while (!img.complete && Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 100));
          }
        });
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});

        const atRest = await page.evaluate(PROBE);
        const restShot = path.join(OUT_DIR, `hero-rest-${vp.width}.png`);
        await page.screenshot({ path: restShot });

        /* The scrolled state, for the record: `SiteHeader` latches `sticky` at
           20px, and this is the state every `fullPage` capture has been
           silently reporting as if it were the hero. */
        await page.evaluate(() => window.scrollTo(0, 200));
        await page.waitForTimeout(400);
        const scrolled = await page.evaluate(PROBE);
        await page.screenshot({ path: path.join(OUT_DIR, `hero-scrolled-${vp.width}.png`) });

        /* Second height at the same width: how fast does the crop move? */
        await page.setViewportSize({ width: vp.width, height: vp.alt });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);
        const altProbe = await page.evaluate(PROBE);
        await page.close();

        const [px, py] = atRest.image.objectPosition
          .split(/\s+/)
          .map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? 1 : 0.5));

        const cover = coverWindow({
          nw: atRest.image.natural.w,
          nh: atRest.image.natural.h,
          cw: atRest.image.rendered.w,
          ch: atRest.image.rendered.h,
          px,
          py,
        });

        const altCover = coverWindow({
          nw: altProbe.image.natural.w,
          nh: altProbe.image.natural.h,
          cw: altProbe.image.rendered.w,
          ch: altProbe.image.rendered.h,
          px,
          py,
        });

        /* Write the crop out of the source so the window can be looked at. */
        const cropPath = path.join(OUT_DIR, `hero-crop-${vp.width}.jpg`);
        const w = cover.window;
        await sharp(SOURCE)
          .extract({
            left: Math.max(0, w.x),
            top: Math.max(0, w.y),
            width: Math.min(atRest.image.natural.w - Math.max(0, w.x), w.w),
            height: Math.min(atRest.image.natural.h - Math.max(0, w.y), w.h),
          })
          .toFile(cropPath);

        /* Subject survival: how much of each giraffe is inside the window, and
           how much of what survives is under the copy block or the header. */
        const toContainer = (r) => ({
          x: (r.x - w.x) * cover.scale,
          y: (r.y - w.y) * cover.scale,
          w: r.w * cover.scale,
          h: r.h * cover.scale,
        });
        const copyBox = atRest.copy
          ? rect(
              atRest.copy.ink.left,
              atRest.copy.ink.top,
              atRest.copy.ink.right - atRest.copy.ink.left,
              atRest.copy.ink.bottom - atRest.copy.ink.top,
            )
          : null;
        const headerBox = rect(0, 0, atRest.header.box.w, atRest.header.box.h);

        const subject = {};
        for (const [name, r] of Object.entries(SUBJECT)) {
          if (name === 'heads') continue;
          const vis = intersect(r, w);
          const inC = vis ? toContainer(vis) : null;
          subject[name] = {
            source: r,
            visibleSource: vis,
            visiblePct: pct(area(vis), area(r)),
            behindCopyPct: inC && copyBox ? pct(area(intersect(inC, copyBox)), area(inC)) : 0,
            underHeaderPct: inC ? pct(area(intersect(inC, headerBox)), area(inC)) : 0,
          };
        }
        const heads = SUBJECT.heads.map((h) => {
          const vis = intersect(h, w);
          const inC = vis ? toContainer(vis) : null;
          return {
            name: h.name,
            visiblePct: pct(area(vis), area(h)),
            underHeaderPct: inC ? pct(area(intersect(inC, headerBox)), area(inC)) : 0,
          };
        });

        const column = await sampleColumn(restShot, { width: vp.width, height: vp.height });
        for (const row of column) row.lum = +lum(row.rgb).toFixed(4);

        results.push({
          ...vp,
          aspect: +(vp.width / vp.height).toFixed(3),
          atRest,
          scrolled: {
            header: scrolled.header,
          },
          alt: {
            height: vp.alt,
            aspect: +(vp.width / vp.alt).toFixed(3),
            window: altCover.window,
            widthPctOfSource: pct(altCover.window.w, altProbe.image.natural.w),
          },
          cover,
          windowPctOfSource: {
            width: pct(cover.window.w, atRest.image.natural.w),
            height: pct(cover.window.h, atRest.image.natural.h),
            area: pct(cover.window.w * cover.window.h, atRest.image.natural.w * atRest.image.natural.h),
          },
          subject,
          heads,
          column,
          artefacts: {
            rest: path.relative(process.cwd(), restShot),
            crop: path.relative(process.cwd(), cropPath),
          },
        });

        const s = results.at(-1);
        console.log(
          `${String(vp.width).padStart(5)}x${vp.height}  ` +
            `window ${w.x},${w.y} ${w.w}x${w.h}  ` +
            `${s.windowPctOfSource.width}% of frame width  ` +
            `pair ${s.subject.pair.visiblePct}% visible  ` +
            `heads ${heads.map((h) => `${h.visiblePct}%`).join('/')}  ` +
            `copy top ${atRest.copy?.topPctOfSection}%  ` +
            `header ${atRest.header.background} -> ${scrolled.header.background}`,
        );
      }
    } finally {
      await browser.close();
    }
  });

  writeFileSync(path.join(OUT_DIR, 'hero.json'), `${JSON.stringify(results, null, 2)}\n`);
  console.log(`\nwrote ${path.relative(process.cwd(), path.join(OUT_DIR, 'hero.json'))}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
