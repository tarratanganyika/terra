/* Measures the manifesto run's rendered line usage, to price adding examples. */
import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

const PORT = 3277;
const VIEWPORTS = [1241, 1440, 1800].map((w) => ({ width: w, height: 900 }));

await withServer(PORT, async (base) => {
  const browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1 });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const out = await page.evaluate(() => {
      const ul = document.querySelector('[data-manifesto] ul');
      const cs = getComputedStyle(ul);
      const range = document.createRange();
      const rects = [];
      const walk = document.createTreeWalker(ul, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walk.nextNode())) {
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width > 0) rects.push({ top: Math.round(r.top), w: r.width, right: r.right, left: r.left });
      }
      const lines = new Map();
      for (const r of rects) {
        let key = [...lines.keys()].find((k) => Math.abs(k - r.top) <= 2);
        if (key === undefined) { key = r.top; lines.set(key, { left: r.left, right: r.right }); }
        const L = lines.get(key);
        L.left = Math.min(L.left, r.left);
        L.right = Math.max(L.right, r.right);
      }
      const box = ul.getBoundingClientRect();
      return {
        clientWidth: Math.round(box.width),
        fontSize: cs.fontSize,
        lines: [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([top, L]) => ({ top, used: Math.round(L.right - L.left) })),
        text: ul.textContent.replace(/\s+/g, ' ').trim(),
      };
    });
    console.log(`\n--- ${vp.width} --- frame ${out.clientWidth}px, ${out.fontSize}`);
    out.lines.forEach((l, i) => console.log(`  line ${i + 1}: ${l.used}px used, ${out.clientWidth - l.used}px free`));
    const total = out.lines.reduce((s, l) => s + l.used, 0);
    console.log(`  total ink ${total}px; two-line capacity ${out.clientWidth * 2}px; headroom ${out.clientWidth * 2 - total}px`);
    await page.close();
  }
  await browser.close();
});
