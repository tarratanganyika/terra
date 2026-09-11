import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.COAST_BASE_URL || 'http://127.0.0.1:3000';
const route = '/destinations/coast-and-islands/';
const output = '.planning/2026-09-10-coast-rebuild/browser';
const ids = ['zanzibar', 'pemba', 'mafia', 'kilwa', 'mainland'];
const results = [];
const errors = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [320, 390, 768, 1440, 1800]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push({ width, message: error.message }));
    page.on('response', response => {
      if (response.url().startsWith(base) && response.status() >= 400) errors.push({ width, url: response.url(), status: response.status() });
    });
    assert.equal((await page.goto(base + route, { waitUntil: 'networkidle' })).status(), 200, 'Coast page resolves');
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
      await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
      await document.fonts.ready;
    });
    const layout = await page.evaluate(() => ({
      width: innerWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
      brokenImages: [...document.images].filter(img => !img.complete || !img.naturalWidth).length,
      missingAnchors: [...document.querySelectorAll('main a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(id => !document.getElementById(id)),
    }));
    assert(layout.scrollWidth <= width + 1, `No horizontal overflow at ${width}`);
    assert.equal(layout.brokenImages, 0);
    assert.deepEqual(layout.missingAnchors, []);
    assert.equal(await page.locator('main h1').count(), 1);
    await page.screenshot({ path: `${output}/coast-${width}.png`, fullPage: true });
    if ([390, 1440].includes(width)) {
      for (const [name, selector] of [['hero', '.coast-hero'], ['atlas', '#coast-atlas'], ['town', '#zanzibar'], ['pemba', '#pemba'], ['mafia', '#mafia'], ['kilwa', '#kilwa'], ['mainland', '#mainland'], ['seasons', '#seasons']]) {
        await page.locator(selector).evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 145, behavior: 'instant' }));
        await page.screenshot({ path: `${output}/${name}-${width}.png` });
      }
    }
    for (const id of ids) {
      const link = page.locator(`[data-coast-link="${id}"]`);
      await link.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(id => document.querySelector(`[data-coast-link="${id}"]`).getAttribute('aria-current') === 'location', id);
      assert.equal(new URL(page.url()).hash, `#${id}`);
      const state = await page.evaluate(id => {
        const rail = document.querySelector('.coast-rail').getBoundingClientRect();
        const link = document.querySelector(`[data-coast-link="${id}"]`).getBoundingClientRect();
        return { chapterTop: document.getElementById(id).getBoundingClientRect().top, railBottom: rail.bottom, left: link.left, right: link.right, height: link.height };
      }, id);
      assert(state.chapterTop >= state.railBottom - 1, `${id} clears sticky navigation at ${width}: ${JSON.stringify(state)}`);
      assert(state.left >= 0 && state.right <= width, `Selected chapter visible at ${width}`);
      assert(state.height >= 44);
    }
    const mapLink = page.locator(width <= 700 ? '.atlas-key a[href="#pemba"]' : '.atlas-pin[href="#pemba"]');
    await mapLink.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('[data-coast-link="pemba"]').getAttribute('aria-current') === 'location');
    await page.locator('.atlas-map').scrollIntoViewIfNeeded();
    const pin = page.locator('.atlas-pin[href="#mafia"] .pin');
    const pinBox = await pin.boundingBox();
    await page.mouse.click(pinBox.x + pinBox.width / 2, pinBox.y + pinBox.height / 2);
    await page.waitForFunction(() => document.querySelector('[data-coast-link="mafia"]').getAttribute('aria-current') === 'location');
    assert.equal(new URL(page.url()).hash, '#mafia', 'Map marker responds to a pointer');
    await page.getByRole('link', { name: 'Plan the coast', exact: true }).click();
    assert(await page.getByRole('dialog', { name: 'Make an enquiry' }).isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('dialog', { name: 'Make an enquiry' }).isVisible(), false);
    assert(await page.getByRole('link', { name: 'Plan the coast', exact: true }).evaluate(el => el === document.activeElement));
    results.push(layout);
    console.log(JSON.stringify(layout));
    await page.close();
  }
  const standard = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await standard.goto(base + route, { waitUntil: 'networkidle' });
  for (const href of await standard.locator('main a[href^="/itineraries/"]').evaluateAll(links => [...new Set(links.map(a => a.getAttribute('href')))])) {
    assert.equal((await standard.request.get(base + href)).status(), 200, `Journey resolves: ${href}`);
  }
  await standard.locator('[data-coast-link="kilwa"]').evaluate(link => link.focus({ preventScroll: true }));
  await standard.keyboard.press('Enter');
  await standard.waitForFunction(() => document.querySelector('[data-coast-link="kilwa"]').getAttribute('aria-current') === 'location');
  await standard.setViewportSize({ width: 390, height: 900 });
  await standard.waitForFunction(() => {
    // Reflow changes the reading position; the currently visible chapter should stay in the rail.
    const link = document.querySelector('[data-coast-link][aria-current="location"]');
    if (!link) return false;
    const rect = link.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= innerWidth;
  });
  await standard.close();
  const noScript = await browser.newPage({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false, reducedMotion: 'reduce' });
  await noScript.goto(base + route, { waitUntil: 'networkidle' });
  await noScript.locator('.atlas-key a[href="#mafia"]').click();
  assert.equal(new URL(noScript.url()).hash, '#mafia');
  assert(await noScript.locator('#mafia').evaluate(el => el.getBoundingClientRect().top >= document.querySelector('.coast-rail').getBoundingClientRect().bottom));
  await noScript.locator('.history-sources summary').click();
  assert(await noScript.locator('.history-sources').evaluate(el => el.open));
  await noScript.getByRole('link', { name: 'Plan the coast', exact: true }).click();
  assert.equal(new URL(noScript.url()).pathname, '/contacts/');
  await noScript.close();
  assert.deepEqual(errors, []);
} catch (error) {
  errors.push({ checkFailure: error.message });
  throw error;
} finally {
  await writeFile(`${output}/report.json`, JSON.stringify({ results, errors }, null, 2));
  await browser.close();
}
console.log('Coast layout, navigation, journeys and enquiry checks passed.');
