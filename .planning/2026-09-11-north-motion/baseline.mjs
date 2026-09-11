// North page baseline: overflow and rough edges at common widths, reduced motion so nothing is mid-flight.
// TERRA_URL=http://127.0.0.1:3240 node .planning/2026-09-11-north-motion/baseline.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3240';
const shots = '.planning/2026-09-11-north-motion/browser/baseline';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();

try {
  for (const [width, height] of [[320, 640], [390, 844], [560, 900], [700, 900], [768, 1024], [1000, 800], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(base + '/destinations/northern-tanzania/', { waitUntil: 'networkidle' });
    const report = await page.evaluate(() => {
      const box = el => el.getBoundingClientRect();
      const wide = [...document.querySelectorAll('main *')]
        .filter(el => { const r = box(el); return r.width && (r.right > innerWidth + 1 || r.left < -1); })
        .filter(el => !el.closest('.place-rail ol'))
        .slice(0, 6)
        .map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${Math.round(box(el).left)}→${Math.round(box(el).right)}`);
      // Headings or captions set so narrow they wrap to a word per line.
      const cramped = [...document.querySelectorAll('main :is(h1,h2,.caption,.prose)')]
        .filter(el => el.getClientRects().length && box(el).width < 200)
        .map(el => `${el.tagName.toLowerCase()} ${Math.round(box(el).width)}px "${el.textContent.trim().slice(0, 30)}"`);
      // Placeholder briefs that spill out of their frame.
      const spilling = [...document.querySelectorAll('.placeholder')]
        .filter(el => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
        .map(el => el.textContent.trim().slice(0, 40));
      const rows = selector => Object.values([...document.querySelectorAll(selector)].reduce((tops, el) => { const top = Math.round(box(el).top); tops[top] = (tops[top] || 0) + 1; return tops; }, {}));
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        wide, cramped, spilling,
        journeys: rows('.journeys > *'),
        ascent: rows('.ascent > li'),
        rail: Math.round(document.querySelector('.place-rail').getBoundingClientRect().height),
      };
    });
    console.log(width, JSON.stringify(report));
    if ([320, 390, 768, 1024, 1440].includes(width)) await page.screenshot({ path: `${shots}/north-${width}.png`, fullPage: true });
    await context.close();
  }
} finally {
  await browser.close();
}
