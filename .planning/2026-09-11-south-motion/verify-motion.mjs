// South page: reveal restraint and direction, lifecycle, fallbacks and layout.
// Needs a dev server: TERRA_URL=http://127.0.0.1:3230 node .planning/2026-09-11-south-motion/verify-motion.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3230';
const shots = process.env.TERRA_ARTIFACT_DIR || '.planning/2026-09-11-south-motion/browser';
const south = '/destinations/southern-tanzania/';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];

const open = async (options, path = south) => {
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
const inOrder = ['0s', '0.06s', '0.12s'].map(delay => ['hero-enter', delay]);
const clip = (page, selector) => page.$eval(selector, el => getComputedStyle(el).clipPath);
const across = /^inset\(0px 100% 0px 0px\)$/, drop = /^inset\(0px 0px 100%/, rise = /^inset\(100%/;
const columns = (page, selector) => page.$eval(selector, el => new Set([...el.children].map(child => Math.round(child.getBoundingClientRect().left))).size);

try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } });
    assert.deepEqual(await entrance(page, '.hero-copy'), inOrder, `${width}: hero copy enters in order`);

    // Restraint: nine chapter openers rise; no paragraph, kicker, list, caption or table on its own.
    const restraint = await page.evaluate(() => ({
      rises: document.querySelectorAll('[data-reveal]:not([data-reveal="photo"])').length,
      fragments: document.querySelectorAll(':is(p, li, dt, dd, dl, table, tr, figcaption)[data-reveal], :is(li, table) [data-reveal]').length,
      // Every photograph and placeholder outside the hero unmasks.
      loose: [...document.querySelectorAll('main img, main .placeholder')].filter(el => !el.closest('.hero, [data-reveal="photo"]')).map(el => el.alt || el.className),
    }));
    assert.deepEqual(restraint, { rises: 9, fragments: 0, loose: [] }, `${width}: restraint`);

    // Direction: east with the river, the falls drop, the rest rise.
    assert.match(await clip(page, '.atlas-frame'), across, `${width}: atlas opens left to right`);
    assert.match(await clip(page, '.delta .shot'), across, `${width}: Rufiji aerial opens left to right`);
    for (const value of await page.$$eval('.waterline > *', els => els.map(el => getComputedStyle(el).clipPath))) assert.match(value, across, `${width}: waterline frame opens left to right`);
    assert.match(await clip(page, '.falls'), drop, `${width}: Sanje Falls opens top down`);
    assert.match(await clip(page, '.riverbed .shot'), rise, `${width}: riverbed rises`);
    assert.match(await clip(page, '.mkata > :first-child'), rise, `${width}: floodplain rises`);

    // Atlas: mid-wipe, its labels never zoom.
    await scrollNear(page, '.atlas-plate', height * .5);
    await page.waitForFunction(() => document.querySelector('.atlas-frame').dataset.revealState === 'visible');
    await page.waitForTimeout(120);
    const atlas = await page.$eval('.atlas-frame', el => ({ clip: getComputedStyle(el).clipPath, img: [getComputedStyle(el.querySelector('img')).transform, getComputedStyle(el.querySelector('img')).animationName] }));
    const inset = Number(atlas.clip.match(/^inset\(0px ([\d.]+)%/)?.[1]);
    assert.ok(inset > 0 && inset < 100, `${width}: atlas is mid-wipe (${atlas.clip})`);
    assert.deepEqual(atlas.img, ['none', 'none'], `${width}: atlas map holds its scale`);

    // Waterline sweeps left to right: later frames trail earlier ones.
    await scrollNear(page, '.waterline', height * .6);
    await page.waitForFunction(() => document.querySelector('.waterline > *').dataset.revealState === 'visible');
    await page.waitForTimeout(90);
    const sweep = await page.$$eval('.waterline > *', els => els.map(el => Number(getComputedStyle(el).clipPath.match(/^inset\(0px ([\d.]+)%/)?.[1] ?? 0)));
    if (width === 1440) assert.ok(sweep[0] < sweep[3], `1440: waterline sweeps across (${sweep})`);

    await scrollTo(page, 0);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: reveals settle`);
    await close(page);
  }

  // Hash arrival and the rail: nothing inside the destination is left concealed; the rail follows.
  {
    const page = await open({ viewport: { width: 1536, height: 900 } }, `${south}#udzungwa`);
    await page.waitForTimeout(600);
    assert.equal(await page.$$eval('#udzungwa [data-reveal-state="pending"]', els => els.length), 0, 'hash: Udzungwa exposed on arrival');
    await scrollNear(page, '#mikumi', 300);
    await page.waitForFunction(() => document.querySelector('[data-place-link="mikumi"]').hasAttribute('data-current'));
    await close(page);
  }

  // Link arrows lean on, fine pointers only.
  {
    const page = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    for (const selector of ['.rule-link', '.cta .pill-ghost']) {
      await scrollNear(page, selector, 300);
      await page.hover(selector);
      assert.equal(await page.$eval(`${selector} > span[aria-hidden]`, el => getComputedStyle(el).transform), 'matrix(1, 0, 0, 1, 4, 0)', `${selector} arrow leans on`);
    }
    await close(page);
  }

  // Review frames at one fifth speed.
  for (const [width, height, selector, name, offset] of [[1440, 900, '.atlas-frame', 'atlas', 500], [1440, 900, '.waterline > :first-child', 'waterline', 560], [1440, 900, '.falls', 'falls', 120], [390, 844, '.waterline > :first-child', 'waterline', 520]]) {
    const page = await open({ viewport: { width, height } });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: .2 });
    await scrollNear(page, selector, offset);
    // Frames count from the unmask, not the scroll: a photograph waits for its image to decode.
    await page.waitForFunction(selector => document.querySelector(selector).dataset.revealState === 'visible', selector);
    for (const frame of [1, 2]) { await page.waitForTimeout(frame === 1 ? 400 : 1000); await page.screenshot({ path: `${shots}/${name}-slow-${width}-${frame}.png` }); }
    await close(page);
  }

  // Fallbacks: nothing concealed; reduced motion keeps the hero still.
  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    const page = await open({ viewport: { width: 1440, height: 900 }, ...options });
    assert.ok(await page.$$eval('[data-reveal]', els => els.every(el => !el.dataset.revealState)), `${label}: nothing concealed`);
    assert.ok(await page.$$eval('[data-reveal="photo"]', els => els.every(el => ['none', 'inset(0px)'].includes(getComputedStyle(el).clipPath))), `${label}: no masks`);
    if (label === 'reduced motion') assert.deepEqual([...new Set((await entrance(page, '.hero-copy')).map(([name]) => name))], ['none'], `${label}: hero still`);
    await close(page);
  }

  // Layout at common widths.
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [600, 900], [640, 900], [700, 900], [768, 1024], [800, 900], [834, 1112], [1000, 800], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    const page = await open({ viewport: { width, height }, reducedMotion: 'reduce' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${width}: no horizontal scroll`);
    assert.equal(await columns(page, '.uluguru'), width > 800 ? 2 : 1, `${width}: Uluguru columns`);
    assert.equal(await columns(page, '.saadani'), width > 800 ? 2 : 1, `${width}: Saadani columns`);
    assert.equal(await columns(page, '.mikumi'), width > 1000 ? 2 : 1, `${width}: Mikumi columns`);
    const mkata = await page.$$eval('.mkata > *', els => els.map(el => el.getBoundingClientRect()).map(r => ({ top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) })));
    if (width > 640) {
      assert.equal(mkata[0].height, mkata[1].height, `${width}: floodplain frames share a height`);
      assert.ok(mkata[1].width >= 180, `${width}: zebra frame is not a thumbnail (${mkata[1].width})`);
    } else assert.ok(mkata[1].top > mkata[0].top, `${width}: floodplain frames stack`);
    if ([320, 834, 1024].includes(width)) {
      await scrollNear(page, width === 320 ? '.atlas' : '#mikumi', 80);
      // Loaded is not painted: async images can miss the next frame, so wait for decode.
      await page.evaluate(() => Promise.all([...document.images].filter(img => { const r = img.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); })));
      await page.screenshot({ path: `${shots}/${width === 320 ? 'atlas' : 'mikumi'}-${width}.png` });
    }
    await close(page);
  }

  // The shared .split change: other pages at 320px (reported, not owned here).
  for (const path of ['/destinations/northern-tanzania/', '/destinations/western-tanzania/', '/mt-trekking/', '/travel-with-purpose/save-the-mountains/']) {
    const page = await open({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' }, path);
    const wide = await page.$$eval('.split', els => els.filter(el => el.scrollWidth > el.clientWidth + 1 || [...el.children].some(child => child.getBoundingClientRect().right > innerWidth + 1)).length);
    console.log(`320 ${path}: .split overflowing ${wide}`);
    await close(page);
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('south motion: all checks passed');
} finally {
  await browser.close();
}
