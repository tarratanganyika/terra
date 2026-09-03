/* Line count of the shipped manifesto run across the whole full-measure band —
   the gate samples 1241/1440/1800 and this proves the widths between them. */
import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';
const WIDTHS = [1241, 1250, 1260, 1280, 1300, 1320, 1340, 1366, 1400, 1440, 1512, 1536, 1600, 1680, 1728, 1800, 1920, 2560];
await withServer(3281, async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1241, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const bad = [];
  const out = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(60);
    const r = await page.evaluate(() => {
      const ul = document.querySelector('[data-manifesto] ul');
      const range = document.createRange();
      const lines = [];
      const walk = document.createTreeWalker(ul, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walk.nextNode())) {
        range.selectNodeContents(n);
        for (const rect of range.getClientRects()) {
          if (rect.width <= 0) continue;
          let L = lines.find((l) => Math.abs(l.top - rect.top) <= 2);
          if (!L) { L = { top: rect.top, left: rect.left, right: rect.right }; lines.push(L); }
          L.left = Math.min(L.left, rect.left); L.right = Math.max(L.right, rect.right);
        }
      }
      lines.sort((a, b) => a.top - b.top);
      const last = lines[lines.length - 1];
      return { n: lines.length, free: Math.round(ul.getBoundingClientRect().width - (last.right - last.left)) };
    });
    if (r.n > 2) bad.push(width);
    out.push(`${width}:${r.n}L/${r.free}px`);
  }
  console.log(out.join('  '));
  console.log(bad.length ? `FAIL — three lines at ${bad.join(', ')}` : `PASS — two lines at all ${WIDTHS.length} widths, 1241–2560`);
  await browser.close();
});
