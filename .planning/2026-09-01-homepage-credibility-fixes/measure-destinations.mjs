import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

const WIDTHS = [390, 768, 1440, 1800];
await withServer(3254, async (base) => {
  const b = await chromium.launch();
  for (const width of WIDTHS) {
    const page = await b.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => {
      const box = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { w: Math.round(b.width), h: Math.round(b.height), x: Math.round(b.x) };
      };
      const dest = document.querySelector('[data-home-section="destinations"]');
      const head = dest?.querySelector('.max-w-\\[760px\\]');
      const gallery = dest?.querySelector('[data-chapter-gallery]');
      const frame = gallery?.parentElement;
      return {
        moment: box('[data-home-section="destinations"]'),
        head: head ? { w: Math.round(head.getBoundingClientRect().width), h: Math.round(head.getBoundingClientRect().height) } : null,
        frame: frame ? { w: Math.round(frame.getBoundingClientRect().width), x: Math.round(frame.getBoundingClientRect().x) } : null,
        gallery: gallery ? { w: Math.round(gallery.getBoundingClientRect().width), h: Math.round(gallery.getBoundingClientRect().height) } : null,
        viewport: window.innerHeight,
      };
    });
    const budget = Math.round(1.5 * r.viewport);
    console.log(
      `${String(width).padStart(4)}px  moment ${String(r.moment.h).padStart(4)}px` +
      `  budget ${budget}px  headroom ${String(budget - r.moment.h).padStart(4)}px` +
      `  (${(r.moment.h / r.viewport).toFixed(2)}vh)`);
    console.log(`        frame w=${r.frame?.w} x=${r.frame?.x} · head w=${r.head?.w} h=${r.head?.h} · gallery w=${r.gallery?.w} h=${r.gallery?.h}`);
    console.log(`        free width beside the 760px head: ${r.frame ? r.frame.w - (r.head?.w ?? 0) : '?'}px`);
    await page.close();
  }
  await b.close();
});
