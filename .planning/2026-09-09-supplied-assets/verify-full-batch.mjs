import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const assets = JSON.parse(await readFile(new URL('./full-batch-map.json', import.meta.url), 'utf8'));
const artifactDir = new URL('./full-batch-browser/', import.meta.url);
await mkdir(artifactDir, { recursive: true });
const routes = [...new Set(assets.map(asset => asset.route))];
const browser = await chromium.launch({ headless: true });
const report = [];
const errors = [];
try {
  for (const width of [390, 1440]) {
    const seen = new Set();
    for (const route of routes) {
      const expected = assets.filter(asset => asset.route === route);
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
      const response = await page.goto(`http://127.0.0.1:3000${route}`, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, route);
      await page.evaluate(async () => {
        for (const img of document.images) img.loading = 'eager';
        await Promise.all(Array.from(document.images, img => img.decode()));
        await document.fonts.ready;
      });
      if (route === '/') {
        await page.locator('.panel [data-panel-dot="1"]').click();
        await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-panel="1"]')).opacity === '1');
      }
      const pictures = await page.locator('main img').evaluateAll(images => images.map(img => ({
        source: img.currentSrc, loaded: img.complete && img.naturalWidth > 0,
        alt: img.alt, srcset: img.srcset, width: img.getBoundingClientRect().width, height: img.getBoundingClientRect().height,
      })));
      assert(pictures.every(picture => picture.loaded), `${route}: no broken images`);
      for (const asset of expected) {
        const stem = asset.asset.split('/').at(-1).replace('.jpg', '');
        const picture = pictures.find(picture => picture.source.includes(stem));
        assert(picture, `${route}: supplied photo ${stem} rendered`);
        assert(picture.width > 0 && picture.height > 0 && picture.srcset, `${stem}: visible dimensions and responsive source`);
        if ([25, 27].includes(asset.id)) {
          assert.equal(await page.locator('.head-figure img').evaluate(img => getComputedStyle(img).objectPosition), '50% 10%', `${stem}: face retained in the header crop`);
        }
        seen.add(asset.id);
      }
      if (route === '/itineraries/') {
        for (const stem of ['lioness-standing-on-rock', 'cheetah-looking-across-savanna']) {
          const card = page.locator(`.jcard img[src*="${stem}"]`).first();
          assert.equal(await card.evaluate(img => getComputedStyle(img).objectPosition), '50% 10%', `${stem}: focal point reaches catalogue card`);
        }
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${route}: no horizontal overflow at ${width}px`);
      const name = route.split('/').filter(Boolean).at(-1) || 'home';
      const selectors = route === '/' ? ['.experiences']
        : name === 'northern-tanzania' ? ['.plains', '.tarangire']
        : name === 'southern-tanzania' ? ['.waterline']
        : name === 'western-tanzania' ? ['.katavi-grid']
        : route === '/itineraries/' ? ['.cat-hero'] : ['.head-figure'];
      for (const selector of selectors) await page.locator(selector).screenshot({ path: new URL(`${name}-${width}-${selector.slice(1)}.png`, artifactDir).pathname });
      report.push({ route, width, assetIds: expected.map(asset => asset.id), pictures: pictures.filter(picture => expected.some(asset => picture.source.includes(asset.asset.split('/').at(-1).replace('.jpg', '')))) });
      console.log(`PASS ${width}px ${route}: ${expected.length} supplied photos`);
      await page.close();
    }
    assert.equal(seen.size, 27, `All 27 supplied photos reached at ${width}px`);
  }
  assert.deepEqual(errors, []);
  await writeFile(new URL('report.json', artifactDir), JSON.stringify({ report, errors }, null, 2) + '\n');
  console.log('PASS: all 27 supplied photos rendered on mobile and desktop; no broken images, horizontal overflow, or browser/resource errors.');
} finally {
  await browser.close();
}
