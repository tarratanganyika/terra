// Why Travel With Us: reveal lifecycle, accessibility fallbacks and responsive layout.
// Needs the dev server: node .planning/2026-09-11-why-travel-motion/verify-motion.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3000';
const shots = process.env.TERRA_ARTIFACT_DIR || '.planning/2026-09-11-why-travel-motion/browser';
const route = '/travel-with-purpose/save-the-mountains/';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const open = async (options, path = route) => {
  const page = await (await browser.newContext(options)).newPage();
  page.on('pageerror', error => errors.push(`${path}: ${error.message}`));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return page;
};
const states = page => page.$$eval('[data-reveal]', els => els.map(el => el.dataset.revealState ?? 'none'));
const heroAnimations = page => page.$$eval('.hero-copy > *', els => els.map(el => getComputedStyle(el).animationName));
const scrollTo = (page, top) => page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top);

try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } });
    assert.deepEqual([...new Set(await heroAnimations(page))], ['hero-enter'], `${width}: hero copy enters`);
    assert.ok((await states(page)).includes('pending'), `${width}: content below the fold waits`);
    const pending = await page.evaluate(() => {
      const photo = document.querySelector('[data-reveal="photo"][data-reveal-state="pending"]');
      const row = document.querySelector('[data-reveal="row"][data-reveal-state="pending"]');
      return { clip: getComputedStyle(photo).clipPath, rule: getComputedStyle(row, '::after').transform, row: getComputedStyle(row).opacity };
    });
    assert.match(pending.clip, /^inset\(100%/, 'photo starts masked');
    assert.equal(pending.rule, 'matrix(0, 0, 0, 1, 0, 0)', 'row rule starts undrawn');
    assert.equal(pending.row, '1', 'row itself holds still');

    // Frames for review: mid-reveal and settled, on the altitude ledger.
    await scrollTo(page, await page.$eval('.flip', el => el.getBoundingClientRect().top + scrollY - innerHeight * .3));
    await page.waitForTimeout(220);
    await page.screenshot({ path: `${shots}/ledger-mid-${width}.png` });
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `${shots}/ledger-end-${width}.png` });

    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 400) { await scrollTo(page, y); await page.waitForTimeout(60); }
    await page.waitForTimeout(1600);
    assert.ok(!(await states(page)).includes('pending'), `${width}: every target revealed after a full scroll`);
    const settled = await page.evaluate(() => {
      const all = selector => [...document.querySelectorAll(selector)];
      return {
        faded: all('[data-reveal], [data-reveal="row"] > *').filter(el => getComputedStyle(el).opacity !== '1').length,
        undrawn: all('[data-reveal="row"]').filter(el => getComputedStyle(el, '::after').transform !== 'none').length,
        masked: all('[data-reveal="photo"]').filter(el => getComputedStyle(el).clipPath !== 'inset(0px)').length,
        scaled: all('[data-reveal="photo"] img').filter(el => getComputedStyle(el).transform !== 'none').length,
      };
    });
    assert.deepEqual(settled, { faded: 0, undrawn: 0, masked: 0, scaled: 0 }, `${width}: reveals settle fully`);

    const button = page.locator('.cta .pill');
    await button.hover();
    await page.mouse.down();
    await page.waitForTimeout(250);
    assert.equal(await button.evaluate(el => getComputedStyle(el).transform), 'matrix(0.96, 0, 0, 0.96, 0, 0)', 'pill press feedback');
    await page.mouse.up();
    await page.context().close();
  }

  // A photograph on a slow connection stays masked until its image arrives.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await context.route('**/_astro/marangu-gate-2025*', async request => { await held; await request.continue(); });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(`slow photo: ${error.message}`));
    await page.goto(base + route, { waitUntil: 'load' });
    const photo = page.locator('.story > li:last-child [data-reveal="photo"]');
    await scrollTo(page, await photo.evaluate(el => el.getBoundingClientRect().top + scrollY - 200));
    await page.waitForTimeout(500);
    assert.equal(await photo.getAttribute('data-reveal-state'), 'pending', 'photo waits for its image');
    release();
    await page.waitForFunction(() => document.querySelector('.story > li:last-child [data-reveal="photo"]').dataset.revealState === 'visible', null, { timeout: 5000 });
    await context.close();
  }

  // Keyboard focus exposes a pending target at once instead of waiting for the observer.
  {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    await page.focus('.cta a.pill-ghost');
    assert.equal(await page.$eval('.cta-row', el => el.dataset.revealState ?? 'none'), 'none', 'focused content is exposed');
    await page.context().close();
  }

  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    const page = await open({ viewport: { width: 1440, height: 900 }, ...options });
    assert.ok((await states(page)).every(state => state === 'none'), `${label}: nothing concealed`);
    if (label === 'reduced motion') assert.deepEqual([...new Set(await heroAnimations(page))], ['none'], 'reduced motion: hero is still');
    await page.context().close();
  }

  // The hero entrance moved from the home page into reveal.css; home must keep its timing.
  {
    const page = await open({ viewport: { width: 1440, height: 900 } }, '/');
    const hero = await page.$$eval('.hero-copy > *', els => els.map(el => [getComputedStyle(el).animationName, getComputedStyle(el).animationDelay]));
    assert.deepEqual(hero, [['hero-enter', '0s'], ['hero-enter', '0.06s'], ['hero-enter', '0.12s'], ['hero-enter', '0.18s']], 'home hero stagger');
    await page.context().close();
  }

  for (const [width, height] of [[320, 640], [390, 844], [700, 900], [768, 1024], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    const page = await open({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      facts: [...document.querySelectorAll('.facts')].map(grid => {
        const tops = [...grid.children].map(el => Math.round(el.getBoundingClientRect().top));
        return [...new Set(tops)].map(top => tops.filter(t => t === top).length);
      }),
      sticky: [...document.querySelectorAll('.sticky')].every(el => {
        const style = getComputedStyle(el);
        return style.position !== 'sticky' || el.getBoundingClientRect().height + parseFloat(style.top) <= innerHeight;
      }),
    }));
    assert.equal(layout.overflow, false, `${width}: no horizontal scroll`);
    assert.equal(layout.sticky, true, `${width}x${height}: sticky photos fit the viewport`);
    layout.facts.forEach(rows => assert.ok(rows.every(count => count === rows[0]), `${width}: fact rows are whole (${rows})`));
    await page.context().close();
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('why-travel motion: all checks passed');
} finally {
  await browser.close();
}
