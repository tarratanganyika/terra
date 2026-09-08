import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const dir = '.planning/2026-09-07-itineraries-polish/browser';
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await page.goto('http://127.0.0.1:3000/itineraries/?region=southern#journeys');
    await page.waitForTimeout(500);
    results.push({ width, regionalLink: await page.locator('[data-region-tab="southern"]').getAttribute('aria-selected') });
    await page.screenshot({ path: `${dir}/before-catalogue-${width}.png`, fullPage: true });
    await page.goto('http://127.0.0.1:3000/');
    results.push({ width, cards: await page.locator('.journey').count(), links: await page.locator('.journey').evaluateAll(cards => cards.map(card => card.getAttribute('href'))) });
    await page.locator('#journeys').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${dir}/before-home-${width}.png` });
    await page.close();
  }
  await writeFile(`${dir}/baseline.json`, JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally { await browser.close(); }
