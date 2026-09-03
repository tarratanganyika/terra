import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

await withServer(3255, async (base) => {
  const b = await chromium.launch();
  for (const width of [1440, 1800]) {
    const page = await b.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => {
      const h = (el) => (el ? Math.round(el.getBoundingClientRect().height) : null);
      const w = (el) => (el ? Math.round(el.getBoundingClientRect().width) : null);
      const dest = document.querySelector('[data-home-section="destinations"]');
      const fig = dest.querySelector('[data-region-map]');
      const svg = fig.querySelector('svg');
      const cap = fig.querySelector('figcaption');
      const mapCol = fig.parentElement;
      const row = mapCol.parentElement;
      const headText = row.firstElementChild;
      const frame = row.parentElement;
      const gallery = dest.querySelector('[data-chapter-gallery]');
      const cs = getComputedStyle(frame);
      return {
        moment: h(dest), frame: h(frame), padTop: cs.paddingTop, padBottom: cs.paddingBottom,
        row: h(row), headText: h(headText), mapCol: h(mapCol), fig: h(fig),
        svg: { w: w(svg), h: h(svg) }, cap: h(cap),
        capFont: getComputedStyle(cap).fontSize,
        rowPadBottom: getComputedStyle(row).paddingBottom,
        gallery: h(gallery),
      };
    });
    console.log(`\n${width}px  moment ${r.moment}  budget 1350  (${(r.moment/900).toFixed(2)}vh)`);
    console.log(`  frame ${r.frame} = padding ${r.padTop}+${r.padBottom} · row ${r.row} · gallery ${r.gallery}`);
    console.log(`  row ${r.row} = max(headText ${r.headText}, mapCol ${r.mapCol}) + pb ${r.rowPadBottom}`);
    console.log(`  figure ${r.fig} = svg ${r.svg.w}x${r.svg.h} + caption ${r.cap} (${r.capFont})`);
    await page.close();
  }
  await b.close();
});
