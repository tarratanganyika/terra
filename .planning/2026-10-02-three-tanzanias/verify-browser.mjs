import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.TERRA_URL ?? 'http://127.0.0.1:4321';
const dir = '.planning/2026-10-02-three-tanzanias/browser';
const names = ['Northern Tanzania', 'Southern Tanzania', 'Western Tanzania'];
const keys = ['northern', 'southern', 'western'];
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const reports = [];
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base, { waitUntil: 'networkidle' });
    assert.match(await page.locator('#regions h2').innerText(), /Three Tanzanias/);
    assert.equal(await page.locator('.chapters .chapter').count(), 3);
    assert.deepEqual(await page.locator('.chapters .kicker').allTextContents(), names);
    assert.deepEqual(await page.locator('footer nav[aria-label="Regions"] a').allTextContents(), names);
    assert.deepEqual(await page.locator('.primary a[href^="/destinations/"]').allTextContents(), names);
    assert.equal(await page.locator('a[href*="coast-and-islands"], [data-filter="coast"]').count(), 0);
    const counts = (await page.locator('.chapter-count').allTextContents()).map(label => Number(label.match(/\d+/)[0]));
    for (let index = 0; index < keys.length; index++) {
      await page.locator(`[data-filter="${keys[index]}"]`).click();
      assert.equal(await page.locator(`[data-filter="${keys[index]}"]`).innerText(), names[index]);
      assert.equal(await page.locator(`[data-filter="${keys[index]}"]`).getAttribute('aria-pressed'), 'true');
      const shown = page.locator('.journey:not([hidden])');
      assert.ok(await shown.count() > 0);
      assert.ok((await shown.evaluateAll(cards => cards.map(card => card.dataset.region))).every(key => key === keys[index]));
      assert.equal(await page.locator('#browse-journeys').getAttribute('href'), `/itineraries/?region=${keys[index]}#journeys`);
      assert.match(await page.locator('#browse-journeys').textContent(), new RegExp(names[index]));
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `Home overflow at ${width}`);
    await page.locator('#regions').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${dir}/home-regions-${width}.png` });

    await page.goto(`${base}/itineraries/`, { waitUntil: 'networkidle' });
    assert.deepEqual(await page.locator('[data-region-tab]').evaluateAll(tabs => tabs.map(tab => tab.dataset.regionTab)), ['all', ...keys, 'across']);
    assert.equal(await page.locator('[data-journey][data-region="coast"]').count(), 0);
    assert.equal(await page.locator('.shortcuts .shortcut').count(), 5);
    for (let index = 0; index < keys.length; index++) {
      const tab = page.locator(`[data-region-tab="${keys[index]}"]`);
      assert.equal(await tab.locator('span').first().innerText(), names[index]);
      assert.equal(Number(await tab.locator('.region-count').innerText()), counts[index]);
      await tab.click();
      assert.ok((await page.locator('[data-journey]:not([hidden])').evaluateAll(cards => cards.map(card => card.dataset.region))).every(key => key === keys[index]));
      assert.ok(await page.locator('[data-journey]:not([hidden])').count() > 0);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `Catalogue overflow at ${width}`);
    await page.screenshot({ path: `${dir}/catalogue-${width}.png` });
    await page.goto(`${base}/itineraries/?region=coast`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('[data-region-tab="all"]').getAttribute('aria-pressed'), 'true');

    await page.goto(`${base}/contacts/?region=West`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('select[name="region"]').inputValue(), names[2]);
    const options = await page.locator('select[name="region"] option').allTextContents();
    assert.deepEqual(options.slice(1, 4), names);
    assert.ok(!options.some(label => /coast|islands/i.test(label)));
    await page.getByLabel('Your name').fill('Test Traveller');
    await page.getByLabel('Email address').fill('traveller@example.com');
    await page.getByRole('button', { name: 'Prepare my email' }).click();
    const draft = await page.locator('#email-draft').getAttribute('href');
    assert.match(decodeURIComponent(draft), /Region: Western Tanzania/);

    for (let index = 0; index < keys.length; index++) {
      await page.goto(`${base}/destinations/${keys[index]}-tanzania/`, { waitUntil: 'networkidle' });
      assert.match(await page.title(), new RegExp(names[index]));
      assert.match(await page.locator('.hero-copy .kicker').textContent(), new RegExp(names[index]));
      assert.match(await page.locator('.journeys-block h2, #journeys h2, h2').allTextContents().then(texts => texts.join(' ')), new RegExp(names[index]));
      assert.equal(await page.locator('a[href*="coast-and-islands"]').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${keys[index]} overflow at ${width}`);
    }
    await page.goto(`${base}/itineraries/northern-circuit-8-day-mid-range/`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('main h1').innerText(), 'Northern Tanzania in Eight Days');
    assert.equal((await page.locator('.crumbs a').last().textContent()).trim(), names[0]);
    await page.goto(`${base}/destinations/coast-and-islands/`, { waitUntil: 'networkidle' });
    assert.equal(new URL(page.url()).pathname, '/');
    assert.equal(new URL(page.url()).hash, '#regions');
    if (width < 700) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      assert.deepEqual(await page.locator('#site-drawer a[href^="/destinations/"]').allTextContents().then(texts => texts.map(text => text.replace('→', '').trim())), names);
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(errors, [], `Browser errors at ${width}`);
    reports.push({ width, regionCounts: Object.fromEntries(keys.map((key, index) => [key, counts[index]])), errors });
    await page.close();
  }
} finally {
  await browser.close();
}
await writeFile(`${dir}/report.json`, JSON.stringify(reports, null, 2));
console.log(JSON.stringify(reports, null, 2));
