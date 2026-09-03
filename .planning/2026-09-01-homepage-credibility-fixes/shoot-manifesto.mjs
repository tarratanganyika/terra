import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';
await withServer(3282, async (base) => {
  const browser = await chromium.launch();
  for (const width of [1241, 1366, 1536]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const el = await page.$('[data-manifesto] > div:first-child');
    await el.screenshot({ path: `.planning/2026-09-01-homepage-credibility-fixes/assets/manifesto-${width}.png` });
    await page.close();
  }
  await browser.close();
});
console.log('shot');
