// Itineraries catalogue and journey pages: reveal lifecycle, control motion, fallbacks and layout.
// Needs a dev server: TERRA_URL=http://127.0.0.1:3210 node .planning/2026-09-11-itineraries-motion/verify-motion.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3000';
const shots = process.env.TERRA_ARTIFACT_DIR || '.planning/2026-09-11-itineraries-motion/browser';
const catalogue = '/itineraries/';
const journey = '/itineraries/kilimanjaro-machame-8-day/';
const dayTrip = '/itineraries/ngorongoro-crater-day-safari/';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];

const open = async (options, path = catalogue) => {
  const page = await (await browser.newContext(options)).newPage();
  page.on('pageerror', error => errors.push(`${path}: ${error.message}`));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return page;
};
const close = page => page.context().close();
const scrollTo = (page, top) => page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top);
const scrollNear = (page, selector, offset) => page.$eval(selector, (el, offset) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset, behavior: 'instant' }), offset);
const scrollThrough = async page => {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 300) { await scrollTo(page, y); await page.waitForTimeout(50); }
  await page.waitForTimeout(1600);
};
// Rendered targets only: filtered-out journeys rightly stay pending until they appear.
const unsettled = page => page.evaluate(() => {
  const rendered = selector => [...document.querySelectorAll(selector)].filter(el => el.getClientRects().length);
  return {
    pending: rendered('[data-reveal-state="pending"]').length,
    faded: rendered('[data-reveal]').filter(el => getComputedStyle(el).opacity !== '1').length,
    masked: rendered('[data-reveal="photo"]').filter(el => !['none', 'inset(0px)'].includes(getComputedStyle(el).clipPath)).length,
    scaled: rendered('[data-reveal="photo"] img').filter(el => getComputedStyle(el).transform !== 'none').length,
  };
});
const calm = { pending: 0, faded: 0, masked: 0, scaled: 0 };
const entrance = (page, selector) => page.$$eval(`${selector} > *`, els => els.map(el => [getComputedStyle(el).animationName, getComputedStyle(el).animationDelay]));
const inOrder = ['0s', '0.06s', '0.12s', '0.18s'].map(delay => ['hero-enter', delay]);

try {
  // Catalogue: opening copy, masked photographs in still frames, swipe-row and filter reveals.
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } });
    assert.deepEqual(await entrance(page, '.hero-copy'), inOrder, `${width}: catalogue hero copy enters in order`);
    const start = await page.evaluate(() => ({
      photo: getComputedStyle(document.querySelector('.jcard-media[data-reveal-state="pending"]')).clipPath,
      frame: getComputedStyle(document.querySelector('.jcard')).opacity,
      later: [...document.querySelectorAll('[data-journey][hidden] [data-reveal]')].every(el => el.dataset.revealState === 'pending'),
    }));
    assert.match(start.photo, /^inset\(100%/, `${width}: journey photographs start masked`);
    assert.equal(start.frame, '1', `${width}: card frames and titles hold still`);
    assert.equal(start.later, true, `${width}: journeys past the first page wait to appear`);

    await scrollNear(page, '.shortcuts', height * .45);
    await page.waitForTimeout(260);
    await page.screenshot({ path: `${shots}/shortcuts-mid-${width}.png` });
    await scrollThrough(page);
    if (width === 390) {
      assert.equal(await page.$eval('.shortcut:nth-child(3) [data-reveal]', el => el.dataset.revealState), 'pending', 'offscreen shortcut waits for the swipe');
      await scrollNear(page, '.shortcuts', 300);
      for (let x = 0; x <= 1800; x += 150) { await page.$eval('.shortcuts', (el, x) => { el.scrollLeft = x; }, x); await page.waitForTimeout(60); }
      await page.waitForTimeout(1600);
    }
    assert.deepEqual(await unsettled(page), calm, `${width}: catalogue reveals settle`);

    // Journeys shown by a filter or "Show more" develop as they first appear.
    await page.click('[data-region-tab="western"]');
    await page.waitForTimeout(400);
    const ruled = await page.$$eval('[data-region-tab]', tabs => tabs.filter(tab => getComputedStyle(tab, '::after').transform === 'none').map(tab => tab.dataset.regionTab));
    assert.deepEqual(ruled, ['western'], `${width}: gold rule sits under the chosen region only`);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: filtered journeys reveal`);
    await page.click('[data-region-tab="all"]');
    await page.click('#show-more');
    assert.equal(await page.locator('[data-journey]:visible').count(), 24, `${width}: show more adds a page`);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: added journeys reveal`);
    await close(page);
  }

  // Phone controls: the dock gives way to the page's own actions; the filter sheet rises and leaves by the bottom edge.
  {
    const page = await open({ viewport: { width: 390, height: 844 } });
    const dock = () => page.$eval('.plan-dock', el => getComputedStyle(el).visibility);
    const sheet = () => page.$eval('#filter-sheet', el => getComputedStyle(el).transform);
    assert.equal(await dock(), 'hidden', 'dock waits while the hero actions show');
    await scrollNear(page, '#journeys-grid', 300);
    await page.waitForTimeout(600);
    assert.equal(await dock(), 'visible', 'dock arrives once the hero actions leave');
    await page.screenshot({ path: `${shots}/dock-390.png` });

    await page.click('.filter-toggle');
    await page.waitForTimeout(60);
    assert.notEqual(await sheet(), 'none', 'sheet rises rather than appearing');
    await page.waitForTimeout(700);
    assert.equal(await sheet(), 'none', 'sheet settles in place');
    await page.screenshot({ path: `${shots}/sheet-390.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(60);
    assert.notEqual(await sheet(), 'none', 'sheet leaves the way it came');
    await page.waitForTimeout(700);
    assert.equal(await page.$eval('#filter-sheet', el => el.open), false, 'sheet closes');
    assert.equal(await page.$eval('.filter-toggle', el => el === document.activeElement), true, 'focus returns to the toggle');

    await scrollNear(page, '.cta', 200);
    await page.waitForTimeout(600);
    assert.equal(await dock(), 'hidden', 'dock gives way to the closing actions');
    await scrollTo(page, await page.evaluate(() => document.documentElement.scrollHeight));
    await page.waitForTimeout(600);
    assert.equal(await dock(), 'hidden', 'dock stays away over the footer');
    await close(page);
  }

  // Journey page: heading enters, sections rise whole, days open at their own height.
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } }, journey);
    assert.deepEqual(await entrance(page, '[data-enter]'), inOrder, `${width}: journey heading enters in order`);
    assert.ok((await page.$$eval('.block', els => els.map(el => el.dataset.revealState))).includes('pending'), `${width}: sections below the fold wait`);
    await scrollNear(page, '.layout', height * .5);
    await page.waitForTimeout(260);
    await page.screenshot({ path: `${shots}/journey-mid-${width}.png` });
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: journey reveals settle`);

    await scrollNear(page, '.days', 120);
    const nextDay = () => page.$eval('.day:nth-child(3) summary', el => el.getBoundingClientRect().top);
    const before = await nextDay();
    await page.click('.day:nth-child(2) summary');
    await page.waitForTimeout(50);
    const during = await nextDay();
    await page.waitForTimeout(400);
    const after = await nextDay();
    assert.ok(after - before > 40, `${width}: day two opens`);
    assert.ok(during > before + 1 && during < after - 1, `${width}: day two opens progressively (${before} → ${during} → ${after})`);
    await page.screenshot({ path: `${shots}/days-${width}.png` });
    await close(page);
  }
  {
    const page = await open({ viewport: { width: 1440, height: 900 } }, dayTrip);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, 'hour-by-hour journey settles');
    await close(page);
  }

  // Review frames at one fifth speed: the first journey row developing.
  {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: .2 });
    await scrollNear(page, '.grid-journeys', 520);
    for (const frame of [1, 2, 3]) { await page.waitForTimeout(900); await page.screenshot({ path: `${shots}/row-slow-${frame}.png` }); }
    await close(page);
  }

  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    for (const [path, opening] of [[catalogue, '.hero-copy'], [journey, '[data-enter]']]) {
      const page = await open({ viewport: { width: 1440, height: 900 }, ...options }, path);
      assert.ok(await page.$$eval('[data-reveal]', els => els.every(el => !el.dataset.revealState)), `${label} ${path}: nothing concealed`);
      if (label === 'reduced motion') assert.deepEqual([...new Set((await entrance(page, opening)).map(([name]) => name))], ['none'], `${label} ${path}: opening copy is still`);
      await close(page);
    }
  }

  // Shared reveal files changed: the home hero keeps its stagger and Save the Mountains photographs still settle.
  {
    const home = await open({ viewport: { width: 1440, height: 900 } }, '/');
    assert.deepEqual(await entrance(home, '.hero-copy'), inOrder, 'home hero stagger');
    await close(home);
    const mountains = await open({ viewport: { width: 1440, height: 900 } }, '/travel-with-purpose/save-the-mountains/');
    await scrollThrough(mountains);
    assert.deepEqual(await unsettled(mountains), calm, 'Save the Mountains reveals settle');
    await close(mountains);
  }

  for (const [width, height] of [[320, 640], [390, 844], [700, 900], [768, 1024], [1000, 800], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    for (const path of [catalogue, journey]) {
      const page = await open({ viewport: { width, height }, reducedMotion: 'reduce' }, path);
      const layout = await page.evaluate(() => {
        const tabs = document.querySelector('.tabs');
        const heading = document.querySelector('.collection-heading');
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          strip: tabs && tabs.scrollWidth > tabs.clientWidth ? Math.round(tabs.getBoundingClientRect().right) : null,
          stacked: heading && heading.querySelector('.note').getBoundingClientRect().top >= heading.querySelector('h2').getBoundingClientRect().bottom,
        };
      });
      assert.equal(layout.overflow, false, `${width} ${path}: no horizontal scroll`);
      if (layout.strip !== null) assert.equal(layout.strip, width, `${width}: a scrolling region strip runs to the screen edge`);
      if (path === catalogue) assert.equal(layout.stacked, width <= 1000, `${width}: section headings stack up to 1000px`);
      if (width === 768 && path === catalogue) { await scrollNear(page, '#journeys', 80); await page.screenshot({ path: `${shots}/finder-768.png` }); }
      await close(page);
    }
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('itineraries motion: all checks passed');
} finally {
  await browser.close();
}
