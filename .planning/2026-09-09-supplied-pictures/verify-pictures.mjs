import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';

const artifactDir = new URL('./browser/', import.meta.url);
await mkdir(artifactDir, { recursive: true });
const assets = JSON.parse(await readFile(new URL('./asset-map.json', import.meta.url), 'utf8'));
for (const asset of assets) {
  for (const path of [asset.original, asset.asset]) {
    assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'), asset.sha256, `${path}: original bytes preserved`);
  }
}

const browser = await chromium.launch({ headless: true });
const report = [];
const errors = [];
try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`);
    });
    const response = await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
      await Promise.all(Array.from(document.images, img => img.decode()));
      await document.fonts.ready;
    });
    const pictures = await page.locator('.home-hero img, .mosaic-grid img').evaluateAll(images => images.map(img => ({
      source: img.currentSrc, alt: img.alt, loaded: img.complete && img.naturalWidth > 0,
      position: getComputedStyle(img).objectPosition, srcset: img.srcset,
    })));
    assert.equal(pictures.length, 7, 'Six supplied images and the retained mountain slide');
    assert(pictures.every(picture => picture.loaded && picture.srcset), 'Every slot loads a responsive image');
    for (const asset of assets) {
      const stem = asset.asset.split('/').at(-1).replace('.jpg', '');
      assert(pictures.some(picture => picture.source.includes(stem)), `${stem} is rendered`);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, 'No horizontal overflow');
    for (const slide of [0, 2, 3]) {
      await page.locator(`[data-hero-dot="${slide}"]`).click();
      await page.waitForFunction(index => getComputedStyle(document.querySelector(`[data-slide="${index}"]`)).opacity === '1', slide);
      await page.screenshot({ path: new URL(`hero-${width}-${slide}.png`, artifactDir).pathname });
    }
    await page.locator('.mosaic').screenshot({ path: new URL(`mosaic-${width}.png`, artifactDir).pathname });
    report.push({ width, pictures, overflow: false });
    await page.close();
  }
  assert.deepEqual(errors, [], 'No browser or resource errors');
  await writeFile(new URL('report.json', artifactDir), JSON.stringify({ report, errors }, null, 2) + '\n');
  console.log('PASS: six original copies verified; all supplied pictures load responsively at 390, 768, and 1440px; slideshow controls work; no browser errors or overflow.');
} finally {
  await browser.close();
}
