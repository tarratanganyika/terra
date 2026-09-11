// North page: reveal restraint and lifecycle, the atlas, cross-section and ascent sequences, rail, fallbacks and layout.
// Needs a dev server: TERRA_URL=http://127.0.0.1:3240 node .planning/2026-09-11-north-motion/verify-motion.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3240';
const shots = process.env.TERRA_ARTIFACT_DIR || '.planning/2026-09-11-north-motion/browser';
const north = '/destinations/northern-tanzania/';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];

const open = async (options, path = north) => {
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
  await page.waitForTimeout(2200);
};
const slow = async (page, rate) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: rate });
};
const unsettled = page => page.evaluate(() => {
  const rendered = selector => [...document.querySelectorAll(selector)].filter(el => el.getClientRects().length);
  const opened = el => /^(none|inset\(0px( round 0px)?\))$/.test(getComputedStyle(el).clipPath);
  return {
    pending: rendered('[data-reveal-state="pending"]').length,
    faded: rendered('[data-reveal]').filter(el => getComputedStyle(el).opacity !== '1').length,
    masked: rendered('[data-reveal="photo"], [data-reveal="wide"], [data-frame]').filter(el => !opened(el)).length,
    scaled: rendered('[data-reveal="photo"] img, [data-frame] img').filter(el => getComputedStyle(el).transform !== 'none').length,
  };
});
const calm = { pending: 0, faded: 0, masked: 0, scaled: 0 };
const entrance = page => page.$$eval('.hero-copy > *', els => els.map(el => [getComputedStyle(el).animationName, getComputedStyle(el).animationDelay]));
// Text rises only as whole chapter openers: never a paragraph, kicker, heading, list item or table on its own.
const restraint = page => page.evaluate(() => ({
  rises: document.querySelectorAll('[data-reveal]:not([data-reveal="photo"], [data-reveal="drawn"], [data-reveal="wide"])').length,
  fragments: document.querySelectorAll(':is(p, h2, li, dt, dd, table, tr)[data-reveal], li [data-reveal]').length,
}));
// Parts of a diagram, in their own --order: opacity for map places, clip insets for frames.
const parts = (page, selector) => page.$$eval(selector, els => els
  .filter(el => el.getClientRects().length)
  .map(el => {
    const style = getComputedStyle(el);
    const inset = style.clipPath === 'none' ? [0, 0, 0, 0] : (style.clipPath.match(/-?[\d.]+(?=px|%)/g) || ['0']).map(Number);
    return { order: Number(style.getPropertyValue('--order')), opacity: Number(style.opacity), inset };
  })
  .sort((a, b) => a.order - b.order));
const dashoffset = page => page.$eval('.atlas-map .fault', el => parseFloat(getComputedStyle(el).strokeDashoffset));

try {
  // Record, for each diagram, whether its photographs had loaded when it began to unmask.
  const watchFrames = page => page.evaluate(() => {
    window.frameLoad = {};
    for (const diagram of document.querySelectorAll('[data-reveal="drawn"]')) {
      new MutationObserver(() => {
        if (diagram.dataset.revealState !== 'visible' || diagram.classList[0] in window.frameLoad) return;
        window.frameLoad[diagram.classList[0]] = [...diagram.querySelectorAll('[data-frame] img')].map(img => img.complete && img.naturalWidth > 0);
      }).observe(diagram, { attributes: true, attributeFilter: ['data-reveal-state'] });
    }
  });

  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } });
    assert.deepEqual(await entrance(page), [0, .06, .12, .18].map(delay => ['hero-enter', `${delay}s`]), `${width}: hero copy enters in order`);
    assert.deepEqual(await restraint(page), { rises: 10, fragments: 0 }, `${width}: text rises only as chapter openers`);
    const plains = await page.$eval('.plains [data-reveal="photo"]', el => [el.dataset.revealState, getComputedStyle(el).clipPath]);
    assert.equal(plains[0], 'pending', `${width}: Serengeti row waits below the fold`);
    assert.match(plains[1], /^inset\(100%/, `${width}: Serengeti row starts masked`);
    assert.ok(await page.$$eval('.facts-table tbody th a span', spans => spans.every(span => span.textContent === '↓')), `${width}: in-page place links point down the page`);

    // Atlas: waits while barely in view, then the rift draws and the places join in chapter order.
    await slow(page, .25);
    const pins = width > 700 ? '.atlas-pin' : '.atlas-marker';
    const plate = await page.$eval('.atlas-plate', el => el.getBoundingClientRect().height);
    await scrollNear(page, '.atlas-plate', height - plate * .25);
    await page.waitForTimeout(400);
    assert.equal(await page.$eval('.atlas-plate', el => el.dataset.revealState), 'pending', `${width}: atlas waits while barely in view`);
    assert.equal(await dashoffset(page), 1, `${width}: rift line waits undrawn`);
    assert.ok((await parts(page, pins)).every(pin => pin.opacity === 0), `${width}: places wait`);
    await scrollNear(page, '.atlas-plate', 70);
    await page.waitForTimeout(1500);
    const drawing = await dashoffset(page);
    assert.ok(drawing > 0 && drawing < 1, `${width}: rift line is drawing (${drawing})`);
    assert.ok((await parts(page, pins)).every(pin => pin.opacity === 0), `${width}: places wait for the line`);
    await page.waitForTimeout(1700);
    const joining = (await parts(page, pins)).map(pin => pin.opacity);
    assert.ok(joining[0] > 0 && joining[6] === 0 && joining.every((value, i) => i === 0 || value <= joining[i - 1]), `${width}: places join in chapter order (${joining})`);
    await page.screenshot({ path: `${shots}/atlas-joining-${width}.png` });
    await page.waitForTimeout(4500);
    assert.equal(await dashoffset(page), 0, `${width}: rift line drawn`);
    assert.ok((await parts(page, pins)).every(pin => pin.opacity === 1), `${width}: every place arrives`);

    // Manyara: the cut opens west to east.
    await watchFrames(page);
    const pendingCross = await parts(page, '.cross [data-frame]');
    assert.ok(pendingCross.every(frame => frame.inset[1] === 100), `${width}: cross-section waits closed from the east (${JSON.stringify(pendingCross.map(f => f.inset))})`);
    await scrollNear(page, '.cross', 160);
    await page.waitForTimeout(1600);
    const sweeping = (await parts(page, '.cross [data-frame]')).map(frame => frame.inset[1]);
    assert.ok(sweeping[0] < 100 && sweeping[0] < sweeping[3] && sweeping.every((value, i) => i === 0 || value >= sweeping[i - 1]), `${width}: frames open west to east (${sweeping})`);
    if (width === 1440) await page.screenshot({ path: `${shots}/cross-opening-${width}.png` });

    // Kilimanjaro: the strip unmasks cultivation to summit, even though the summit column scrolls in first.
    const pendingAscent = await parts(page, '.ascent [data-frame]');
    assert.ok(pendingAscent.every(frame => frame.inset[0] === 100), `${width}: ascent waits masked`);
    await scrollNear(page, '.ascent', width > 800 ? 260 : 120);
    await page.waitForTimeout(1600);
    const climbing = (await parts(page, '.ascent [data-frame]')).map(frame => frame.inset[0]);
    assert.ok(climbing[0] < 100 && climbing[0] < climbing[4] && climbing.every((value, i) => i === 0 || value >= climbing[i - 1]), `${width}: ascent climbs in order (${climbing})`);
    await page.screenshot({ path: `${shots}/ascent-climbing-${width}.png` });

    await slow(page, 1);
    await scrollTo(page, 0);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: reveals settle`);
    const loaded = await page.evaluate(() => window.frameLoad);
    for (const diagram of ['cross', 'ascent']) {
      assert.ok(loaded[diagram]?.every(Boolean), `${width}: ${diagram} photographs loaded before unmasking (${JSON.stringify(loaded[diagram])})`);
    }

    // Rail: the gold rule sits under the place being read, and the strip keeps it in view.
    await scrollNear(page, '#tarangire', 140);
    await page.waitForFunction(() => document.querySelector('[data-place-link="tarangire"]').getAttribute('aria-current') === 'location');
    await page.waitForTimeout(900);
    const rail = await page.evaluate(() => [...document.querySelectorAll('[data-place-link]')].map(link => ({
      id: link.dataset.placeLink, rule: getComputedStyle(link, '::after').transform, left: link.getBoundingClientRect().left, right: link.getBoundingClientRect().right,
    })));
    assert.deepEqual(rail.filter(link => link.rule === 'none').map(link => link.id), ['tarangire'], `${width}: rule under the current place only`);
    const current = rail.find(link => link.id === 'tarangire');
    assert.ok(current.left >= 0 && current.right <= width, `${width}: current place stays in the rail`);
    if (width === 1440) {
      await page.hover('[data-place-link="natron"]');
      await page.waitForTimeout(300);
      assert.equal(await page.$eval('[data-place-link="natron"]', el => getComputedStyle(el, '::after').transform), 'none', '1440: rule draws under the pointer');
      await page.mouse.move(0, 600);
    } else {
      await page.screenshot({ path: `${shots}/rail-390.png` });
    }
    await close(page);
  }

  // The two edge-to-edge frames open out from the content column.
  {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    for (const selector of ['.horizon [data-reveal="wide"]', '.nyika [data-reveal="wide"]']) {
      const pending = await page.$eval(selector, el => [el.dataset.revealState, getComputedStyle(el).clipPath]);
      assert.equal(pending[0], 'pending', `${selector} waits`);
      assert.match(pending[1], /round 6px/, `${selector} waits framed in the column (${pending[1]})`);
      await scrollNear(page, selector, 300);
      await page.waitForTimeout(1600);
      assert.match(await page.$eval(selector, el => getComputedStyle(el).clipPath), /^(none|inset\(0px( round 0px)?\))$/, `${selector} opens to the page edges`);
    }
    await close(page);
  }

  // Arrows lean the way their links lead, on fine pointers.
  {
    const page = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const lean = async (link, arrow) => { await page.hover(link); await page.waitForTimeout(300); return page.$eval(arrow, el => getComputedStyle(el).transform); };
    assert.equal(await lean('.hero-index', '.hero-index span'), 'matrix(1, 0, 0, 1, 0, 3)', 'explore arrow leans down');
    assert.equal(await lean('.facts-table tbody tr:first-child th a', '.facts-table tbody tr:first-child th a span'), 'matrix(1, 0, 0, 1, 0, 3)', 'place arrow leans down');
    assert.equal(await lean('.journeys + .rule-link', '.journeys + .rule-link span'), 'matrix(1, 0, 0, 1, 4, 0)', 'catalogue arrow leans on');
    assert.equal(await lean('.cta-row .pill-ghost', '.cta-row .pill-ghost span'), 'matrix(1, 0, 0, 1, 4, 0)', 'next-page arrow leans on');
    await close(page);
  }

  // Review frames at one fifth speed.
  for (const [width, height, selector, offset, name] of [[1440, 900, '.atlas-plate', 70, 'atlas'], [390, 844, '.atlas-plate', 70, 'atlas'], [1440, 900, '.cross', 200, 'cross'], [1440, 900, '.ascent', 260, 'ascent'], [768, 1024, '.ascent', 120, 'ascent'], [1440, 900, '.horizon', 500, 'horizon'], [1440, 900, '.plains', 400, 'plains']]) {
    const page = await open({ viewport: { width, height } });
    await slow(page, .2);
    await scrollNear(page, selector, offset);
    for (const frame of [1, 2, 3]) { await page.waitForTimeout(1300); await page.screenshot({ path: `${shots}/${name}-slow-${width}-${frame}.png` }); }
    await close(page);
  }

  // Fallbacks: nothing concealed, the atlas whole, the hero still under reduced motion.
  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    const page = await open({ viewport: { width: 1440, height: 900 }, ...options });
    assert.ok(await page.$$eval('[data-reveal]', els => els.every(el => !el.dataset.revealState)), `${label}: nothing concealed`);
    assert.equal(await dashoffset(page), 0, `${label}: rift line whole`);
    assert.ok((await parts(page, '.atlas-pin')).every(pin => pin.opacity === 1), `${label}: places present`);
    assert.ok((await parts(page, '[data-frame]')).every(frame => frame.inset.every(value => value === 0)), `${label}: frames open`);
    if (label === 'reduced motion') assert.deepEqual([...new Set((await entrance(page)).map(([name]) => name))], ['none'], `${label}: hero still`);
    await close(page);
  }

  // Shared reveal files changed: other pages still enter and settle.
  for (const path of ['/', '/destinations/coast-and-islands/', '/mt-trekking/', '/itineraries/', '/travel-with-purpose/save-the-mountains/']) {
    const page = await open({ viewport: { width: 1440, height: 900 } }, path);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${path} reveals settle`);
    await close(page);
  }

  // Layout at common widths.
  for (const [width, height] of [[320, 640], [390, 844], [560, 900], [641, 900], [700, 900], [768, 1024], [1000, 800], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    const page = await open({ viewport: { width, height }, reducedMotion: 'reduce' });
    const layout = await page.evaluate(() => {
      const box = el => el.getBoundingClientRect();
      const rows = els => Object.values(els.reduce((tops, el) => { const top = Math.round(box(el).top); (tops[top] ||= []).push(el); return tops; }, {}));
      const ascent = document.querySelector('.ascent');
      // Group steps by grid row: the desktop stair offsets each step with its own top margin.
      const rowTop = li => Math.round(box(li).top - parseFloat(getComputedStyle(li).marginTop));
      const steps = Object.values([...ascent.children].reduce((tops, li) => { (tops[rowTop(li)] ||= []).push(li); return tops; }, {})).map(row => ({
        frames: row.map(li => Math.round(box(li.querySelector('[data-frame]')).height)),
        filled: Math.abs(row.reduce((sum, li) => sum + box(li).width, 0) + (row.length - 1) * parseFloat(getComputedStyle(ascent).columnGap) - box(ascent).width) < 2,
      }));
      const strip = document.querySelector('.journeys');
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        steps,
        nyika: Math.round(box(document.querySelector('.nyika > *')).height),
        journeyRows: rows([...strip.children]).map(row => row.length),
        stripScrolls: strip.scrollWidth > strip.clientWidth + 1,
        peek: Math.round(innerWidth - box(strip.children[2]).left),
        rail: Math.round(box(document.querySelector('.place-rail')).height),
      };
    });
    assert.equal(layout.overflow, false, `${width}: no horizontal scroll`);
    for (const row of layout.steps) {
      assert.ok(row.frames.every(frame => frame > 100), `${width}: every ascent frame has height (${row.frames})`);
      assert.ok(Math.max(...row.frames) - Math.min(...row.frames) <= 2, `${width}: ascent frames level within a row (${row.frames})`);
      assert.ok(row.filled || layout.steps.length === 1, `${width}: no ascent row left part-empty (${JSON.stringify(layout.steps)})`);
    }
    assert.ok(layout.nyika >= 160, `${width}: Mkomazi panorama has height (${layout.nyika})`);
    if (width <= 640) assert.deepEqual(layout.journeyRows, [1, 1, 1], `${width}: journeys stack`);
    else assert.deepEqual(layout.journeyRows, [3], `${width}: journeys share one row`);
    if (width > 640 && width <= 1000 && layout.stripScrolls) assert.ok(layout.peek >= 40, `${width}: the third journey peeks in (${layout.peek}px)`);
    if (width > 1000) assert.equal(layout.stripScrolls, false, `${width}: journeys sit in the grid`);
    assert.equal(layout.rail, 54, `${width}: rail height unchanged`);
    if ([390, 768, 1440].includes(width)) {
      for (const [name, selector] of [['kilimanjaro', '#kilimanjaro'], ['mkomazi', '#mkomazi'], ['journeys', '.journeys']]) {
        await scrollNear(page, selector, 0);
        await page.locator(selector).screenshot({ path: `${shots}/layout-${name}-${width}.png` });
      }
    }
    await close(page);
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('north motion: all checks passed');
} finally {
  await browser.close();
}
