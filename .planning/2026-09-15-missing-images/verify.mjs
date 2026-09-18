import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { chromium } from 'playwright';

const root = '.planning/2026-09-15-missing-images';
const selected = JSON.parse(await readFile(`${root}/selected.json`, 'utf8'));
const routes = [
  '/destinations/northern-tanzania/', '/destinations/southern-tanzania/',
  '/destinations/western-tanzania/', '/destinations/coast-and-islands/',
  '/itineraries/materuni-pare-mountains-5-day/', '/itineraries/magoroto-forest-3-day/',
  '/itineraries/magoroto-saadani-5-day/', '/itineraries/wami-mbiki-3-day/',
  '/itineraries/', '/photo-credits/',
];
await mkdir(`${root}/browser`, { recursive: true });
const browser = await chromium.launch({ headless: true });
const report = [];
const errors = [];
const seen = new Set();
try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    for (const route of routes) {
      const response = await page.goto(`http://127.0.0.1:4321${route}`, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, route);
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
        await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
        await document.fonts.ready;
      });
      const state = await page.evaluate(() => ({
        broken: [...document.images].filter(img => !img.complete || !img.naturalWidth).map(img => img.src),
        missing: document.querySelectorAll('main .placeholder, main .jcard-placeholder').length,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      assert.deepEqual(state.broken, [], `${route} broken images at ${width}`);
      assert.equal(state.missing, 0, `${route} unfilled frames at ${width}`);
      assert.equal(state.overflow, false, `${route} overflow at ${width}`);
      if (route.includes('wami-mbiki')) {
        assert.match(await page.locator('.head-figure figcaption').innerText(), /Mikumi/);
      }
      for (const choice of selected) {
        const stem = basename(choice.file, '.jpg');
        const img = page.locator(`main img[src*="/${stem}."]`).first();
        if (!await img.count()) continue;
        seen.add(choice.file);
        if (route === '/itineraries/' || route === '/photo-credits/') continue;
        await img.scrollIntoViewIfNeeded();
        if (width !== 768) {
          const frame = img.locator('..');
          await frame.screenshot({ path: `${root}/browser/${stem}-${width}.jpg`, type: 'jpeg', quality: 78 });
        }
        if (stem === 'engare-sero-footprints') {
          assert.equal(await img.evaluate(el => getComputedStyle(el).objectFit), 'contain');
        }
      }
      report.push({ width, route, ...state });
    }
    await page.close();
  }
  assert.equal(seen.size, selected.length, 'Every new photograph appears');
  assert.deepEqual(errors, [], 'No browser exceptions');
  await writeFile(`${root}/browser/report.json`, JSON.stringify({ photographs: seen.size, report, errors }, null, 2));
  console.log(`${seen.size} new photographs, ${report.length} page/viewport checks, no missing or broken images, no overflow.`);
} finally {
  await browser.close();
}
