import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3000';
const output = '.planning/2026-09-07-manifesto-transitions/browser';
const scenes = ['kilimanjaro', 'natron', 'mahale', 'ruaha'];
const results = [];
const errors = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, hasTouch: width === 390, isMobile: width === 390 });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    assert.equal((await page.goto(base)).status(), 200);
    const section = page.locator('[data-manifesto]');
    await section.scrollIntoViewIfNeeded();
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.waitForFunction(() => [...document.querySelectorAll('[data-manifesto-image] img')].every(img => img.complete && img.naturalWidth > 0));
    assert.equal(await section.locator('button:enabled').count(), 4);
    const bounds = await section.locator('.manifesto-frame').boundingBox();
    for (const scene of scenes) {
      const button = section.locator(`[data-manifesto-scene="${scene}"]`);
      if (width === 390) await button.tap();
      else await button.hover();
      await page.waitForFunction(scene => document.querySelector(`[data-manifesto-scene="${scene}"]`).getAttribute('aria-pressed') === 'true', scene);
      await page.waitForFunction(scene => getComputedStyle(document.querySelector(`[data-manifesto-image="${scene}"]`)).opacity === '1', scene);
      assert.equal(await section.locator('[aria-pressed="true"]').count(), 1);
      assert.equal(await section.locator('[data-manifesto-image][aria-hidden="false"]').count(), 1);
      assert.equal(await section.locator('[data-manifesto-caption]:visible').getAttribute('data-manifesto-caption'), scene);
      const currentBounds = await section.locator('.manifesto-frame').boundingBox();
      assert.equal(currentBounds.height, bounds.height, 'Image selection preserves frame height');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await section.screenshot({ path: `${output}/${width}-${scene}.png` });
    }
    // Real keyboard activation must work without animating the image.
    await section.locator('[data-manifesto-scene="natron"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('[data-manifesto-scene="natron"]').getAttribute('aria-pressed') === 'true');
    assert.equal(await section.locator('[data-manifesto-image="natron"]').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await section.locator('[data-manifesto-scene="mahale"]').focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(() => document.querySelector('[data-manifesto-scene="mahale"]').getAttribute('aria-pressed') === 'true');
    // Interrupt several selections in a single turn; the last request wins after decode.
    await page.evaluate(() => {
      for (const scene of ['ruaha', 'kilimanjaro', 'natron', 'mahale']) document.querySelector(`[data-manifesto-scene="${scene}"]`).click();
    });
    await page.waitForFunction(() => document.querySelector('[data-manifesto-scene="mahale"]').getAttribute('aria-pressed') === 'true');
    await page.waitForTimeout(600);
    assert.equal(await section.locator('[aria-pressed="true"]').getAttribute('data-manifesto-scene'), 'mahale');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await section.locator('[data-manifesto-scene="ruaha"]').click();
    await page.waitForFunction(() => document.querySelector('[data-manifesto-scene="ruaha"]').getAttribute('aria-pressed') === 'true');
    assert.equal(await section.locator('[data-manifesto-image="ruaha"]').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    results.push({ width, scenes: scenes.length, keyboard: true, rapidSelection: true, reducedMotion: true, bounds });
    await context.close();
  }
  const slowContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  let releaseImage;
  const imageGate = new Promise(resolve => { releaseImage = resolve; });
  let delayedRequests = 0;
  await slowContext.route(/snow.*\.webp/, async route => {
    delayedRequests++;
    await imageGate;
    await route.continue();
  });
  const slowPage = await slowContext.newPage();
  await slowPage.goto(base, { waitUntil: 'domcontentloaded' });
  await slowPage.locator('[data-manifesto-scene="kilimanjaro"]').hover();
  assert.equal(await slowPage.locator('[data-manifesto] [aria-pressed="true"]').getAttribute('data-manifesto-scene'), 'natron', 'Keep Natron while the requested photograph is unavailable');
  await slowPage.locator('[data-manifesto-scene="ruaha"]').hover();
  await slowPage.waitForFunction(() => document.querySelector('[data-manifesto-scene="ruaha"]').getAttribute('aria-pressed') === 'true');
  releaseImage();
  await slowPage.waitForFunction(() => document.querySelector('[data-manifesto-image="kilimanjaro"] img').complete);
  await slowPage.waitForTimeout(200);
  assert(delayedRequests > 0, 'The requested photograph was delayed');
  assert.equal(await slowPage.locator('[data-manifesto] [aria-pressed="true"]').getAttribute('data-manifesto-scene'), 'ruaha', 'A late image response cannot replace a newer selection');
  results.push({ delayedImage: true, latestSelectionPreserved: true });
  await slowContext.close();

  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(base);
  const section = page.locator('[data-manifesto]');
  await section.scrollIntoViewIfNeeded();
  assert.equal(await section.locator('button:enabled').count(), 0);
  assert.equal(await section.locator('[data-manifesto-image="natron"]').evaluate(el => getComputedStyle(el).opacity), '1');
  assert.equal(await section.locator('[data-manifesto-caption]:visible').innerText(), 'Flamingos on Lake Natron.');
  await section.screenshot({ path: `${output}/390-no-javascript.png` });
  results.push({ javaScript: false, staticNatron: true });
  await context.close();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await writeFile(`${output}/report.json`, JSON.stringify({ base, results, errors }, null, 2));
}
console.log(JSON.stringify({ results, errors }, null, 2));
