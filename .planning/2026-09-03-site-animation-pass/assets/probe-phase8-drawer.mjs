import { chromium } from 'playwright';
import { startStaticServer } from '../../../scripts/lib/server.mjs';
const PORT = 3190;
const server = await startStaticServer(PORT);
const browser = await chromium.launch();
for (const w of [390, 768, 1241]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
  const closed = await page.evaluate(() => {
    const els = [...document.querySelectorAll('[class*="88vw"]')];
    return els.map((el) => { const c = getComputedStyle(el);
      return { cls: el.className.slice(0,40), w: c.width, translate: c.translate, transform: c.transform, props: c.transitionProperty, vis: c.visibility, op: c.opacity }; });
  });
  console.log(`\n-- ${w}px closed --`); console.log(JSON.stringify(closed, null, 1));
  const toggle = page.locator('header button[aria-label*="enu" i], header button[aria-expanded]').first();
  if (await toggle.count() && await toggle.isVisible()) {
    await toggle.click(); await page.waitForTimeout(700);
    const open = await page.evaluate(() => [...document.querySelectorAll('[class*="88vw"]')].map((el)=>{const c=getComputedStyle(el);return {cls:el.className.slice(0,40), w:c.width, translate:c.translate, props:c.transitionProperty};}));
    console.log(`-- ${w}px open --`); console.log(JSON.stringify(open, null, 1));
  } else { console.log(`-- ${w}px: toggle not visible --`); }
  await ctx.close();
}
await browser.close(); await server.close();
