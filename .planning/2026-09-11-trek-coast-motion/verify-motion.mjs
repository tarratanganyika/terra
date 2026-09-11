// Trekking and coast pages: reveal restraint and lifecycle, control and diagram motion, fallbacks and layout.
// Needs a dev server: TERRA_URL=http://127.0.0.1:3210 node .planning/2026-09-11-trek-coast-motion/verify-motion.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3210';
const shots = process.env.TERRA_ARTIFACT_DIR || '.planning/2026-09-11-trek-coast-motion/browser';
const trek = '/mt-trekking/';
const coast = '/destinations/coast-and-islands/';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];

const open = async (options, path) => {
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
const inOrder = ['0s', '0.06s', '0.12s', '0.18s'].map(delay => ['hero-enter', delay]);
// Text rises only on whole blocks: never a paragraph, kicker, list item or table on its own.
const restraint = page => page.evaluate(() => ({
  rises: document.querySelectorAll('[data-reveal]:not([data-reveal="photo"]):not([data-reveal="drawn"])').length,
  fragments: document.querySelectorAll(':is(p, li, dt, dd, table, tr)[data-reveal], li [data-reveal]').length,
}));
const pinOpacities = page => page.$$eval('.atlas-pin', pins => pins.map(pin => Number(getComputedStyle(pin).opacity)));
const spineScale = page => page.$eval('.history-timeline', el => {
  const transform = getComputedStyle(el, '::before').transform;
  return transform === 'none' ? 1 : Number(transform.match(/matrix\(([^)]+)\)/)[1].split(',')[3]);
});

try {
  // Trekking: hero copy enters, photographs unmask, only four blocks of text rise.
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } }, trek);
    assert.deepEqual(await entrance(page, '.hero-copy'), inOrder.slice(0, 3), `${width}: trek hero copy enters in order`);
    assert.deepEqual(await restraint(page), { rises: 4, fragments: 0 }, `${width}: trek text rises only as whole blocks`);
    const photo = await page.$eval('[data-detail="0"] [data-reveal="photo"]', el => [el.dataset.revealState, getComputedStyle(el).clipPath]);
    assert.equal(photo[0], 'pending', `${width}: route photograph waits below the fold`);
    assert.match(photo[1], /^inset\(100%/, `${width}: route photograph starts masked`);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: trek reveals settle`);

    // Choosing a route: the old detail goes at once, the new one fades in, and nothing below moves.
    await scrollNear(page, '.chooser', 80);
    const bandTops = new Set();
    for (const index of [4, 2, 5, 0]) {
      await page.click(`[data-route="${index}"]`);
      await page.waitForTimeout(30);
      const state = await page.evaluate(index => ({
        fading: Number(getComputedStyle(document.querySelector(`[data-detail="${index}"]`)).opacity),
        others: [...document.querySelectorAll('[data-detail]')].filter(el => el.dataset.detail !== String(index)).map(el => getComputedStyle(el).visibility),
        band: Math.round(document.querySelector('.band').getBoundingClientRect().top + scrollY),
      }), index);
      assert.ok(state.fading > 0 && state.fading < 1, `${width}: route ${index} fades in (${state.fading})`);
      assert.ok(state.others.every(value => value === 'hidden'), `${width}: other routes hide at once`);
      bandTops.add(state.band);
      await page.waitForTimeout(300);
      assert.equal(await page.$eval(`[data-detail="${index}"]`, el => getComputedStyle(el).opacity), '1', `${width}: route ${index} settles`);
    }
    assert.equal(bandTops.size, 1, `${width}: switching routes never shifts the page below`);
    if (width === 390) {
      await page.click('[data-route="5"]');
      await page.waitForTimeout(300);
      const top = await page.$eval('[data-detail="5"] .shot', el => el.getBoundingClientRect().top);
      assert.ok(top < 844 - 200, `390: the chosen route's photograph is in view below the tiles (${top})`);
      await page.screenshot({ path: `${shots}/trek-chooser-390.png` });
    } else {
      await page.hover('[data-route="3"]');
      await page.waitForTimeout(300);
      assert.equal(await page.$eval('[data-route="3"]', el => getComputedStyle(el).backgroundColor), 'rgb(222, 222, 222)', '1440: route rows answer hover');
      await page.screenshot({ path: `${shots}/trek-chooser-1440.png` });
    }
    await close(page);
  }

  // Coast: heading enters, restraint, deck spacing, reveals settle.
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ viewport: { width, height } }, coast);
    assert.deepEqual(await entrance(page, '.hero-heading'), inOrder.slice(0, 2), `${width}: coast heading enters in order`);
    assert.deepEqual(await restraint(page), { rises: 10, fragments: 0 }, `${width}: coast text rises only as chapter openers`);
    assert.equal(await page.$eval('.hero-deck', el => el.innerText.replace(/\s+/g, ' ').trim()), 'A country connected by the ocean.', `${width}: deck words stay apart`);
    assert.ok(await page.$$eval('.choice-list dt span', spans => spans.every(span => span.textContent === '↓')), `${width}: in-page choices point down the page`);

    // Atlas: waits until well in view, then markers join in chapter order.
    const atlasHeight = await page.$eval('.coast-atlas', el => el.getBoundingClientRect().height);
    await scrollNear(page, '.coast-atlas', height - atlasHeight * .25);
    await page.waitForTimeout(300);
    assert.equal(await page.$eval('.coast-atlas', el => el.dataset.revealState), 'pending', `${width}: atlas waits while barely in view`);
    assert.ok((await pinOpacities(page)).every(value => value === 0), `${width}: markers wait`);
    await scrollNear(page, '.coast-atlas', 90);
    await page.waitForTimeout(400);
    const joining = await pinOpacities(page);
    assert.ok(joining[0] > 0 && joining[4] === 0, `${width}: markers join in chapter order (${joining})`);
    if (width === 1440) await page.screenshot({ path: `${shots}/coast-atlas-joining-1440.png` });
    await page.waitForTimeout(1000);
    assert.ok((await pinOpacities(page)).every(value => value === 1), `${width}: every marker arrives`);
    if (width === 1440) assert.ok(await page.$$eval('.leader', paths => paths.every(path => getComputedStyle(path).strokeDashoffset === '0px')), '1440: leader lines draw out');

    // Timeline spine tracks a reading line 65% down the screen.
    const timeline = await page.$eval('.history-timeline', el => ({ top: el.getBoundingClientRect().top + scrollY, height: el.getBoundingClientRect().height }));
    const line = height * .65;
    for (const [progress, expected] of [[-.05, 0], [.5, .5], [1.05, 1]]) {
      await scrollTo(page, timeline.top + timeline.height * progress - line);
      await page.waitForTimeout(120);
      const scale = await spineScale(page);
      assert.ok(Math.abs(scale - expected) <= .08, `${width}: spine at ${progress} reads ${scale}, expected ${expected}`);
      if (progress === .5) await page.screenshot({ path: `${shots}/coast-timeline-half-${width}.png` });
    }

    // Rail: the chapter rule draws under the chapter being read; the strip keeps it in view.
    // The rail counts a chapter as current once it clears the header, the rail and 24px (about 163px at 1440).
    await scrollNear(page, '#kilwa', 120);
    await page.waitForFunction(() => document.querySelector('[data-coast-link="kilwa"]').getAttribute('aria-current') === 'location');
    await page.waitForTimeout(800);
    const rail = await page.evaluate(() => [...document.querySelectorAll('[data-coast-link]')].map(link => ({
      id: link.dataset.coastLink, rule: getComputedStyle(link, '::after').transform, left: link.getBoundingClientRect().left, right: link.getBoundingClientRect().right,
    })));
    assert.deepEqual(rail.filter(link => link.rule === 'none').map(link => link.id), ['kilwa'], `${width}: rule sits under the current chapter only`);
    const kilwa = rail.find(link => link.id === 'kilwa');
    assert.ok(kilwa.left >= 0 && kilwa.right <= width, `${width}: current chapter stays in the rail`);
    if (width === 390) await page.screenshot({ path: `${shots}/coast-rail-390.png` });

    // Sources disclosure opens to its height.
    await scrollNear(page, '.history-sources', 300);
    const after = () => page.$eval('.town-to-sea', el => el.getBoundingClientRect().top);
    const before = await after();
    await page.click('.history-sources summary');
    await page.waitForTimeout(60);
    const during = await after();
    await page.waitForTimeout(400);
    const opened = await after();
    assert.ok(opened - before > 40, `${width}: sources open`);
    assert.ok(during > before + 1 && during < opened - 1, `${width}: sources open progressively (${before} → ${during} → ${opened})`);
    assert.notEqual(await page.$eval('.history-sources summary', el => getComputedStyle(el, '::after').transform), 'none', `${width}: marker turns`);

    // Pangani's photograph leads its row on phones and sits to the right on wide screens.
    const pangani = await page.$eval('.pangani-row', row => ({ figure: row.querySelector('figure').getBoundingClientRect(), text: row.querySelector(':scope > div').getBoundingClientRect() }));
    if (width === 390) assert.ok(pangani.figure.top < pangani.text.top, '390: Pangani photograph leads');
    else assert.ok(pangani.figure.left > pangani.text.left, '1440: Pangani photograph sits right');

    await scrollTo(page, 0);
    await scrollThrough(page);
    assert.deepEqual(await unsettled(page), calm, `${width}: coast reveals settle`);
    await close(page);
  }

  // Link arrows lean the way they lead, on fine pointers.
  {
    const page = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, coast);
    const lean = async selector => { await page.hover(selector); return page.$eval(`${selector} > span[aria-hidden]`, el => getComputedStyle(el).transform); };
    assert.equal(await lean('.hero-foot .rule-link'), 'matrix(1, 0, 0, 1, 0, 3)', 'in-page arrow leans down');
    assert.equal(await lean('.catalogue-link'), 'matrix(1, 0, 0, 1, 4, 0)', 'onward arrow leans on');
    await close(page);
  }

  // Review frames at one fifth speed.
  {
    const page = await open({ viewport: { width: 1440, height: 900 } }, coast);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: .2 });
    await scrollNear(page, '.town-opening', 300);
    for (const frame of [1, 2, 3]) { await page.waitForTimeout(1200); await page.screenshot({ path: `${shots}/coast-town-slow-${frame}.png` }); }
    await close(page);
  }
  {
    const page = await open({ viewport: { width: 390, height: 844 } }, trek);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: .2 });
    await scrollNear(page, '.chooser', 90);
    for (const frame of [1, 2]) { await page.waitForTimeout(1500); await page.screenshot({ path: `${shots}/trek-chooser-slow-${frame}.png` }); }
    await close(page);
  }

  // Fallbacks: nothing concealed; reduced motion leaves the diagrams whole.
  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    for (const path of [trek, coast]) {
      const page = await open({ viewport: { width: 1440, height: 900 }, ...options }, path);
      assert.ok(await page.$$eval('[data-reveal]', els => els.every(el => !el.dataset.revealState)), `${label} ${path}: nothing concealed`);
      if (path === coast) {
        assert.ok((await pinOpacities(page)).every(value => value === 1), `${label}: markers present`);
        if (label === 'reduced motion') {
          await scrollNear(page, '.history-timeline', 400);
          assert.equal(await spineScale(page), 1, `${label}: spine whole`);
          assert.deepEqual([...new Set((await entrance(page, '.hero-heading')).map(([name]) => name))], ['none'], `${label}: heading still`);
        }
      } else {
        const visible = await page.$$eval('[data-detail]', els => els.map(el => getComputedStyle(el).visibility));
        assert.deepEqual(visible, ['visible', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'], `${label}: first route shows alone`);
      }
      await close(page);
    }
  }

  // Shared reveal script changed: other pages still enter and settle.
  {
    const home = await open({ viewport: { width: 1440, height: 900 } }, '/');
    assert.deepEqual(await entrance(home, '.hero-copy'), inOrder, 'home hero stagger');
    await scrollThrough(home);
    assert.deepEqual(await unsettled(home), calm, 'home reveals settle');
    await close(home);
    for (const path of ['/itineraries/', '/travel-with-purpose/save-the-mountains/']) {
      const page = await open({ viewport: { width: 1440, height: 900 } }, path);
      await scrollThrough(page);
      assert.deepEqual(await unsettled(page), calm, `${path} reveals settle`);
      await close(page);
    }
  }

  // Layout at common widths.
  for (const [width, height] of [[320, 640], [390, 844], [700, 900], [768, 1024], [1000, 800], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    for (const path of [trek, coast]) {
      const page = await open({ viewport: { width, height }, reducedMotion: 'reduce' }, path);
      const layout = await page.evaluate(() => {
        const rows = selector => [...document.querySelectorAll(selector)].reduce((tops, el) => { const top = Math.round(el.getBoundingClientRect().top); tops[top] = (tops[top] || 0) + 1; return tops; }, {});
        const routes = [...document.querySelectorAll('[data-route]')].slice(0, 2).map(el => el.getBoundingClientRect());
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          facts: document.querySelector('.facts') ? Object.values(rows('.facts > .fact')) : null,
          tiled: routes.length ? Math.round(routes[0].top) === Math.round(routes[1].top) : null,
          deck: document.querySelector('.hero-deck')?.innerText.replace(/\s+/g, ' ').trim() ?? null,
        };
      });
      assert.equal(layout.overflow, false, `${width} ${path}: no horizontal scroll`);
      if (path === trek) {
        assert.ok(layout.facts.length === 4 || layout.facts.every(count => count > 1), `${width}: no fact stranded on its own row (${layout.facts})`);
        assert.equal(layout.tiled, width <= 760, `${width}: routes tile two across only on phones`);
        if (width === 768) { await scrollNear(page, '.band', 40); await page.screenshot({ path: `${shots}/trek-facts-768.png` }); }
      } else {
        assert.equal(layout.deck, 'A country connected by the ocean.', `${width}: deck reads cleanly`);
      }
      await close(page);
    }
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('trek and coast motion: all checks passed');
} finally {
  await browser.close();
}
