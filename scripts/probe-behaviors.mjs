/**
 * Phase 1 behaviour probe → raw/behaviors.json.
 *
 * asilia's build recorded two lessons this script is written around:
 *   - a 16s watch was too short to conclude "no autoplay" (it took 45s), so the
 *     carousel watches here run 45s at 250ms;
 *   - `position: fixed` chrome lies in full-page screenshots, so header state is
 *     read from getComputedStyle at scroll offsets, never from an image.
 *
 * Usage: node scripts/probe-behaviors.mjs
 */
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';

const URL = 'https://terratanganyikasafaris.com/';
const RAW = 'docs/research/terratanganyikasafaris.com/raw';
const WATCH_MS = 45_000;
const SAMPLE_MS = 250;

const browser = await chromium.launch();
const report = {};

// ---------------------------------------------------------------- desktop ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(3000);

  // --- header behaviour across scroll offsets ---
  const headerSel = '.ekit-template-content-header .e-con.e-parent';
  report.header = { offsets: [] };
  for (const y of [0, 50, 200, 600, 1500, 3000]) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(600);
    report.header.offsets.push(
      await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          scrollY: Math.round(window.scrollY),
          position: s.position,
          top: Math.round(r.top),
          height: Math.round(r.height),
          background: s.backgroundColor,
          backdropFilter: s.backdropFilter,
          boxShadow: s.boxShadow === 'none' ? null : s.boxShadow,
          zIndex: s.zIndex,
          transform: s.transform === 'none' ? null : s.transform,
          classes: (el.className || '').slice(0, 200),
          bodyClasses: document.body.className.slice(0, 200),
        };
      }, headerSel)
    );
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);

  // --- carousel autoplay: long watch, per asilia lesson #5 ---
  console.log(`watching carousels for ${WATCH_MS / 1000}s…`);
  const watch = await page.evaluate(
    async ({ WATCH_MS, SAMPLE_MS }) => {
      const targets = [
        { key: 'heroSlideshow', sel: '.elementor-background-slideshow' },
        { key: 'trustCarousel', sel: '.elementor-image-carousel-wrapper' },
        { key: 'testimonials', sel: '.elementor-testimonial-wrapper .swiper, .elementor-main-swiper' },
      ];
      const series = {};
      for (const t of targets) series[t.key] = { found: !!document.querySelector(t.sel), samples: [] };

      const t0 = performance.now();
      while (performance.now() - t0 < WATCH_MS) {
        for (const t of targets) {
          const root = document.querySelector(t.sel);
          if (!root) continue;
          const active = root.querySelector('.swiper-slide-active');
          series[t.key].samples.push({
            t: Math.round(performance.now() - t0),
            idx: active?.getAttribute('data-swiper-slide-index') ?? null,
            // Translation proves motion even when the active index has not flipped.
            tx: (getComputedStyle(root.querySelector('.swiper-wrapper') ?? root).transform || '')
              .match(/matrix.*?\(([^)]+)\)/)?.[1]
              ?.split(',')
              .slice(-2)
              .map((n) => Math.round(parseFloat(n)))
              .join(','),
            opacity: active ? getComputedStyle(active).opacity : null,
          });
        }
        await new Promise((r) => setTimeout(r, SAMPLE_MS));
      }
      return series;
    },
    { WATCH_MS, SAMPLE_MS }
  );

  // Reduce each series to transitions rather than dumping thousands of samples.
  report.carousels = {};
  for (const [key, s] of Object.entries(watch)) {
    const changes = [];
    for (let i = 1; i < s.samples.length; i++) {
      if (s.samples[i].idx !== s.samples[i - 1].idx) {
        changes.push({ t: s.samples[i].t, from: s.samples[i - 1].idx, to: s.samples[i].idx });
      }
    }
    const gaps = changes.slice(1).map((c, i) => c.t - changes[i].t);
    report.carousels[key] = {
      found: s.found,
      sampleCount: s.samples.length,
      watchedMs: WATCH_MS,
      slideChanges: changes.length,
      changes: changes.slice(0, 20),
      meanIntervalMs: gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null,
      autoplay: changes.length > 1,
    };
  }

  // --- page-level behaviours ---
  report.page = await page.evaluate(() => {
    const snapDeclarers = [];
    for (const el of document.querySelectorAll('*')) {
      const s = getComputedStyle(el);
      if ((s.scrollSnapType && s.scrollSnapType !== 'none') || (s.scrollSnapAlign && s.scrollSnapAlign !== 'none')) {
        snapDeclarers.push({ tag: el.tagName.toLowerCase(), type: s.scrollSnapType, align: s.scrollSnapAlign });
      }
    }
    return {
      htmlScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      bodyScrollBehavior: getComputedStyle(document.body).scrollBehavior,
      snapDeclarerCount: snapDeclarers.length,
      snapDeclarers: snapDeclarers.slice(0, 10),
      animatedElements: document.querySelectorAll('.animate__animated, [data-aos], [data-sr-id]').length,
      elementorAnimations: [...document.querySelectorAll('[class*="elementor-invisible"], [data-settings*="animation"]')].length,
      // Third-party floating chrome that is not in any section inventory.
      joinchat: !!document.querySelector('.joinchat'),
      backToTop: !!document.querySelector('.elementor-button-back-to-top, [class*="back-to-top"]'),
      popupTriggers: [...document.querySelectorAll('a[href*="elementor-action"]')].map((a) => ({
        text: (a.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
        href: a.getAttribute('href').slice(0, 120),
      })),
    };
  });

  await ctx.close();
}

// ------------------------------------------------------- mobile nav drawer ---
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(2500);

  const before = await page.evaluate(() => {
    const t = document.querySelector('.elementor-menu-toggle');
    const d = document.querySelector('.elementor-nav-menu--dropdown');
    return {
      toggleFound: !!t,
      toggleAria: t?.getAttribute('aria-expanded') ?? null,
      dropdownDisplay: d ? getComputedStyle(d).display : null,
      dropdownHeight: d ? Math.round(d.getBoundingClientRect().height) : null,
    };
  });

  await page.click('.elementor-menu-toggle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);

  const after = await page.evaluate(() => {
    const t = document.querySelector('.elementor-menu-toggle');
    const d = document.querySelector('.elementor-nav-menu--dropdown');
    const s = d ? getComputedStyle(d) : null;
    return {
      toggleAria: t?.getAttribute('aria-expanded') ?? null,
      dropdownDisplay: s?.display ?? null,
      dropdownHeight: d ? Math.round(d.getBoundingClientRect().height) : null,
      dropdownBg: s?.backgroundColor ?? null,
      transition: s?.transition ?? null,
      position: s?.position ?? null,
      itemCount: d ? d.querySelectorAll('a').length : 0,
    };
  });

  report.mobileNav = { before, after, opens: before.dropdownHeight !== after.dropdownHeight };
  await page.screenshot({ path: 'docs/design-references/terratanganyikasafaris.com/mobile-390-nav-open.png' });
  await ctx.close();
}

// ----------------------------------------------- responsive layout probing ---
{
  // Where does the layout actually change? Sweep widths and record the columns
  // used by the two grid sections plus the nav mode.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(2000);

  const widths = [360, 390, 480, 600, 700, 767, 768, 769, 900, 1024, 1200, 1220, 1240, 1280, 1440, 1600, 1920];
  report.breakpoints = [];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(450);
    report.breakpoints.push(
      await page.evaluate((ww) => {
        const grid = (eid) => {
          const el = document.querySelector(`.elementor-element-${eid}`);
          return el ? getComputedStyle(el).gridTemplateColumns : null;
        };
        const h1 = document.querySelector('h1');
        const toggle = document.querySelector('.elementor-menu-toggle');
        const mainMenu = document.querySelector('.elementor-nav-menu--main');
        return {
          width: ww,
          itineraryGrid: grid('2c002cf5'),
          signatureGrid: grid('9330953'),
          welcomeGrid: grid('6d06eaef'),
          h1FontSize: h1 ? getComputedStyle(h1).fontSize : null,
          h1LineHeight: h1 ? getComputedStyle(h1).lineHeight : null,
          navMode: toggle && getComputedStyle(toggle).display !== 'none' ? 'burger' : 'inline',
          mainMenuDisplay: mainMenu ? getComputedStyle(mainMenu).display : null,
          rootFontSize: getComputedStyle(document.documentElement).fontSize,
        };
      }, w)
    );
  }
  await ctx.close();
}

await browser.close();
await mkdir(RAW, { recursive: true });
await writeFile(`${RAW}/behaviors.json`, JSON.stringify(report, null, 2));

console.log('\n--- carousels ---');
for (const [k, v] of Object.entries(report.carousels)) {
  console.log(`${k.padEnd(15)} found=${v.found} changes=${v.slideChanges} mean=${v.meanIntervalMs}ms autoplay=${v.autoplay}`);
}
console.log('\n--- header ---');
for (const o of report.header.offsets) {
  if (o) console.log(`  scrollY=${String(o.scrollY).padStart(5)} pos=${o.position.padEnd(8)} top=${String(o.top).padStart(4)} h=${o.height} bg=${o.background}`);
}
console.log('\n--- mobile nav ---');
console.log(' ', JSON.stringify(report.mobileNav));
console.log('\n--- page ---');
console.log(' ', JSON.stringify({ ...report.page, popupTriggers: report.page.popupTriggers.length }));
console.log('\nwrote behaviors.json');
