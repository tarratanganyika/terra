// West page motion and responsive checks, against a dev server that serves the working tree.
// TERRA_URL=http://127.0.0.1:3231 node .planning/2026-09-11-west-motion/verify-motion.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3231';
const url = `${base}/destinations/western-tanzania/`;
const shots = '.planning/2026-09-11-west-motion/browser/verify';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const failures = [];
const pageErrors = [];

async function check(name, fn) {
  try { await fn(); console.log('ok  ', name); }
  catch (error) { failures.push(name); console.log('FAIL', name, '—', error.message); }
}
function expect(condition, message) { if (!condition) throw new Error(message); }

async function open({ width = 1440, height = 900, hash = '', ...options } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, ...options });
  page.on('pageerror', error => pageErrors.push(`${width}: ${error.message}`));
  await page.goto(url + hash, { waitUntil: 'networkidle' });
  return page;
}

// Put `fraction` of the element inside the observer's root (the viewport less reveal.ts's 32px bottom margin).
async function showFraction(page, selector, fraction, settle = 200) {
  await page.$eval(selector, (el, fraction) => {
    const box = el.getBoundingClientRect();
    scrollBy({ top: box.top - (innerHeight - 32 - box.height * fraction), behavior: 'instant' });
  }, fraction);
  await page.waitForTimeout(settle);
}
const revealState = (page, selector) => page.$eval(selector, el => el.dataset.revealState ?? 'none');
const clipPath = (page, selector) => page.$eval(selector, el => getComputedStyle(el).clipPath);

await check('hero copy enters on load; reveals stay restrained', async () => {
  const page = await open();
  const report = await page.evaluate(() => {
    const targets = [...document.querySelectorAll('#main [data-reveal]')];
    const count = kind => targets.filter(el => el.dataset.reveal === kind).length;
    return {
      hero: getComputedStyle(document.querySelector('.hero-copy h1')).animationName,
      text: count(''), photo: count('photo'), plate: count('plate'), wide: count('wide'),
      loose: document.querySelectorAll('.arrivals [data-reveal], :is(.kicker, .prose, .lede, .caption, .note, li, h2, h3, a, button)[data-reveal]').length,
      belowFoldPending: targets.filter(el => el.getBoundingClientRect().top >= innerHeight).every(el => el.dataset.revealState === 'pending'),
    };
  });
  console.log('     ', JSON.stringify(report));
  expect(report.hero === 'hero-enter', `hero animation ${report.hero}`);
  expect(report.text <= 8, `${report.text} text reveals`);
  expect(report.plate === 1 && report.wide === 2, `plate ${report.plate}, wide ${report.wide}`);
  expect(report.loose === 0, `${report.loose} kickers, paragraphs, captions, links or arrivals reveal on their own`);
  expect(report.belowFoldPending, 'a target below the fold is not pending');
  await page.close();
});

await check('plate waits with the surface showing, then sounds down', async () => {
  const page = await open();
  const plate = '[data-reveal="plate"]';
  await showFraction(page, plate, .2);
  const waiting = { state: await revealState(page, plate), clip: await clipPath(page, `${plate} > img`) };
  expect(waiting.state === 'pending', `at 20% in view the plate is ${waiting.state}`);
  expect(/^inset\(0px 0px 60%/.test(waiting.clip), `pending clip ${waiting.clip}`);
  await showFraction(page, plate, .6);
  expect(await revealState(page, plate) === 'pending', 'plate revealed at 60% in view, before its depth can be seen');
  await showFraction(page, plate, .85);
  await page.waitForFunction(selector => document.querySelector(selector).dataset.revealState === 'visible', plate, { timeout: 5000 });
  await page.waitForTimeout(1400);
  const settled = await clipPath(page, `${plate} > img`);
  expect(settled === 'inset(0px)', `settled clip ${settled}`);
  await page.close();
});

await check('a plate too tall to reach its wait still reveals (1600×500)', async () => {
  const page = await open({ width: 1600, height: 500 });
  const plate = '[data-reveal="plate"]';
  await page.$eval(plate, el => scrollBy({ top: el.getBoundingClientRect().top - 40, behavior: 'instant' }));
  await page.waitForFunction(selector => document.querySelector(selector).dataset.revealState === 'visible', plate, { timeout: 5000 });
  await page.close();
});

for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844]]) {
  await check(`full-bleed frames wait inside the column, then open to the edges (${width}px)`, async () => {
    const page = await open({ width, height });
    for (const selector of ['.approach-wide [data-reveal="wide"]', '.katavi-wide [data-reveal="wide"]']) {
      await showFraction(page, selector, .2);
      const pending = await page.$eval(selector, el => {
        // Resolve the pending inset formula against this frame, and compare it with the content column's edge.
        const probe = document.createElement('div');
        probe.style.cssText = 'position:absolute;left:0;top:0;height:1px;width:max(var(--pad), (100% - var(--shell)) / 2 + var(--pad))';
        const positioned = getComputedStyle(el).position !== 'static';
        if (!positioned) el.style.position = 'relative';
        el.append(probe);
        const inset = probe.getBoundingClientRect().width;
        probe.remove();
        if (!positioned) el.style.removeProperty('position');
        const shell = document.querySelector('#tanganyika');
        const column = shell.getBoundingClientRect().left + parseFloat(getComputedStyle(shell).paddingLeft) - el.getBoundingClientRect().left;
        return { state: el.dataset.revealState, clip: getComputedStyle(el).clipPath, inset, column };
      });
      expect(pending.state === 'pending', `${selector} is ${pending.state} at 20%`);
      expect(pending.clip.includes('round 6px'), `${selector} pending clip ${pending.clip}`);
      expect(Math.abs(pending.inset - pending.column) < 1, `${selector} inset ${pending.inset} vs column ${pending.column}`);
      await showFraction(page, selector, .6);
      await page.waitForFunction(selector => document.querySelector(selector).dataset.revealState === 'visible', selector, { timeout: 5000 })
        .catch(() => { throw new Error(`${selector} did not open at 60%`); });
      await page.waitForTimeout(1400);
      const settled = await clipPath(page, selector);
      expect(/^inset\(0px( round 0px)?\)$/.test(settled), `${selector} settled clip ${settled}`);
    }
    await page.close();
  });
}

await check('Mahale approach frames arrive left to right', async () => {
  const page = await open();
  await showFraction(page, '.approach', .8);
  await page.waitForFunction(() => [...document.querySelectorAll('.approach > [data-reveal]')].every(el => el.dataset.revealState === 'visible'), null, { timeout: 5000 });
  const delays = await page.$$eval('.approach > [data-reveal]', els => els.map(el => parseInt(el.style.getPropertyValue('--reveal-delay'), 10)));
  expect(delays.every((delay, index) => index === 0 || delay > delays[index - 1]), `delays ${delays}`);
  await page.close();
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  await check(`every reveal settles after a full scroll (${width}px)`, async () => {
    const page = await open({ width, height });
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(height / 3)) {
      await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(1500);
    const stuck = await page.$$eval('#main [data-reveal-state="pending"]', els => els.map(el => `${el.dataset.reveal || 'text'}:${el.className}`));
    expect(stuck.length === 0, `still pending: ${stuck.join(', ')}`);
    const unloaded = await page.$$eval('#main img', imgs => imgs.filter(img => !img.complete || !img.naturalWidth).map(img => img.alt.slice(0, 40)));
    expect(unloaded.length === 0, `unloaded images: ${unloaded.join(' | ')}`);
    await page.close();
  });
}

await check('a hash jump to Katavi shows the chapter without waiting', async () => {
  const page = await open({ hash: '#katavi' });
  const states = await page.$$eval('#katavi [data-reveal]', els => els.map(el => el.dataset.revealState ?? 'none'));
  expect(states.every(state => state !== 'pending'), `states ${states}`);
  await page.close();
});

await check('link arrows lean the way they lead on hover', async () => {
  for (const selector of ['a.rule-link[href*="region=western"]', 'a.pill-ghost[href*="coast"]']) {
    const page = await open();
    const link = page.locator(selector);
    await link.evaluate(el => { el.closest('[data-reveal]')?.removeAttribute('data-reveal-state'); el.scrollIntoView({ block: 'center', behavior: 'instant' }); });
    await link.hover();
    const arrow = await link.locator('span[aria-hidden]').elementHandle();
    await page.waitForFunction(el => getComputedStyle(el).transform === 'matrix(1, 0, 0, 1, 4, 0)', arrow, { timeout: 2000 })
      .catch(async () => { throw new Error(`${selector} arrow ${await arrow.evaluate(el => getComputedStyle(el).transform)}`); });
    await page.close();
  }
});

await check('reduced motion and no-JS show everything at once', async () => {
  for (const options of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) {
    const page = await open(options);
    const report = await page.evaluate(() => ({
      states: document.querySelectorAll('[data-reveal-state]').length,
      hero: getComputedStyle(document.querySelector('.hero-copy h1')).animationName,
      plateClip: getComputedStyle(document.querySelector('[data-reveal="plate"] > img')).clipPath,
    }));
    expect(report.states === 0 && report.plateClip === 'none', `${JSON.stringify(options)}: ${JSON.stringify(report)}`);
    if (options.reducedMotion) expect(report.hero === 'none', `reduced motion hero animation ${report.hero}`);
    await page.close();
  }
});

for (const [width, height] of [[320, 640], [390, 844], [700, 900], [768, 1024], [1000, 800], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  await check(`layout ${width}px`, async () => {
    const page = await open({ width, height, reducedMotion: 'reduce' });
    const r = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const distinct = (selector, edge) => new Set([...document.querySelectorAll(selector)].map(el => Math.round(el.getBoundingClientRect()[edge]))).size;
      const shell = document.querySelector('#mahale .shell');
      const column = shell.getBoundingClientRect().left + parseFloat(getComputedStyle(shell).paddingLeft);
      const copy = box('.mahale-copy');
      const rects = [...document.querySelectorAll('.mahale-copy .prose')].flatMap(p => [...p.getClientRects()]);
      const bottom = leftColumn => Math.max(...rects.filter(rect => (rect.left < copy.left + copy.width / 2) === leftColumn).map(rect => rect.bottom));
      const wide = box('.katavi-wide img');
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        panorama: Math.round(box('.approach-wide > *').height),
        approachColumns: distinct('.approach > *', 'left'),
        chimpsInset: Math.round(box('.chimps > *').left - column),
        kataviRows: distinct('.katavi-grid > *', 'top'),
        journeyColumns: distinct('.journeys > *', 'left'),
        mahaleImbalance: innerWidth > 1100 ? Math.round(Math.abs(bottom(true) - bottom(false))) : 0,
        kataviWideRatio: +(wide.width / wide.height).toFixed(2),
      };
    });
    console.log('     ', JSON.stringify(r));
    expect(r.overflow === 0, `overflow ${r.overflow}`);
    expect(r.panorama >= 220, `panorama ${r.panorama}px`);
    expect(r.approachColumns === (width <= 800 ? 2 : 4), `approach columns ${r.approachColumns}`);
    if (width <= 800) expect(r.chimpsInset === 0, `chimps sit ${r.chimpsInset}px in`);
    expect(r.kataviRows === (width <= 640 ? 3 : 1), `katavi rows ${r.kataviRows}`);
    expect(r.journeyColumns === (width <= 700 ? 1 : width <= 1000 ? 2 : 3), `journey columns ${r.journeyColumns}`);
    expect(r.mahaleImbalance < 72, `mahale columns differ by ${r.mahaleImbalance}px`);
    expect(Math.abs(r.kataviWideRatio - (width <= 640 ? 16 / 9 : 24 / 9)) < .05, `katavi wide ratio ${r.kataviWideRatio}`);
    await page.close();
  });
}

// Feel check: the same reveals at a quarter speed, two frames each, for review by eye.
await check('mid-reveal screenshots at 0.25× speed', async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open({ width, height });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: .25 });
    for (const [name, selector, fraction] of [['plate', '[data-reveal="plate"]', .85],['panorama', '.approach-wide [data-reveal="wide"]', .6], ['approach', '.approach', .8], ['katavi', '.katavi-wide [data-reveal="wide"]', .6]]) {
      await showFraction(page, selector, fraction, 0);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${shots}/${width}-${name}-early.png` });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${shots}/${width}-${name}-late.png` });
    }
    await page.close();
  }
});

await check('no page errors', async () => expect(pageErrors.length === 0, pageErrors.join(' | ')));
await browser.close();
console.log(failures.length ? `\n${failures.length} failed: ${failures.join('; ')}` : '\nall checks passed');
process.exitCode = failures.length ? 1 : 0;
