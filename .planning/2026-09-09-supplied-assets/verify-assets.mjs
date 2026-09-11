import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const artifactDir = new URL('./browser/', import.meta.url);
await mkdir(artifactDir, { recursive: true });
const pages = [
  { path: '/destinations/northern-tanzania/', name: 'north', sections: ['.plains', '.baobabs'], images: ['wildebeest-river-crossing', 'cheetah-pair-on-termite-mound', 'giraffe-beside-baobab', 'elephant-and-calf-by-river'] },
  { path: '/destinations/southern-tanzania/', name: 'south', sections: ['.pools', '.mkata'], images: ['lion-pride-at-waterhole', 'lioness-resting-on-rock', 'zebra-herd-in-tall-grass'] },
  { path: '/destinations/western-tanzania/', name: 'west', sections: ['.katavi-grid'], images: ['hippos-on-sandy-riverbank', 'buffalo-herd-at-river'] },
  { path: '/itineraries/', name: 'itineraries', sections: ['.cat-hero', '.shortcuts'], images: ['leopard-resting-on-rock', 'wildebeest-river-crossing'] },
];
const browser = await chromium.launch({ headless: true });
const report = [];
const errors = [];
try {
  for (const width of [390, 768, 1440]) {
    for (const target of pages) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`); });
      const response = await page.goto(`http://127.0.0.1:3000${target.path}`, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200);
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
        await Promise.all(Array.from(document.images, img => img.decode()));
        await document.fonts.ready;
      });
      const images = await page.locator('main img').evaluateAll(images => images.map(img => ({
        source: img.currentSrc, alt: img.alt, srcset: img.srcset,
        loaded: img.complete && img.naturalWidth > 0,
        width: img.getBoundingClientRect().width, height: img.getBoundingClientRect().height,
        position: getComputedStyle(img).objectPosition,
      })));
      assert(images.every(image => image.loaded), `${target.name}: all images decoded`);
      for (const stem of target.images) {
        const matches = images.filter(image => image.source.includes(stem));
        assert(matches.length > 0, `${target.name}: ${stem} rendered`);
        assert(matches.every(image => image.alt && image.srcset && image.width > 0 && image.height > 0), `${stem}: responsive image and alt text`);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${target.name}: no horizontal overflow at ${width}px`);
      if (target.name === 'north' && width <= 640) {
        const layout = await page.locator('.baobabs').evaluate(grid => {
          const photo = grid.lastElementChild.getBoundingClientRect();
          return { gridWidth: grid.getBoundingClientRect().width, photoWidth: photo.width, ratio: photo.width / photo.height };
        });
        assert(Math.abs(layout.gridWidth - layout.photoWidth) <= 1, 'Mobile elephant photo fills the final row');
        assert(Math.abs(layout.ratio - 4 / 3) < 0.01, 'Mobile elephant photo uses a landscape crop');
      }
      for (const selector of target.sections) {
        await page.locator(selector).screenshot({ path: new URL(`${target.name}-${width}-${selector.slice(1)}.png`, artifactDir).pathname });
      }
      report.push({ page: target.path, width, images: images.filter(image => target.images.some(stem => image.source.includes(stem))) });
      console.log(`PASS: ${target.name} at ${width}px`);
      await page.close();
    }
  }
  assert.deepEqual(errors, [], 'No browser or resource errors');
  await writeFile(new URL('report.json', artifactDir), JSON.stringify({ report, errors }, null, 2) + '\n');
  console.log('PASS: all ten supplied images rendered at 390, 768, and 1440px; no broken images, missing alt text, horizontal overflow, or browser/resource errors.');
} finally {
  await browser.close();
}
