import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';
await withServer(3253, async (base) => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 320, height: 844 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth, out = [];
    for (const el of document.querySelectorAll('body *')) {
      const b = el.getBoundingClientRect();
      if (!b.width && !b.height) continue;
      const over = Math.round(b.right - vw);
      if (over > 1) out.push({ tag: el.tagName.toLowerCase(),
        cls: (typeof el.className === 'string' ? el.className : '').slice(0, 100),
        text: (el.textContent || '').trim().slice(0, 40), over, w: Math.round(b.width) });
    }
    out.sort((a, c) => c.over - a.over);
    return { sw: document.documentElement.scrollWidth, vw, top: out.slice(0, 8) };
  });
  console.log(`scrollWidth ${r.sw} vs clientWidth ${r.vw}  (+${r.sw - r.vw})`);
  for (const o of r.top) console.log(`  +${String(o.over).padStart(3)}px  <${o.tag}> w=${o.w}  ${o.cls}\n           "${o.text}"`);
  await b.close();
});
