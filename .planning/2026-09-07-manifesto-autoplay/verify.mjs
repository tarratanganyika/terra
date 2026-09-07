import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3000';
const output = '.planning/2026-09-07-manifesto-autoplay/browser';
const errors = [];
const results = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  if (process.argv.includes('--pointer-regression')) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    const frame = page.locator('[data-manifesto] .manifesto-frame');
    const active = () => page.locator('[data-manifesto-image][data-active="true"]').getAttribute('data-manifesto-image');
    await frame.scrollIntoViewIfNeeded();
    await frame.hover();
    const before = await active();
    const conditions = await page.evaluate(() => ({
      hidden: document.hidden,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      paused: document.querySelector('[data-manifesto-playback]')?.dataset.paused,
      scripts: [...document.scripts].map(script => script.src).filter(Boolean),
      frame: document.querySelector('.manifesto-frame').getBoundingClientRect().toJSON(),
    }));
    await page.waitForTimeout(6800);
    const withPointer = await active();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(6800);
    const withoutPointer = await active();
    console.log(JSON.stringify({ base, before, withPointer, withoutPointer, conditions, errors }, null, 2));
    assert.notEqual(withPointer, before, 'Resting the pointer over the photograph must not stop automatic transitions');
    assert.notEqual(withoutPointer, withPointer, 'Automatic transitions continue after moving the pointer away');
    assert.deepEqual(errors, []);
    console.log('PASS: real-time autoplay with pointer resting on the photograph and after leaving it');
  } else {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, hasTouch: width === 390, isMobile: width === 390 });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    assert.equal((await page.goto(base)).status(), 200);
    const section = page.locator('[data-manifesto]');
    const frame = section.locator('.manifesto-frame');
    const active = () => section.locator('[data-manifesto-image][data-active="true"]').getAttribute('data-manifesto-image');
    const select = scene => section.locator(`[data-manifesto-scene="${scene}"]`);
    const waitScene = async scene => {
      await page.waitForFunction(scene => document.querySelector(`[data-manifesto-image="${scene}"]`).dataset.active === 'true', scene);
      assert.equal(await section.locator('[data-manifesto-scene][aria-pressed="true"]').getAttribute('data-manifesto-scene'), scene);
      assert.equal(await section.locator('[data-manifesto-caption]:visible').getAttribute('data-manifesto-caption'), scene);
      assert.equal(await section.locator('[data-manifesto-image]:not([aria-hidden="true"])').count(), 1);
    };
    const advance = async scene => { await page.clock.fastForward(6100); await waitScene(scene); };
    const hold = async () => {
      const scene = await active();
      await page.clock.fastForward(18000);
      await page.waitForTimeout(100);
      assert.equal(await active(), scene, 'Paused scene stays selected');
    };
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('[data-manifesto-image] img')].map(async img => { img.loading = 'eager'; await img.decode(); }));
    });
    assert.equal(await active(), 'natron');
    await hold(); // Below the fold, before its first entry into the viewport.
    await frame.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(100);
    const bounds = await frame.boundingBox();
    await advance('mahale');
    await page.waitForTimeout(100);
    const opacity = await section.locator('[data-manifesto-image="mahale"]').evaluate(el => Number(getComputedStyle(el).opacity));
    assert(opacity > 0 && opacity < 1, `Crossfade has intermediate opacity: ${opacity}`);
    for (const scene of ['ruaha', 'kilimanjaro', 'natron']) await advance(scene);

    if (width === 1440) {
      await select('kilimanjaro').hover();
      await waitScene('kilimanjaro');
      await page.waitForTimeout(850);
      await section.screenshot({ path: `${output}/${width}-kilimanjaro.png` });
      await advance('natron');
      await page.mouse.move(0, 0);
    } else {
      await select('ruaha').tap();
      await waitScene('ruaha');
      await frame.scrollIntoViewIfNeeded();
      await advance('kilimanjaro');
      await page.waitForTimeout(850);
      await section.screenshot({ path: `${output}/${width}-kilimanjaro.png` });
      await frame.tap();
      await advance('natron');
    }

    await section.getByRole('button', { name: 'Pause slideshow', exact: true }).click();
    await page.mouse.move(0, 0);
    await hold();
    await section.getByRole('button', { name: 'Play slideshow', exact: true }).click();
    await advance('mahale');
    await page.mouse.move(0, 0);

    await select('kilimanjaro').focus();
    await page.keyboard.press('Enter');
    await waitScene('kilimanjaro');
    assert.equal(await section.locator('[data-manifesto-image="kilimanjaro"]').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await hold();
    await page.evaluate(() => document.activeElement.blur());
    await page.mouse.move(0, 0);
    await advance('natron');

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(100);
    await hold();
    await frame.scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    await advance('mahale');

    // Simulate the browser's visibility event and state without changing production code.
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await hold();
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await advance('ruaha');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await hold();
    assert.equal(await section.locator('[data-manifesto-playback]').isVisible(), false);
    await select('kilimanjaro').click();
    await waitScene('kilimanjaro');
    assert.equal(await section.locator('[data-manifesto-image="kilimanjaro"]').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.mouse.move(0, 0);
    await frame.scrollIntoViewIfNeeded();
    await advance('natron');

    // An automatic selection still decoding must not commit after the visitor pauses.
    await page.evaluate(() => {
      const img = document.querySelector('[data-manifesto-image="mahale"] img');
      const decode = img.decode.bind(img);
      img.decode = () => new Promise(resolve => { window.releaseManifestoImage = () => { img.decode = decode; resolve(); }; });
    });
    await page.clock.fastForward(6100);
    await page.waitForFunction(() => Boolean(window.releaseManifestoImage));
    assert.equal(await active(), 'natron');
    await section.getByRole('button', { name: 'Pause slideshow', exact: true }).click();
    await page.evaluate(() => window.releaseManifestoImage());
    await page.waitForTimeout(100);
    assert.equal(await active(), 'natron', 'Paused autoplay cannot commit a delayed photograph');

    await page.evaluate(() => { for (const scene of ['ruaha', 'kilimanjaro', 'natron', 'mahale']) document.querySelector(`[data-manifesto-scene="${scene}"]`).click(); });
    await waitScene('mahale');
    await hold();
    assert.equal((await frame.boundingBox()).height, bounds.height);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await section.screenshot({ path: `${output}/${width}-paused.png` });
    results.push({ width, automaticLoop: true, animatedOpacity: opacity, manualSelection: true, pauseResume: true, keyboard: true, offscreen: true, hiddenDocument: true, reducedMotion: true, delayedAutoplayCancelled: true, rapidSelection: true, stableBounds: true });
    console.log(`PASS ${width}px: automatic loop, animation, manual selection, pause/resume, keyboard, visibility, reduced motion and delayed-image interruption`);
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 390, height: 1000 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(base);
  await page.locator('.manifesto-frame').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('[data-manifesto-playback]').isVisible(), false);
  assert.equal(await page.locator('[data-manifesto] button:enabled:visible').count(), 0);
  assert.equal(await page.locator('[data-manifesto-image="natron"]').evaluate(el => getComputedStyle(el).opacity), '1');
  await context.close();
  results.push({ noJavaScript: true, staticFallback: true });
  assert.deepEqual(errors, []);
  console.log('PASS: no-JS fallback and zero page errors');
  }
} finally {
  await browser.close();
  if (!process.argv.includes('--pointer-regression')) await writeFile(`${output}/report.json`, JSON.stringify({ base, results, errors }, null, 2));
}
