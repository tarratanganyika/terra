import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';
const DIR = '.planning/2026-09-01-homepage-credibility-fixes/assets';
await withServer(3256, async (base) => {
  const b = await chromium.launch();
  for (const width of [390, 768, 1440, 1800]) {
    const page = await b.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const el = await page.$('[data-home-section="destinations"]');
    await el.screenshot({ path: `${DIR}/map-destinations-${width}.png` });
    const fig = await page.$('[data-region-map]');
    await fig.screenshot({ path: `${DIR}/map-figure-${width}.png` });
    await page.close();
  }
  await b.close();
});
console.log('shot');
