// South page baseline: overflow and grid shape at common widths, plus contact sheets for review.
// TERRA_URL=http://127.0.0.1:3230 node .planning/2026-09-11-south-motion/baseline.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3230';
const path = '/destinations/southern-tanzania/';
const out = process.env.OUT || '.planning/2026-09-11-south-motion/browser/baseline';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();

const grids = ['.atlas', '.waterline', '.ruaha-copy', '.pools', '.pools-stack', '.pair', '.canopy', '.uluguru', '.ridge-pair', '.mikumi', '.mkata', '.saadani', '.wami', '.journeys', '.split'];
for (const width of [320, 360, 390, 414, 480, 560, 600, 640, 700, 768, 800, 834, 900, 1000, 1024, 1180, 1280, 1366, 1440, 1536, 1920]) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })).newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  const report = await page.evaluate(grids => {
    const columns = el => new Set([...el.children].filter(child => child.getClientRects().length).map(child => Math.round(child.getBoundingClientRect().left))).size;
    const shape = Object.fromEntries(grids.flatMap(selector => [...document.querySelectorAll(selector)].map((el, i) => [`${selector}${i ? i : ''}`, `${columns(el)}col ${[...el.children].map(child => Math.round(child.getBoundingClientRect().width)).join('/')}`])));
    const wide = [...document.querySelectorAll('main *')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width && r.right > innerWidth + 1 && !el.closest('.facts-scroll');
    }).slice(0, 5).map(el => `${el.tagName.toLowerCase()}.${el.className}`);
    const placeholders = [...document.querySelectorAll('.placeholder')].map(tile => {
      const t = tile.getBoundingClientRect(), s = tile.querySelector('span').getBoundingClientRect();
      return s.top < t.top - 1 || s.right > t.right + 1 ? `${Math.round(t.width)}x${Math.round(t.height)} spills` : 'ok';
    });
    const rail = getComputedStyle(document.querySelector('.place-rail')).display !== 'none';
    return { overflow: document.documentElement.scrollWidth > innerWidth, wide, placeholders: placeholders.join(','), rail, height: document.documentElement.scrollHeight, shape };
  }, grids);
  console.log(width, JSON.stringify(report));

  if ([390, 768, 1280].includes(width)) {
    const total = report.height;
    for (let y = 0; y < total; y += 900) { await page.evaluate(top => scrollTo(0, top), y); await page.waitForTimeout(80); }
    await page.waitForTimeout(800);
    const file = `${out}/full-${width}.png`;
    await page.screenshot({ path: file, fullPage: true });
    // Contact sheets: the full page cut into columns, several per sheet.
    const column = width === 390 ? 1800 : 2400, perSheet = width === 390 ? 5 : 3, scale = width === 390 ? .55 : .42;
    const sheet = await (await browser.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
    const data = (await import('node:fs')).readFileSync(file).toString('base64');
    const count = Math.ceil(total / column);
    for (let s = 0; s * perSheet < count; s++) {
      const cells = Array.from({ length: Math.min(perSheet, count - s * perSheet) }, (_, i) => `<div style="width:${width * scale}px;height:${column * scale}px;background:url(data:image/png;base64,${data}) 0 -${(s * perSheet + i) * column * scale}px/${width * scale}px auto no-repeat;outline:1px solid red"></div>`).join('');
      await sheet.setContent(`<body style="margin:0;display:flex;gap:12px;background:#888">${cells}</body>`);
      await sheet.screenshot({ path: `${out}/sheet-${width}-${s + 1}.png`, fullPage: true });
    }
    await sheet.context().close();
  }
  await page.context().close();
}
await browser.close();
