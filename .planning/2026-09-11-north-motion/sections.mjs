// Section-by-section screenshots for review (reduced motion, so nothing is mid-flight).
// TERRA_URL=http://127.0.0.1:3240 OUT=... node .planning/2026-09-11-north-motion/sections.mjs 390 768
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3240';
const out = process.env.OUT || '.planning/2026-09-11-north-motion/browser/sections';
await mkdir(out, { recursive: true });
const widths = process.argv.slice(2).map(Number);
const browser = await chromium.launch();
try {
  for (const width of widths.length ? widths : [390, 768, 1024, 1440]) {
    const page = await (await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })).newPage();
    await page.goto(base + '/destinations/northern-tanzania/', { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
    await page.waitForLoadState('networkidle');
    for (const [name, selector] of [['hero', '.north-hero'], ['atlas', '#north-atlas'], ['serengeti', '#serengeti'], ['ngorongoro', '#ngorongoro'], ['natron', '#natron'], ['tarangire', '#tarangire'], ['manyara', '#manyara'], ['mkomazi', '#mkomazi'], ['kilimanjaro', '#kilimanjaro'], ['journeys', 'main > section:nth-last-of-type(2)'], ['cta', 'main > .cta']]) {
      await page.locator(selector).screenshot({ path: `${out}/${width}-${name}.png` });
    }
    await page.context().close();
  }
} finally { await browser.close(); }
