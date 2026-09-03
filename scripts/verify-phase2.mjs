#!/usr/bin/env node
/**
 * Phase 2 gate. Drives the built app with Playwright and checks that the
 * foundation actually does what Phase 2 claims.
 *
 * Why this exists: `next build` passing proves the code compiles, not that the
 * design system works. A `@theme` block whose variables nothing consumes
 * compiles. A webfont that silently falls back to Georgia compiles. An `<img>`
 * pointing at a file that was never copied compiles. Every one of those is a
 * Phase 2 failure that a green build would hide, and asilia's build already paid
 * for the lesson that first-pass claims get disproved.
 *
 * Checks, all against the rendered page at /foundation:
 *   1. the three faces are really loaded, measured by advance width against a
 *      forced fallback — not by asking whether a stylesheet exists
 *   2. every --color-* token resolves to the hex the audit measured
 *   3. the type ladder hits its measured sizes at 390 / 768 / 1440 / 1800px,
 *      including both h1 steps and the h2 step
 *   4. the <em> heading device switches family, and h1 em upscales to 1.4em
 *   5. all 24 copied assets decode, at the dimensions recorded for them
 *
 * Usage: node scripts/verify-phase2.mjs   (builds nothing; run `npm run build` first)
 */
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { rawDir } from './lib/paths.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3111;
const BASE = `http://127.0.0.1:${PORT}`;
const RAW = rawDir();

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Expected token values. Mirrors globals.css and scripts/contrast-audit.mjs. */
const TOKENS = {
  /* W2 "linen", up from the neutral grey #f1f1f1 the extraction took from
     Elementor. Derived in globals.css against the 12.57 slate-on-paper floor. */
  paper: 'rgb(252, 246, 236)',
  stone: 'rgb(235, 226, 217)',
  'stone-dark': 'rgb(177, 167, 166)',
  gold: 'rgb(199, 140, 0)',
  'gold-hover': 'rgb(217, 162, 26)',
  ink: 'rgb(22, 26, 29)',
  'ink-muted': 'rgb(122, 122, 122)',
  slate: 'rgb(36, 43, 48)',
  brown: 'rgb(82, 58, 20)',
  'brown-deep': 'rgb(43, 30, 10)',
};

/**
 * The type ladder, pinned. h1 steps at 541 and 769; h2 steps at 769; the root
 * scale multiplies the *display* tiers by 1.2 at 1800.
 *
 * **Body does not ride the 1800 scale, and that is the assertion.** The
 * editorial brief bands body at 17-19px; x1.2 would put it at 21.6. globals.css
 * pins body, small and label in px above 1800 precisely so reading size follows
 * the reader rather than the viewport, and 19 here is what proves the pin fired
 * — a regression that deleted it would report 21.6 and fail this row.
 *
 * Values are the homepage refinement's Phase 2 scale, not the original site's
 * 36/40/56 - 32/48 - 16. The small steps sit below the brief's own bands
 * because the 351px container a 390px viewport gives clips real words above
 * ~56px in the display face; the derivation is in globals.css.
 */
const LADDER = [
  { width: 390, h1: 52, h2: 40, h3: 24, body: 18 },
  { width: 768, h1: 60, h2: 40, h3: 24, body: 18 },
  { width: 1440, h1: 72, h2: 52, h3: 24, body: 18 },
  { width: 1800, h1: 86.4, h2: 62.4, h3: 28.8, body: 19 },
];

const main = async () => {
  const assetRecord = JSON.parse(await readFile(`${RAW}/public-assets.json`, 'utf8'));

  // The stale-server refusal, the staleness check on `out/` and the lifecycle
  // all live in `lib/server.mjs` now. They had to move: `output: "export"` made
  // `next start` refuse to run at all, so this gate's own copy stopped working
  // in a commit that never re-ran it.
  const server = await startStaticServer(PORT);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });
    const failedRequests = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(`${BASE}/foundation`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /* -------------------------------------------------------- 1. the faces */
    // Measure each probe's advance width, then re-measure the same string with
    // the webfont stripped from the family list. A face that never loaded gives
    // an identical width, because it was rendering as the fallback all along.
    const faces = await page.evaluate(() => {
      const probe = (selector) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const cs = getComputedStyle(el);
        const text = 'Handgloves 0123 Remarkable Safari';
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const families = cs.fontFamily.split(',').map((f) => f.trim());
        const withWebfont = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const fallbackOnly = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${families.slice(1).join(', ')}`;

        ctx.font = withWebfont;
        const a = ctx.measureText(text).width;
        ctx.font = fallbackOnly;
        const b = ctx.measureText(text).width;

        return {
          family: families[0],
          fontSize: cs.fontSize,
          withWebfont: Math.round(a * 100) / 100,
          fallbackOnly: Math.round(b * 100) / 100,
          loadedFaces: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
        };
      };
      return {
        serif: probe('[data-probe="face-serif"]'),
        script: probe('[data-probe="face-script"]'),
        sans: probe('[data-probe="face-sans"]'),
      };
    });

    for (const [name, f] of Object.entries(faces)) {
      if (!f) {
        check(`face ${name} probe present`, false, 'probe element missing');
        continue;
      }
      const distinct = Math.abs(f.withWebfont - f.fallbackOnly) > 1;
      const registered = f.loadedFaces.includes(f.family.replace(/^['"]|['"]$/g, ''));
      check(
        `face ${name} loaded (${f.family})`,
        distinct && registered,
        `${f.withWebfont}px vs fallback ${f.fallbackOnly}px at ${f.fontSize}`,
      );
    }

    /* ------------------------------------------------------- 2. the tokens */
    const tokenValues = await page.evaluate((names) => {
      const out = {};
      for (const n of names) {
        const probe = document.createElement('div');
        probe.style.color = `var(--color-${n})`;
        document.body.appendChild(probe);
        out[n] = getComputedStyle(probe).color;
        probe.remove();
      }
      return out;
    }, Object.keys(TOKENS));

    for (const [name, expected] of Object.entries(TOKENS)) {
      check(`token --color-${name}`, tokenValues[name] === expected, `${tokenValues[name]}`);
    }

    /* -------------------------------------------------- 3. the type ladder */
    for (const step of LADDER) {
      await page.setViewportSize({ width: step.width, height: 1000 });
      await page.evaluate(() => document.fonts.ready);
      const sizes = await page.evaluate(() => {
        const px = (sel) => {
          const el = document.querySelector(sel);
          return el ? parseFloat(getComputedStyle(el).fontSize) : null;
        };
        return {
          h1: px('[data-probe="h1"]'),
          h2: px('[data-probe="split-heading"]'),
          h3: px('h3'),
          body: parseFloat(getComputedStyle(document.body).fontSize),
        };
      });
      for (const key of ['h1', 'h2', 'h3', 'body']) {
        const got = sizes[key];
        const want = step[key];
        check(
          `type ${key} at ${step.width}px`,
          got !== null && Math.abs(got - want) < 0.6,
          `${got}px, expected ${want}px`,
        );
      }
    }

    /* ------------------------------------------------ 4. the script device */
    await page.setViewportSize({ width: 1440, height: 1200 });
    const device = await page.evaluate(() => {
      const h2 = document.querySelector('[data-probe="split-heading"]');
      const h1 = document.querySelector('[data-probe="h1"]');
      const h2em = h2?.querySelector('em');
      const h1em = h1?.querySelector('em');
      const f = (el) => (el ? getComputedStyle(el) : null);
      return {
        h2Family: f(h2)?.fontFamily ?? '',
        h2EmFamily: f(h2em)?.fontFamily ?? '',
        h2Size: parseFloat(f(h2)?.fontSize ?? '0'),
        h2EmSize: parseFloat(f(h2em)?.fontSize ?? '0'),
        h1Size: parseFloat(f(h1)?.fontSize ?? '0'),
        h1EmSize: parseFloat(f(h1em)?.fontSize ?? '0'),
        h1EmStyle: f(h1em)?.fontStyle ?? '',
      };
    });

    check(
      'em switches to the script face',
      device.h2EmFamily !== device.h2Family && device.h2EmFamily.length > 0,
      `${device.h2EmFamily.split(',')[0]} vs ${device.h2Family.split(',')[0]}`,
    );
    check(
      'em is not italicised (font-style normal)',
      device.h1EmStyle === 'normal',
      device.h1EmStyle,
    );
    check(
      'h1 em upscales to 1.4em',
      Math.abs(device.h1EmSize / device.h1Size - 1.4) < 0.02,
      `${(device.h1EmSize / device.h1Size).toFixed(3)}x (${device.h1EmSize}px / ${device.h1Size}px)`,
    );
    check(
      'h2 em stays at 1em',
      Math.abs(device.h2EmSize / device.h2Size - 1.0) < 0.02,
      `${(device.h2EmSize / device.h2Size).toFixed(3)}x`,
    );

    /* ------------------------------------------------------- 5. the assets */
    /* Scroll the gallery into view first. `next/image` is lazy by default, so
       this check reads "did the browser get around to fetching it", and the
       answer depends on how tall the page is — which is a function of how many
       assets exist. It went red the day the archive intake added four files and
       pushed the last row past the loading horizon: umbwe, wildbeest, zanzibar
       and zebra, the tail of an alphabetical list, all four intact on disk. The
       subject is whether every file decodes, not whether it happens to sit
       above the fold. */
    const galleryHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < galleryHeight; y += 800) {
      await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);
      await page.waitForTimeout(80);
    }
    await page.waitForFunction(
      () => [...document.querySelectorAll('[data-asset] img')].every((img) => img.complete),
      null,
      { timeout: 15_000 },
    );
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    const expectedAssets = Object.entries(assetRecord.assets);
    const decoded = await page.evaluate(() =>
      [...document.querySelectorAll('[data-asset] img')].map((img) => ({
        name: img.closest('[data-asset]').getAttribute('data-asset'),
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        complete: img.complete,
      })),
    );

    check(
      `all ${expectedAssets.length} assets rendered`,
      decoded.length === expectedAssets.length,
      `${decoded.length} <img> found`,
    );
    const broken = decoded.filter((d) => !d.complete || d.naturalWidth === 0);
    check('every asset decoded', broken.length === 0, broken.map((b) => b.name).join(', '));

    // Next serves optimised variants, so naturalWidth will not equal the source
    // width — but the aspect ratio must survive, or the recorded dimensions are
    // wrong and every image will reserve the wrong layout box.
    const skewed = decoded.filter((d) => {
      const want = assetRecord.assets[d.name];
      if (!want?.width || !d.naturalWidth) return false;
      return Math.abs(d.naturalWidth / d.naturalHeight - want.width / want.height) > 0.02;
    });
    check(
      'recorded dimensions match the decoded aspect ratios',
      skewed.length === 0,
      skewed.map((s) => s.name).join(', '),
    );

    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    await page.setViewportSize({ width: 1440, height: 1200 });
    await page.screenshot({
      path: 'docs/design-references/terratanganyikasafaris.com/phase2-foundation.png',
      fullPage: true,
    });
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 2 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    process.exit(1);
  }
  console.log(`PHASE 2 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
