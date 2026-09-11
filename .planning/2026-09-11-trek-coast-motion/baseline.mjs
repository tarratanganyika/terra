// Baseline before changes: overflow at common widths plus full-page screenshots, reduced motion so nothing is mid-flight.
// TERRA_URL=http://127.0.0.1:3210 node .planning/2026-09-11-trek-coast-motion/baseline.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3210';
const shots = '.planning/2026-09-11-trek-coast-motion/browser/baseline';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const pages = { trek: '/mt-trekking/', coast: '/destinations/coast-and-islands/' };

try {
  for (const [name, path] of Object.entries(pages)) {
    for (const [width, height] of [[320, 640], [390, 844], [700, 900], [768, 1024], [1000, 800], [1280, 720], [1440, 900], [1920, 1080]]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(base + path, { waitUntil: 'networkidle' });
      const report = await page.evaluate(() => {
        const wide = [...document.querySelectorAll('main *')]
          .filter(el => { const r = el.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); })
          .filter(el => !el.closest('.rail-links'))
          .slice(0, 6)
          .map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${Math.round(el.getBoundingClientRect().left)}→${Math.round(el.getBoundingClientRect().right)}`);
        return { overflow: document.documentElement.scrollWidth > innerWidth, wide };
      });
      console.log(name, width, JSON.stringify(report));
      if ([390, 768, 1440].includes(width)) await page.screenshot({ path: `${shots}/${name}-${width}.png`, fullPage: true });
      await context.close();
    }
  }
} finally {
  await browser.close();
}
