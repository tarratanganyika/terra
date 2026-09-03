import { chromium } from 'playwright';
import { startStaticServer } from '../../../scripts/lib/server.mjs';
const PORT = 3189;
const server = await startStaticServer(PORT);
const browser = await chromium.launch();
const COLLECT = () => {
  const pathOf = (el) => { const p=[]; let n=el; while(n&&n.parentElement){p.unshift([...n.parentElement.children].indexOf(n)); n=n.parentElement;} return p.join('/'); };
  const split = (l) => l.split(/,(?![^(]*\))/).map((s)=>s.trim());
  const outp = {};
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    const props = split(cs.transitionProperty).filter((p)=>p && p!=='none');
    if (!props.length) continue;
    const vals = {};
    for (const p of props) vals[p] = cs.getPropertyValue(p);
    outp[pathOf(el)] = { tag: el.tagName, cls: (el.className||'').toString().slice(0,60), props, vals };
  }
  return outp;
};
for (const route of ['/', '/faqs/']) {
  const snaps = {};
  for (const w of [390, 768, 1241, 1800]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:${PORT}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    snaps[w] = await page.evaluate(COLLECT);
    await ctx.close();
  }
  const widths = [390,768,1241,1800];
  const common = Object.keys(snaps[390]).filter((k)=>widths.every((w)=>snaps[w][k]));
  console.log(`\n== ${route} : ${common.length} elements with transitions at all four widths ==`);
  for (const k of common) {
    const base = snaps[390][k];
    for (const p of base.props) {
      const seen = [...new Set(widths.map((w)=>snaps[w][k].vals[p]))];
      if (seen.length > 1) console.log(`  DIFF ${base.tag}.${base.cls} [${p}] -> ${seen.join(' | ')}`);
    }
  }
  const only = {};
  for (const w of widths) only[w] = Object.keys(snaps[w]).length;
  console.log('  counts per width:', JSON.stringify(only));
}
await browser.close(); await server.close();
