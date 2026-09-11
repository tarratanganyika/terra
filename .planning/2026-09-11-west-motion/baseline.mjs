// West page baseline: overflow and the layout spots that looked fragile in source.
// TERRA_URL=http://127.0.0.1:3230 node .planning/2026-09-11-west-motion/baseline.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3230';
const shots = '.planning/2026-09-11-west-motion/browser/baseline';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();

for (const [width, height] of [[320, 640], [390, 844], [700, 900], [768, 1024], [1000, 800], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`${base}/destinations/western-tanzania/`, { waitUntil: 'networkidle' });
  const report = await page.evaluate(() => {
    const box = selector => document.querySelector(selector)?.getBoundingClientRect();
    const columns = selector => new Set([...document.querySelectorAll(`${selector} > *`)].map(el => Math.round(el.getBoundingClientRect().top))).size;
    const shell = box('#tanganyika .section-water');
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      panoramaHeight: Math.round(box('.approach-wide > *').height),
      approachRows: columns('.approach'),
      approachHeight: Math.round(box('.approach').height),
      chimps: { left: Math.round(box('.chimps > *').left - shell.left), right: Math.round(shell.right - box('.chimps > *').right) },
      kataviRows: [...document.querySelectorAll('.katavi-grid > *')].map(el => Math.round(el.getBoundingClientRect().top)),
      kataviHeight: Math.round(box('.katavi-grid').height),
      journeyWidth: Math.round(box('.journeys > *').width),
      mahaleTitle: Math.round(box('.mahale-title').width),
      h1: Math.round(box('.hero-copy h1').width),
    };
  });
  console.log(width, JSON.stringify(report));
  if ([390, 768, 1440].includes(width)) await page.screenshot({ path: `${shots}/west-${width}.png`, fullPage: true });
  await page.close();
}
await browser.close();
