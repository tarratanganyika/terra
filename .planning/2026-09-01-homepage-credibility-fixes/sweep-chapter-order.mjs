/* Boundary sweep: the four plan widths leave the two breakpoint edges
   unmeasured, and the mosaic changes grid at both. Reading order is checked at
   every edge and either side of it. Read-only, no artefacts. */
import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

const WIDTHS = [320, 360, 480, 640, 700, 768, 769, 800, 900, 1024, 1100, 1240, 1241, 1280, 1366, 1600, 1920, 2560];

function readingOrder(tiles) {
  const rows = [];
  for (const t of [...tiles].sort((a, b) => a.y - b.y)) {
    const row = rows.find((r) => r.some((o) => {
      const top = Math.max(o.y, t.y), bottom = Math.min(o.y + o.h, t.y + t.h);
      return bottom - top > Math.min(o.h, t.h) * 0.5;
    }));
    if (row) row.push(t); else rows.push([t]);
  }
  return rows.flatMap((r) => [...r].sort((a, b) => a.x - b.x));
}

await withServer(3252, async (base) => {
  const browser = await chromium.launch();
  let bad = 0;
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    const tiles = await page.evaluate(() => [...document.querySelectorAll('li[data-chapter]')].map((li) => {
      const r = li.getBoundingClientRect();
      const p = li.querySelector('[data-over-media="chapter"] p');
      return { id: li.getAttribute('data-chapter'), n: (p?.textContent ?? '').match(/(\d+)/)?.[1] ?? null,
               x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
    }));
    const seq = readingOrder(tiles).map((t) => t.n);
    const ok = seq.every((n, i) => i === 0 || Number(n) > Number(seq[i - 1]));
    const ov = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (!ok) bad++;
    console.log(`  ${String(width).padStart(4)}px  ${seq.join('→')}  ${ok ? '✓' : 'OUT OF ORDER ✗'}${ov ? '  overflow ✗' : ''}`);
    await page.close();
  }
  await browser.close();
  console.log(bad ? `\n${bad} width(s) out of order` : '\nascending at all 18 widths');
});
