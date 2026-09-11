// Baseline inspection: trek chooser geometry and readable coast page slices.
// TERRA_URL=http://127.0.0.1:3210 node .planning/2026-09-11-trek-coast-motion/inspect.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3210';
const shots = '.planning/2026-09-11-trek-coast-motion/browser/baseline';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const load = async (path, width, height) => {
  const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })).newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 400) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(40); }
  await page.waitForTimeout(800);
  await page.evaluate(() => scrollTo(0, 0));
  return page;
};

try {
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    const page = await load('/mt-trekking/', width, height);
    const geometry = [];
    for (let index = 0; index < 6; index++) {
      await page.click(`[data-route="${index}"]`);
      geometry.push(await page.evaluate(index => {
        const list = document.querySelector('.route-list').getBoundingClientRect();
        const button = document.querySelector(`[data-route="${index}"]`).getBoundingClientRect();
        const detail = document.querySelector(`[data-detail="${index}"]`).getBoundingClientRect();
        return { list: Math.round(list.height), buttonBottom: Math.round(button.bottom + scrollY), detailTop: Math.round(detail.top + scrollY), detailHeight: Math.round(detail.height) };
      }, index));
    }
    console.log('trek', width, JSON.stringify(geometry));
    if (width === 390) {
      await page.$eval('.chooser', el => scrollTo(0, el.getBoundingClientRect().top + scrollY - 80));
      await page.click('[data-route="4"]');
      await page.screenshot({ path: `${shots}/trek-chooser-tap-390.png` });
    }
    await page.context().close();
  }

  for (const [width, height, slice] of [[1440, 900, 2600], [390, 844, 3000]]) {
    const page = await load('/destinations/coast-and-islands/', width, height);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0, n = 1; y < total; y += slice, n++) {
      await page.screenshot({ path: `${shots}/coast-${width}-${String(n).padStart(2, '0')}.png`, fullPage: true, clip: { x: 0, y, width, height: Math.min(slice, total - y) } });
    }
    console.log('coast', width, total, Math.ceil(total / slice), 'slices');
    await page.context().close();
  }
} finally {
  await browser.close();
}
